import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Separator } from "@/components/ui/separator";
import { formatEther } from "viem";
import { useAccount } from "wagmi";
import {
  useCircuitIds,
  useCircuitInfo,
  useCircuitMatches,
  useCircuitEntry,
  useEnterCircuit,
  useSettleCircuit,
  useCancelCircuit,
  useClaimPrize,
  useClaimRefund
} from "@/hooks/useCircuit";
import { encryptWeight, initializeFhe, isFheReady } from "@/lib/fhe";
import { toast as sonnerToast } from "sonner";
import { Loader2, Plus } from "lucide-react";

type MatchSummary = {
  label: string;
  winningOutcome: number;
  pickCounts: readonly [bigint, bigint, bigint];
};

const outcomes = ["Blaze", "Echo", "Void"];

const CircuitCard = ({ circuitId }: { circuitId: string }) => {
  const { address, isConnected } = useAccount();
  const { data: circuitData, refetch } = useCircuitInfo(circuitId);
  const { data: matchData } = useCircuitMatches(circuitId);
  const entryState = useCircuitEntry(circuitId, address);
  const { enter, isPending: enterPending, hash: enterHash, isConfirming: enterConfirming, isSuccess: enterSuccess } = useEnterCircuit();
  const { settle, isPending: settlePending, hash: settleHash, isConfirming: settleConfirming, isSuccess: settleSuccess } = useSettleCircuit();
  const { cancel, isPending: cancelPending, hash: cancelHash, isConfirming: cancelConfirming, isSuccess: cancelSuccess } = useCancelCircuit();
  const { claim, isPending: claimPending, hash: claimHash, isConfirming: claimConfirming, isSuccess: claimSuccess } = useClaimPrize();
  const { refund, isPending: refundPending, hash: refundHash, isConfirming: refundConfirming, isSuccess: refundSuccess } = useClaimRefund();

  const [weight, setWeight] = useState(10);
  const [picks, setPicks] = useState<number[]>([]);
  const [isEncrypting, setIsEncrypting] = useState(false);

  useEffect(() => {
    if (matchData && matchData.length > 0) {
      setPicks((prev) => {
        if (prev.length === matchData.length) return prev;
        return new Array(matchData.length).fill(0);
      });
    }
  }, [matchData]);

  // Monitor enter circuit transaction status
  useEffect(() => {
    if (enterConfirming && enterHash) {
      sonnerToast.loading("Transaction confirming...", { id: "enter-tx" });
    }
    if (enterSuccess && enterHash) {
      sonnerToast.success(
        <div>
          Entry submitted successfully!{" "}
          <a
            href={`https://sepolia.etherscan.io/tx/${enterHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            View on Etherscan
          </a>
        </div>,
        { id: "enter-tx", duration: 5000 }
      );
      refetch();
      entryState.refetch();
    }
  }, [enterConfirming, enterSuccess, enterHash, refetch, entryState]);

  // Monitor settle transaction status
  useEffect(() => {
    if (settleConfirming && settleHash) {
      sonnerToast.loading("Settling circuit...", { id: "settle-tx" });
    }
    if (settleSuccess && settleHash) {
      sonnerToast.success(
        <div>
          Circuit settled!{" "}
          <a
            href={`https://sepolia.etherscan.io/tx/${settleHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            View on Etherscan
          </a>
        </div>,
        { id: "settle-tx", duration: 5000 }
      );
      refetch();
    }
  }, [settleConfirming, settleSuccess, settleHash, refetch]);

  // Monitor cancel transaction status
  useEffect(() => {
    if (cancelConfirming && cancelHash) {
      sonnerToast.loading("Cancelling circuit...", { id: "cancel-tx" });
    }
    if (cancelSuccess && cancelHash) {
      sonnerToast.success(
        <div>
          Circuit cancelled!{" "}
          <a
            href={`https://sepolia.etherscan.io/tx/${cancelHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            View on Etherscan
          </a>
        </div>,
        { id: "cancel-tx", duration: 5000 }
      );
      refetch();
    }
  }, [cancelConfirming, cancelSuccess, cancelHash, refetch]);

  // Monitor claim prize transaction status
  useEffect(() => {
    if (claimConfirming && claimHash) {
      sonnerToast.loading("Claiming prize...", { id: "claim-tx" });
    }
    if (claimSuccess && claimHash) {
      sonnerToast.success(
        <div>
          Prize claimed!{" "}
          <a
            href={`https://sepolia.etherscan.io/tx/${claimHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            View on Etherscan
          </a>
        </div>,
        { id: "claim-tx", duration: 5000 }
      );
      refetch();
      entryState.refetch();
    }
  }, [claimConfirming, claimSuccess, claimHash, refetch, entryState]);

  // Monitor refund transaction status
  useEffect(() => {
    if (refundConfirming && refundHash) {
      sonnerToast.loading("Claiming refund...", { id: "refund-tx" });
    }
    if (refundSuccess && refundHash) {
      sonnerToast.success(
        <div>
          Refund claimed!{" "}
          <a
            href={`https://sepolia.etherscan.io/tx/${refundHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            View on Etherscan
          </a>
        </div>,
        { id: "refund-tx", duration: 5000 }
      );
      refetch();
      entryState.refetch();
    }
  }, [refundConfirming, refundSuccess, refundHash, refetch, entryState]);

  if (!circuitData) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading circuit {circuitId}...
        </div>
      </Card>
    );
  }

  const [
    headline,
    creator,
    entryFee,
    lockTime,
    prizePool,
    cancelled,
    settled,
    pushAll,
    winnerCount,
    matchCount
  ] = circuitData as [
    string,
    string,
    bigint,
    bigint,
    bigint,
    boolean,
    boolean,
    boolean,
    bigint,
    number
  ];

  const matches = (matchData as MatchSummary[] | undefined) ?? [];
  const entryInfo = entryState.data as undefined | [boolean, boolean, number[]];
  const entryExists = entryInfo?.[0] ?? false;
  const entryClaimed = entryInfo?.[1] ?? false;
  const userPicks = entryInfo?.[2] ?? [];

  const canBid = !cancelled && !settled && Date.now() / 1000 < Number(lockTime);
  const canSettle = !cancelled && !settled && Date.now() / 1000 >= Number(lockTime);
  const status = cancelled
    ? "Cancelled"
    : settled
    ? pushAll
      ? "Push (refund)"
      : "Settled"
    : canBid
    ? "Active"
    : "Locked";

  const handleEnter = async () => {
    if (!circuitId || !address) return;
    if (!isConnected) {
      sonnerToast.error("Please connect wallet first");
      return;
    }
    if (picks.length !== matchCount) {
      sonnerToast.error("Please set picks for each match");
      return;
    }

    try {
      if (!isFheReady()) {
        await initializeFhe();
      }
      setIsEncrypting(true);
      const amount = await encryptWeight(BigInt(weight), address);
      setIsEncrypting(false);
      await enter(circuitId, picks, amount.handle, amount.proof, entryFee);
    } catch (error) {
      console.error(error);
      setIsEncrypting(false);
      sonnerToast.error(error instanceof Error ? error.message : "Failed to enter circuit");
    }
  };

  const handleSettle = async () => {
    try {
      await settle(circuitId);
    } catch (error) {
      sonnerToast.error(error instanceof Error ? error.message : "Failed to settle circuit");
    }
  };

  const handleCancel = async () => {
    try {
      await cancel(circuitId);
    } catch (error) {
      sonnerToast.error(error instanceof Error ? error.message : "Failed to cancel circuit");
    }
  };

  const handleClaimPrize = async () => {
    try {
      await claim(circuitId);
    } catch (error) {
      sonnerToast.error(error instanceof Error ? error.message : "Failed to claim prize");
    }
  };

  const handleClaimRefund = async () => {
    try {
      await refund(circuitId);
    } catch (error) {
      sonnerToast.error(error instanceof Error ? error.message : "Failed to claim refund");
    }
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex flex-col gap-1">
        <p className="font-mono text-xs text-muted-foreground">{circuitId}</p>
        <h3 className="text-2xl font-bold">{headline}</h3>
        <p className="text-sm text-muted-foreground">Creator: {creator}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4 text-sm">
        <div>
          <p className="text-muted-foreground text-xs">Entry Fee</p>
          <p className="font-semibold">{formatEther(entryFee)} ETH</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Prize Pool</p>
          <p className="font-semibold">{formatEther(prizePool)} ETH</p>
        </div>
        <div>
          <p className="text-muted-foreground text-xs">Status</p>
          <p className="font-semibold">{status}</p>
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <p className="text-sm font-medium">Matches</p>
        <div className="grid md:grid-cols-2 gap-3">
          {matches.map((match, idx) => (
            <Card key={`${circuitId}-match-${idx}`} className="p-3 space-y-2">
              <p className="font-semibold">{match.label}</p>
              <p className="text-xs text-muted-foreground">
                Picks: Blaze {match.pickCounts[0].toString()} / Echo {match.pickCounts[1].toString()} / Void{" "}
                {match.pickCounts[2].toString()}
              </p>
              <ToggleGroup
                type="single"
                className="grid grid-cols-3"
                value={picks[idx]?.toString() ?? "0"}
                onValueChange={(val) => {
                  const choice = Number(val);
                  if (Number.isNaN(choice)) return;
                  setPicks((prev) => {
                    const clone = [...prev];
                    clone[idx] = choice;
                    return clone;
                  });
                }}
              >
                {outcomes.map((label, value) => (
                  <ToggleGroupItem key={label} value={value.toString()} className="text-xs">
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <Label>Confidence Weight</Label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={100}
            value={weight}
            onChange={(e) => setWeight(parseInt(e.target.value) || 1)}
            className="flex-1"
            disabled={!canBid}
          />
          <Input
            type="number"
            value={weight}
            min={1}
            max={100}
            onChange={(e) => setWeight(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
            className="w-20"
            disabled={!canBid}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={handleEnter} disabled={!canBid || enterPending || isEncrypting}>
          {isEncrypting ? "Encrypting..." : "Enter Circuit"}
        </Button>
        <Button variant="outline" onClick={handleSettle} disabled={!canSettle || settlePending}>
          {settlePending ? "Settling..." : "Settle"}
        </Button>
        <Button variant="outline" onClick={handleCancel} disabled={cancelPending || settled || cancelled}>
          Cancel
        </Button>
        <Button variant="secondary" onClick={handleClaimPrize} disabled={claimPending || !settled || pushAll}>
          Claim Prize
        </Button>
        <Button variant="secondary" onClick={handleClaimRefund} disabled={refundPending || (!cancelled && !pushAll)}>
          Claim Refund
        </Button>
      </div>

      {entryExists && (
        <div className="text-xs text-muted-foreground">
          Your picks: {userPicks.map((choice, idx) => `${matches[idx]?.label || idx}: ${outcomes[choice] || "---"}`).join("; ")}
          <br />
          Claimed: {entryClaimed ? "Yes" : "No"}
        </div>
      )}
    </Card>
  );
};

const Index = () => {
  const navigate = useNavigate();
  const { data: ids } = useCircuitIds();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 pt-24 pb-10">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Prediction Circuits</h1>
              <p className="text-muted-foreground mt-1">
                Join circuits and make encrypted predictions
              </p>
            </div>
            <Button
              onClick={() => navigate("/create")}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Circuit
            </Button>
          </div>

          <div className="grid gap-6">
            {ids && ids.length > 0 ? (
              ids.map((id) => <CircuitCard key={id} circuitId={id} />)
            ) : (
              <Card className="p-6 text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  No circuits available yet.
                </p>
                <Button
                  onClick={() => navigate("/create")}
                  variant="outline"
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  Create Your First Circuit
                </Button>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;
