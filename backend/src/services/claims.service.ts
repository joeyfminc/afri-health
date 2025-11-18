/**
 * Claims Service
 * Handles all business logic for claim operations
 */

import { query, transaction } from '../config/database';
import {
  ClaimSubmissionRequest,
  ClaimRecord,
  LineItem,
  ValidationError
} from '../types/claim.types';

/**
 * Calculate total amount from line items
 */
export function calculateClaimTotal(lineItems: LineItem[]): number {
  return lineItems.reduce((total, item) => {
    return total + (item.fee * item.quantity);
  }, 0);
}

/**
 * Validate claim submission request
 */
export function validateClaimSubmission(data: ClaimSubmissionRequest): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validate claim_number format (CLM-YYYY-NNNNNN)
  if (!data.claim_number || !/^CLM-\d{4}-\d{6}$/.test(data.claim_number)) {
    errors.push({
      field: 'claim_number',
      message: 'Claim number must be in format CLM-YYYY-NNNNNN'
    });
  }

  // Validate HMO code (alphanumeric)
  if (!data.hmo_code || !/^[A-Z0-9]+$/.test(data.hmo_code)) {
    errors.push({
      field: 'hmo_code',
      message: 'HMO code must be alphanumeric'
    });
  }

  // Validate provider TIN (exactly 11 digits)
  if (!data.provider_tin || !/^\d{11}$/.test(data.provider_tin)) {
    errors.push({
      field: 'provider_tin',
      message: 'Provider TIN must be exactly 11 digits'
    });
  }

  // Validate patient policy number (1-15 alphanumeric)
  if (!data.patient_policy_number || !/^[A-Z0-9]{1,15}$/.test(data.patient_policy_number)) {
    errors.push({
      field: 'patient_policy_number',
      message: 'Policy number must be 1-15 alphanumeric characters'
    });
  }

  // Validate service date
  if (!data.service_date) {
    errors.push({
      field: 'service_date',
      message: 'Service date is required'
    });
  } else {
    const serviceDate = new Date(data.service_date);
    if (isNaN(serviceDate.getTime())) {
      errors.push({
        field: 'service_date',
        message: 'Service date must be a valid date'
      });
    } else if (serviceDate > new Date()) {
      errors.push({
        field: 'service_date',
        message: 'Service date cannot be in the future'
      });
    }
  }

  // Validate line items
  if (!data.line_items || !Array.isArray(data.line_items) || data.line_items.length === 0) {
    errors.push({
      field: 'line_items',
      message: 'Line items must be a non-empty array'
    });
  } else {
    data.line_items.forEach((item, index) => {
      // Validate CPT code (5-10 alphanumeric)
      if (!item.cpt_code || !/^[A-Z0-9]{5,10}$/.test(item.cpt_code)) {
        errors.push({
          field: `line_items[${index}].cpt_code`,
          message: 'CPT code must be 5-10 alphanumeric characters'
        });
      }

      // Validate fee (must be non-negative number)
      if (typeof item.fee !== 'number' || item.fee < 0) {
        errors.push({
          field: `line_items[${index}].fee`,
          message: 'Fee must be a non-negative number'
        });
      }

      // Validate quantity (must be positive integer)
      if (typeof item.quantity !== 'number' || item.quantity < 1 || !Number.isInteger(item.quantity)) {
        errors.push({
          field: `line_items[${index}].quantity`,
          message: 'Quantity must be a positive integer'
        });
      }
    });
  }

  return errors;
}

/**
 * Look up HMO ID by HMO code
 */
async function lookupHmoId(hmoCode: string): Promise<string | null> {
  const result = await query(
    'SELECT hmo_id FROM hmos WHERE hmo_code = $1 AND is_active = true',
    [hmoCode]
  );
  
  return result.rows.length > 0 ? result.rows[0].hmo_id : null;
}

/**
 * Look up Provider ID by TIN
 */
async function lookupProviderId(providerTin: string): Promise<string | null> {
  const result = await query(
    'SELECT provider_id FROM providers WHERE provider_tin = $1 AND is_active = true',
    [providerTin]
  );
  
  return result.rows.length > 0 ? result.rows[0].provider_id : null;
}

/**
 * Look up Patient ID by policy number
 */
async function lookupPatientId(policyNumber: string): Promise<string | null> {
  const result = await query(
    'SELECT patient_id FROM patients WHERE policy_number = $1 AND is_active = true',
    [policyNumber]
  );
  
  return result.rows.length > 0 ? result.rows[0].patient_id : null;
}

/**
 * Check if claim number already exists
 */
