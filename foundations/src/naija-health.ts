/**
 * Naija-Health: Nigerian Healthcare Claim System
 * 
 * This module provides TypeScript interfaces and utilities for managing
 * healthcare claims in the Nigerian healthcare system.
 * 
 * @module naija-health
 * @version 1.0.0
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Union type representing the possible status values for a healthcare claim
 */
export type ClaimStatus = 'PENDING' | 'APPROVED' | 'DENIED';

/**
 * Union type representing all Nigerian states for provider location
 */
export type NigerianState = 
  | 'Abia' | 'Adamawa' | 'Akwa Ibom' | 'Anambra' | 'Bauchi' | 'Bayelsa' 
  | 'Benue' | 'Borno' | 'Cross River' | 'Delta' | 'Ebonyi' | 'Edo' 
  | 'Ekiti' | 'Enugu' | 'Gombe' | 'Imo' | 'Jigawa' | 'Kaduna' | 'Kano' 
  | 'Katsina' | 'Kebbi' | 'Kogi' | 'Kwara' | 'Lagos' | 'Nasarawa' 
  | 'Niger' | 'Ogun' | 'Ondo' | 'Osun' | 'Oyo' | 'Plateau' | 'Rivers' 
  | 'Sokoto' | 'Taraba' | 'Yobe' | 'Zamfara' | 'FCT';

/**
 * Interface representing a single line item in a healthcare claim
 * 
 * @interface LineItem
 * @property {string} cpt_code - Current Procedural Terminology code for the service
 * @property {number} fee - Fee charged for the service (in Naira)
 * @property {number} quantity - Number of units of service provided
 * @property {string} [diagnosis_code] - Optional ICD-10 diagnosis code
 * @property {string} [description] - Optional human-readable description of the service
 * @property {any} [key: string] - Additional optional identifiers
 * 
 * @example
 * ```typescript
 * const lineItem: LineItem = {
 *   cpt_code: "99213",
 *   fee: 25000,
 *   quantity: 1,
 *   diagnosis_code: "E11.9",
 *   description: "Office visit - established patient"
 * };
 * ```
 */
export interface LineItem {
  cpt_code: string;
  fee: number;
  quantity: number;
  diagnosis_code?: string;
  description?: string;
  [key: string]: any; // Allow additional optional identifiers
}

/**
 * Main interface for Nigerian Healthcare Claims (Naija-Health)
 * 
 * @interface NaijaHealthClaim
 * @property {string} claim_id - Unique identifier for the claim
 * @property {string} hmo_id - HMO identifier (alphanumeric)
 * @property {string} provider_name - Name of the healthcare provider
 * @property {NigerianState} provider_location - Nigerian state where provider is located
 * @property {string} provider_TIN - Provider's Tax Identification Number (11 digits)
 * @property {string} patient_policy_number - Patient's insurance policy number (up to 15 alphanumeric characters)
 * @property {Date} service_date - Date when the healthcare service was provided
 * @property {LineItem[]} line_items - Array of services/procedures provided
 * @property {ClaimStatus} status - Current status of the claim
 * @property {Date} created_at - Timestamp when the claim was created
 * @property {Date} updated_at - Timestamp when the claim was last updated
 * 
 * @example
 * ```typescript
 * const claim: NaijaHealthClaim = {
 *   claim_id: "CLM-2025-001234",
 *   hmo_id: "HMO123ABC",
 *   provider_name: "Lagos General Hospital",
 *   provider_location: "Lagos",
 *   provider_TIN: "12345678901",
 *   patient_policy_number: "POL456XYZ789",
 *   service_date: new Date("2025-01-15"),
 *   line_items: [{
 *     cpt_code: "99213",
 *     fee: 25000,
 *     quantity: 1
 *   }],
 *   status: "PENDING",
 *   created_at: new Date(),
 *   updated_at: new Date()
 * };
 * ```
 */
export interface NaijaHealthClaim {
  claim_id: string;
  hmo_id: string;
  provider_name: string;
  provider_location: NigerianState;
  provider_TIN: string;
  patient_policy_number: string;
  service_date: Date;
  line_items: LineItem[];
  status: ClaimStatus;
  created_at: Date;
  updated_at: Date;
}

