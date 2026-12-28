import crypto from "node:crypto";
import type { PlanTierKey, TierPlanBundle } from "@/lib/billing-plans";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AiChatReply {
  reply: string;
  suggestHumanHandoff: boolean;
  quickLinks?: Array<{ label: string; href: string }>;
}

export function generateTicketNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 9999);
  return `AG-${year}-${suffix}`;
}

const HUMAN_INTENT_PATTERN =
  /\b(human|real person|live agent|support agent|talk to someone|speak to someone|speak with|representative|escalate|open a ticket|create a ticket|support ticket|contact support|help desk|customer service)\b/i;

export function wantsHumanAgent(text: string): boolean {
  return HUMAN_INTENT_PATTERN.test(text);
}

function buildSystemPrompt(tiers: Record<PlanTierKey, TierPlanBundle>): string {
  return `You are AccessGuard AI, the official, deeply trained security & product assistant for AccessGuard (Domain & Admin Console Login Security).

CORE PRODUCT FACTS:
- AccessGuard monitors login activity on protected Admin Consoles in real time, catching unrecognized IP addresses, foreign countries, impossible-travel geo-velocity (e.g., logging in from two continents minutes apart), Tor exit nodes, VPN/cloud ASNs, and unfamiliar devices.
- Onboarding flow: Sign up (/signup) -> verify 6-digit email verification code -> open Command Overview (/dashboard) -> add your Admin Consoles (/dashboard/consoles) -> generate an isolated ag_live_... API key (/dashboard/api-keys) -> send login telemetry via a single REST POST request to /api/ingest/login (or https://api.yourdomain.com/v1/ingest/login) with header "x-api-key: ag_live_...".
- Server-side IP Geolocation is automatic: send only accountEmail, ipAddress, and device; AccessGuard resolves city, country, countryCode, and ISP automatically.
- Anomaly Sensitivity Profiles: Balanced (new countries & impossible travel), Strict (new IPs, cities, and devices), Paranoid (1.3x weight on every baseline deviation).
- Live Subscription Plans (Monthly & Discounted Yearly):
  * Starter (1 Admin Console slot): $${tiers.starter.monthly.amount}/mo or $${tiers.starter.yearly.amount}/yr (${tiers.starter.yearly.savingsBadge || "annual billing"})
  * Pro — Most Popular (2 Admin Console slots): $${tiers.pro.monthly.amount}/mo or $${tiers.pro.yearly.amount}/yr (${tiers.pro.yearly.savingsBadge || "annual billing"})
  * Business (4 Admin Console slots): $${tiers.business.monthly.amount}/mo or $${tiers.business.yearly.amount}/yr (${tiers.business.yearly.savingsBadge || "annual billing"})
  * Enterprise (6 Admin Console slots): $${tiers.enterprise.monthly.amount}/mo or $${tiers.enterprise.yearly.amount}/yr (${tiers.enterprise.yearly.savingsBadge || "annual billing"})
  * Extra Admin Console Slots can be added anytime for $19/mo each, deducted together with the subscription on the next due date.
- Billing & Cards: Cards are vaulted over 256-bit TLS in a PCI-DSS Level 1 card vault. Auto-renewal can be paused or resumed anytime in Payment Methods (/dashboard/payment-methods). Invoices can be downloaded as CSV or printed to PDF in Invoices & Billing (/dashboard/invoices).
- Account Security: Two-Factor Authentication (2FA via Google Authenticator, Authy, or 1Password) and Login Email Alerts (IP, location, device on every sign-in) are configurable in Account Settings (/dashboard/settings). Password resets are at /forgot-password.
- Support Tickets: Logged-in users can create and track tickets in /dashboard/support, or request a human engineer directly inside this chat.

STRICT RULES:
1. NEVER mention MongoDB or PayPal.
2. Be concise, accurate, friendly, and professional (2-4 short paragraphs or crisp bullets).
3. If the user asks to speak to a human or has an account-specific issue requiring manual intervention, offer to connect them to a human security engineer right away.`;
}

async function tryExternalLlm(
  messages: ChatTurn[],
  systemPrompt: string
): Promise<string | null> {
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
          temperature: 0.3,
          max_tokens: 450,
          messages: [
            { role: "system", content: systemPrompt },
            ...messages.slice(-10),
          ],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    } catch {
      // Fall through to built-in trained engine
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: messages.slice(-10).map((m) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.content }],
            })),
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text =
          data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
        if (text) return text;
      }
    } catch {
      // Fall through to built-in trained engine
    }
  }

  return null;
}

