-- ============================================================================
-- Common Query Examples for Nigerian Healthcare Claims System
-- ============================================================================

-- ============================================================================
-- 1. BASIC QUERIES
-- ============================================================================

-- Get all pending claims
SELECT * FROM claims WHERE status = 'PENDING';

-- Get all claims for a specific HMO
SELECT 
    c.*,
    h.name AS hmo_name
FROM claims c
JOIN hmos h ON c.hmo_id = h.hmo_id
WHERE h.hmo_code = 'HMO456RELIANCE';

-- Get all claims from a specific provider
SELECT 
    c.*,
    p.name AS provider_name
FROM claims c
JOIN providers p ON c.provider_id = p.provider_id
WHERE p.provider_tin = '12345678901';

-- ============================================================================
-- 2. JSONB QUERIES (Line Items)
-- ============================================================================

-- Get claims with specific CPT code
SELECT 
    claim_number,
    service_date,
    total_amount,
    line_items
FROM claims
WHERE line_items @> '[{"cpt_code": "99213"}]';

-- Extract all CPT codes from a claim
SELECT 
    claim_number,
    jsonb_array_elements(line_items)->>'cpt_code' AS cpt_code,
    jsonb_array_elements(line_items)->>'description' AS description
FROM claims
WHERE claim_number = 'CLM-2025-001234';

-- Calculate total from line items using JSONB
SELECT 
    claim_number,
    calculate_claim_total(line_items) AS calculated_total,
    total_amount AS stored_total
FROM claims;

-- Find claims with line items over a certain fee
SELECT 
    claim_number,
    service_date,
    item->>'cpt_code' AS cpt_code,
    (item->>'fee')::DECIMAL AS fee
FROM claims,
    jsonb_array_elements(line_items) AS item
WHERE (item->>'fee')::DECIMAL > 100000;

-- ============================================================================
-- 3. AGGREGATE QUERIES
-- ============================================================================

-- Total claims by status
SELECT 
    status,
    COUNT(*) AS claim_count,
    SUM(total_amount) AS total_amount,
    AVG(total_amount) AS average_amount
FROM claims
GROUP BY status
ORDER BY claim_count DESC;

-- Total claims by HMO
SELECT 
    h.name AS hmo_name,
    COUNT(c.claim_id) AS claim_count,
    SUM(c.total_amount) AS total_amount
FROM hmos h
LEFT JOIN claims c ON h.hmo_id = c.hmo_id
GROUP BY h.name
ORDER BY total_amount DESC;

-- Total claims by provider
SELECT 
    p.name AS provider_name,
    p.location,
    COUNT(c.claim_id) AS claim_count,
    SUM(c.total_amount) AS total_amount
FROM providers p
LEFT JOIN claims c ON p.provider_id = c.provider_id
GROUP BY p.provider_id, p.name, p.location
ORDER BY total_amount DESC;

-- Monthly claim statistics
SELECT 
    DATE_TRUNC('month', service_date) AS month,
    COUNT(*) AS claim_count,
    SUM(total_amount) AS total_amount,
    AVG(total_amount) AS average_amount
FROM claims
GROUP BY DATE_TRUNC('month', service_date)
ORDER BY month DESC;

-- ============================================================================
-- 4. ADVANCED REPORTING QUERIES
-- ============================================================================

-- Claims summary with approval rates
SELECT 
    h.name AS hmo_name,
    COUNT(*) AS total_claims,
    COUNT(*) FILTER (WHERE c.status = 'APPROVED') AS approved_claims,
    COUNT(*) FILTER (WHERE c.status = 'DENIED') AS denied_claims,
    COUNT(*) FILTER (WHERE c.status = 'PENDING') AS pending_claims,
    ROUND(
        100.0 * COUNT(*) FILTER (WHERE c.status = 'APPROVED') / NULLIF(COUNT(*), 0),
        2
    ) AS approval_rate_percent
FROM hmos h
LEFT JOIN claims c ON h.hmo_id = c.hmo_id
GROUP BY h.name
ORDER BY total_claims DESC;

-- Top 10 most used CPT codes
SELECT 
    item->>'cpt_code' AS cpt_code,
    item->>'description' AS description,
    COUNT(*) AS usage_count,
    SUM((item->>'fee')::DECIMAL * (item->>'quantity')::INTEGER) AS total_billed
FROM claims,
    jsonb_array_elements(line_items) AS item
GROUP BY item->>'cpt_code', item->>'description'
ORDER BY usage_count DESC
LIMIT 10;

-- Provider performance report
SELECT 
    p.name AS provider_name,
    p.location,
    COUNT(c.claim_id) AS total_claims,
    COUNT(*) FILTER (WHERE c.status = 'APPROVED') AS approved_claims,
    SUM(c.total_amount) AS total_billed,
    SUM(c.approved_amount) AS total_approved,
    ROUND(AVG(c.total_amount), 2) AS avg_claim_amount
FROM providers p
LEFT JOIN claims c ON p.provider_id = c.provider_id
GROUP BY p.provider_id, p.name, p.location
ORDER BY total_billed DESC;

-- Claims aging report (days since submission)
SELECT 
    claim_number,
    status,
    submission_date,
    CURRENT_DATE - submission_date::DATE AS days_pending,
    CASE 
        WHEN CURRENT_DATE - submission_date::DATE < 7 THEN 'Fresh'
        WHEN CURRENT_DATE - submission_date::DATE < 30 THEN 'Recent'
        WHEN CURRENT_DATE - submission_date::DATE < 90 THEN 'Aging'
        ELSE 'Critical'
    END AS aging_category,
    total_amount
