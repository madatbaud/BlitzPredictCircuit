import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { toast } from "@/hooks/use-toast";
import { BLITZ_CONTRACT_ADDRESS, BLITZ_CONTRACT_ABI } from "@/config/contracts";

const contractConfig = {
  address: BLITZ_CONTRACT_ADDRESS,
  abi: BLITZ_CONTRACT_ABI
} as const;

export const useCircuitIds = () =>
  useReadContract({
    ...contractConfig,
    functionName: "listReplicaCircuitIds"
  });

export const useCircuitInfo = (circuitId?: string) => {
  const enabled = Boolean(circuitId);
  return useReadContract({
    ...contractConfig,
    functionName: "getReplicaCircuit",
    args: enabled ? [circuitId as string] : undefined,
    query: { enabled }
  });
};

export const useCircuitMatches = (circuitId?: string) => {
  const enabled = Boolean(circuitId);
  return useReadContract({
    ...contractConfig,
    functionName: "getReplicaMatchSummaries",
    args: enabled ? [circuitId as string] : undefined,
    query: { enabled }
  });
};

export const useCircuitEntry = (circuitId?: string, player?: `0x${string}`) => {
  const enabled = Boolean(circuitId && player);
  return useReadContract({
    ...contractConfig,
    functionName: "getReplicaEntry",
    args: enabled ? [circuitId as string, player as `0x${string}`] : undefined,
    query: { enabled }
  });
};

const useTx = () => {
  const { writeContract, data: hash, error, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
    query: { enabled: !!hash }
  });
  return { writeContract, hash, error, isPending, isConfirming, isSuccess };
};

export const useCreateCircuit = () => {
  const tx = useTx();
  const createCircuit = async (
    circuitId: string,
    headline: string,
    entryFeeWei: bigint,
    durationSeconds: bigint,
    matchLabels: string[]
  ) => {
    try {
      tx.writeContract({
        ...contractConfig,
        functionName: "createReplicaCircuit",
        args: [circuitId, headline, entryFeeWei, durationSeconds, matchLabels]
      });
    } catch (error) {
      console.error(error);
      toast.error("创建赛道失败");
      throw error;
    }
  };
  return { createCircuit, ...tx };
};

export const useEnterCircuit = () => {
  const tx = useTx();
  const enter = async (
    circuitId: string,
    picks: number[],
    handle: `0x${string}`,
    proof: `0x${string}`,
    entryFeeWei: bigint
  ) => {
    try {
      tx.writeContract({
        ...contractConfig,
        functionName: "enterReplicaCircuit",
        args: [circuitId, picks, handle, proof],
        value: entryFeeWei
      });
    } catch (error) {
      console.error(error);
      toast.error("提交投注失败");
      throw error;
    }
  };
  return { enter, ...tx };
};

export const useSettleCircuit = () => {
  const tx = useTx();
  const settle = async (circuitId: string) => {
    try {
      tx.writeContract({
        ...contractConfig,
        functionName: "settleReplicaCircuit",
        args: [circuitId]
      });
    } catch (error) {
      console.error(error);
      toast.error("结算失败");
      throw error;
    }
  };
  return { settle, ...tx };
};

export const useCancelCircuit = () => {
  const tx = useTx();
  const cancel = async (circuitId: string) => {
    try {
      tx.writeContract({
        ...contractConfig,
        functionName: "cancelReplicaCircuit",
        args: [circuitId]
      });
    } catch (error) {
      console.error(error);
      toast.error("取消失败");
      throw error;
    }
  };
  return { cancel, ...tx };
};

export const useClaimPrize = () => {
  const tx = useTx();
  const claim = async (circuitId: string) => {
    try {
      tx.writeContract({
        ...contractConfig,
        functionName: "claimReplicaPrize",
        args: [circuitId]
      });
    } catch (error) {
      console.error(error);
      toast.error("领奖失败");
      throw error;
    }
  };
  return { claim, ...tx };
};

export const useClaimRefund = () => {
  const tx = useTx();
  const refund = async (circuitId: string) => {
    try {
      tx.writeContract({
        ...contractConfig,
        functionName: "claimReplicaRefund",
        args: [circuitId]
      });
    } catch (error) {
      console.error(error);
      toast.error("退款失败");
      throw error;
    }
  };
  return { refund, ...tx };
};
