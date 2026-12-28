export interface UserProfile {
  id: string;
  name: string;
  email: string;
  organization: string;
  lastLoginIp?: string;
  lastLoginAt?: string | null;
}

export interface DomainItem {
  id: string;
  hostname: string;
  label: string;
  environment: "production" | "staging" | "admin" | "internal";
  sensitivity: "balanced" | "strict" | "paranoid";
  status: "active" | "paused";
  apiKey: string;
  maxFailedAttempts?: number;
  lockoutMinutes?: number;
  verificationToken: string;
  verified: boolean;
  verificationMethod?: "dns_txt" | "meta_tag" | null;
  verifiedAt?: string | null;
  alertCount: number;
  lastEventAt?: string | null;
  createdAt: string;
}

export interface LoginEventItem {
  id: string;
  domainId: string;
  hostname: string;
  accountEmail: string;
  ipAddress: string;
  city: string;
  country: string;
  countryCode: string;
  isp: string;
  device: string;
  riskScore: number;
  severity: "low" | "medium" | "high" | "critical";
  isAnomalous: boolean;
  reasons: string[];
  status: "open" | "acknowledged" | "revoked";
  createdAt: string;
}

export interface QuotaInfo {
  used: number;
  limit: number;
  remaining: number;
  baseSlots?: number;
  extraSlots?: number;
  selectedPlanTier?: "starter" | "pro" | "business" | "enterprise" | null;
}

export interface PaymentMethodItem {
  id: string;
  brand: string;
  last4: string;
  expiry: string;
  cardholderName: string;
  isDefault: boolean;
  createdAt: string;
}

export interface SubscriptionInfo {
  id: string;
  planTier?: "starter" | "pro" | "business" | "enterprise";
  planName: string;
  billingCycle: "monthly" | "yearly";
  amount: number;
  currency: string;
  status: "active" | "past_due" | "canceled";
  autoRenew: boolean;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  nextBillingDate: string;
  isActive: boolean;
}