function runTrainedKnowledgeEngine(
  query: string,
  tiers: Record<PlanTierKey, TierPlanBundle>,
  isAuthenticated: boolean
): AiChatReply {
  const q = query.toLowerCase();

  // 1. Explicit Human Handoff Request
  if (wantsHumanAgent(q)) {
    return {
      reply:
        "I'd be happy to connect you with a human security engineer right away. Click **Connect to a Human** below to open a priority support ticket—your chat context will be attached automatically so you don't have to repeat yourself.",
      suggestHumanHandoff: true,
      quickLinks: isAuthenticated
        ? [{ label: "Open Support Tickets", href: "/dashboard/support" }]
        : undefined,
    };
  }

  // 2. Greeting
  if (/^(hi|hello|hey|good morning|good afternoon|good evening|yo)\b/.test(q.trim())) {
    return {
      reply:
        "Hello! I'm **AccessGuard AI**, trained on everything across AccessGuard's login anomaly engine, API key integration, 2FA, billing, and security console.\n\nAsk me anything—or click **Talk to Human** anytime if you'd prefer a live security engineer.",
      suggestHumanHandoff: false,
      quickLinks: [
        { label: "View Pricing", href: "/pricing" },
        { label: "Read Docs", href: "/docs" },
      ],
    };
  }

  // 3. Pricing / Plans / Billing / Yearly Discount
  if (
    /\b(price|pricing|cost|plan|plans|subscription|monthly|yearly|annual|discount|starter|pro|enterprise|upgrade|pay)\b/.test(
      q
    )
  ) {
    return {
      reply:
        `AccessGuard offers four subscription plans with Monthly and discounted Yearly billing:\n\n` +
        `• **Starter (1 Slot)**: $${tiers.starter.monthly.amount}/mo or $${tiers.starter.yearly.amount}/yr${tiers.starter.yearly.savingsBadge ? ` (${tiers.starter.yearly.savingsBadge})` : ""}\n` +
        `• **Pro — Most Popular (2 Slots)**: $${tiers.pro.monthly.amount}/mo or $${tiers.pro.yearly.amount}/yr${tiers.pro.yearly.savingsBadge ? ` (${tiers.pro.yearly.savingsBadge})` : ""}\n` +
        `• **Business (4 Slots)**: $${tiers.business.monthly.amount}/mo or $${tiers.business.yearly.amount}/yr${tiers.business.yearly.savingsBadge ? ` (${tiers.business.yearly.savingsBadge})` : ""}\n` +
        `• **Enterprise (6 Slots)**: $${tiers.enterprise.monthly.amount}/mo or $${tiers.enterprise.yearly.amount}/yr${tiers.enterprise.yearly.savingsBadge ? ` (${tiers.enterprise.yearly.savingsBadge})` : ""}\n\n` +
        `Need even more capacity? Add extra Admin Console slots anytime for **$19/mo per slot**, billed together with your subscription on your next due date.`,
      suggestHumanHandoff: false,
      quickLinks: [
        { label: "Compare Plans", href: "/pricing" },
        ...(isAuthenticated
          ? [{ label: "Payment Methods", href: "/dashboard/payment-methods" }]
          : [{ label: "Create Account", href: "/signup" }]),
      ],
    };
  }

  // 4. API Keys / Integration / Webhook / Code / Ingest
  if (
    /\b(api|api key|key|rotate|webhook|integrate|integration|ingest|endpoint|snippet|code|curl|nextjs|express|python|php|sdk)\b/.test(
      q
    )
  ) {
    return {
      reply:
        "Integrating AccessGuard takes a single server-side HTTP POST request whenever a user signs into your app—no bloated client SDK required:\n\n" +
        "1. Add your Admin Console in **Admin Consoles** (`/dashboard/consoles`).\n" +
        "2. Generate your isolated `ag_live_...` key in **API Keys** (`/dashboard/api-keys`).\n" +
        "3. Send `POST /api/ingest/login` with header `x-api-key: ag_live_...` and JSON `{ accountEmail, ipAddress, device }`.\n\n" +
        "AccessGuard automatically resolves the city, country, and ISP from `ipAddress`, scores the login for anomalies, and returns `{ riskScore, severity, isAnomalous, reasons }`. You can test it live in our **Docs Live API Tester**!",
      suggestHumanHandoff: false,
      quickLinks: [
        { label: "API Docs & Live Tester", href: "/docs#live-tester" },
        ...(isAuthenticated
          ? [{ label: "Manage API Keys", href: "/dashboard/api-keys" }]
          : []),
      ],
    };
  }

  // 5. 2FA / Two-Factor Authentication / Authenticator / Account Settings
  if (
    /\b(2fa|two[- ]?factor|authenticator|totp|qr|otp|account settings|password|login email|email alert)\b/.test(
      q
    )
  ) {
    return {
      reply:
        "You can manage all account security controls inside **Account Settings** (`/dashboard/settings`):\n\n" +
        "• **Two-Factor Authentication (2FA)**: Click **Enable 2FA**, scan the QR code with Google Authenticator, Authy, or 1Password (or copy the manual setup key), and enter the 6-digit code to activate.\n" +
        "• **Login Email Alerts**: Enabled by default—sends an instant security email with IP address, resolved location, and device on every sign-in.\n" +
        "• **Password Management**: Update your password anytime in Account Settings, or reset a forgotten password at `/forgot-password`.",
      suggestHumanHandoff: false,
      quickLinks: isAuthenticated
        ? [{ label: "Open Account Settings", href: "/dashboard/settings" }]
        : [{ label: "Forgot Password", href: "/forgot-password" }],
    };
  }

  // 6. Email Verification / Signup / Login issues
  if (
    /\b(verify|verification|code|signup|sign up|register|can't login|cannot login|locked out)\b/.test(
      q
    )
  ) {
    return {
      reply:
        "New AccessGuard accounts require email verification before signing in:\n\n" +
        "1. After signing up at `/signup`, we email a **6-digit verification code** (valid for 15 minutes).\n" +
        "2. Enter the 6-digit code to activate your account and sign straight into your dashboard.\n" +
        "3. If your code expired or didn't arrive, click **Resend Code** on the verification screen (or try signing in at `/login` to trigger the inline verification step).",
      suggestHumanHandoff: false,
      quickLinks: [
        { label: "Sign Up", href: "/signup" },
        { label: "Sign In", href: "/login" },
      ],
    };
  }

  // 7. Anomaly Detection / Impossible Travel / Risk Score / Sensitivity
  if (
    /\b(anomal|impossible travel|risk|score|severity|tor|vpn|foreign|ip|location|geo|sensitivity|paranoid|strict|balanced|triage|revoke)\b/.test(
      q
    )
  ) {
    return {
      reply:
        "AccessGuard's real-time anomaly engine evaluates every login across multiple signals:\n\n" +
        "• **Impossible Travel**: Flags logins from a different country within a physically impossible time window.\n" +
        "• **Unrecognized IP & Location**: Compares each login against that user's historical IP, city, country, and ISP baseline.\n" +
        "• **Device Fingerprinting & Risky ASNs**: Detects unfamiliar OS/browser combinations, Tor exit nodes, and datacenter proxies.\n" +
        "• **Sensitivity Profiles**: Choose **Balanced**, **Strict**, or **Paranoid** per Admin Console, and triage alerts with **Mark Safe** or **Flag & Revoke** on the **Login Anomaly Feed** (`/dashboard/anomalies`).",
      suggestHumanHandoff: false,
      quickLinks: isAuthenticated
        ? [{ label: "Login Anomaly Feed", href: "/dashboard/anomalies" }]
        : [{ label: "Explore Platform", href: "/platform" }],
    };
  }

  // 8. Payment Methods / Cards / Invoices / Auto-Renew / Refund
  if (
    /\b(card|credit card|debit|payment method|invoice|receipt|pdf|csv|auto[- ]?renew|cancel|refund)\b/.test(
      q
    )
  ) {
    return {
      reply:
        "Here's how billing and cards work in AccessGuard:\n\n" +
        "• **Saved Cards**: Add, remove, or set a default credit/debit card anytime in **Payment Methods** (`/dashboard/payment-methods`). All cards are secured in a PCI-DSS Level 1 encrypted vault.\n" +
        "• **Auto-Renewal**: Active subscriptions renew automatically at the end of each cycle—you can pause or resume auto-renew with one click.\n" +
        "• **Invoices**: View, export CSV, or print PDF receipts for every billing cycle in **Invoices & Billing** (`/dashboard/invoices`).",
      suggestHumanHandoff: false,
      quickLinks: isAuthenticated
        ? [
            { label: "Payment Methods", href: "/dashboard/payment-methods" },
            { label: "Invoices & Billing", href: "/dashboard/invoices" },
          ]
        : [{ label: "View Pricing", href: "/pricing" }],
    };
  }

  // 9. Privacy Policy / Terms & Conditions
  if (/\b(privacy|terms|gdpr|legal|compliance|policy|data retention)\b/.test(q)) {
    return {
      reply:
        "AccessGuard encrypts all traffic over 256-bit TLS, hashes credentials, never sells customer data, and retains login telemetry strictly according to your plan. You can review our full legal documentation anytime:",
      suggestHumanHandoff: false,
      quickLinks: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms & Conditions", href: "/terms" },
      ],
    };
  }

  // 10. Default helpful fallback with human handoff option
  return {
    reply:
      "I can help you with **AccessGuard** setup, Admin Console API keys, webhook integration, anomaly risk scoring, 2FA & Account Settings, pricing plans, or invoices.\n\nCould you share a bit more detail about what you're looking for—or click **Talk to Human** below to create a support ticket with our engineering team?",
    suggestHumanHandoff: true,
    quickLinks: [
      { label: "Documentation", href: "/docs" },
      { label: "Pricing", href: "/pricing" },
    ],
  };
}

export async function generateAiSupportReply(params: {
  messages: ChatTurn[];
  tiers: Record<PlanTierKey, TierPlanBundle>;
  isAuthenticated: boolean;
}): Promise<AiChatReply> {
  const latestUserMsg =
    [...params.messages].reverse().find((m) => m.role === "user")?.content ||
    "";

  if (wantsHumanAgent(latestUserMsg)) {
    return runTrainedKnowledgeEngine(
      latestUserMsg,
      params.tiers,
      params.isAuthenticated
    );
  }

  const systemPrompt = buildSystemPrompt(params.tiers);
  const llmReply = await tryExternalLlm(params.messages, systemPrompt);

  if (llmReply) {
    return {
      reply: llmReply,
      suggestHumanHandoff: wantsHumanAgent(llmReply),
    };
  }

  return runTrainedKnowledgeEngine(
    latestUserMsg,
    params.tiers,
    params.isAuthenticated
  );
}
