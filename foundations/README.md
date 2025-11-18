# Phase 1: Naija-Health Interface

This directory contains the TypeScript interface definitions for the Nigerian Healthcare Claim system.

## Overview

The `naija-health.ts` module provides a comprehensive TypeScript interface for managing healthcare claims in Nigeria, including:

- **Type-safe interfaces** for healthcare claims and line items
- **Validation functions** with regex patterns for data integrity
- **Type guards** for runtime type checking
- **Sample data** for testing and development
- **Utility functions** for common operations

## Quick Start

### Basic Usage

```typescript
import { 
  NaijaHealthClaim, 
  sampleNaijaHealthClaim,
  validateClaim,
  calculateClaimTotal
} from './naija-health';

// Use the sample claim
console.log(sampleNaijaHealthClaim);

// Validate a claim
const validationResult = validateClaim(sampleNaijaHealthClaim);
if (validationResult.isValid) {
  console.log('Claim is valid!');
} else {
  console.error('Validation errors:', validationResult.errors);
}

// Calculate total claim amount
const total = calculateClaimTotal(sampleNaijaHealthClaim);
console.log(`Total: ₦${total.toLocaleString()}`); // Total: ₦84,000
```

### Creating a New Claim

```typescript
import { createClaim, NaijaHealthClaim } from './naija-health';

const newClaim: NaijaHealthClaim = createClaim({
  hmo_id: "HMO789HYGEIA",
  provider_name: "Port Harcourt Medical Center",
  provider_location: "Rivers",
  provider_TIN: "11223344556",
  patient_policy_number: "XYZ987POL123",
  service_date: new Date("2025-01-20"),
  line_items: [
    {
      cpt_code: "99214",
      fee: 30000,
      quantity: 1,
      diagnosis_code: "M79.3",
      description: "Office visit - Detailed examination"
    }
  ]
});

console.log(newClaim);
```

## Interface Structure

### NaijaHealthClaim

Main interface for healthcare claims:

| Field | Type | Required | Validation | Description |
|-------|------|----------|------------|-------------|
| `claim_id` | string | Yes | Non-empty | Unique claim identifier |
| `hmo_id` | string | Yes | Alphanumeric only | HMO/Insurance company ID |
| `provider_name` | string | Yes | Non-empty | Healthcare provider name |
| `provider_location` | NigerianState | Yes | Valid state | Nigerian state (36 states + FCT) |
| `provider_TIN` | string | Yes | Exactly 11 digits | Provider Tax ID Number |
| `patient_policy_number` | string | Yes | 1-15 alphanumeric | Patient's insurance policy number |
| `service_date` | Date | Yes | Valid date | Date service was provided |
| `line_items` | LineItem[] | Yes | Non-empty array | Services/procedures performed |
| `status` | ClaimStatus | Yes | PENDING/APPROVED/DENIED | Current claim status |
| `created_at` | Date | Yes | Valid date | Claim creation timestamp |
| `updated_at` | Date | Yes | Valid date | Last update timestamp |

### LineItem

Interface for individual services/procedures:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `cpt_code` | string | Yes | 5-character CPT code |
| `fee` | number | Yes | Service fee in Naira |
| `quantity` | number | Yes | Number of units |
| `diagnosis_code` | string | No | ICD-10 diagnosis code |
| `description` | string | No | Service description |
| `[key: string]` | any | No | Additional identifiers |

## Validation Examples

### Individual Field Validation

```typescript
import { 
  validateHmoId, 
  validateProviderTIN, 
  validatePolicyNumber 
} from './naija-health';

// HMO ID validation
console.log(validateHmoId("HMO123ABC"));  // true
console.log(validateHmoId("HMO-123"));    // false (contains hyphen)

// Provider TIN validation
console.log(validateProviderTIN("12345678901")); // true
console.log(validateProviderTIN("123456789"));   // false (not 11 digits)

// Policy Number validation
console.log(validatePolicyNumber("ABC123XYZ"));        // true
console.log(validatePolicyNumber("TOOLONGPOLICY1234")); // false (>15 chars)
```

