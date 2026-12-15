**Scope:** only the 8 core RBTI parameters (pH, Ca, Mg, P, K, NO3, NH4, ERGS). No rules for micronutrients or heavy metals.

# Phase 2: Agronomic Safety & Guardrails (RBTI Core 8)

## 1. Maximum Application Rates (Caps)
*Prevent salt stress and root burn by capping single-season applications.*
- **Ammonium Sulfate:** Max 100 lbs/acre per application.
- **Calcium Nitrate (for NO₃ deficit):** Max 100 lbs/acre per application (same split rule as ammonium sulfate). Rate = NO₃ deficit / 0.145 (≈14.5% NO₃-N); credits ≈19% Ca and ≈1% NH₄-N before lime/gypsum and ammonium sulfate.
- **Epsom Salts (MgSO₄·7H₂O):** Max 10 lbs/1,000 sq ft (≈435.6 lbs/acre) per application. Recommended only when Mg is below the dynamic target (Ca/7 when Ca ≥ 2000, else 428) **and** Ca:Mg > 7. When Ca < 2000, suppress or cap so projected Ca:Mg stays ≥ ~6.5 (prefer raising Ca first). Withhold Mg entirely when Ca:Mg < 7.
- **Calcitic Lime:** Max 2,000 lbs/acre per season (already implemented).
- **Soft Rock Phosphate:** Max 1,000 lbs/acre per application.

## 2. pH-Sensitive Logic
*Prevent pushing the soil further out of the ideal 6.4 pH window.*
- **If pH < 6.0:** Never recommend Ammonium Sulfate (highly acidifying). Substitute with Calcium Nitrate (neutral/alkaline).
- **If pH > 7.0:** Do not recommend Calcium Nitrate. Use Ammonium Sulfate or elemental sulfur to safely lower pH.

## 3. Salinity Lockout (ERGS)
*Prevent adding fertilizer to already salty soil (which causes severe stress).*
- **If ERGS > 1000:** Do not recommend synthetic fertilizers. Recommend leaching with water and adding carbon/humates to buffer salts.

## 4. Antagonism Warnings (The "Too Much" Rule)
*Reams principle: excess of one nutrient blocks the uptake of another.*
- **If Potash (K) is above ideal:** Warn that excess K blocks Ca and Mg uptake. Do not recommend more Potash.
- **If Phosphate (P) is above ideal:** Warn that excess P locks up trace minerals in the soil.

## 5. Escalation & UI Warnings
- If a calculated amendment exceeds its safe cap, display: "Calculated deficit exceeds safe limits. Apply in split doses over multiple weeks."
