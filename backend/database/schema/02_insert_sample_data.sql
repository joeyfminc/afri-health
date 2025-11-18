-- ============================================================================
-- Sample Data for Nigerian Healthcare Claims Management System
-- ============================================================================
-- Description: Insert sample data for development and testing
-- ============================================================================

-- ============================================================================
-- INSERT SAMPLE HMOs
-- ============================================================================

INSERT INTO hmos (hmo_code, name, email, phone, address, state, license_number, is_active) VALUES
('HMO456RELIANCE', 'Reliance HMO', 'info@reliancehmo.com', '08012345678', '123 Victoria Island, Lagos', 'Lagos', 'LIC-HMO-001', true),
('HMO123AIICO', 'AIICO Multishield', 'contact@aiico.com', '08098765432', '45 Broad Street, Lagos', 'Lagos', 'LIC-HMO-002', true),
('HMO789HYGEIA', 'Hygeia HMO', 'support@hygeiahmo.com', '08011122233', '12 Awolowo Road, Ikoyi', 'Lagos', 'LIC-HMO-003', true),
('HMO555AVON', 'Avon HMO', 'info@avonhmo.com', '08033344455', '78 Adeola Odeku Street', 'Lagos', 'LIC-HMO-004', true);

-- ============================================================================
-- INSERT SAMPLE PROVIDERS
-- ============================================================================

INSERT INTO providers (provider_tin, name, location, address, email, phone, facility_type, is_active) VALUES
('12345678901', 'Lagos University Teaching Hospital', 'Lagos', 'Idi-Araba, Surulere, Lagos', 'info@luth.edu.ng', '08055566677', 'Teaching Hospital', true),
('98765432109', 'National Hospital Abuja', 'FCT', 'Plot 132 Central District, Abuja', 'info@nationalhospital.gov.ng', '08077788899', 'Federal Hospital', true),
('11223344556', 'St. Nicholas Hospital', 'Lagos', '57 Campbell Street, Lagos Island', 'contact@snh.com.ng', '08066677788', 'Private Hospital', true),
('99887766554', 'University College Hospital', 'Oyo', 'Queen Elizabeth Road, Ibadan', 'info@uch-ibadan.org.ng', '08044455566', 'Teaching Hospital', true),
('55544433322', 'Lagos State University Teaching Hospital', 'Lagos', 'Oba Akinjobi Way, Ikeja', 'info@lasuth.org.ng', '08022233344', 'State Hospital', true);

-- ============================================================================
-- INSERT SAMPLE PATIENTS
-- ============================================================================

INSERT INTO patients (policy_number, hmo_id, first_name, last_name, middle_name, date_of_birth, gender, phone, email, address, is_active) VALUES
(
    'POL789XYZ456',
    (SELECT hmo_id FROM hmos WHERE hmo_code = 'HMO456RELIANCE'),
    'Chinedu',
    'Okafor',
    'Emeka',
    '1985-06-15',
    'Male',
    '08099988877',
    'chinedu.okafor@email.com',
    '45 Allen Avenue, Ikeja, Lagos',
    true
),
(
    'ABC123DEF',
    (SELECT hmo_id FROM hmos WHERE hmo_code = 'HMO123AIICO'),
    'Amina',
    'Bello',
    'Fatima',
    '1990-03-22',
    'Female',
    '08088877766',
    'amina.bello@email.com',
    '12 Ahmadu Bello Way, Abuja',
    true
),
(
    'XYZ987POL123',
    (SELECT hmo_id FROM hmos WHERE hmo_code = 'HMO789HYGEIA'),
    'Oluwaseun',
    'Adebayo',
    'Toluwani',
    '1992-11-08',
    'Male',
    '08077766655',
    'seun.adebayo@email.com',
    '89 Admiralty Way, Lekki, Lagos',
    true
),
(
    'SURG2025001',
    (SELECT hmo_id FROM hmos WHERE hmo_code = 'HMO555AVON'),
    'Ngozi',
    'Okeke',
    'Chioma',
    '1978-01-30',
    'Female',
    '08066655544',
    'ngozi.okeke@email.com',
    '23 Herbert Macaulay Street, Yaba, Lagos',
    true
);

-- ============================================================================
-- INSERT SAMPLE CPT CODES
-- ============================================================================

INSERT INTO cpt_codes (cpt_code, description, category, standard_fee, is_active) VALUES
('99213', 'Office visit - Established patient, moderate complexity', 'Evaluation & Management', 25000.00, true),
('99214', 'Office visit - Established patient, detailed examination', 'Evaluation & Management', 35000.00, true),
('99212', 'Office visit - Established patient, straightforward', 'Evaluation & Management', 20000.00, true),
('80053', 'Comprehensive metabolic panel', 'Laboratory', 15000.00, true),
('85025', 'Complete blood count with differential', 'Laboratory', 8000.00, true),
('J3301', 'Injection, triamcinolone acetonide, per 10mg', 'Medication', 12000.00, true),
('47562', 'Laparoscopic cholecystectomy', 'Surgery', 850000.00, true),
('00790', 'Anesthesia for surgery', 'Anesthesia', 250000.00, true),
('99232', 'Hospital follow-up care', 'Evaluation & Management', 45000.00, true),
('36415', 'Blood collection', 'Laboratory', 8000.00, true),
('J1100', 'Dexamethasone sodium phosphate injection', 'Medication', 5000.00, true),
('J2000', 'Aminocaproic acid injection', 'Medication', 3500.00, true);

-- ============================================================================
-- INSERT SAMPLE DIAGNOSIS CODES
-- ============================================================================