### Full Claim Validation

```typescript
import { validateClaim, createClaim } from './naija-health';

const claim = createClaim({
  hmo_id: "INVALID-HMO",  // Invalid: contains hyphen
  provider_TIN: "12345",  // Invalid: not 11 digits
  // ... other fields
});

const result = validateClaim(claim);
console.log(result);
// Output:
// {
//   isValid: false,
//   errors: [
//     "hmo_id must be alphanumeric (letters and numbers only)",
//     "provider_TIN must be exactly 11 digits",
//     // ... other errors
//   ]
// }
```

## Nigerian States

The `NigerianState` type includes all 36 states plus FCT:

```typescript
type NigerianState = 
  | 'Abia' | 'Adamawa' | 'Akwa Ibom' | 'Anambra' | 'Bauchi' | 'Bayelsa' 
  | 'Benue' | 'Borno' | 'Cross River' | 'Delta' | 'Ebonyi' | 'Edo' 
  | 'Ekiti' | 'Enugu' | 'Gombe' | 'Imo' | 'Jigawa' | 'Kaduna' | 'Kano' 
  | 'Katsina' | 'Kebbi' | 'Kogi' | 'Kwara' | 'Lagos' | 'Nasarawa' 
  | 'Niger' | 'Ogun' | 'Ondo' | 'Osun' | 'Oyo' | 'Plateau' | 'Rivers' 
  | 'Sokoto' | 'Taraba' | 'Yobe' | 'Zamfara' | 'FCT';
```

## Utility Functions

### calculateClaimTotal()

Calculate the total amount for all line items in a claim:

```typescript
import { calculateClaimTotal, sampleNaijaHealthClaim } from './naija-health';

const total = calculateClaimTotal(sampleNaijaHealthClaim);
console.log(`Total: ₦${total.toLocaleString()}`);
// Output: Total: ₦84,000
```

### generateClaimId()

Generate a unique claim ID with current year:

```typescript
import { generateClaimId } from './naija-health';

const claimId = generateClaimId();
console.log(claimId);
// Output: CLM-2025-123456
```

### createClaim()

Create a new claim with default values:

```typescript
import { createClaim } from './naija-health';

const claim = createClaim({
  hmo_id: "HMO123",
  provider_name: "Test Hospital",
  provider_location: "Lagos",
  provider_TIN: "12345678901",
  patient_policy_number: "POL123",
  line_items: [
    { cpt_code: "99213", fee: 25000, quantity: 1 }
  ]
});

// All other fields will have default values
// claim_id: auto-generated
// service_date: current date
// status: "PENDING"
// created_at/updated_at: current timestamp
```

## Type Guards

Type guards help with runtime type checking:

```typescript
import { 
  isValidStatus, 
  isValidLineItem, 
  isNaijaHealthClaim 
} from './naija-health';

// Check if a string is a valid status
if (isValidStatus(status)) {
  // TypeScript now knows status is ClaimStatus
  console.log(`Status is: ${status}`);
}

// Check if an object is a valid line item
if (isValidLineItem(item)) {
  // TypeScript knows item is LineItem
  console.log(`Fee: ₦${item.fee}`);
}

// Check if an object is a valid claim
if (isNaijaHealthClaim(data)) {
  // TypeScript knows data is NaijaHealthClaim
  console.log(`Claim ID: ${data.claim_id}`);
}
```

## Sample Data

Two sample claims are provided:

### sampleNaijaHealthClaim

A comprehensive example with multiple line items and optional fields:

```typescript
import { sampleNaijaHealthClaim } from './naija-health';

console.log(sampleNaijaHealthClaim);
// {
//   claim_id: "CLM-2025-001234",
//   hmo_id: "HMO456RELIANCE",
//   provider_name: "Lagos University Teaching Hospital",
//   provider_location: "Lagos",
//   provider_TIN: "12345678901",
//   patient_policy_number: "POL789XYZ456",
//   service_date: Date("2025-01-15"),
//   line_items: [4 items with diagnosis codes and descriptions],
//   status: "PENDING",
//   created_at: Date("2025-01-16T09:30:00Z"),
//   updated_at: Date("2025-01-16T09:30:00Z")
// }
```

