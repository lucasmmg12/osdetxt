/*
  # Create Codes Dictionary Table

  1. New Tables
    - `codes_dictionary`
      - `id` (uuid, primary key)
      - `code` (text, unique, not null) - The 6-digit code (e.g., "400101")
      - `description` (text, not null) - The description of the code
      - `type` (text, not null) - "P" for Prestación or "M" for Medicamento
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `codes_dictionary` table
    - Add policy for public read access (dictionary data is not sensitive)
    - Add policy for authenticated users to insert/update codes

  3. Indexes
    - Create index on `code` column for fast lookups
    - Create index on `type` column for filtering

  4. Notes
    - The table will store 862+ codes with their descriptions
    - By default all codes are type "P" except code "922503" which is type "M"
    - This table is independent from the existing date adjustment process
*/

-- Create the codes_dictionary table
CREATE TABLE IF NOT EXISTS codes_dictionary (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  description text NOT NULL,
  type text NOT NULL DEFAULT 'P',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT valid_type CHECK (type IN ('P', 'M')),
  CONSTRAINT valid_code CHECK (code ~ '^\d{6}$')
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_codes_dictionary_code ON codes_dictionary(code);
CREATE INDEX IF NOT EXISTS idx_codes_dictionary_type ON codes_dictionary(type);

-- Enable RLS
ALTER TABLE codes_dictionary ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read codes (public data)
CREATE POLICY "Anyone can read codes dictionary"
  ON codes_dictionary
  FOR SELECT
  USING (true);

-- Allow authenticated users to insert codes
CREATE POLICY "Authenticated users can insert codes"
  ON codes_dictionary
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to update codes
CREATE POLICY "Authenticated users can update codes"
  ON codes_dictionary
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to delete codes
CREATE POLICY "Authenticated users can delete codes"
  ON codes_dictionary
  FOR DELETE
  TO authenticated
  USING (true);

-- Insert the sample codes from the existing processor
INSERT INTO codes_dictionary (code, description, type) VALUES
  ('400101', 'Terapia Intensiva Polivalente', 'P'),
  ('400103', 'Terapia Intermedia de Adultos', 'P'),
  ('400177', 'Terapia Intensiva Pediátrica', 'P'),
  ('431162', 'UTIP - Adicional con ARM/VNI (OSDE)', 'P'),
  ('405066', 'Terapia Intermedia Pediátrica (OSDE)', 'P'),
  ('435101', 'Internación Clínica Pediátrica', 'P'),
  ('400167', 'Cuidados Especiales Neonatológicos', 'P'),
  ('400170', 'Internación en UTI Neonatal sin ARM', 'P'),
  ('400172', 'Internación en UTI Neonatal con ARM', 'P'),
  ('410162', 'Unidad de Cuidados Especiales - Luminoterapia (OSDE)', 'P'),
  ('430161', 'Pensión en Habitación Individual', 'P'),
  ('430101', 'Pensión en Habitación Compartida', 'P'),
  ('430185', 'Sala de Recuperación', 'P'),
  ('430187', 'Sala de Recuperación hasta 2 horas', 'P'),
  ('400179', 'Terapia Intermedia de Adultos (OSDE)', 'P'),
  ('922503', 'Medicamento Especial', 'M')
ON CONFLICT (code) DO NOTHING;