async function claimNumberExists(claimNumber: string): Promise<boolean> {
  const result = await query(
    'SELECT 1 FROM claims WHERE claim_number = $1',
    [claimNumber]
  );
  
  return result.rows.length > 0;
}

/**
 * Submit a new claim to the database
 * Uses transaction to ensure data integrity
 */
export async function submitClaim(data: ClaimSubmissionRequest): Promise<ClaimRecord> {
  return await transaction(async (client) => {
    // 1. Look up HMO ID
    const hmoResult = await client.query(
      'SELECT hmo_id FROM hmos WHERE hmo_code = $1 AND is_active = true',
      [data.hmo_code]
    );
    
    if (hmoResult.rows.length === 0) {
      throw new Error(`HMO with code '${data.hmo_code}' not found or inactive`);
    }
    const hmoId = hmoResult.rows[0].hmo_id;

    // 2. Look up Provider ID
    const providerResult = await client.query(
      'SELECT provider_id FROM providers WHERE provider_tin = $1 AND is_active = true',
      [data.provider_tin]
    );
    
    if (providerResult.rows.length === 0) {
      throw new Error(`Provider with TIN '${data.provider_tin}' not found or inactive`);
    }
    const providerId = providerResult.rows[0].provider_id;

    // 3. Look up Patient ID
    const patientResult = await client.query(
      'SELECT patient_id FROM patients WHERE policy_number = $1 AND is_active = true',
      [data.patient_policy_number]
    );
    
    if (patientResult.rows.length === 0) {
      throw new Error(`Patient with policy number '${data.patient_policy_number}' not found or inactive`);
    }
    const patientId = patientResult.rows[0].patient_id;

    // 4. Check if claim number already exists
    const existsResult = await client.query(
      'SELECT 1 FROM claims WHERE claim_number = $1',
      [data.claim_number]
    );
    
    if (existsResult.rows.length > 0) {
      throw new Error(`Claim number '${data.claim_number}' already exists`);
    }

    // 5. Calculate total amount
    const totalAmount = calculateClaimTotal(data.line_items);

    // 6. Insert claim into database
    const insertResult = await client.query(
      `INSERT INTO claims (
        claim_number,
        hmo_id,
        provider_id,
        patient_id,
        service_date,
        status,
        total_amount,
        notes,
        line_items
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [
        data.claim_number,
        hmoId,
        providerId,
        patientId,
        data.service_date,
        'PENDING', // Default status
        totalAmount,
        data.notes || null,
        JSON.stringify(data.line_items) // Convert to JSONB
      ]
    );

    return insertResult.rows[0] as ClaimRecord;
  });
}

/**
 * Get claim by ID
 */
export async function getClaimById(claimId: string): Promise<ClaimRecord | null> {
  const result = await query(
    'SELECT * FROM claims WHERE claim_id = $1',
    [claimId]
  );
  
  return result.rows.length > 0 ? result.rows[0] as ClaimRecord : null;
}

/**
 * Get claim by claim number
 */
export async function getClaimByNumber(claimNumber: string): Promise<ClaimRecord | null> {
  const result = await query(
    'SELECT * FROM claims WHERE claim_number = $1',
    [claimNumber]
  );
  
  return result.rows.length > 0 ? result.rows[0] as ClaimRecord : null;
}

/**
 * Get claims summary with provider and HMO details
 */
export async function getClaimsSummary(filters?: {
  status?: string;
  hmoId?: string;
  providerId?: string;
  limit?: number;
  offset?: number;
}): Promise<any[]> {
  let queryText = 'SELECT * FROM vw_claims_summary WHERE 1=1';
  const params: any[] = [];
  let paramIndex = 1;

  if (filters?.status) {
    queryText += ` AND status = $${paramIndex}`;
    params.push(filters.status);
    paramIndex++;
  }

  if (filters?.hmoId) {
    queryText += ` AND hmo_id = $${paramIndex}`;
    params.push(filters.hmoId);
    paramIndex++;
  }

  if (filters?.providerId) {
    queryText += ` AND provider_id = $${paramIndex}`;
    params.push(filters.providerId);
    paramIndex++;
  }

  queryText += ` ORDER BY submission_date DESC`;

  if (filters?.limit) {
    queryText += ` LIMIT $${paramIndex}`;
    params.push(filters.limit);
    paramIndex++;
  }

  if (filters?.offset) {
    queryText += ` OFFSET $${paramIndex}`;
    params.push(filters.offset);
  }

  const result = await query(queryText, params);
  return result.rows;
}

export default {
  validateClaimSubmission,
  calculateClaimTotal,
  submitClaim,
  getClaimById,
  getClaimByNumber,
  getClaimsSummary
};