### minimalSampleClaim

A minimal example with only required fields:

```typescript
import { minimalSampleClaim } from './naija-health';

console.log(minimalSampleClaim);
// {
//   claim_id: "CLM-2025-001235",
//   hmo_id: "HMO123AIICO",
//   provider_name: "Abuja Clinic",
//   provider_location: "FCT",
//   provider_TIN: "98765432109",
//   patient_policy_number: "ABC123DEF",
//   service_date: Date("2025-01-18"),
//   line_items: [1 item with only required fields],
//   status: "APPROVED",
//   created_at: Date("2025-01-18T14:20:00Z"),
//   updated_at: Date("2025-01-18T16:45:00Z")
// }
```

## Integration Guide

### With React

```typescript
import { useState } from 'react';
import { NaijaHealthClaim, createClaim, validateClaim } from './naija-health';

function ClaimForm() {
  const [claim, setClaim] = useState<NaijaHealthClaim>(createClaim({}));
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = () => {
    const result = validateClaim(claim);
    if (result.isValid) {
      // Submit claim
      console.log('Submitting claim:', claim);
    } else {
      setErrors(result.errors);
    }
  };

  return (
    <div>
      {/* Form fields */}
      {errors.length > 0 && (
        <ul>
          {errors.map((error, i) => <li key={i}>{error}</li>)}
        </ul>
      )}
    </div>
  );
}
```

### With Express API

```typescript
import express from 'express';
import { NaijaHealthClaim, validateClaim, isNaijaHealthClaim } from './naija-health';

const app = express();
app.use(express.json());

app.post('/api/claims', (req, res) => {
  // Type guard check
  if (!isNaijaHealthClaim(req.body)) {
    return res.status(400).json({ error: 'Invalid claim format' });
  }

  const claim: NaijaHealthClaim = req.body;
  
  // Validate
  const result = validateClaim(claim);
  if (!result.isValid) {
    return res.status(400).json({ errors: result.errors });
  }

  // Process claim
  res.json({ success: true, claim_id: claim.claim_id });
});
```

## Validation Patterns (Regex)

All validation patterns are exported:

```typescript
import { 
  HMO_ID_PATTERN, 
  PROVIDER_TIN_PATTERN, 
  POLICY_NUMBER_PATTERN,
  CPT_CODE_PATTERN
} from './naija-health';

// HMO_ID_PATTERN: /^[A-Za-z0-9]+$/
// PROVIDER_TIN_PATTERN: /^\d{11}$/
// POLICY_NUMBER_PATTERN: /^[A-Za-z0-9]{1,15}$/
// CPT_CODE_PATTERN: /^[A-Za-z0-9]{5}$/
```

## Best Practices

1. **Always validate claims** before processing or storing
2. **Use type guards** when dealing with unknown data
3. **Leverage the sample data** for testing and development
4. **Keep provider_TIN secure** - treat as sensitive information
5. **Use utility functions** instead of manual calculations
6. **Check validation results** and handle errors appropriately

## Server Implementation

A complete Express/TypeScript server has been implemented in this directory. See **SERVER_SETUP.md** for:

- 🚀 Quick start guide
- 📦 Installation instructions
- 🌐 API endpoints documentation
- 🧪 Testing examples
- 🚢 Production deployment guide

### Quick Commands

```powershell
# Install dependencies
npm install

# Start development server
npm run dev

# Test health endpoint
curl http://localhost:3000/health
```

## Next Steps

- [ ] Integrate with backend API
- [ ] Add database schema matching these interfaces
- [ ] Create frontend forms with validation
- [ ] Add more utility functions as needed
- [ ] Implement claim status workflow
- [ ] Add integration tests

## License

TBD

## Contributing

Contributions welcome. See main repository guidelines.
