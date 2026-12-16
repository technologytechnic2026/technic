"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

/** Appears if the page is still loading after `afterMs`, so a skeleton is never a dead end. */
export function LoadingWatchdog({ afterMs = 12_000 }: { afterMs?: number }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), afterMs);
    return () => clearTimeout(t);
  }, [afterMs]);
  if (!slow) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/40 px-4 py-3 text-sm">
      <span className="text-muted-foreground">This is taking longer than expected.</span>
      <Button size="sm" onClick={() => window.location.reload()}>Retry</Button>
      <Button size="sm" variant="outline" asChild>
        <Link href="/dashboard">Go to Dashboard</Link>
      </Button>
    </div>
  );
}
