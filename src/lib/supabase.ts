/**
 * Supabase stub — accounts, saved soil tests, custom purities, field history.
 * Wire NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY when ready.
 */

export type SubscriptionTier = "free" | "grower_pro" | "consultant";

export interface UserProfileStub {
  id: string;
  email: string;
  tier: SubscriptionTier;
}

export interface SavedSoilTestStub {
  id: string;
  fieldName: string;
  createdAt: string;
  // TODO: persist SoilTestInput + SoilBalanceResult JSON
}

export const SUPABASE_TODO = {
  status: "stub" as const,
  nextSteps: [
    "Create Supabase project and auth (email magic link)",
    "Tables: profiles, soil_tests, amendment_purities, fields",
    "RLS: users read/write only their own rows",
    "Hydrate calculator from saved tests; sync custom purities",
  ],
};

export function getSupabaseClient(): null {
  // TODO: return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, ...)
  return null;
}

export function getCurrentTier(): SubscriptionTier {
  // TODO: read from Supabase session / Stripe customer portal mapping
  return "free";
}
