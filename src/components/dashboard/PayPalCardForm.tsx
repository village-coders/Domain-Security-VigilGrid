"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Lock,
  Loader2,
  AlertCircle,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import type {
  PaymentMethodItem,
  SubscriptionInfo,
} from "@/types/dashboard";

declare global {
  interface Window {
    paypal?: {
      CardFields?: (config: Record<string, unknown>) => {
        isEligible: () => boolean;
        NameField: (opts?: Record<string, unknown>) => {
          render: (el: HTMLElement) => Promise<void>;
        };
        NumberField: (opts?: Record<string, unknown>) => {
          render: (el: HTMLElement) => Promise<void>;
        };
        ExpiryField: (opts?: Record<string, unknown>) => {
          render: (el: HTMLElement) => Promise<void>;
        };
        CVVField: (opts?: Record<string, unknown>) => {
          render: (el: HTMLElement) => Promise<void>;
        };
        submit: () => Promise<void>;
      };
    };
  }
}

interface PayPalCardFormProps {
  mode: "subscribe" | "vault_only";
  planTier?: "starter" | "pro" | "business" | "enterprise";
  billingCycle?: "monthly" | "yearly";
  submitLabel: string;
  onSuccess: (result: {
    subscription?: SubscriptionInfo | null;
    paymentMethod?: PaymentMethodItem | null;
  }) => void;
}

function CardFormSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading secure card form">
      <div className="space-y-2">
        <div className="h-3 w-28 rounded bg-slate-200" />
        <div className="h-11 w-full rounded-xl bg-slate-100 border border-slate-200" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-24 rounded bg-slate-200" />
        <div className="h-11 w-full rounded-xl bg-slate-100 border border-slate-200" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <div className="h-3 w-20 rounded bg-slate-200" />
          <div className="h-11 w-full rounded-xl bg-slate-100 border border-slate-200" />
        </div>
        <div className="space-y-2">
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="h-11 w-full rounded-xl bg-slate-100 border border-slate-200" />
        </div>
      </div>
      <div className="h-11 w-full rounded-xl bg-slate-200 mt-2" />
      <div className="h-3 w-56 rounded bg-slate-100 mx-auto" />
    </div>
  );
}

