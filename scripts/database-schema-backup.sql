-- Service Desk Pro Edition - Complete Database Schema
-- This file contains the complete schema for the Service Desk system
-- Generated: April 2026

-- ============================================================
-- CREATE ASSETS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_name VARCHAR(100) NOT NULL UNIQUE,
  asset_type VARCHAR(50) NOT NULL,
  total_ticket_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT asset_name_not_empty CHECK (asset_name != ''),
  CONSTRAINT asset_type_not_empty CHECK (asset_type != ''),
  CONSTRAINT positive_ticket_count CHECK (total_ticket_count >= 0)
);

-- ============================================================
-- CREATE TICKETS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id VARCHAR(50) NOT NULL UNIQUE,
  asset_name VARCHAR(100) NOT NULL,
  issue_category VARCHAR(50) NOT NULL,
  assigned_technician VARCHAR(100) NOT NULL,
  parts_cost DECIMAL(10,2) NOT NULL DEFAULT 0,
  service_fee DECIMAL(10,2) NOT NULL DEFAULT 500,
  total_cost DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Pending',
  is_critical BOOLEAN DEFAULT FALSE,
  is_locked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT ticket_id_not_empty CHECK (ticket_id != ''),
  CONSTRAINT asset_name_not_empty CHECK (asset_name != ''),
  CONSTRAINT technician_not_empty CHECK (assigned_technician != ''),
  CONSTRAINT non_negative_parts_cost CHECK (parts_cost >= 0),
  CONSTRAINT non_negative_service_fee CHECK (service_fee >= 0),
  CONSTRAINT valid_total_cost CHECK (total_cost >= 0),
  CONSTRAINT valid_status CHECK (status IN ('Pending', 'In-Repair', 'Resolved', 'Billed')),
  CONSTRAINT is_locked_matches_billed CHECK (
    CASE WHEN status = 'Billed' THEN is_locked = TRUE ELSE TRUE END
  )
);

-- ============================================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================================

-- Ticket Status Index (for filtering by status)
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);

-- Asset Name Index (for quick asset lookups)
CREATE INDEX IF NOT EXISTS idx_tickets_asset ON tickets(asset_name);

-- Technician Index (for filtering by assigned technician)
CREATE INDEX IF NOT EXISTS idx_tickets_technician ON tickets(assigned_technician);

-- Created Date Index (for sorting and date-range queries)
CREATE INDEX IF NOT EXISTS idx_tickets_created ON tickets(created_at DESC);

-- Critical Issues Index (for quick critical issue lookup)
CREATE INDEX IF NOT EXISTS idx_tickets_critical ON tickets(is_critical) WHERE is_critical = TRUE;

-- Billed Tickets Index (for revenue calculations)
CREATE INDEX IF NOT EXISTS idx_tickets_billed ON tickets(status) WHERE status = 'Billed';

-- Asset maintenance check index
CREATE INDEX IF NOT EXISTS idx_tickets_asset_status ON tickets(asset_name, status);

-- ============================================================
-- CREATE SAMPLE DATA (FOR TESTING)
-- ============================================================

-- Sample Assets
INSERT INTO assets (asset_name, asset_type) VALUES
  ('Mac Studio', 'Workstation'),
  ('Dell Server Pro', 'Server'),
  ('ThinkPad X1', 'Laptop'),
  ('MacBook Pro M3', 'Laptop'),
  ('Ubuntu Server', 'Server')
ON CONFLICT (asset_name) DO NOTHING;

