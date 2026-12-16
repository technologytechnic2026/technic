"use client";

import { useEffect } from "react";

const TIMEOUT_MS = 30_000;

/**
 * Gives every plain GET to our own JSON API a 30s ceiling so a stalled request rejects
 * (and the calling component's error handling runs) instead of leaving a spinner or
 * skeleton on screen forever. Downloads (pdf/export/zip) and caller-supplied signals are untouched.
 */
export function FetchTimeout() {
  useEffect(() => {
    const original = window.fetch;
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
      const path = url.split("?")[0] ?? url;
      const isApi = /^(\/|https?:\/\/[^/]+\/)api\//.test(url);
      const isDownload = /\/(export|pdf|ca-package)(\/|$)/.test(path) && !/[?&]preview=1/.test(url);
      if (method !== "GET" || init?.signal || !isApi || isDownload) return original(input, init);
      return original(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    };
    return () => {
      window.fetch = original;
    };
  }, []);
  return null;
}
