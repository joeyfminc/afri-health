# calculateClaimTotal() Function

## 📋 Overview

The `calculateClaimTotal()` function iterates over all line items in a `NaijaHealthClaim` and calculates the total amount by summing `fee × quantity` for each item.

## 🎯 Function Signature

```typescript
function calculateClaimTotal(claim: NaijaHealthClaim): number
```

## 💻 Implementation

```typescript
export function calculateClaimTotal(claim: NaijaHealthClaim): number {
  return claim.line_items.reduce((total, item) => {
    return total + (item.fee * item.quantity);
  }, 0);
}
```

## 🔍 How It Works

1. **Uses `.reduce()`** - Iterates through the `line_items` array
2. **Accumulates total** - Starts with `0` as the initial value
3. **Multiplies fee × quantity** - For each line item
4. **Returns sum** - Final total as a number

## ✅ Edge Cases Handled

### Empty Array
```typescript
const emptyClaim = createClaim({
  // ... other fields
  line_items: []  // Empty array
});

const total = calculateClaimTotal(emptyClaim);
// Returns: 0 (safely handled by reduce's initial value)
```

### Zero Fees
```typescript
const zeroFeeClaim = createClaim({
  // ... other fields
  line_items: [
    { cpt_code: "99213", fee: 0, quantity: 1 }  // Free service
  ]
});

const total = calculateClaimTotal(zeroFeeClaim);
// Returns: 0
```

### Large Quantities
```typescript
const largeQuantityClaim = createClaim({
  // ... other fields
  line_items: [
    { cpt_code: "J1100", fee: 5000, quantity: 100 }
  ]
});

const total = calculateClaimTotal(largeQuantityClaim);
// Returns: 500000
```

## 📝 Usage Examples

### Basic Usage

```typescript
import { calculateClaimTotal, NaijaHealthClaim } from './naija-health';

// Example claim
const claim: NaijaHealthClaim = {
  claim_id: "CLM-2025-001",
  hmo_id: "HMO123ABC",
  provider_name: "Lagos Hospital",
  provider_location: "Lagos",
  provider_TIN: "12345678901",
  patient_policy_number: "POL123",
  service_date: new Date("2025-01-18"),
  line_items: [
    { cpt_code: "99213", fee: 25000, quantity: 1 },
    { cpt_code: "85025", fee: 8000, quantity: 2 }
  ],
  status: "PENDING",
  created_at: new Date(),
  updated_at: new Date()
};

// Calculate total
const total = calculateClaimTotal(claim);
console.log(`Total: ₦${total.toLocaleString()}`);
// Output: Total: ₦41,000
```

### In Express API

```typescript
app.post('/api/claims', (req: Request, res: Response) => {
  const claim: NaijaHealthClaim = req.body;
  
  // Calculate total
  const total = calculateClaimTotal(claim);
  
  res.json({
    claim_id: claim.claim_id,
    total: total,
    currency: 'NGN',
    formatted: `₦${total.toLocaleString()}`
  });
});
```

### Validation with Total

```typescript
function validateClaimAmount(claim: NaijaHealthClaim): boolean {
  const total = calculateClaimTotal(claim);
  
  // Check if total exceeds maximum allowed
  const MAX_CLAIM_AMOUNT = 10_000_000; // 10 million Naira
  
  if (total > MAX_CLAIM_AMOUNT) {
    console.error(`Claim total (₦${total.toLocaleString()}) exceeds maximum`);
    return false;
  }
  
  return true;
}
```

### Filtering High-Value Claims

```typescript
import { calculateClaimTotal } from './naija-health';

const claims: NaijaHealthClaim[] = getAllClaims();

// Find high-value claims (> ₦500,000)
const highValueClaims = claims.filter(claim => {
  return calculateClaimTotal(claim) > 500_000;
});

console.log(`Found ${highValueClaims.length} high-value claims`);
```

### Breakdown with Totals