export function PayPalCardForm({
  mode,
  planTier = "pro",
  billingCycle = "monthly",
  submitLabel,
  onSuccess,
}: PayPalCardFormProps) {
  const nameRef = useRef<HTMLDivElement | null>(null);
  const numberRef = useRef<HTMLDivElement | null>(null);
  const expiryRef = useRef<HTMLDivElement | null>(null);
  const cvvRef = useRef<HTMLDivElement | null>(null);
  const cardFieldsRef = useRef<{ submit: () => Promise<void> } | null>(null);

  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const planTierRef = useRef(planTier);
  planTierRef.current = planTier;
  const billingCycleRef = useRef(billingCycle);
  billingCycleRef.current = billingCycle;
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  useEffect(() => {
    let cancelled = false;

    async function initCardFields() {
      setReady(false);
      setError(null);

      try {
        const tokenRes = await fetch("/api/paypal/client-token", {
          cache: "no-store",
        });
        const tokenData = await tokenRes.json();
        if (!tokenRes.ok || !tokenData.clientId || !tokenData.userIdToken) {
          throw new Error(
            "Unable to initialize secure card session. Please try again."
          );
        }

        if (cancelled) return;

        const existingScript = document.getElementById("ag-card-sdk");
        if (existingScript) {
          existingScript.remove();
          delete window.paypal;
        }

        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.id = "ag-card-sdk";
          script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
            tokenData.clientId
          )}&components=card-fields&currency=USD&intent=capture`;
          script.setAttribute("data-user-id-token", tokenData.userIdToken);
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () =>
            reject(new Error("Failed to load secure card form."));
          document.head.appendChild(script);
        });

        if (cancelled) return;

        if (!window.paypal?.CardFields) {
          throw new Error(
            "Card processing is temporarily unavailable. Please try again shortly."
          );
        }

        const style = {
          input: {
            "font-size": "14px",
            "font-family": "Arial, Helvetica, sans-serif",
            "font-weight": "500",
            color: "#0b0f17",
            background: "#ffffff",
            border: "1px solid #cbd5e1",
            "border-radius": "10px",
            padding: "12px 14px",
            "box-shadow": "0 1px 2px rgba(15, 23, 42, 0.04)",
          },
          "input:focus": {
            border: "1px solid #0b0f17",
            "box-shadow": "0 0 0 3px rgba(16, 185, 129, 0.16)",
            outline: "none",
          },
          ".invalid": {
            color: "#dc2626",
            border: "1px solid #ef4444",
          },
          ".valid": {
            color: "#0b0f17",
          },
          "::placeholder": {
            color: "#94a3b8",
          },
        };

        const config: Record<string, unknown> = {
          style,
          onError: () => {
            setError(
              "Card validation failed. Please check your card number, expiry, and CVV."
            );
            setSubmitting(false);
          },
        };

        if (mode === "vault_only") {
          config.createVaultSetupToken = async () => {
            const res = await fetch("/api/payment-methods/setup-token", {
              method: "POST",
            });
            const data = await res.json();
            if (!res.ok || !data.id) {
              throw new Error("Could not initialize card vaulting.");
            }
            return data.id;
          };

          config.onApprove = async (data: { vaultSetupToken?: string }) => {
            const res = await fetch("/api/payment-methods/save", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ vaultSetupToken: data.vaultSetupToken }),
            });
            const saved = await res.json();
            if (!res.ok) {
              throw new Error(saved.error || "Failed to save card.");
            }
            setSubmitting(false);
            onSuccessRef.current({ paymentMethod: saved.paymentMethod });
          };
        } else {
          config.createOrder = async () => {
            const res = await fetch("/api/subscriptions/create-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                planTier: planTierRef.current,
                billingCycle: billingCycleRef.current,
              }),
            });
            const data = await res.json();
            if (!res.ok || !data.id) {
              throw new Error("Could not start checkout session.");
            }
            return data.id;
          };

          config.onApprove = async (data: { orderID?: string }) => {
            const res = await fetch("/api/subscriptions/capture", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.orderID,
                planTier: planTierRef.current,
                billingCycle: billingCycleRef.current,
              }),
            });
            const captured = await res.json();
            if (!res.ok) {
              throw new Error(
                captured.error || "Payment could not be completed. Please try again."
              );
            }
            setSubmitting(false);
            onSuccessRef.current({
              subscription: captured.subscription,
              paymentMethod: captured.paymentMethod,
            });
          };
        }

        const cardFields = window.paypal.CardFields(config);
        if (!cardFields.isEligible()) {
          throw new Error(
            "Card entry is currently unavailable for this account configuration."
          );
        }

        if (nameRef.current) nameRef.current.innerHTML = "";
        if (numberRef.current) numberRef.current.innerHTML = "";
        if (expiryRef.current) expiryRef.current.innerHTML = "";
        if (cvvRef.current) cvvRef.current.innerHTML = "";

        if (nameRef.current) {
          await cardFields
            .NameField({ placeholder: "Cardholder Full Name" })
            .render(nameRef.current);
        }
        if (numberRef.current) {
          await cardFields
            .NumberField({ placeholder: "Card Number" })
            .render(numberRef.current);
        }
        if (expiryRef.current) {
          await cardFields
            .ExpiryField({ placeholder: "MM / YY" })
            .render(expiryRef.current);
        }
        if (cvvRef.current) {
          await cardFields
            .CVVField({ placeholder: "CVV" })
            .render(cvvRef.current);
        }

        if (!cancelled) {
          cardFieldsRef.current = cardFields;
          setReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load secure card form."
          );
        }
      }
    }

    initCardFields();

    return () => {
      cancelled = true;
    };
  }, [mode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!cardFieldsRef.current || submitting) return;

    setError(null);
    setSubmitting(true);

    try {
      await cardFieldsRef.current.submit();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Card submission failed. Please verify your card details."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="relative">
      {error && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 leading-relaxed">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Full Form Skeleton while card fields initialize */}
      {!ready && !error && <CardFormSkeleton />}

      {/* Actual hosted fields stay mounted invisibly while initializing, then reveal cleanly */}
      <form
        onSubmit={handleSubmit}
        className={
          ready
            ? "space-y-4 transition-opacity duration-200 opacity-100"
            : "absolute inset-0 opacity-0 pointer-events-none overflow-hidden h-0"
        }
      >
        {/* Accepted Card Networks Strip */}
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            Card Details
          </span>
          <div className="flex items-center gap-1.5">
            {["VISA", "MC", "AMEX", "DISC"].map((brand) => (
              <span
                key={brand}
                className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] font-mono font-bold tracking-wider text-slate-600 shadow-2xs"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="space-y-1">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 px-0.5">
              Cardholder Name
            </label>
            <div ref={nameRef} className="w-full min-h-[50px]" />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 px-0.5">
              Card Number
            </label>
            <div ref={numberRef} className="w-full min-h-[50px]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 px-0.5">
                Expiration
              </label>
              <div ref={expiryRef} className="w-full min-h-[50px]" />
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 px-0.5">
                Security Code (CVV)
              </label>
              <div ref={cvvRef} className="w-full min-h-[50px]" />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={!ready || submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b0f17] px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-[0.14em] text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4 text-[#c8ff2e]" />
              {submitLabel}
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-500 pt-0.5">
          <Lock className="w-3 h-3 text-emerald-700" />
          256-bit TLS encrypted · PCI-DSS Level 1 card vault
        </div>
      </form>
    </div>
  );
}
