import type { Address } from "viem";

const defaultAddress = "0x204da51397d5AbCAD1B67E89E0Cc05a519620C45";
const envAddress = import.meta.env.VITE_BLITZ_CONTRACT_ADDRESS;

export const BLITZ_CONTRACT_ADDRESS: Address = (
  envAddress || defaultAddress
) as Address;

export const BLITZ_CONTRACT_ABI = [
  {
    type: "function",
    name: "createReplicaCircuit",
    stateMutability: "nonpayable",
    inputs: [
      { name: "circuitId", type: "string" },
      { name: "headline", type: "string" },
      { name: "entryFee", type: "uint256" },
      { name: "duration", type: "uint256" },
      { name: "matchLabels", type: "string[]" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "enterReplicaCircuit",
    stateMutability: "payable",
    inputs: [
      { name: "circuitId", type: "string" },
      { name: "picks", type: "uint8[]" },
      { name: "encryptedWeight", type: "bytes32" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "adjustReplicaEntry",
    stateMutability: "nonpayable",
    inputs: [
      { name: "circuitId", type: "string" },
      { name: "picks", type: "uint8[]" },
      { name: "encryptedWeight", type: "bytes32" },
      { name: "proof", type: "bytes" }
    ],
    outputs: []
  },
  {
    type: "function",
    name: "settleReplicaCircuit",
    stateMutability: "nonpayable",
    inputs: [{ name: "circuitId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "cancelReplicaCircuit",
    stateMutability: "nonpayable",
    inputs: [{ name: "circuitId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "claimReplicaPrize",
    stateMutability: "nonpayable",
    inputs: [{ name: "circuitId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "claimReplicaRefund",
    stateMutability: "nonpayable",
    inputs: [{ name: "circuitId", type: "string" }],
    outputs: []
  },
  {
    type: "function",
    name: "listReplicaCircuitIds",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string[]" }]
  },
  {
    type: "function",
    name: "getReplicaCircuit",
    stateMutability: "view",
    inputs: [{ name: "circuitId", type: "string" }],
    outputs: [
      { name: "headline", type: "string" },
      { name: "creator", type: "address" },
      { name: "entryFee", type: "uint256" },
      { name: "lockTime", type: "uint256" },
      { name: "prizePool", type: "uint256" },
      { name: "cancelled", type: "bool" },
      { name: "settled", type: "bool" },
      { name: "pushAll", type: "bool" },
      { name: "winnerCount", type: "uint256" },
      { name: "matchCount", type: "uint8" }
    ]
  },
  {
    type: "function",
    name: "getReplicaMatchSummaries",
    stateMutability: "view",
    inputs: [{ name: "circuitId", type: "string" }],
    outputs: [
      {
        type: "tuple[]",
        components: [
          { name: "label", type: "string" },
          { name: "winningOutcome", type: "uint8" },
          { name: "pickCounts", type: "uint256[3]" }
        ]
      }
    ]
  },
  {
    type: "function",
    name: "getReplicaEntry",
    stateMutability: "view",
    inputs: [
      { name: "circuitId", type: "string" },
      { name: "player", type: "address" }
    ],
    outputs: [
      { name: "exists", type: "bool" },
      { name: "claimed", type: "bool" },
      { name: "picks", type: "uint8[]" }
    ]
  }
] as const;
