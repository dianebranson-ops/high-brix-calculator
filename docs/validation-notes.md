# Validation notes — AG Labs comparison

## 2026-12-11 (America/Santiago)

Known-issues note from AG Labs sample comparison. Engine diagnosis is sound (Ca low, K high, P adequate all match AG Labs). These are recommendation-layer issues, not engine bugs. Do not fix yet — track for later.

### VALIDATION FINDING #1 (AG Labs sample, pH 6.7)

P:K alert says "Favor phosphate before potash" while P2O5 deficit is 0
(P = 576, above 400 ideal). The ratio is off because K is excessive, not
because P is low. Advice contradicts the deficit calculation.

### VALIDATION FINDING #2 (same sample)

NH4 deficit of 34 lbs/acre is displayed, but no nitrogen amendment is
recommended. Either recommend a nitrogen source or don't show the deficit
as actionable.

### VALIDATION FINDING #3 (soft)

"Dolomitic lime Allowed" displays even when Ca:Mg is at ideal (7.1:1).
Should be conditional — "allowed but not indicated" or suppressed.
