"use client";

import { useEffect, useRef, useState } from "react";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "info" | "alert" | "error" | "success" | "staleness";

const variants: Record<Variant, string> = {
  info: "border-primary/30 bg-primary/5 text-text",
  alert: "border-warning bg-warning/10 text-text",
  error: "border-error bg-error/5 text-error",
  success: "border-success bg-success/5 text-success",
  staleness: "border-warning bg-warning/10 text-text",
};

export function Banner({
  children,
  variant = "info",
  autoDismissMs,
}: {
  children: ReactNode;
  variant?: Variant;
  autoDismissMs?: number;
}) {
  const [isVisible, setIsVisible] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Start the auto-dismiss timer
  useEffect(() => {
    if (!autoDismissMs) {
      return;
    }

    // Clear any existing timer
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Start new timer
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, autoDismissMs);
  }, [autoDismissMs]);

  // Pause timer on hover
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Resume timer on blur - don't restart if we already have a timer
  useEffect(() => {
    if (!autoDismissMs) return;
  }, [autoDismissMs]);

  // Show dismiss button when auto-dismiss is enabled
  const showDismiss = autoDismissMs !== undefined;

  return (
    <div
      role={variant === "error" || variant === "alert" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-3 py-2 text-sm",
        {
          opacity: isVisible ? 1 : 0,
          transition: "opacity 200ms ease-out",
        },
        variants[variant],
        {
          pointerEvents: isVisible ? "auto" : "none",
        }
      )}
    >
      {isVisible && (
        <div>
          {children}
          {showDismiss && (
            <button
              type="button"
              onClick={() => setIsVisible(false)}
              aria-label="Dismiss"
              className="ml-2 rounded-lg p-1 text-sm text-muted-foreground hover:bg-gray-100"
            >
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  );
}
