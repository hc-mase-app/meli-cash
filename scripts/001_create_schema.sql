-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
  icon VARCHAR(50),
  color VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  amount DECIMAL(15, 2) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  description TEXT,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create settings table
CREATE TABLE IF NOT EXISTS settings (
  id SERIAL PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert default categories
INSERT INTO categories (name, type, icon, color) VALUES
  ('Gaji', 'income', 'Briefcase', 'emerald'),
  ('Freelance', 'income', 'Code', 'blue'),
  ('Investasi', 'income', 'TrendingUp', 'purple'),
  ('Lainnya', 'income', 'DollarSign', 'green'),
  ('Makanan', 'expense', 'UtensilsCrossed', 'orange'),
  ('Transportasi', 'expense', 'Car', 'red'),
  ('Belanja', 'expense', 'ShoppingBag', 'pink'),
  ('Hiburan', 'expense', 'Tv', 'indigo'),
  ('Tagihan', 'expense', 'FileText', 'yellow'),
  ('Kesehatan', 'expense', 'Heart', 'rose'),
  ('Pendidikan', 'expense', 'GraduationCap', 'cyan'),
  ('Lainnya', 'expense', 'MoreHorizontal', 'gray')
ON CONFLICT DO NOTHING;

-- Insert default settings
INSERT INTO settings (key, value) VALUES
  ('currency', 'IDR'),
  ('theme', 'light'),
  ('dateFormat', 'DD/MM/YYYY')
ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
