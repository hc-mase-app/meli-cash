-- Migration: Add 'transfer' type to transactions
-- Description: Update CHECK constraint to allow 'transfer' type for inter-account transfers

-- Drop the old constraint
ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_type_check;

-- Add new constraint that includes 'transfer'
ALTER TABLE transactions ADD CONSTRAINT transactions_type_check 
  CHECK (type IN ('income', 'expense', 'transfer'));
