/**
 * Naija-Health Express Server
 * 
 * Main server file for the Nigerian Healthcare Claims Management System
 * 
 * @module index
 */

import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';
import { 
  NaijaHealthClaim,
  validateClaim,
  calculateClaimTotal,
  sampleNaijaHealthClaim,
  minimalSampleClaim,
  createClaim,
  isNaijaHealthClaim
} from './naija-health';

// Load environment variables
dotenv.config();

// Initialize Express app
const app: Express = express();

// Configuration
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Logging middleware (only in development)
if (NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  timestamp: string;
}

interface ErrorResponse {
  success: false;
  message: string;
  errors?: string[];
  timestamp: string;
  path?: string;
  method?: string;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Creates a standardized success response
 */
function successResponse<T>(data: T, message?: string): ApiResponse<T> {
  return {
    success: true,
    message: message || 'Request successful',
    data,
    timestamp: new Date().toISOString()
  };
}

/**
 * Creates a standardized error response
 */
function errorResponse(message: string, errors?: string[]): ApiResponse {
  return {
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString()
  };
}

// ============================================================================
// ROUTES
// ============================================================================

/**
 * Health check endpoint
 * GET /health
 */
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: NODE_ENV,
    version: '1.0.0'
  });
});

/**
 * Root endpoint
 * GET /
 */
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    message: 'Welcome to Naija-Health API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      claims: {
        getAll: 'GET /api/claims',
        getById: 'GET /api/claims/:id',
        create: 'POST /api/claims',
        validate: 'POST /api/claims/validate',
        samples: 'GET /api/claims/samples'
      }
    },
    documentation: '/api/docs'
  });
});

/**
 * Get all claims (placeholder - would connect to database)
 * GET /api/claims
 */
app.get('/api/claims', (req: Request, res: Response) => {
  // In production, this would fetch from database
  const sampleClaims = [sampleNaijaHealthClaim, minimalSampleClaim];
  
  res.status(200).json(
    successResponse(sampleClaims, 'Claims retrieved successfully')
  );
});

/**
 * Get claim by ID (placeholder)
 * GET /api/claims/:id
 */
app.get('/api/claims/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  
  // In production, this would query the database
  if (id === sampleNaijaHealthClaim.claim_id) {
    return res.status(200).json(
      successResponse(sampleNaijaHealthClaim, 'Claim found')
    );
  }
  
  if (id === minimalSampleClaim.claim_id) {
    return res.status(200).json(
      successResponse(minimalSampleClaim, 'Claim found')
    );
  }
  
  res.status(404).json(
    errorResponse(`Claim with ID ${id} not found`)
  );
});

/**
 * Create a new claim
 * POST /api/claims
 */
app.post('/api/claims', (req: Request, res: Response) => {
  try {
    // Type guard check
    if (!isNaijaHealthClaim(req.body)) {
      return res.status(400).json(
        errorResponse('Invalid claim format. Please check the required fields.')
      );
    }

    const claim: NaijaHealthClaim = req.body;

    // Validate the claim
    const validation = validateClaim(claim);
    
    if (!validation.isValid) {
      return res.status(400).json(
        errorResponse('Claim validation failed', validation.errors)
      );
    }

    // Calculate total
    const total = calculateClaimTotal(claim);

    // In production, save to database here
    
    res.status(201).json(
      successResponse(
        { 
          claim,
          total,
          currency: 'NGN'
        },
        'Claim created successfully'
      )
    );
  } catch (error) {
    console.error('Error creating claim:', error);
    res.status(500).json(
      errorResponse('Internal server error while creating claim')
    );
  }
});

/**
 * Validate a claim without saving
 * POST /api/claims/validate
 */
app.post('/api/claims/validate', (req: Request, res: Response) => {
  try {
    // Type guard check
    if (!isNaijaHealthClaim(req.body)) {
      return res.status(400).json(
        errorResponse('Invalid claim format')
      );
    }

    const claim: NaijaHealthClaim = req.body;
    const validation = validateClaim(claim);
    
    if (validation.isValid) {
      const total = calculateClaimTotal(claim);
      
      return res.status(200).json(
        successResponse(
          {
            isValid: true,
            claim_id: claim.claim_id,
            total,
            currency: 'NGN',
            line_items_count: claim.line_items.length
          },
          'Claim is valid'
        )
      );
    } else {
      return res.status(400).json({
        success: false,
        message: 'Claim validation failed',
        isValid: false,
        errors: validation.errors,
        timestamp: new Date().toISOString()
      });
    }
  } catch (error) {
    console.error('Error validating claim:', error);
    res.status(500).json(
      errorResponse('Internal server error while validating claim')
    );
  }
});

/**
 * Get sample claims for testing
 * GET /api/claims/samples
 */
app.get('/api/claims/samples', (req: Request, res: Response) => {
  res.status(200).json(
    successResponse(
      {
        comprehensive: sampleNaijaHealthClaim,
        minimal: minimalSampleClaim
      },
      'Sample claims retrieved successfully'
    )
  );
});

/**
 * Calculate claim total
 * POST /api/claims/calculate
 */
app.post('/api/claims/calculate', (req: Request, res: Response) => {
  try {
    if (!isNaijaHealthClaim(req.body)) {
      return res.status(400).json(
        errorResponse('Invalid claim format')
      );
    }

    const claim: NaijaHealthClaim = req.body;
    const total = calculateClaimTotal(claim);
    
    res.status(200).json(
      successResponse(
        {
          claim_id: claim.claim_id,
          total,
          currency: 'NGN',
          line_items: claim.line_items.map(item => ({
            cpt_code: item.cpt_code,
            description: item.description,
            subtotal: item.fee * item.quantity
          }))
        },
        'Claim total calculated successfully'
      )
    );
  } catch (error) {
    console.error('Error calculating claim total:', error);
    res.status(500).json(
      errorResponse('Internal server error while calculating total')
    );
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

/**
 * 404 handler - catch all unmatched routes
 */
app.use((req: Request, res: Response) => {
  const errorResp: ErrorResponse = {
    success: false,
    message: 'Route not found',
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method
  };
  
  res.status(404).json(errorResp);
});

/**
 * Global error handler
 */
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);
  
  const errorResp: ErrorResponse = {
    success: false,
    message: NODE_ENV === 'development' ? err.message : 'Internal server error',
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method
  };
  
  res.status(500).json(errorResp);
});

// ============================================================================
// SERVER START
// ============================================================================

/**
 * Start the Express server
 */
const server = app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🏥 Naija-Health Server Started');
  console.log('='.repeat(50));
  console.log(`📡 Server running on port: ${PORT}`);
  console.log(`🌍 Environment: ${NODE_ENV}`);
  console.log(`🕒 Started at: ${new Date().toISOString()}`);
  console.log('='.repeat(50));
  console.log('📚 Available endpoints:');
  console.log(`   - Health Check: http://localhost:${PORT}/health`);
  console.log(`   - API Root: http://localhost:${PORT}/`);
  console.log(`   - Claims: http://localhost:${PORT}/api/claims`);
  console.log('='.repeat(50));
});

/**
 * Graceful shutdown handler
 */
process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed successfully');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed successfully');
    process.exit(0);
  });
});

// Export for testing
export default app;