INSERT INTO diagnosis_codes (diagnosis_code, description, category, is_active) VALUES
('E11.9', 'Type 2 diabetes mellitus without complications', 'Endocrine', true),
('M79.3', 'Panniculitis', 'Musculoskeletal', true),
('K80.20', 'Calculus of gallbladder without cholecystitis', 'Digestive', true),
('I10', 'Essential (primary) hypertension', 'Circulatory', true),
('J18.9', 'Pneumonia, unspecified organism', 'Respiratory', true),
('R50.9', 'Fever, unspecified', 'Symptoms', true);

-- ============================================================================
-- INSERT SAMPLE CLAIMS
-- ============================================================================

-- Sample Claim 1: Comprehensive outpatient visit
INSERT INTO claims (
    claim_number,
    hmo_id,
    provider_id,
    patient_id,
    service_date,
    status,
    total_amount,
    line_items
) VALUES (
    'CLM-2025-001234',
    (SELECT hmo_id FROM hmos WHERE hmo_code = 'HMO456RELIANCE'),
    (SELECT provider_id FROM providers WHERE provider_tin = '12345678901'),
    (SELECT patient_id FROM patients WHERE policy_number = 'POL789XYZ456'),
    '2025-01-15',
    'PENDING',
    72000.00,
    '[
        {
            "cpt_code": "99213",
            "fee": 25000,
            "quantity": 1,
            "diagnosis_code": "E11.9",
            "description": "Office visit - Established patient, moderate complexity"
        },
        {
            "cpt_code": "80053",
            "fee": 15000,
            "quantity": 1,
            "diagnosis_code": "E11.9",
            "description": "Comprehensive metabolic panel"
        },
        {
            "cpt_code": "85025",
            "fee": 8000,
            "quantity": 1,
            "description": "Complete blood count with differential"
        },
        {
            "cpt_code": "J3301",
            "fee": 12000,
            "quantity": 2,
            "diagnosis_code": "E11.9",
            "description": "Injection, triamcinolone acetonide, per 10mg"
        }
    ]'::JSONB
);

-- Sample Claim 2: Minimal claim
INSERT INTO claims (
    claim_number,
    hmo_id,
    provider_id,
    patient_id,
    service_date,
    status,
    total_amount,
    line_items
) VALUES (
    'CLM-2025-001235',
    (SELECT hmo_id FROM hmos WHERE hmo_code = 'HMO123AIICO'),
    (SELECT provider_id FROM providers WHERE provider_tin = '98765432109'),
    (SELECT patient_id FROM patients WHERE policy_number = 'ABC123DEF'),
    '2025-01-18',
    'APPROVED',
    20000.00,
    '[
        {
            "cpt_code": "99212",
            "fee": 20000,
            "quantity": 1
        }
    ]'::JSONB
);

-- Sample Claim 3: High-value surgery claim
INSERT INTO claims (
    claim_number,
    hmo_id,
    provider_id,
    patient_id,
    service_date,
    status,
    total_amount,
    approved_amount,
    line_items
) VALUES (
    'CLM-2025-001236',
    (SELECT hmo_id FROM hmos WHERE hmo_code = 'HMO555AVON'),
    (SELECT provider_id FROM providers WHERE provider_tin = '55544433322'),
    (SELECT patient_id FROM patients WHERE policy_number = 'SURG2025001'),
    '2025-01-20',
    'APPROVED',
    1275000.00,
    1200000.00,
    '[
        {
            "cpt_code": "47562",
            "fee": 850000,
            "quantity": 1,
            "diagnosis_code": "K80.20",
            "description": "Laparoscopic cholecystectomy"
        },
        {
            "cpt_code": "00790",
            "fee": 250000,
            "quantity": 1,
            "diagnosis_code": "K80.20",
            "description": "Anesthesia for surgery"
        },
        {
            "cpt_code": "99232",
            "fee": 45000,
            "quantity": 3,
            "description": "Hospital follow-up care - 3 days"
        },
        {
            "cpt_code": "36415",
            "fee": 8000,
            "quantity": 5,
            "description": "Blood collection - 5 samples"
        }
    ]'::JSONB
);

-- Sample Claim 4: Processing claim
INSERT INTO claims (
    claim_number,
    hmo_id,
    provider_id,
    patient_id,
    service_date,
    status,
    total_amount,
    line_items
) VALUES (
    'CLM-2025-001237',
    (SELECT hmo_id FROM hmos WHERE hmo_code = 'HMO789HYGEIA'),
    (SELECT provider_id FROM providers WHERE provider_tin = '11223344556'),
    (SELECT patient_id FROM patients WHERE policy_number = 'XYZ987POL123'),
    '2025-01-22',
    'PROCESSING',
    120000.00,
    '[
        {
            "cpt_code": "J1100",
            "fee": 5000,
            "quantity": 10,
            "description": "Medication - 10 units"
        },
        {
            "cpt_code": "J2000",
            "fee": 3500,
            "quantity": 20,
            "description": "Medication - 20 units"
        }
    ]'::JSONB
);

-- ============================================================================
-- VERIFY DATA
-- ============================================================================

-- Count records in each table
SELECT 'HMOs' AS table_name, COUNT(*) AS record_count FROM hmos
UNION ALL
SELECT 'Providers', COUNT(*) FROM providers
UNION ALL
SELECT 'Patients', COUNT(*) FROM patients
UNION ALL
SELECT 'Claims', COUNT(*) FROM claims
UNION ALL
SELECT 'CPT Codes', COUNT(*) FROM cpt_codes
UNION ALL
SELECT 'Diagnosis Codes', COUNT(*) FROM diagnosis_codes;

-- Show summary of claims
SELECT * FROM vw_claims_summary;

-- ============================================================================
-- END OF SAMPLE DATA
-- ============================================================================
