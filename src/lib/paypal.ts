import crypto from "crypto";

function getPayPalConfig() {
  const mode =
    (process.env.PAYPAL_MODE || "live").toLowerCase() === "sandbox"
      ? "sandbox"
      : "live";
  const clientId = process.env.PAYPAL_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET?.trim() || "";
  const webhookId = process.env.PAYPAL_WEBHOOK_ID?.trim() || "";

  if (!clientId || !clientSecret) {
    throw new Error(
      "PayPal credentials (PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET) are not configured."
    );
  }

  const baseUrl =
    mode === "sandbox"
      ? "https://api-m.sandbox.paypal.com"
      : "https://api-m.paypal.com";

  return { mode, clientId, clientSecret, webhookId, baseUrl };
}

interface TokenCache {
  accessToken: string;
  expiresAt: number;
}

let cachedToken: TokenCache | null = null;

export function getPayPalPublicConfig() {
  const { mode, clientId } = getPayPalConfig();
  return { mode, clientId };
}

export async function getPayPalAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.accessToken;
  }

  const { clientId, clientSecret, baseUrl } = getPayPalConfig();
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(
      `PayPal OAuth failed (${res.status}): ${data.error_description || data.error || "unknown error"}`
    );
  }

  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in || 3000) * 1000,
  };

  return cachedToken.accessToken;
}

/**
 * Generates a short-lived user ID token required by PayPal JS SDK Card Fields
 * (`data-user-id-token`) to securely vault credit/debit cards.
 */
export async function getPayPalUserIdToken(
  paypalCustomerId?: string
): Promise<string> {
  const { clientId, clientSecret, baseUrl } = getPayPalConfig();
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const params = new URLSearchParams({
    grant_type: "client_credentials",
    response_type: "id_token",
  });
  if (paypalCustomerId) {
    params.set("target_customer_id", paypalCustomerId);
  }

  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data.id_token) {
    throw new Error(
      `PayPal ID token failed (${res.status}): ${data.error_description || data.error || "unknown error"}`
    );
  }

  return data.id_token as string;
}

/**
 * Creates a PayPal Vault Setup Token so a user can save a card
 * WITHOUT making an immediate purchase.
 */
export async function createVaultSetupToken(paypalCustomerId?: string) {
  const { baseUrl } = getPayPalConfig();
  const accessToken = await getPayPalAccessToken();

  const payload: Record<string, unknown> = {
    payment_source: {
      card: {
        verification_method: "SCA_WHEN_REQUIRED",
      },
    },
  };

  if (paypalCustomerId) {
    payload.customer = { id: paypalCustomerId };
  }

  const res = await fetch(`${baseUrl}/v3/vault/setup-tokens`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": crypto.randomUUID(),
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data.message || data.details?.[0]?.description || "Failed to create PayPal setup token."
    );
  }
  return data as { id: string; status: string };
}

/**
 * Exchanges an approved Vault Setup Token for a permanent PayPal Payment Token.
 */
export async function createVaultPaymentToken(setupTokenId: string) {
  const { baseUrl } = getPayPalConfig();
  const accessToken = await getPayPalAccessToken();

  const res = await fetch(`${baseUrl}/v3/vault/payment-tokens`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": crypto.randomUUID(),
    },
    body: JSON.stringify({
      payment_source: {
        token: {
          id: setupTokenId,
          type: "SETUP_TOKEN",
        },
      },
    }),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data.id) {
    throw new Error(
      data.message || data.details?.[0]?.description || "Failed to save card with PayPal Vault."
    );
  }

  const card = data.payment_source?.card || {};
  return {
    vaultTokenId: data.id as string,
    paypalCustomerId: (data.customer?.id as string) || "",
    brand: (card.brand as string) || "CARD",
    last4: (card.last_digits as string) || "0000",
    expiry: (card.expiry as string) || "",
    cardholderName: (card.name as string) || "",
  };
}

