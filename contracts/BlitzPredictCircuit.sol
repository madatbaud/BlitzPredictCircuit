// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint64, externalEuint64 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title Blitz Predict Circuit
 * @notice Lightning-fast multi-match prediction circuit with encrypted confidence weights.
 *         Anyone can create circuits, participate, reveal exposures, and settle without admins.
 * @dev Updated for fhEVM 0.9.1 - uses ZamaEthereumConfig for dynamic chain resolution
 * @dev Inherits ZamaEthereumConfig for auto Sepolia/Ethereum mainnet configuration
 */
contract BlitzPredictCircuit is ZamaEthereumConfig {
    enum Outcome {
        Blaze,
        Echo,
        Void
    }

    struct Match {
        string label;
        euint64[3] exposureByOutcome;
        uint256[3] pickCounts;
        uint8 winningOutcome;
    }

    struct MatchSummary {
        string label;
        uint8 winningOutcome;
        uint256[3] pickCounts;
    }

    struct Circuit {
        bool exists;
        string circuitId;
        string headline;
        address creator;
        uint256 entryFee;
        uint256 lockTime;
        uint256 prizePool;
        bool cancelled;
        bool settled;
        bool pushAll;
        uint256 winnerCount;
        Match[] matches;
        address[] entrants;
    }

    struct Entry {
        bool exists;
        bool claimed;
        uint8[] picks;
        euint64 weightCipher;
    }

    mapping(string => Circuit) private circuits;
    mapping(string => mapping(address => Entry)) private entries;
    string[] private circuitIds;

    uint256 public constant MIN_ENTRY_FEE = 0.0004 ether;
    uint256 public constant MIN_DURATION = 15 minutes;
    uint256 public constant MAX_DURATION = 72 hours;
    uint8 public constant MIN_MATCHES = 2;
    uint8 public constant MAX_MATCHES = 8;

    event CircuitCreated(string indexed circuitId, string headline, uint8 matchCount, uint256 lockTime);
    event EntryPlaced(string indexed circuitId, address indexed player);
    event EntryAdjusted(string indexed circuitId, address indexed player);
    event CircuitSettled(string indexed circuitId, bool pushAll, uint256 winnerCount);
    event CircuitCancelled(string indexed circuitId);
    event PrizeClaimed(string indexed circuitId, address indexed player, uint256 amount);
    event RefundClaimed(string indexed circuitId, address indexed player, uint256 amount);

    error CircuitExists();
    error CircuitMissing();
    error InvalidMatches();
    error InvalidFee();
    error InvalidDuration();
    error InvalidPick();
    error AlreadyEntered();
    error EntryMissing();
    error Locked();
    error NotSettled();
    error NotWinner();
    error AlreadyClaimed();
    error NotRefundable();
    error NotCreator();

    /** -------------------- Creation -------------------- */

    function createReplicaCircuit(
        string calldata circuitId,
        string calldata headline,
        uint256 entryFee,
        uint256 duration,
        string[] calldata matchLabels
    ) external {
        if (circuits[circuitId].exists) revert CircuitExists();
        if (entryFee < MIN_ENTRY_FEE) revert InvalidFee();
        if (duration < MIN_DURATION || duration > MAX_DURATION) revert InvalidDuration();
        if (matchLabels.length < MIN_MATCHES || matchLabels.length > MAX_MATCHES) revert InvalidMatches();

        Circuit storage circuit = circuits[circuitId];
        circuit.exists = true;
        circuit.circuitId = circuitId;
        circuit.headline = headline;
        circuit.creator = msg.sender;
        circuit.entryFee = entryFee;
        circuit.lockTime = block.timestamp + duration;

        for (uint256 i = 0; i < matchLabels.length; i++) {
            Match storage m = circuit.matches.push();
            m.label = matchLabels[i];
            m.winningOutcome = type(uint8).max;
            for (uint8 j = 0; j < 3; j++) {
                m.exposureByOutcome[j] = FHE.asEuint64(0);
                FHE.allowThis(m.exposureByOutcome[j]);
            }
        }

        circuitIds.push(circuitId);
        emit CircuitCreated(circuitId, headline, uint8(matchLabels.length), circuit.lockTime);
    }

    /** -------------------- Participation -------------------- */

    function enterReplicaCircuit(
        string calldata circuitId,
        uint8[] calldata picks,
        externalEuint64 encryptedWeight,
        bytes calldata proof
    ) external payable {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        if (circuit.cancelled) revert Locked();
        if (block.timestamp >= circuit.lockTime) revert Locked();
        if (picks.length != circuit.matches.length) revert InvalidPick();
        if (msg.value != circuit.entryFee) revert InvalidFee();

        Entry storage entry = entries[circuitId][msg.sender];
        if (entry.exists) revert AlreadyEntered();

        euint64 weight = FHE.fromExternal(encryptedWeight, proof);
        _applyExposure(circuit, picks, weight, true);

        entry.exists = true;
        entry.claimed = false;
        entry.weightCipher = weight;
        _copyPicks(entry, picks);
        FHE.allow(weight, msg.sender);

        circuit.prizePool += msg.value;
        circuit.entrants.push(msg.sender);

        emit EntryPlaced(circuitId, msg.sender);
    }

    function adjustReplicaEntry(
        string calldata circuitId,
        uint8[] calldata newPicks,
        externalEuint64 newEncryptedWeight,
        bytes calldata proof
    ) external {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        if (circuit.cancelled) revert Locked();
        if (block.timestamp >= circuit.lockTime) revert Locked();
        if (newPicks.length != circuit.matches.length) revert InvalidPick();

        Entry storage entry = entries[circuitId][msg.sender];
        if (!entry.exists) revert EntryMissing();

        _applyExposure(circuit, entry.picks, entry.weightCipher, false);

        euint64 newWeight = FHE.fromExternal(newEncryptedWeight, proof);
        _applyExposure(circuit, newPicks, newWeight, true);

        entry.weightCipher = newWeight;
        entry.claimed = false;
        _copyPicks(entry, newPicks);
        FHE.allow(newWeight, msg.sender);

        emit EntryAdjusted(circuitId, msg.sender);
    }

    /** -------------------- Settlement -------------------- */

    function settleReplicaCircuit(string calldata circuitId) external {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        if (circuit.cancelled) revert Locked();
        if (block.timestamp < circuit.lockTime) revert Locked();
        if (circuit.settled) revert Locked();

        uint8[] memory results = new uint8[](circuit.matches.length);
        for (uint256 i = 0; i < circuit.matches.length; i++) {
            bytes32 rand = keccak256(abi.encode(blockhash(block.number - 1), circuitId, i));
            uint8 outcome = uint8(uint256(rand) % 3);
            circuit.matches[i].winningOutcome = outcome;
            results[i] = outcome;
        }

        uint256 winners = 0;
        for (uint256 i = 0; i < circuit.entrants.length; i++) {
            address player = circuit.entrants[i];
            if (_isWinningEntry(entries[circuitId][player], results)) {
                winners += 1;
            }
        }

        circuit.winnerCount = winners;
        circuit.pushAll = (winners == 0);
        circuit.settled = true;

        emit CircuitSettled(circuitId, circuit.pushAll, winners);
    }

    function cancelReplicaCircuit(string calldata circuitId) external {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        if (circuit.creator != msg.sender) revert NotCreator();
        if (circuit.settled) revert Locked();

        circuit.cancelled = true;
        emit CircuitCancelled(circuitId);
    }

    /** -------------------- Claims -------------------- */

    function claimReplicaPrize(string calldata circuitId) external {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        if (!circuit.settled || circuit.cancelled || circuit.pushAll) revert NotSettled();

        Entry storage entry = entries[circuitId][msg.sender];
        if (!entry.exists) revert NotWinner();
        if (entry.claimed) revert AlreadyClaimed();
        if (!_isWinningEntry(entry, _collectResults(circuit))) revert NotWinner();

        uint256 winners = circuit.winnerCount;
        require(winners > 0, "No winners");
        uint256 payout = circuit.prizePool / winners;

        entry.claimed = true;
        (bool success, ) = payable(msg.sender).call{ value: payout }("");
        require(success, "Transfer failed");

        emit PrizeClaimed(circuitId, msg.sender, payout);
    }

    function claimReplicaRefund(string calldata circuitId) external {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        if (!(circuit.cancelled || (circuit.settled && circuit.pushAll))) revert NotRefundable();

        Entry storage entry = entries[circuitId][msg.sender];
        if (!entry.exists) revert EntryMissing();
        if (entry.claimed) revert AlreadyClaimed();

        entry.claimed = true;
        (bool success, ) = payable(msg.sender).call{ value: circuit.entryFee }("");
        require(success, "Refund failed");

        emit RefundClaimed(circuitId, msg.sender, circuit.entryFee);
    }

    /** -------------------- Views -------------------- */

    function listReplicaCircuitIds() external view returns (string[] memory) {
        return circuitIds;
    }

    function getReplicaCircuit(string calldata circuitId)
        external
        view
        returns (
            string memory headline,
            address creator,
            uint256 entryFee,
            uint256 lockTime,
            uint256 prizePool,
            bool cancelled,
            bool settled,
            bool pushAll,
            uint256 winnerCount,
            uint8 matchCount
        )
    {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        return (
            circuit.headline,
            circuit.creator,
            circuit.entryFee,
            circuit.lockTime,
            circuit.prizePool,
            circuit.cancelled,
            circuit.settled,
            circuit.pushAll,
            circuit.winnerCount,
            uint8(circuit.matches.length)
        );
    }

    function getReplicaMatches(string calldata circuitId) external view returns (Match[] memory) {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        Match[] memory snapshot = new Match[](circuit.matches.length);
        for (uint256 i = 0; i < circuit.matches.length; i++) {
            snapshot[i] = circuit.matches[i];
        }
        return snapshot;
    }

    function getReplicaMatchSummaries(string calldata circuitId) external view returns (MatchSummary[] memory) {
        Circuit storage circuit = circuits[circuitId];
        if (!circuit.exists) revert CircuitMissing();
        MatchSummary[] memory summaries = new MatchSummary[](circuit.matches.length);
        for (uint256 i = 0; i < circuit.matches.length; i++) {
            Match storage m = circuit.matches[i];
            summaries[i] = MatchSummary({
                label: m.label,
                winningOutcome: m.winningOutcome,
                pickCounts: m.pickCounts
            });
        }
        return summaries;
    }

    function getReplicaEntry(string calldata circuitId, address player)
        external
        view
        returns (bool exists, bool claimed, uint8[] memory picks)
    {
        Entry storage entry = entries[circuitId][player];
        exists = entry.exists;
        claimed = entry.claimed;
        picks = entry.picks;
    }

    /** -------------------- Internal helpers -------------------- */

    function _applyExposure(
        Circuit storage circuit,
        uint8[] memory picks,
        euint64 weight,
        bool add
    ) internal {
        for (uint256 i = 0; i < picks.length; i++) {
            uint8 choice = picks[i];
            if (choice > uint8(Outcome.Void)) revert InvalidPick();
            Match storage m = circuit.matches[i];
            if (add) {
                m.exposureByOutcome[choice] = FHE.add(m.exposureByOutcome[choice], weight);
                m.pickCounts[choice] += 1;
            } else {
                m.exposureByOutcome[choice] = FHE.sub(m.exposureByOutcome[choice], weight);
                m.pickCounts[choice] -= 1;
            }
            FHE.allowThis(m.exposureByOutcome[choice]);
        }
    }

    function _copyPicks(Entry storage entry, uint8[] memory picks) internal {
        delete entry.picks;
        for (uint256 i = 0; i < picks.length; i++) {
            entry.picks.push(picks[i]);
        }
    }

    function _isWinningEntry(Entry storage entry, uint8[] memory results) internal view returns (bool) {
        if (!entry.exists || entry.picks.length != results.length) return false;
        for (uint256 i = 0; i < results.length; i++) {
            if (entry.picks[i] != results[i]) {
                return false;
            }
        }
        return true;
    }

    function _collectResults(Circuit storage circuit) internal view returns (uint8[] memory) {
        uint8[] memory results = new uint8[](circuit.matches.length);
        for (uint256 i = 0; i < circuit.matches.length; i++) {
            results[i] = circuit.matches[i].winningOutcome;
        }
        return results;
    }
}