FROM claims
WHERE status = 'PENDING'
ORDER BY days_pending DESC;

-- ============================================================================
-- 5. PATIENT-SPECIFIC QUERIES
-- ============================================================================

-- Get all claims for a specific patient
SELECT 
    c.claim_number,
    c.service_date,
    c.status,
    c.total_amount,
    p.name AS provider_name,
    h.name AS hmo_name
FROM claims c
JOIN patients pt ON c.patient_id = pt.patient_id
JOIN providers p ON c.provider_id = p.provider_id
JOIN hmos h ON c.hmo_id = h.hmo_id
WHERE pt.policy_number = 'POL789XYZ456'
ORDER BY c.service_date DESC;

-- Patient claim history with totals
SELECT 
    pt.first_name || ' ' || pt.last_name AS patient_name,
    pt.policy_number,
    COUNT(c.claim_id) AS total_claims,
    SUM(c.total_amount) AS lifetime_claims_value,
    MAX(c.service_date) AS last_service_date
FROM patients pt
LEFT JOIN claims c ON pt.patient_id = c.patient_id
GROUP BY pt.patient_id, pt.first_name, pt.last_name, pt.policy_number
ORDER BY lifetime_claims_value DESC;

-- ============================================================================
-- 6. FINANCIAL QUERIES
-- ============================================================================

-- Claims with significant differences between billed and approved amounts
SELECT 
    claim_number,
    total_amount AS billed_amount,
    approved_amount,
    (total_amount - approved_amount) AS difference,
    ROUND(100.0 * (total_amount - approved_amount) / total_amount, 2) AS difference_percent
FROM claims
WHERE approved_amount IS NOT NULL
    AND total_amount > approved_amount
ORDER BY difference DESC;

-- Monthly revenue by HMO
SELECT 
    h.name AS hmo_name,
    DATE_TRUNC('month', c.service_date) AS month,
    SUM(c.total_amount) AS total_billed,
    SUM(c.approved_amount) AS total_approved
FROM hmos h
JOIN claims c ON h.hmo_id = c.hmo_id
WHERE c.service_date >= CURRENT_DATE - INTERVAL '6 months'
GROUP BY h.name, DATE_TRUNC('month', c.service_date)
ORDER BY month DESC, total_billed DESC;

-- ============================================================================
-- 7. AUDIT QUERIES
-- ============================================================================

-- Claims status change history
SELECT 
    c.claim_number,
    sh.previous_status,
    sh.new_status,
    sh.changed_by,
    sh.change_reason,
    sh.changed_at
FROM claim_status_history sh
JOIN claims c ON sh.claim_id = c.claim_id
ORDER BY sh.changed_at DESC
LIMIT 50;

-- High-value claims requiring review (over 500,000 Naira)
SELECT 
    claim_number,
    service_date,
    total_amount,
    status,
    p.name AS provider_name,
    h.name AS hmo_name
FROM claims c
JOIN providers p ON c.provider_id = p.provider_id
JOIN hmos h ON c.hmo_id = h.hmo_id
WHERE total_amount > 500000
ORDER BY total_amount DESC;

-- ============================================================================
-- 8. SEARCH QUERIES
-- ============================================================================

-- Search claims by provider name or location
SELECT 
    c.claim_number,
    c.service_date,
    c.total_amount,
    c.status,
    p.name AS provider_name,
    p.location
FROM claims c
JOIN providers p ON c.provider_id = p.provider_id
WHERE p.name ILIKE '%Lagos%'
    OR p.location::TEXT ILIKE '%Lagos%'
ORDER BY c.service_date DESC;

-- Search for claims within a date range
SELECT * FROM vw_claims_summary
WHERE service_date BETWEEN '2025-01-01' AND '2025-01-31'
ORDER BY service_date DESC;

-- ============================================================================
-- 9. DATA QUALITY CHECKS
-- ============================================================================

-- Find claims where total_amount doesn't match calculated total
SELECT 
    claim_number,
    total_amount AS stored_total,
    calculate_claim_total(line_items) AS calculated_total,
    ABS(total_amount - calculate_claim_total(line_items)) AS difference
FROM claims
WHERE ABS(total_amount - calculate_claim_total(line_items)) > 0.01;

-- Find providers without any claims
SELECT 
    p.name,
    p.provider_tin,
    p.location
FROM providers p
LEFT JOIN claims c ON p.provider_id = c.provider_id
WHERE c.claim_id IS NULL;

-- Find HMOs with patients but no claims
SELECT 
    h.name AS hmo_name,
    COUNT(DISTINCT pt.patient_id) AS patient_count,
    COUNT(c.claim_id) AS claim_count
FROM hmos h
JOIN patients pt ON h.hmo_id = pt.hmo_id
LEFT JOIN claims c ON pt.patient_id = c.patient_id
GROUP BY h.name
HAVING COUNT(c.claim_id) = 0;

-- ============================================================================
-- 10. PERFORMANCE OPTIMIZATION QUERIES
-- ============================================================================

-- Check index usage
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan AS index_scans,
    idx_tup_read AS tuples_read,
    idx_tup_fetch AS tuples_fetched
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;

-- Table sizes
SELECT 
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- ============================================================================
-- END OF QUERY EXAMPLES
-- ============================================================================
