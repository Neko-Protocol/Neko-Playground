import { useCallback, useState } from "react";
import { lendingService } from "@/lib/services/lending.service";

export type QueuedReserveStatus = "none" | "locked" | "ready";

export interface QueuedReserveChange {
  asset: string;
  unlockTime: number;
  status: QueuedReserveStatus;
}

export function getQueuedReserveStatus(
  unlockTime: number | null | undefined,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): QueuedReserveStatus {
  if (!unlockTime) return "none";
  return nowSeconds >= unlockTime ? "ready" : "locked";
}

export function useQueuedReserveParams(walletAddress: string, contractId?: string) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyQueued = useCallback(
    async (asset: string) => {
      setSubmitting(true);
      setError(null);
      try {
        const res = await lendingService.applyQueuedReserveParams(
          asset,
          walletAddress,
          contractId
        );
        if (res.error) setError(res.error);
        return res;
      } finally {
        setSubmitting(false);
      }
    },
    [walletAddress, contractId]
  );

  const cancelQueued = useCallback(
    async (asset: string) => {
      setSubmitting(true);
      setError(null);
      try {
        const res = await lendingService.cancelQueuedReserveParams(
          asset,
          walletAddress,
          contractId
        );
        if (res.error) setError(res.error);
        return res;
      } finally {
        setSubmitting(false);
      }
    },
    [walletAddress, contractId]
  );

  return { submitting, error, applyQueued, cancelQueued };
}