```typescript
function displayClaimBreakdown(claim: NaijaHealthClaim): void {
  console.log(`Claim ID: ${claim.claim_id}`);
  console.log('Line Items:');
  
  claim.line_items.forEach((item, index) => {
    const subtotal = item.fee * item.quantity;
    console.log(`  ${index + 1}. ${item.cpt_code}`);
    console.log(`     Fee: ₦${item.fee.toLocaleString()}`);
    console.log(`     Quantity: ${item.quantity}`);
    console.log(`     Subtotal: ₦${subtotal.toLocaleString()}`);
  });
  
  const total = calculateClaimTotal(claim);
  console.log(`\nTotal: ₦${total.toLocaleString()}`);
}
```

## 🧪 Test Cases

Run the comprehensive test suite:

```powershell
npm run test:calculate
```

Or manually test with ts-node:

```powershell
ts-node src/calculate-claim-total.test.ts
```

### Test Scenarios Covered

1. ✅ **Standard claim** - Multiple line items
2. ✅ **Single item** - Minimal claim
3. ✅ **Empty array** - Edge case (returns 0)
4. ✅ **Large quantities** - High volume items
5. ✅ **Zero fees** - Free services
6. ✅ **High-value claims** - Surgery/procedures (> ₦1M)

## 📊 Example Output

```
======================================================================
🧪 calculateClaimTotal() Function Tests
======================================================================

📋 Test 1: Standard Claim with Multiple Line Items
----------------------------------------------------------------------
Claim ID: CLM-2025-001234
Line Items: 4

Breakdown:
  1. 99213 - ₦25,000 × 1 = ₦25,000
     Office visit - Established patient, moderate complexity
  2. 80053 - ₦15,000 × 1 = ₦15,000
     Comprehensive metabolic panel
  3. 85025 - ₦8,000 × 1 = ₦8,000
     Complete blood count with differential
  4. J3301 - ₦12,000 × 2 = ₦24,000
     Injection, triamcinolone acetonide, per 10mg

✅ Total: ₦72,000

📋 Test 3: Empty Line Items Array (Edge Case)
----------------------------------------------------------------------
Claim ID: CLM-2025-EMPTY
Line Items: 0

✅ Total: ₦0
✅ Safely handles empty array - returns 0
```

## 🔒 Type Safety

The function is fully type-safe:

```typescript
// TypeScript will catch errors at compile time
const claim: NaijaHealthClaim = { /* ... */ };

// ✅ Correct usage
const total: number = calculateClaimTotal(claim);

// ❌ TypeScript error - wrong argument type
const total = calculateClaimTotal("invalid"); // Error!

// ❌ TypeScript error - wrong property access
const total = calculateClaimTotal({ wrong: "object" }); // Error!
```

## 🎯 Best Practices

1. **Always validate claims** before calculating
2. **Format currency** for display: `total.toLocaleString()`
3. **Handle edge cases** (empty arrays are already handled)
4. **Consider precision** for financial calculations
5. **Log high-value claims** for audit purposes

## 🔗 Related Functions

- `validateClaim(claim)` - Validate claim structure
- `createClaim(partial)` - Create claim with defaults
- `isNaijaHealthClaim(data)` - Type guard for claims

## 📚 Documentation

For more information, see:
- `README.md` - Full interface documentation
- `SERVER_SETUP.md` - Server setup guide
- `src/naija-health.ts` - Source code with JSDoc comments

## 💡 Tips

**Format as currency:**
```typescript
const total = calculateClaimTotal(claim);
console.log(`₦${total.toLocaleString()}`); // ₦72,000
```

**Check claim value:**
```typescript
if (calculateClaimTotal(claim) === 0) {
  console.warn('Claim has no charges');
}
```

**Sort claims by total:**
```typescript
const sortedClaims = claims.sort((a, b) => {
  return calculateClaimTotal(b) - calculateClaimTotal(a);
});
```

---

**Last Updated:** January 18, 2025  
**Version:** 1.0.0
