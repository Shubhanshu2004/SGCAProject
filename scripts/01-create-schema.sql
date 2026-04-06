-- Create Assets Table
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_name VARCHAR(255) NOT NULL UNIQUE,
  asset_type VARCHAR(100) NOT NULL,
  total_ticket_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Tickets Table
CREATE TABLE IF NOT EXISTS tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id VARCHAR(50) NOT NULL UNIQUE,
  asset_id UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  asset_name VARCHAR(255) NOT NULL,
  issue_category VARCHAR(100) NOT NULL,
  assigned_technician VARCHAR(255) NOT NULL,
  parts_cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
  service_fee DECIMAL(10, 2) NOT NULL DEFAULT 500,
  total_cost DECIMAL(10, 2) NOT NULL DEFAULT 500,
  status VARCHAR(50) NOT NULL DEFAULT 'Pending',
  is_critical BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_status CHECK (status IN ('Pending', 'In-Repair', 'Resolved', 'Billed')),
  CONSTRAINT non_negative_parts_cost CHECK (parts_cost >= 0),
  CONSTRAINT non_negative_service_fee CHECK (service_fee >= 0)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_tickets_asset_id ON tickets(asset_id);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_tickets_is_critical ON tickets(is_critical);
CREATE INDEX IF NOT EXISTS idx_tickets_assigned_technician ON tickets(assigned_technician);
CREATE INDEX IF NOT EXISTS idx_tickets_asset_name ON tickets(asset_name);
CREATE INDEX IF NOT EXISTS idx_assets_asset_name ON assets(asset_name);

-- Enable Row Level Security (RLS) for security
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;

-- Create policies allowing all operations (since this is an admin dashboard)
CREATE POLICY "Allow all operations on assets" ON assets
  FOR ALL USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Allow all operations on tickets" ON tickets
  FOR ALL USING (TRUE) WITH CHECK (TRUE);
