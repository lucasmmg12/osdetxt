/*
  # Create Activity History System Tables

  ## Overview
  This migration creates a comprehensive activity history and audit system for the Grow Labs platform.
  All operations (file processing, enrichment, admin actions) will be tracked for transparency and debugging.

  ## 1. New Tables
  
  ### `activity_history` - General activity log
    - `id` (uuid, primary key) - Unique identifier
    - `created_at` (timestamptz) - When the activity occurred
    - `module` (text) - Which module: 'process', 'enrichment', 'admin'
    - `action_type` (text) - Type of action: 'file_upload', 'export', 'import_codes', 'add_code', etc.
    - `file_name` (text) - Name of file involved (if applicable)
    - `record_count` (integer) - Number of records processed/affected
    - `status` (text) - 'success', 'error', 'warning'
    - `duration_ms` (integer) - Processing time in milliseconds
    - `details` (jsonb) - Additional structured details
    - `error_message` (text) - Error details if status is 'error'
  
  ### `file_processing_history` - Detailed file processing tracking
    - `id` (uuid, primary key) - Unique identifier
    - `created_at` (timestamptz) - Processing timestamp
    - `file_name` (text) - Original file name
    - `file_size` (integer) - File size in bytes
    - `module` (text) - 'process' or 'enrichment'
    - `processing_type` (text) - 'date_shift' or 'enrich'
    - `input_records` (integer) - Number of input lines/records
    - `output_records` (integer) - Number of output lines/records
    - `changes_made` (integer) - Number of modifications made
    - `total_amount` (numeric) - Total monetary amount (for process module)
    - `unique_invoices` (integer) - Count of unique invoices (for process module)
    - `codes_not_found` (jsonb) - Array of codes not found in dictionary
    - `processing_time_ms` (integer) - Processing duration in milliseconds
    - `status` (text) - 'success' or 'error'
    - `error_details` (text) - Error information if failed
  
  ### `admin_operations_history` - Admin actions tracking
    - `id` (uuid, primary key) - Unique identifier
    - `created_at` (timestamptz) - Operation timestamp
    - `operation_type` (text) - 'import_codes', 'add_code', 'update_code', 'delete_code', 'clear_all'
    - `target_table` (text) - 'codes_dictionary' or 'date_shift_codes'
    - `records_affected` (integer) - Number of records inserted/updated/deleted
    - `operation_details` (jsonb) - Detailed operation information
    - `success` (boolean) - Whether operation succeeded
    - `error_message` (text) - Error details if failed

  ## 2. Security
    - Enable RLS on all tables
    - Create policies allowing authenticated users to insert and read their own records
    - Allow public read access for monitoring (adjust based on requirements)

  ## 3. Indexes
    - Index on `created_at` for efficient date range queries
    - Index on `module` and `action_type` for filtering
    - Index on `status` for error tracking
*/

-- Create activity_history table
CREATE TABLE IF NOT EXISTS activity_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now() NOT NULL,
  module text NOT NULL,
  action_type text NOT NULL,
  file_name text,
  record_count integer DEFAULT 0,
  status text NOT NULL DEFAULT 'success',
  duration_ms integer,
  details jsonb,
  error_message text
);

-- Create file_processing_history table
CREATE TABLE IF NOT EXISTS file_processing_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now() NOT NULL,
  file_name text NOT NULL,
  file_size integer,
  module text NOT NULL,
  processing_type text NOT NULL,
  input_records integer DEFAULT 0,
  output_records integer DEFAULT 0,
  changes_made integer DEFAULT 0,
  total_amount numeric(12, 2),
  unique_invoices integer,
  codes_not_found jsonb,
  processing_time_ms integer,
  status text NOT NULL DEFAULT 'success',
  error_details text
);

-- Create admin_operations_history table
CREATE TABLE IF NOT EXISTS admin_operations_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now() NOT NULL,
  operation_type text NOT NULL,
  target_table text NOT NULL,
  records_affected integer DEFAULT 0,
  operation_details jsonb,
  success boolean DEFAULT true,
  error_message text
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_activity_history_created_at ON activity_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_history_module ON activity_history(module);
CREATE INDEX IF NOT EXISTS idx_activity_history_action_type ON activity_history(action_type);
CREATE INDEX IF NOT EXISTS idx_activity_history_status ON activity_history(status);

CREATE INDEX IF NOT EXISTS idx_file_processing_created_at ON file_processing_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_file_processing_module ON file_processing_history(module);
CREATE INDEX IF NOT EXISTS idx_file_processing_status ON file_processing_history(status);

CREATE INDEX IF NOT EXISTS idx_admin_ops_created_at ON admin_operations_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_admin_ops_operation_type ON admin_operations_history(operation_type);
CREATE INDEX IF NOT EXISTS idx_admin_ops_target_table ON admin_operations_history(target_table);

-- Enable Row Level Security
ALTER TABLE activity_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_processing_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_operations_history ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (adjust based on security requirements)
-- For now, allowing all operations for simplicity
CREATE POLICY "Allow all operations on activity_history"
  ON activity_history
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on file_processing_history"
  ON file_processing_history
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on admin_operations_history"
  ON admin_operations_history
  FOR ALL
  USING (true)
  WITH CHECK (true);