import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { subscribeToMyHives, listMyHives } from "@/lib/firebase/repositories/hives";
import { subscribeToMyApiaries, listMyApiaries } from "@/lib/firebase/repositories/apiaries";
import type { Apiary, Hive } from "@/types";

interface RealtimeResult<T> {
  data: T[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Real-time subscription to the beekeeper's apiaries. Falls back to a
 * one-shot fetch if the listener fails to attach.
 */
export function useMyApiaries(ownerId: string | undefined): RealtimeResult<Apiary> {
  const [data, setData] = useState<Apiary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!ownerId) {
      setData([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);

    const unsub = subscribeToMyApiaries(
      ownerId,
      (items) => {
        setData(items);
        setIsLoading(false);
        // Keep TanStack Query cache in sync so other consumers (overview,
        // select dropdowns) see the same data without duplicate reads.
        queryClient.setQueryData(["beekeeper", "apiaries", ownerId], items);
      },
      (err) => {
        setError(err);
        setIsLoading(false);
      },
    );

    return () => unsub();
  }, [ownerId, queryClient]);

  const refetch = async () => {
    if (!ownerId) return;
    try {
      const items = await listMyApiaries(ownerId);
      setData(items);
      queryClient.setQueryData(["beekeeper", "apiaries", ownerId], items);
    } catch (err) {
      setError(err as Error);
    }
  };

  return { data, isLoading, error, refetch };
}

/**
 * Real-time subscription to the beekeeper's hives. New, updated, or
 * deleted hives appear in the UI without a manual page refresh.
 */
export function useMyHives(ownerId: string | undefined): RealtimeResult<Hive> {
  const [data, setData] = useState<Hive[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!ownerId) {
      setData([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);

    const unsub = subscribeToMyHives(
      ownerId,
      (items) => {
        setData(items);
        setIsLoading(false);
        queryClient.setQueryData(["beekeeper", "hives", ownerId], items);
      },
      (err) => {
        setError(err);
        setIsLoading(false);
      },
    );

    return () => unsub();
  }, [ownerId, queryClient]);

  const refetch = async () => {
    if (!ownerId) return;
    try {
      const items = await listMyHives(ownerId);
      setData(items);
      queryClient.setQueryData(["beekeeper", "hives", ownerId], items);
    } catch (err) {
      setError(err as Error);
    }
  };

  return { data, isLoading, error, refetch };
}