/**
 * Interface for validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

// ============================================================================
// VALIDATION PATTERNS
// ============================================================================

/**
 * Regex pattern for HMO ID validation (alphanumeric, no length restriction)
 * Allows letters (uppercase/lowercase) and numbers
 */
export const HMO_ID_PATTERN = /^[A-Za-z0-9]+$/;

/**
 * Regex pattern for Provider TIN validation (exactly 11 digits)
 */
export const PROVIDER_TIN_PATTERN = /^\d{11}$/;

/**
 * Regex pattern for Patient Policy Number validation (1-15 alphanumeric characters)
 */
export const POLICY_NUMBER_PATTERN = /^[A-Za-z0-9]{1,15}$/;

/**
 * Regex pattern for CPT code validation (5 digits or alphanumeric)
 */
export const CPT_CODE_PATTERN = /^[A-Za-z0-9]{5}$/;

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validates an HMO ID against the required pattern
 * 
 * @param {string} id - The HMO ID to validate
 * @returns {boolean} True if valid, false otherwise
 * 
 * @example
 * ```typescript
 * validateHmoId("HMO123ABC"); // returns true
 * validateHmoId("HMO-123");   // returns false (contains hyphen)
 * ```
 */
export function validateHmoId(id: string): boolean {
  return HMO_ID_PATTERN.test(id);
}

/**
 * Validates a Provider TIN (Tax Identification Number)
 * Must be exactly 11 digits
 * 
 * @param {string} tin - The TIN to validate
 * @returns {boolean} True if valid, false otherwise
 * 
 * @example
 * ```typescript
 * validateProviderTIN("12345678901"); // returns true
 * validateProviderTIN("1234567890");  // returns false (only 10 digits)
 * validateProviderTIN("123456789AB"); // returns false (contains letters)
 * ```
 */
export function validateProviderTIN(tin: string): boolean {
  return PROVIDER_TIN_PATTERN.test(tin);
}

/**
 * Validates a Patient Policy Number
 * Must be 1-15 alphanumeric characters
 * 
 * @param {string} policy - The policy number to validate
 * @returns {boolean} True if valid, false otherwise
 * 
 * @example
 * ```typescript
 * validatePolicyNumber("POL456XYZ789");     // returns true
 * validatePolicyNumber("ABC123");           // returns true
 * validatePolicyNumber("TOOLONGPOLICY1234"); // returns false (>15 chars)
 * validatePolicyNumber("POL-456");          // returns false (contains hyphen)
 * ```
 */
export function validatePolicyNumber(policy: string): boolean {
  return POLICY_NUMBER_PATTERN.test(policy);
}

/**
 * Validates a CPT code
 * Must be exactly 5 alphanumeric characters
 * 
 * @param {string} code - The CPT code to validate
 * @returns {boolean} True if valid, false otherwise
 */
export function validateCptCode(code: string): boolean {
  return CPT_CODE_PATTERN.test(code);
}

/**
 * Comprehensive validation of a Naija-Health Claim
 * 
 * @param {NaijaHealthClaim} claim - The claim to validate
 * @returns {ValidationResult} Object containing validation status and any errors
 * 
 * @example
 * ```typescript
 * const result = validateClaim(myClaim);
 * if (!result.isValid) {
 *   console.error("Validation errors:", result.errors);
 * }
 * ```
 */