-- Sample Tickets
INSERT INTO tickets (
  ticket_id, asset_name, issue_category, assigned_technician,
  parts_cost, service_fee, total_cost, status, is_critical, is_locked
) VALUES
  -- Normal tickets
  ('TKT-001', 'Mac Studio', 'Hardware Issue', 'John Doe', 1500, 500, 2000, 'Pending', FALSE, FALSE),
  ('TKT-002', 'ThinkPad X1', 'Software Issue', 'Jane Smith', 800, 500, 1300, 'In-Repair', FALSE, FALSE),
  ('TKT-003', 'MacBook Pro M3', 'Connectivity', 'Mike Johnson', 0, 500, 500, 'Resolved', FALSE, FALSE),
  
  -- Critical tickets
  ('TKT-004', 'Dell Server Pro', 'Server Down', 'Sarah Wilson', 5000, 1000, 6000, 'In-Repair', TRUE, FALSE),
  ('TKT-005', 'Ubuntu Server', 'Security', 'Tom Brown', 3000, 1000, 4000, 'Resolved', TRUE, FALSE),
  
  -- Billed tickets (read-only)
  ('TKT-006', 'Mac Studio', 'Hardware Issue', 'John Doe', 2000, 500, 2500, 'Billed', FALSE, TRUE),
  ('TKT-007', 'Dell Server Pro', 'Server Down', 'Sarah Wilson', 8000, 1000, 9000, 'Billed', TRUE, TRUE),
  
  -- Multiple tickets on same asset (maintenance warning example)
  ('TKT-008', 'Mac Studio', 'Software Issue', 'Jane Smith', 500, 500, 1000, 'Pending', FALSE, FALSE),
  ('TKT-009', 'Mac Studio', 'Connectivity', 'Mike Johnson', 300, 500, 800, 'Resolved', FALSE, FALSE)
ON CONFLICT (ticket_id) DO NOTHING;

-- ============================================================
-- VIEWS FOR ANALYTICS (OPTIONAL)
-- ============================================================

-- View for open tickets
CREATE OR REPLACE VIEW open_tickets AS
SELECT * FROM tickets WHERE status != 'Billed';

-- View for critical issues
CREATE OR REPLACE VIEW critical_issues AS
SELECT * FROM tickets 
WHERE is_critical = TRUE AND status != 'Billed'
ORDER BY created_at DESC;

-- View for revenue
CREATE OR REPLACE VIEW revenue_summary AS
SELECT 
  COUNT(*) as billed_count,
  SUM(total_cost) as total_revenue,
  AVG(total_cost) as avg_ticket_cost,
  MAX(total_cost) as highest_ticket,
  MIN(total_cost) as lowest_ticket
FROM tickets
WHERE status = 'Billed';

-- View for asset maintenance
CREATE OR REPLACE VIEW asset_maintenance_report AS
SELECT 
  asset_name,
  COUNT(*) as total_tickets,
  SUM(CASE WHEN status = 'Billed' THEN 1 ELSE 0 END) as resolved_tickets,
  SUM(CASE WHEN is_critical THEN 1 ELSE 0 END) as critical_count,
  SUM(total_cost) as total_cost,
  CASE WHEN COUNT(*) >= 3 THEN 'CRITICAL - CONSIDER REPLACEMENT' ELSE 'OK' END as maintenance_status
FROM tickets
GROUP BY asset_name
ORDER BY total_tickets DESC;

-- ============================================================
-- NOTES
-- ============================================================
/*
SCHEMA DESIGN NOTES:

1. UNIQUE CONSTRAINTS:
   - ticket_id: Prevents duplicate ticket creation
   - asset_name: Ensures each asset is registered once

2. CHECK CONSTRAINTS:
   - Non-negative costs (parts_cost, service_fee, total_cost)
   - Valid status values (Pending, In-Repair, Resolved, Billed)
   - Locked state consistency (Billed tickets must be locked)

3. INDEXES:
   - Performance optimized for common queries (status, asset, technician)
   - Separate index for critical issues (common filter)
   - Composite index for asset + status queries

4. BUSINESS LOGIC IN DB:
   - is_critical: Pre-calculated flag for faster filtering
   - is_locked: Enforces read-only state for Billed tickets
   - total_cost: Denormalized for reporting (calculated in app)

5. VIEWS:
   - Provide quick analytics without complex queries
   - Enable easier reporting and dashboards
   - Can be queried in place of raw tables

6. TIMESTAMPS:
   - created_at: Immutable record creation time
   - updated_at: Tracks last modification (updated by application)

MIGRATION STRATEGY:
- Run this script once during initial deployment
- All sample data is optional (use only for testing)
- For production: Delete sample data before go-live
- Keep backups of schema for disaster recovery
*/
