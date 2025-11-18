

# Nigerian Healthcare Claims Database

PostgreSQL database schema for the Nigerian Healthcare Revenue Cycle Management (RCM) Platform.

## 📋 Overview

This database supports a clearinghouse model connecting:
- **Providers** (Hospitals, Clinics)
- **HMOs** (Health Maintenance Organizations / Insurers)
- **Patients** (Insurance policy holders)
- **Claims** (Healthcare service claims)

## 🗄️ Database Requirements

- **PostgreSQL**: 14 or higher
- **Extensions**: `uuid-ossp` (for UUID generation)

## 📁 Schema Files

| File | Description |
|------|-------------|
| `schema/01_create_tables.sql` | Complete DDL with tables, indexes, triggers, functions |
| `schema/02_insert_sample_data.sql` | Sample data for testing |
| `schema/03_query_examples.sql` | Common query patterns and examples |

## 🚀 Quick Start

### 1. Create Database

```sql
CREATE DATABASE naija_health_rcm;
\c naija_health_rcm
```

### 2. Run Schema Script

```bash
psql -U postgres -d naija_health_rcm -f schema/01_create_tables.sql
```

### 3. Insert Sample Data (Optional)

```bash
psql -U postgres -d naija_health_rcm -f schema/02_insert_sample_data.sql
```

### 4. Verify Installation

```sql
-- Check all tables
\dt

-- Verify sample data
SELECT * FROM vw_claims_summary;
```

## 📊 Database Schema

### Core Tables

#### 1. **hmos** - Health Maintenance Organizations
Insurance companies providing coverage.

| Column | Type | Description |
|--------|------|-------------|
| `hmo_id` | UUID | Primary key (auto-generated) |
| `hmo_code` | VARCHAR(50) | Unique alphanumeric code (e.g., HMO123ABC) |
| `name` | VARCHAR(255) | HMO name |
| `email` | VARCHAR(255) | Contact email |
| `phone` | VARCHAR(20) | Contact phone |
| `address` | TEXT | Physical address |
| `state` | nigerian_state | Nigerian state (ENUM) |
| `license_number` | VARCHAR(100) | Government license |
| `is_active` | BOOLEAN | Active status |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

**Constraints:**
- `hmo_code` must be alphanumeric (regex: `^[A-Z0-9]+$`)
- Email format validation

#### 2. **providers** - Healthcare Providers
Hospitals, clinics, and pharmacies.

| Column | Type | Description |
|--------|------|-------------|
| `provider_id` | UUID | Primary key (auto-generated) |
| `provider_tin` | VARCHAR(11) | Tax ID Number (exactly 11 digits) |
| `name` | VARCHAR(255) | Provider name |
| `location` | nigerian_state | Nigerian state (ENUM) |
| `address` | TEXT | Physical address |
| `email` | VARCHAR(255) | Contact email |
| `phone` | VARCHAR(20) | Contact phone |
| `facility_type` | VARCHAR(100) | Type (Hospital, Clinic, etc.) |
| `is_active` | BOOLEAN | Active status |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

**Constraints:**
- `provider_tin` must be exactly 11 digits (regex: `^\d{11}$`)

#### 3. **patients** - Patient Information
Insurance policy holders.

| Column | Type | Description |
|--------|------|-------------|
| `patient_id` | UUID | Primary key (auto-generated) |
| `policy_number` | VARCHAR(15) | Insurance policy number (1-15 alphanumeric) |
| `hmo_id` | UUID | Foreign key to hmos table |
| `first_name` | VARCHAR(100) | Patient first name |
| `last_name` | VARCHAR(100) | Patient last name |
| `middle_name` | VARCHAR(100) | Patient middle name (optional) |
| `date_of_birth` | DATE | Date of birth |
| `gender` | VARCHAR(20) | Gender (Male/Female/Other) |
| `phone` | VARCHAR(20) | Contact phone |
| `email` | VARCHAR(255) | Email address |
| `address` | TEXT | Physical address |
| `is_active` | BOOLEAN | Active status |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

**Constraints:**
- `policy_number` must be 1-15 alphanumeric characters

#### 4. **claims** - Healthcare Claims (Main Table)
Claims submitted by providers for services rendered.

| Column | Type | Description |
|--------|------|-------------|
| `claim_id` | UUID | Primary key (auto-generated) |
| `claim_number` | VARCHAR(50) | Unique claim number (CLM-YYYY-NNNNNN) |
| `hmo_id` | UUID | Foreign key to hmos |
| `provider_id` | UUID | Foreign key to providers |
| `patient_id` | UUID | Foreign key to patients |
| `service_date` | DATE | Date service was provided |
| `submission_date` | TIMESTAMPTZ | When claim was submitted |
| `status` | claim_status | Status (ENUM: PENDING/APPROVED/DENIED/etc.) |
| `total_amount` | DECIMAL(12,2) | Total claim amount in Naira |
| `approved_amount` | DECIMAL(12,2) | Approved amount (may differ from total) |
| `denial_reason` | TEXT | Reason for denial (if applicable) |
| `notes` | TEXT | Additional notes |
| `line_items` | JSONB | Array of line items (services/procedures) |
| `created_at` | TIMESTAMPTZ | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Last update timestamp |

**JSONB Line Items Structure:**
```json
[
  {
    "cpt_code": "99213",
    "fee": 25000,
    "quantity": 1,
    "diagnosis_code": "E11.9",
    "description": "Office visit - moderate complexity"
  }
]
```

