-- ============================================================================
-- Nigerian Healthcare Claims Management System - Database Schema
-- ============================================================================
-- Version: 1.0.0
-- Database: PostgreSQL 14+
-- Description: DDL script for creating all tables, indexes, and constraints
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- ENUMS
-- ============================================================================

-- Claim status enum
CREATE TYPE claim_status AS ENUM ('PENDING', 'APPROVED', 'DENIED', 'PROCESSING', 'RESUBMITTED');

-- Nigerian states enum (36 states + FCT)
CREATE TYPE nigerian_state AS ENUM (
    'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa',
    'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo',
    'Ekiti', 'Enugu', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
    'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa',
    'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
    'Sokoto', 'Taraba', 'Yobe', 'Zamfara', 'FCT'
);

-- ============================================================================
-- TABLE: hmos
-- Health Maintenance Organizations (Insurance Companies)
-- ============================================================================

CREATE TABLE hmos (
    hmo_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hmo_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    state nigerian_state,
    license_number VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT hmo_code_format CHECK (hmo_code ~ '^[A-Z0-9]+$'),
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Index for faster lookups
CREATE INDEX idx_hmos_code ON hmos(hmo_code);
CREATE INDEX idx_hmos_active ON hmos(is_active);

-- Add comments
COMMENT ON TABLE hmos IS 'Health Maintenance Organizations (HMOs) - Insurance companies';
COMMENT ON COLUMN hmos.hmo_code IS 'Unique alphanumeric code for the HMO (e.g., HMO123ABC)';
COMMENT ON COLUMN hmos.license_number IS 'Government-issued license number';

-- ============================================================================
-- TABLE: providers
-- Healthcare Providers (Hospitals, Clinics, etc.)
-- ============================================================================

CREATE TABLE providers (
    provider_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider_tin VARCHAR(11) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    location nigerian_state NOT NULL,
    address TEXT,
    email VARCHAR(255),
    phone VARCHAR(20),
    facility_type VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT provider_tin_format CHECK (provider_tin ~ '^\d{11}$'),
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Indexes for faster lookups
CREATE INDEX idx_providers_tin ON providers(provider_tin);
CREATE INDEX idx_providers_location ON providers(location);
CREATE INDEX idx_providers_active ON providers(is_active);

-- Add comments
COMMENT ON TABLE providers IS 'Healthcare providers (hospitals, clinics, pharmacies)';
COMMENT ON COLUMN providers.provider_tin IS 'Tax Identification Number - exactly 11 digits';
COMMENT ON COLUMN providers.facility_type IS 'Type of facility (e.g., Hospital, Clinic, Pharmacy)';

-- ============================================================================
-- TABLE: patients
-- Patient Information
-- ============================================================================

CREATE TABLE patients (
    patient_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    policy_number VARCHAR(15) UNIQUE NOT NULL,
    hmo_id UUID NOT NULL REFERENCES hmos(hmo_id) ON DELETE RESTRICT,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100),
    date_of_birth DATE,
    gender VARCHAR(20),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT policy_number_format CHECK (policy_number ~ '^[A-Z0-9]{1,15}$'),
    CONSTRAINT gender_check CHECK (gender IN ('Male', 'Female', 'Other'))
);

-- Indexes
CREATE INDEX idx_patients_policy ON patients(policy_number);
CREATE INDEX idx_patients_hmo ON patients(hmo_id);
CREATE INDEX idx_patients_active ON patients(is_active);
CREATE INDEX idx_patients_name ON patients(last_name, first_name);

-- Add comments
COMMENT ON TABLE patients IS 'Patient information and policy details';
COMMENT ON COLUMN patients.policy_number IS 'Patient insurance policy number (1-15 alphanumeric)';

-- ============================================================================
-- TABLE: claims
-- Main Claims Table
-- ============================================================================

CREATE TABLE claims (
    claim_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    claim_number VARCHAR(50) UNIQUE NOT NULL,
    hmo_id UUID NOT NULL REFERENCES hmos(hmo_id) ON DELETE RESTRICT,
    provider_id UUID NOT NULL REFERENCES providers(provider_id) ON DELETE RESTRICT,
    patient_id UUID NOT NULL REFERENCES patients(patient_id) ON DELETE RESTRICT,
    service_date DATE NOT NULL,
    submission_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status claim_status DEFAULT 'PENDING',
    total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    approved_amount DECIMAL(12, 2),
    denial_reason TEXT,
    notes TEXT,
    line_items JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT claim_number_format CHECK (claim_number ~ '^CLM-\d{4}-\d{6}$'),
    CONSTRAINT total_amount_positive CHECK (total_amount >= 0),
    CONSTRAINT approved_amount_positive CHECK (approved_amount >= 0 OR approved_amount IS NULL),
    CONSTRAINT service_date_valid CHECK (service_date <= CURRENT_DATE),
    CONSTRAINT line_items_not_empty CHECK (jsonb_array_length(line_items) > 0)
);

-- Indexes for performance
CREATE INDEX idx_claims_number ON claims(claim_number);
CREATE INDEX idx_claims_hmo ON claims(hmo_id);
CREATE INDEX idx_claims_provider ON claims(provider_id);
CREATE INDEX idx_claims_patient ON claims(patient_id);
CREATE INDEX idx_claims_status ON claims(status);
CREATE INDEX idx_claims_service_date ON claims(service_date);
CREATE INDEX idx_claims_submission_date ON claims(submission_date);
CREATE INDEX idx_claims_amount ON claims(total_amount);

-- GIN index for JSONB line_items
CREATE INDEX idx_claims_line_items ON claims USING GIN (line_items);

-- Add comments
COMMENT ON TABLE claims IS 'Healthcare claims submitted by providers';
COMMENT ON COLUMN claims.claim_number IS 'Unique claim identifier (e.g., CLM-2025-001234)';
COMMENT ON COLUMN claims.line_items IS 'JSONB array of line items with CPT codes, fees, quantities, etc.';
COMMENT ON COLUMN claims.total_amount IS 'Total claim amount in Naira';
COMMENT ON COLUMN claims.approved_amount IS 'Approved amount after review (may differ from total)';

-- ============================================================================
-- TABLE: claim_line_items
-- Normalized Line Items (optional - for reporting/querying)
-- ============================================================================

CREATE TABLE claim_line_items (
    line_item_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    claim_id UUID NOT NULL REFERENCES claims(claim_id) ON DELETE CASCADE,
    line_number INTEGER NOT NULL,
    cpt_code VARCHAR(10) NOT NULL,
    description TEXT,
    fee DECIMAL(10, 2) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    diagnosis_code VARCHAR(20),
    subtotal DECIMAL(10, 2) GENERATED ALWAYS AS (fee * quantity) STORED,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT unique_claim_line CHECK (claim_id, line_number),
    CONSTRAINT cpt_code_format CHECK (cpt_code ~ '^[A-Z0-9]{5,10}$'),
    CONSTRAINT fee_positive CHECK (fee >= 0),
    CONSTRAINT quantity_positive CHECK (quantity > 0)
);

-- Indexes
CREATE INDEX idx_line_items_claim ON claim_line_items(claim_id);
CREATE INDEX idx_line_items_cpt ON claim_line_items(cpt_code);

-- Add comments
COMMENT ON TABLE claim_line_items IS 'Normalized line items for easier querying and reporting';
COMMENT ON COLUMN claim_line_items.subtotal IS 'Computed column: fee × quantity';

-- ============================================================================
-- TABLE: claim_status_history
-- Track status changes for audit trail
-- ============================================================================

CREATE TABLE claim_status_history (
    history_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    claim_id UUID NOT NULL REFERENCES claims(claim_id) ON DELETE CASCADE,
    previous_status claim_status,
    new_status claim_status NOT NULL,
    changed_by VARCHAR(255),
    change_reason TEXT,
    changed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_status_history_claim ON claim_status_history(claim_id);
CREATE INDEX idx_status_history_date ON claim_status_history(changed_at);

-- Add comments
COMMENT ON TABLE claim_status_history IS 'Audit trail for claim status changes';

-- ============================================================================
-- TABLE: cpt_codes
-- CPT Code Reference Table
-- ============================================================================

CREATE TABLE cpt_codes (
    cpt_code VARCHAR(10) PRIMARY KEY,
    description TEXT NOT NULL,
    category VARCHAR(100),
    standard_fee DECIMAL(10, 2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT cpt_code_format CHECK (cpt_code ~ '^[A-Z0-9]{5,10}$'),
    CONSTRAINT standard_fee_positive CHECK (standard_fee >= 0 OR standard_fee IS NULL)
);

-- Indexes
CREATE INDEX idx_cpt_codes_active ON cpt_codes(is_active);
CREATE INDEX idx_cpt_codes_category ON cpt_codes(category);

-- Add comments
COMMENT ON TABLE cpt_codes IS 'Reference table for Current Procedural Terminology (CPT) codes';

-- ============================================================================
-- TABLE: diagnosis_codes
-- ICD-10 Diagnosis Codes Reference
-- ============================================================================

CREATE TABLE diagnosis_codes (
    diagnosis_code VARCHAR(20) PRIMARY KEY,
    description TEXT NOT NULL,
    category VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_diagnosis_codes_active ON diagnosis_codes(is_active);
CREATE INDEX idx_diagnosis_codes_category ON diagnosis_codes(category);

-- Add comments
COMMENT ON TABLE diagnosis_codes IS 'Reference table for ICD-10 diagnosis codes';

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate claim total from line_items JSONB
CREATE OR REPLACE FUNCTION calculate_claim_total(line_items JSONB)
RETURNS DECIMAL AS $$
DECLARE
    total DECIMAL := 0;
    item JSONB;
BEGIN
    FOR item IN SELECT * FROM jsonb_array_elements(line_items)
    LOOP
        total := total + ((item->>'fee')::DECIMAL * (item->>'quantity')::INTEGER);
    END LOOP;
    RETURN total;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to log claim status changes
CREATE OR REPLACE FUNCTION log_claim_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO claim_status_history (claim_id, previous_status, new_status, changed_by)
        VALUES (NEW.claim_id, OLD.status, NEW.status, current_user);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Update updated_at on HMOs
CREATE TRIGGER update_hmos_updated_at
    BEFORE UPDATE ON hmos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at on Providers
CREATE TRIGGER update_providers_updated_at
    BEFORE UPDATE ON providers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at on Patients
CREATE TRIGGER update_patients_updated_at
    BEFORE UPDATE ON patients
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at on Claims
CREATE TRIGGER update_claims_updated_at
    BEFORE UPDATE ON claims
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Log claim status changes
CREATE TRIGGER log_claim_status_change_trigger
    AFTER UPDATE ON claims
    FOR EACH ROW
    EXECUTE FUNCTION log_claim_status_change();

-- Update updated_at on CPT codes
CREATE TRIGGER update_cpt_codes_updated_at
    BEFORE UPDATE ON cpt_codes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Update updated_at on Diagnosis codes
CREATE TRIGGER update_diagnosis_codes_updated_at
    BEFORE UPDATE ON diagnosis_codes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- VIEWS
-- ============================================================================

-- View for claim summary with provider and HMO details
CREATE OR REPLACE VIEW vw_claims_summary AS
SELECT 
    c.claim_id,
    c.claim_number,
    c.service_date,
    c.submission_date,
    c.status,
    c.total_amount,
    c.approved_amount,
    p.name AS provider_name,
    p.provider_tin,
    p.location AS provider_location,
    h.name AS hmo_name,
    h.hmo_code,
    pt.first_name || ' ' || pt.last_name AS patient_name,
    pt.policy_number,
    jsonb_array_length(c.line_items) AS line_item_count
FROM claims c
JOIN providers p ON c.provider_id = p.provider_id
JOIN hmos h ON c.hmo_id = h.hmo_id
JOIN patients pt ON c.patient_id = pt.patient_id;

-- Add comment
COMMENT ON VIEW vw_claims_summary IS 'Summary view of claims with provider, HMO, and patient details';

-- ============================================================================
-- GRANTS (Optional - adjust based on your user roles)
-- ============================================================================

-- Example: Grant permissions to application user
-- GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO app_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO app_user;

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
