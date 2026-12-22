"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyEmailButtonProps {
  email: string;
}

export function CopyEmailButton({ email }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback: open mailto if clipboard API is unavailable
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${email}`}
      className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card-subtle)] px-4 py-2 text-sm font-medium text-[var(--fg)] transition-colors hover:border-[var(--border-hover)] cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          Copied
        </>
      ) : (
        <>
          <Copy className="h-4 w-4 text-[var(--fg-muted)]" aria-hidden="true" />
          Copy email
        </>
      )}
    </button>
  );
}
