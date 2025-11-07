-- Script untuk memeriksa data transaksi yang ada
-- Jalankan script ini untuk melihat data transaksi di database Anda

-- 1. Lihat semua transaksi yang ada
SELECT 
    id,
    type,
    amount,
    description,
    date,
    created_at,
    account_id
FROM transactions
ORDER BY date DESC
LIMIT 20;

-- 2. Lihat jumlah transaksi per tipe
SELECT 
    type,
    COUNT(*) as total,
    SUM(amount) as total_amount,
    MIN(date) as earliest_date,
    MAX(date) as latest_date
FROM transactions
GROUP BY type;

-- 3. Lihat transaksi pengeluaran (expense)
SELECT 
    t.id,
    t.amount,
    t.description,
    t.date,
    c.name as category_name,
    a.name as account_name
FROM transactions t
LEFT JOIN categories c ON t.category_id = c.id
LEFT JOIN accounts a ON t.account_id = a.id
WHERE t.type = 'expense'
ORDER BY t.date DESC
LIMIT 10;

-- 4. Lihat range tanggal transaksi
SELECT 
    MIN(date) as tanggal_pertama,
    MAX(date) as tanggal_terakhir,
    COUNT(*) as total_transaksi
FROM transactions;

-- 5. Lihat transaksi bulan ini (pastikan timezone)
SELECT 
    t.id,
    t.type,
    t.amount,
    t.date,
    t.created_at
FROM transactions t
WHERE t.date >= DATE_TRUNC('month', CURRENT_DATE)
  AND t.date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
ORDER BY t.date DESC;
