/**
 * Claims Controller
 * Handles HTTP requests for claim operations
 */

import { Request, Response, NextFunction } from 'express';
import {
  validateClaimSubmission,
  submitClaim,
  getClaimById,
  getClaimByNumber,
  getClaimsSummary,
  calculateClaimTotal
} from '../services/claims.service';
import {
  ClaimSubmissionRequest,
  ClaimSubmissionResponse,
  ErrorResponse
} from '../types/claim.types';

/**
 * POST /api/claims/submit
 * Submit a new healthcare claim
 */
export async function submitClaimController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // 1. Extract and validate request body
    const claimData: ClaimSubmissionRequest = req.body;

    // 2. Validate all required fields
    const validationErrors = validateClaimSubmission(claimData);
    
    if (validationErrors.length > 0) {
      const errorResponse: ErrorResponse = {
        success: false,
        message: 'Validation failed',
        errors: validationErrors,
        timestamp: new Date().toISOString()
      };
      
      res.status(400).json(errorResponse);
      return;
    }

    // 3. Submit claim to database (with transaction)
    const claim = await submitClaim(claimData);

    // 4. Return success response with claim ID
    const successResponse: ClaimSubmissionResponse = {
      success: true,
      message: 'Claim submitted successfully',
      claim_id: claim.claim_id,
      claim_number: claim.claim_number,
      total_amount: claim.total_amount,
      timestamp: new Date().toISOString()
    };

    res.status(201).json(successResponse);
  } catch (error: any) {
    // Handle specific errors
    if (error.message?.includes('not found') || error.message?.includes('inactive')) {
      const errorResponse: ErrorResponse = {
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      };
      
      res.status(404).json(errorResponse);
      return;
    }

    if (error.message?.includes('already exists')) {
      const errorResponse: ErrorResponse = {
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      };
      
      res.status(409).json(errorResponse); // Conflict
      return;
    }

    // Database or unexpected errors
    console.error('Error submitting claim:', error);
    
    const errorResponse: ErrorResponse = {
      success: false,
      message: 'Internal server error while submitting claim',
      timestamp: new Date().toISOString()
    };
    
    res.status(500).json(errorResponse);
  }
}

/**
 * GET /api/claims/:claimId
 * Get claim by ID
 */
export async function getClaimByIdController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { claimId } = req.params;

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(claimId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid claim ID format',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const claim = await getClaimById(claimId);

    if (!claim) {
      res.status(404).json({
        success: false,
        message: 'Claim not found',
        timestamp: new Date().toISOString()
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Claim retrieved successfully',
      data: claim,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error retrieving claim:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * GET /api/claims/number/:claimNumber
 * Get claim by claim number
 */
export async function getClaimByNumberController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { claimNumber } = req.params;

    const claim = await getClaimByNumber(claimNumber);

    if (!claim) {
      res.status(404).json({
        success: false,
        message: 'Claim not found',
        timestamp: new Date().toISOString()
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Claim retrieved successfully',
      data: claim,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error retrieving claim:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * GET /api/claims
 * Get claims with optional filters
 */
export async function getClaimsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { status, hmoId, providerId, limit, offset } = req.query;

    const filters = {
      status: status as string | undefined,
      hmoId: hmoId as string | undefined,
      providerId: providerId as string | undefined,
      limit: limit ? parseInt(limit as string) : 50,
      offset: offset ? parseInt(offset as string) : 0
    };

    const claims = await getClaimsSummary(filters);

    res.status(200).json({
      success: true,
      message: 'Claims retrieved successfully',
      data: claims,
      count: claims.length,
      filters,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error retrieving claims:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      timestamp: new Date().toISOString()
    });
  }
}

export default {
  submitClaimController,
  getClaimByIdController,
  getClaimByNumberController,
  getClaimsController
};