**Constraints:**
- `claim_number` format: `CLM-YYYY-NNNNNN`
- `total_amount` must be non-negative
- `service_date` cannot be in the future
- `line_items` must not be empty

### Supporting Tables

#### 5. **claim_line_items** - Normalized Line Items
Normalized version of line items for easier querying.

#### 6. **claim_status_history** - Audit Trail
Tracks all status changes for claims.

#### 7. **cpt_codes** - CPT Code Reference
Current Procedural Terminology codes.

#### 8. **diagnosis_codes** - ICD-10 Reference
Diagnosis codes reference table.

## 🔧 Custom Types (ENUMs)

### claim_status
```sql
'PENDING' | 'APPROVED' | 'DENIED' | 'PROCESSING' | 'RESUBMITTED'
```

### nigerian_state
All 36 Nigerian states plus FCT:
```sql
'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa',
'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo',
'Ekiti', 'Enugu', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa',
'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
'Sokoto', 'Taraba', 'Yobe', 'Zamfara', 'FCT'
```

## ⚡ Functions

### calculate_claim_total(line_items JSONB)
Calculates total amount from JSONB line items.

```sql
SELECT calculate_claim_total(line_items) FROM claims;
```

### update_updated_at_column()
Trigger function to automatically update `updated_at` timestamp.

### log_claim_status_change()
Trigger function to log status changes to `claim_status_history`.

## 📈 Views

### vw_claims_summary
Comprehensive view of claims with provider, HMO, and patient details.

```sql
SELECT * FROM vw_claims_summary
WHERE status = 'PENDING';
```

## 🔍 Common Queries

### Get Pending Claims
```sql
SELECT * FROM claims WHERE status = 'PENDING';
```

### Claims by HMO
```sql
SELECT 
    h.name AS hmo_name,
    COUNT(c.claim_id) AS claim_count,
    SUM(c.total_amount) AS total_amount
FROM hmos h
LEFT JOIN claims c ON h.hmo_id = c.hmo_id
GROUP BY h.name;
```

### Search JSONB Line Items
```sql
-- Find claims with specific CPT code
SELECT * FROM claims
WHERE line_items @> '[{"cpt_code": "99213"}]';
```

### Claims Aging Report
```sql
SELECT 
    claim_number,
    status,
    CURRENT_DATE - submission_date::DATE AS days_pending
FROM claims
WHERE status = 'PENDING'
ORDER BY days_pending DESC;
```

**For more examples**, see `schema/03_query_examples.sql`.

## 🔐 Security Considerations

1. **UUID Primary Keys** - Prevents enumeration attacks
2. **Foreign Key Constraints** - Ensures referential integrity
3. **Input Validation** - CHECK constraints and regex patterns
4. **Audit Trail** - Status history tracking
5. **Soft Deletes** - Use `is_active` flags instead of DELETE

## 📊 Indexes

Performance-optimized indexes on:
- All foreign keys
- Frequently queried fields (status, dates, amounts)
- JSONB fields (GIN index for line_items)
- Unique constraints (claim_number, hmo_code, provider_tin, policy_number)

## 🔄 Relationships

```
hmos ──┐
       ├──> patients ──┐
       │                ├──> claims
providers ─────────────┘

claims ──> claim_line_items (optional normalized view)
claims ──> claim_status_history (audit trail)
```

## 💾 Sample Data

The sample data script includes:
- 4 HMOs (Reliance, AIICO, Hygeia, Avon)
- 5 Providers (LUTH, National Hospital Abuja, etc.)
- 4 Patients with realistic Nigerian names
- 4 Claims with various statuses
- 12 CPT codes
- 6 Diagnosis codes

## 🧪 Testing

```sql
-- Verify installation
SELECT 'HMOs' AS table_name, COUNT(*) FROM hmos
UNION ALL
SELECT 'Providers', COUNT(*) FROM providers
UNION ALL
SELECT 'Patients', COUNT(*) FROM patients
UNION ALL
SELECT 'Claims', COUNT(*) FROM claims;

-- Test JSONB queries
SELECT 
    claim_number,
    jsonb_array_length(line_items) AS item_count,
    calculate_claim_total(line_items) AS calculated_total
FROM claims;
```

## 📝 Migration Guide

To update existing tables, create migration scripts in `migrations/` directory:

```
migrations/
├── 001_add_new_field.sql
├── 002_create_new_table.sql
└── 003_alter_constraints.sql
```

## 🔧 Maintenance

### Vacuum and Analyze
```sql
VACUUM ANALYZE claims;
VACUUM ANALYZE hmos;
VACUUM ANALYZE providers;
```

### Check Index Usage
```sql
SELECT * FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
```

### Table Sizes
```sql
SELECT 
    tablename,
    pg_size_pretty(pg_total_relation_size('public.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public';
```

## 📚 Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JSONB Performance Tips](https://www.postgresql.org/docs/current/datatype-json.html)
- [Index Best Practices](https://www.postgresql.org/docs/current/indexes.html)

## 🤝 Contributing

When adding new tables or modifying schema:
1. Create a migration script
2. Update this README
3. Add sample data if applicable
4. Update query examples
5. Test thoroughly before committing

## 📄 License

TBD

---

**Version:** 1.0.0  
**Last Updated:** January 18, 2025  
**Database:** PostgreSQL 14+
