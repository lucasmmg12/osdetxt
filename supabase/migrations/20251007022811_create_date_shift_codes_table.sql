/*
  # Create Date Shift Codes Table

  1. New Tables
    - `date_shift_codes`
      - `id` (uuid, primary key)
      - `code` (text, unique, not null) - The 6-digit code for date shifting logic
      - `description` (text, not null) - The description of the code
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `date_shift_codes` table
    - Add policy for public read access (dictionary data is not sensitive)
    - Add policy for authenticated users to insert/update/delete codes

  3. Indexes
    - Create index on `code` column for fast lookups

  4. Notes
    - This table stores ONLY the 16 specific codes used for date shifting logic
    - This is separate from codes_dictionary which contains 864+ codes for enrichment
    - Only these 16 codes will trigger the date adjustment algorithm
*/

-- Create the date_shift_codes table
CREATE TABLE IF NOT EXISTS date_shift_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  description text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_code_format CHECK (code ~ '^\d{6}$')
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_date_shift_codes_code ON date_shift_codes(code);

-- Enable RLS
ALTER TABLE date_shift_codes ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read date shift codes (public data)
CREATE POLICY "Anyone can read date shift codes"
  ON date_shift_codes
  FOR SELECT
  USING (true);

-- Allow authenticated users to insert codes
CREATE POLICY "Authenticated users can insert date shift codes"
  ON date_shift_codes
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to update codes
CREATE POLICY "Authenticated users can update date shift codes"
  ON date_shift_codes
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to delete codes
CREATE POLICY "Authenticated users can delete date shift codes"
  ON date_shift_codes
  FOR DELETE
  TO authenticated
  USING (true);

-- Insert the 16 specific codes for date shifting logic
INSERT INTO date_shift_codes (code, description) VALUES
  ('400101', 'Terapia Intensiva Polivalente'),
  ('400103', 'Terapia Intermedia de Adultos'),
  ('400177', 'Terapia Intensiva Pediátrica'),
  ('431162', 'UTIP - Adicional con ARM/VNI (OSDE)'),
  ('405066', 'Terapia Intermedia Pediátrica (OSDE)'),
  ('435101', 'Internación Clínica Pediátrica'),
  ('400167', 'Cuidados Especiales Neonatológicos'),
  ('400170', 'Internación en UTI Neonatal sin ARM'),
  ('400172', 'Internación en UTI Neonatal con ARM'),
  ('410162', 'Unidad de Cuidados Especiales - Luminoterapia'),
  ('430161', 'Pensión en Habitación Individual'),
  ('430101', 'Pensión en Habitación Compartida'),
  ('430185', 'Sala de Recuperación'),
  ('430187', 'Sala de Recuperación hasta 2 horas'),
  ('400179', 'Terapia Intermedia de Adultos (OSDE)')
ON CONFLICT (code) DO NOTHING;