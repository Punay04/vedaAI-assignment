"use client";
import { useEffect, useState, useCallback } from "react";
import { fetchAssignments as apiFetch } from "@/lib/api";
import useAssignmentStore from "@/store/useAssignmentStore";

export function useAssignments() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { assignments, setAssignments } = useAssignmentStore();

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch();
      setAssignments(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch assignments");
    } finally {
      setLoading(false);
    }
  }, [setAssignments]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void refetch();
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [refetch]);

  return { assignments, loading, error, refetch };
}