export function validateClaim(claim: NaijaHealthClaim): ValidationResult {
  const errors: string[] = [];

  // Validate claim_id
  if (!claim.claim_id || claim.claim_id.trim().length === 0) {
    errors.push("claim_id is required and cannot be empty");
  }

  // Validate HMO ID
  if (!validateHmoId(claim.hmo_id)) {
    errors.push("hmo_id must be alphanumeric (letters and numbers only)");
  }

  // Validate provider_name
  if (!claim.provider_name || claim.provider_name.trim().length === 0) {
    errors.push("provider_name is required and cannot be empty");
  }

  // Validate Provider TIN
  if (!validateProviderTIN(claim.provider_TIN)) {
    errors.push("provider_TIN must be exactly 11 digits");
  }

  // Validate Policy Number
  if (!validatePolicyNumber(claim.patient_policy_number)) {
    errors.push("patient_policy_number must be 1-15 alphanumeric characters");
  }

  // Validate service_date
  if (!(claim.service_date instanceof Date) || isNaN(claim.service_date.getTime())) {
    errors.push("service_date must be a valid Date object");
  }

  // Validate line_items
  if (!Array.isArray(claim.line_items) || claim.line_items.length === 0) {
    errors.push("line_items must be a non-empty array");
  } else {
    claim.line_items.forEach((item, index) => {
      if (!item.cpt_code || !validateCptCode(item.cpt_code)) {
        errors.push(`line_items[${index}].cpt_code must be a 5-character alphanumeric code`);
      }
      if (typeof item.fee !== 'number' || item.fee < 0) {
        errors.push(`line_items[${index}].fee must be a non-negative number`);
      }
      if (typeof item.quantity !== 'number' || item.quantity < 1) {
        errors.push(`line_items[${index}].quantity must be a positive number`);
      }
    });
  }

  // Validate status
  if (!isValidStatus(claim.status)) {
    errors.push("status must be 'PENDING', 'APPROVED', or 'DENIED'");
  }

  // Validate timestamps
  if (!(claim.created_at instanceof Date) || isNaN(claim.created_at.getTime())) {
    errors.push("created_at must be a valid Date object");
  }
  if (!(claim.updated_at instanceof Date) || isNaN(claim.updated_at.getTime())) {
    errors.push("updated_at must be a valid Date object");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// ============================================================================
// TYPE GUARDS
// ============================================================================

/**
 * Type guard to check if a string is a valid ClaimStatus
 * 
 * @param {string} status - The status string to check
 * @returns {boolean} True if the status is valid
 */
export function isValidStatus(status: string): status is ClaimStatus {
  return status === 'PENDING' || status === 'APPROVED' || status === 'DENIED';
}

/**
 * Type guard to check if an unknown value is a valid LineItem
 * 
 * @param {unknown} item - The item to check
 * @returns {boolean} True if the item is a valid LineItem
 */
export function isValidLineItem(item: unknown): item is LineItem {
  if (typeof item !== 'object' || item === null) return false;
  
  const lineItem = item as LineItem;
  
  return (
    typeof lineItem.cpt_code === 'string' &&
    typeof lineItem.fee === 'number' &&
    typeof lineItem.quantity === 'number' &&
    (lineItem.diagnosis_code === undefined || typeof lineItem.diagnosis_code === 'string') &&
    (lineItem.description === undefined || typeof lineItem.description === 'string')
  );
}

/**
 * Type guard to check if an unknown value is a valid NaijaHealthClaim
 * 
 * @param {unknown} claim - The claim to check
 * @returns {boolean} True if the claim is valid
 */
export function isNaijaHealthClaim(claim: unknown): claim is NaijaHealthClaim {
  if (typeof claim !== 'object' || claim === null) return false;
  
  const c = claim as NaijaHealthClaim;
  
  return (
    typeof c.claim_id === 'string' &&
    typeof c.hmo_id === 'string' &&
    typeof c.provider_name === 'string' &&
    typeof c.provider_location === 'string' &&
    typeof c.provider_TIN === 'string' &&
    typeof c.patient_policy_number === 'string' &&
    c.service_date instanceof Date &&
    Array.isArray(c.line_items) &&
    c.line_items.every(isValidLineItem) &&
    isValidStatus(c.status) &&
    c.created_at instanceof Date &&
    c.updated_at instanceof Date
  );
}

// ============================================================================
// SAMPLE DATA
// ============================================================================

/**
 * Sample Nigerian Healthcare Claim demonstrating proper interface usage
 * 
 * This example shows a typical outpatient visit claim with multiple services
 * from a Lagos-based provider.
 */
export const sampleNaijaHealthClaim: NaijaHealthClaim = {
  claim_id: "CLM-2025-001234",
  hmo_id: "HMO456RELIANCE",
  provider_name: "Lagos University Teaching Hospital",
  provider_location: "Lagos",
  provider_TIN: "12345678901",
  patient_policy_number: "POL789XYZ456",
  service_date: new Date("2025-01-15"),
  line_items: [
    {
      cpt_code: "99213",
      fee: 25000,
      quantity: 1,
      diagnosis_code: "E11.9",
      description: "Office visit - Established patient, moderate complexity",
      service_type: "consultation"
    },
    {
      cpt_code: "80053",
      fee: 15000,
      quantity: 1,
      diagnosis_code: "E11.9",
      description: "Comprehensive metabolic panel"
    },
    {
      cpt_code: "85025",
      fee: 8000,
      quantity: 1,
      description: "Complete blood count with differential"
    },
    {
      cpt_code: "J3301",
      fee: 12000,
      quantity: 2,
      diagnosis_code: "E11.9",
      description: "Injection, triamcinolone acetonide, per 10mg"
    }
  ],
  status: "PENDING",
  created_at: new Date("2025-01-16T09:30:00Z"),
  updated_at: new Date("2025-01-16T09:30:00Z")
};

/**
 * Sample claim with minimal required fields (no optional line item fields)
 */
export const minimalSampleClaim: NaijaHealthClaim = {
  claim_id: "CLM-2025-001235",
  hmo_id: "HMO123AIICO",
  provider_name: "Abuja Clinic",
  provider_location: "FCT",
  provider_TIN: "98765432109",
  patient_policy_number: "ABC123DEF",
  service_date: new Date("2025-01-18"),
  line_items: [
    {
      cpt_code: "99212",
      fee: 20000,
      quantity: 1
    }
  ],
  status: "APPROVED",
  created_at: new Date("2025-01-18T14:20:00Z"),
  updated_at: new Date("2025-01-18T16:45:00Z")
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Calculates the total claim amount from all line items
 * 
 * @param {NaijaHealthClaim} claim - The claim to calculate total for
 * @returns {number} Total amount in Naira
 * 
 * @example
 * ```typescript
 * const total = calculateClaimTotal(sampleNaijaHealthClaim);
 * console.log(`Total: ₦${total.toLocaleString()}`);
 * ```
 */
export function calculateClaimTotal(claim: NaijaHealthClaim): number {
  return claim.line_items.reduce((total, item) => {
    return total + (item.fee * item.quantity);
  }, 0);
}

/**
 * Generates a new claim ID with timestamp
 * 
 * @returns {string} A unique claim ID in format CLM-YYYY-NNNNNN
 */
export function generateClaimId(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `CLM-${year}-${random}`;
}

/**
 * Creates a new claim object with default values
 * 
 * @param {Partial<NaijaHealthClaim>} partialClaim - Partial claim data
 * @returns {NaijaHealthClaim} Complete claim with defaults applied
 */
export function createClaim(partialClaim: Partial<NaijaHealthClaim>): NaijaHealthClaim {
  const now = new Date();
  
  return {
    claim_id: partialClaim.claim_id || generateClaimId(),
    hmo_id: partialClaim.hmo_id || '',
    provider_name: partialClaim.provider_name || '',
    provider_location: partialClaim.provider_location || 'Lagos',
    provider_TIN: partialClaim.provider_TIN || '',
    patient_policy_number: partialClaim.patient_policy_number || '',
    service_date: partialClaim.service_date || now,
    line_items: partialClaim.line_items || [],
    status: partialClaim.status || 'PENDING',
    created_at: partialClaim.created_at || now,
    updated_at: partialClaim.updated_at || now
  };
}

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

export default {
  // Interfaces (types only, exported above)
  
  // Validation patterns
  HMO_ID_PATTERN,
  PROVIDER_TIN_PATTERN,
  POLICY_NUMBER_PATTERN,
  CPT_CODE_PATTERN,
  
  // Validation functions
  validateHmoId,
  validateProviderTIN,
  validatePolicyNumber,
  validateCptCode,
  validateClaim,
  
  // Type guards
  isValidStatus,
  isValidLineItem,
  isNaijaHealthClaim,
  
  // Sample data
  sampleNaijaHealthClaim,
  minimalSampleClaim,
  
  // Utility functions
  calculateClaimTotal,
  generateClaimId,
  createClaim
};
