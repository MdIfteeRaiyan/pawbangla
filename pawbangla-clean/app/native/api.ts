"use client";

import { useCallback, useEffect, useState } from "react";

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string) { super(message); }
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, { credentials: "same-origin", cache: "no-store", ...options });
  const data = await response.json().catch(() => null) as (T & { error?: string; code?: string }) | null;
  if (!response.ok) throw new ApiError(data?.error || "The request could not be completed.", response.status, data?.code);
  if (data === null) throw new ApiError("The server returned an unreadable response.", 502);
  return data;
}

type Remote<T> = { state: "loading" | "success" | "error"; data: T | null; error: string; status: number; retry: () => void };
export function useRemote<T>(path: string): Remote<T> {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<Omit<Remote<T>, "retry">>({ state: "loading", data: null, error: "", status: 0 });
  useEffect(() => {
    const controller = new AbortController();
    apiRequest<T>(path, { signal: controller.signal }).then(data => {
      if (!controller.signal.aborted) setResult({ state: "success", data, error: "", status: 200 });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ state: "error", data: null, error: error instanceof Error ? error.message : "The service is unavailable.", status: error instanceof ApiError ? error.status : 0 });
    });
    return () => controller.abort();
  }, [path, revision]);
  return { ...result, retry: useCallback(() => { setResult({ state: "loading", data: null, error: "", status: 0 }); setRevision(value => value + 1); }, []) };
}