export async function deleteVaultPaymentToken(vaultTokenId: string) {
  const { baseUrl } = getPayPalConfig();
  const accessToken = await getPayPalAccessToken();

  await fetch(
    `${baseUrl}/v3/vault/payment-tokens/${encodeURIComponent(vaultTokenId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    }
  );
}

/**
 * Creates a PayPal Order for Card Fields checkout AND instructs PayPal
 * to vault the card automatically on successful capture.
 */
export async function createCardSubscriptionOrder(params: {
  amount: number;
  currency?: string;
  description: string;
  customId: string;
  paypalCustomerId?: string;
}) {
  const { baseUrl } = getPayPalConfig();
  const accessToken = await getPayPalAccessToken();

  const cardAttributes: Record<string, unknown> = {
    vault: {
      store_in_vault: "ON_SUCCESS",
    },
    verification: {
      method: "SCA_WHEN_REQUIRED",
    },
  };

  if (params.paypalCustomerId) {
    cardAttributes.customer = { id: params.paypalCustomerId };
  }

  const res = await fetch(`${baseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": crypto.randomUUID(),
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: params.currency || "USD",
            value: params.amount.toFixed(2),
          },
          description: params.description,
          custom_id: params.customId,
        },
      ],
      payment_source: {
        card: {
          attributes: cardAttributes,
        },
      },
    }),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || !data.id) {
    throw new Error(
      data.message || data.details?.[0]?.description || "Failed to create PayPal card order."
    );
  }
  return data as { id: string; status: string };
}

/**
 * Captures an approved PayPal Card Order and extracts any newly vaulted card metadata.
 */
export async function capturePayPalOrder(orderId: string) {
  const { baseUrl } = getPayPalConfig();
  const accessToken = await getPayPalAccessToken();

  const res = await fetch(
    `${baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": crypto.randomUUID(),
      },
      cache: "no-store",
    }
  );

  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data.message || data.details?.[0]?.description || "PayPal capture failed."
    );
  }

  const card = data.payment_source?.card || {};
  const vault = card.attributes?.vault || {};
  const capture = data.purchase_units?.[0]?.payments?.captures?.[0] || {};

  return {
    orderId: data.id as string,
    status: (capture.status || data.status) as string,
    captureId: (capture.id as string) || "",
    vaultedCard: vault.id
      ? {
          vaultTokenId: vault.id as string,
          paypalCustomerId: (vault.customer?.id as string) || "",
          brand: (card.brand as string) || "CARD",
          last4: (card.last_digits as string) || "0000",
          expiry: (card.expiry as string) || "",
          cardholderName: (card.name as string) || "",
        }
      : null,
  };
}

/**
 * Charges a previously vaulted PayPal card token (used both for 1-click checkout
 * with a saved card and for automatic monthly/yearly recurring renewals).
 */
export async function chargeVaultedCard(params: {
  vaultTokenId: string;
  amount: number;
  currency?: string;
  description: string;
  customId: string;
  isRecurring: boolean;
}) {
  const { baseUrl } = getPayPalConfig();
  const accessToken = await getPayPalAccessToken();

  const res = await fetch(`${baseUrl}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "PayPal-Request-Id": crypto.randomUUID(),
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: params.currency || "USD",
            value: params.amount.toFixed(2),
          },
          description: params.description,
          custom_id: params.customId,
        },
      ],
      payment_source: {
        card: {
          vault_id: params.vaultTokenId,
          stored_credential: {
            payment_initiator: params.isRecurring ? "MERCHANT" : "CUSTOMER",
            payment_type: "RECURRING",
            usage: "SUBSEQUENT",
          },
        },
      },
    }),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(
      data.message || data.details?.[0]?.description || "Failed to charge saved PayPal card."
    );
  }

  const capture = data.purchase_units?.[0]?.payments?.captures?.[0] || {};
  return {
    orderId: data.id as string,
    status: (capture.status || data.status) as string,
    captureId: (capture.id as string) || "",
  };
}

/**
 * Verifies an incoming PayPal Webhook signature using PAYPAL_WEBHOOK_ID.
 */
export async function verifyPayPalWebhook(headers: Headers, rawBody: string) {
  const { baseUrl, webhookId } = getPayPalConfig();
  if (!webhookId) return false;

  const accessToken = await getPayPalAccessToken();
  const payload = {
    auth_algo: headers.get("paypal-auth-algo"),
    cert_url: headers.get("paypal-cert-url"),
    transmission_id: headers.get("paypal-transmission-id"),
    transmission_sig: headers.get("paypal-transmission-sig"),
    transmission_time: headers.get("paypal-transmission-time"),
    webhook_id: webhookId,
    webhook_event: JSON.parse(rawBody),
  };

  const res = await fetch(
    `${baseUrl}/v1/notifications/verify-webhook-signature`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    }
  );

  if (!res.ok) return false;
  const data = await res.json();
  return data.verification_status === "SUCCESS";
}
