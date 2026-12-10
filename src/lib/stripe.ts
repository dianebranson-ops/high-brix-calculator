/**
 * Stripe stub — Free / Grower Pro / Consultant web billing.
 * Avoid app-store cut by keeping checkout on the web.
 */

import type { SubscriptionTier } from "./supabase";

export interface TierPlan {
  id: SubscriptionTier;
  name: string;
  priceLabel: string;
  features: string[];
  stripePriceIdEnv: string;
}

export const TIER_PLANS: TierPlan[] = [
  {
    id: "free",
    name: "Free",
    priceLabel: "$0",
    features: [
      "Soil balancing calculator",
      "Crop Brix reference",
      "Foliar & Brix advisor",
    ],
    stripePriceIdEnv: "",
  },
  {
    id: "grower_pro",
    name: "Grower Pro",
    priceLabel: "TBD",
    features: [
      "Saved field tests",
      "Custom amendment purities",
      "Output history export",
    ],
    stripePriceIdEnv: "STRIPE_PRICE_GROWER_PRO",
  },
  {
    id: "consultant",
    name: "Consultant",
    priceLabel: "TBD",
    features: [
      "Multi-client fields",
      "Shared reports",
      "Priority amendment presets",
    ],
    stripePriceIdEnv: "STRIPE_PRICE_CONSULTANT",
  },
];

export const STRIPE_TODO = {
  status: "stub" as const,
  nextSteps: [
    "Create Stripe products for Grower Pro and Consultant",
    "Checkout Session API route + Customer Portal",
    "Webhook → update Supabase profiles.tier",
    "Gate saved-tests / multi-client UI by tier",
  ],
};

export async function createCheckoutSession(
  tier: SubscriptionTier,
): Promise<{
  url: null;
  error: string;
}> {
  // TODO: Stripe Checkout Session using TIER_PLANS + stripePriceIdEnv
  void tier;
  return {
    url: null,
    error: "Stripe checkout not configured yet (stub).",
  };
}
