-- Vestifirm Production Database Seed
-- Generated from development database
-- Execute this script against your production database

-- IMPORTANT: Run these statements in order to respect foreign key constraints
-- If your production database already has data, you may need to adjust or skip certain inserts

-- ============================================================================
-- 1. APP SETTINGS
-- ============================================================================
INSERT INTO app_settings (id, app_name, tagline, contact_email, contact_phone, description, logo_url, platform_revenue_rate, updated_at) VALUES
('dca53596-617f-4a00-97fa-9fdf074f527b', 'Vestifirm', 'Professional Portfolio Tracking', NULL, NULL, NULL, NULL, 2.50, '2025-10-30 03:35:55.606');

-- ============================================================================
-- 2. USERS
-- ============================================================================
INSERT INTO users (id, email, password_hash, name, role, referral_code, referral_points, status, created_at, trading_enabled) VALUES
('41868c8c-d59e-40fc-bb0c-f33c77c60e32', 'admin@vestifirm.com', '$2b$10$M9RFdb8x971.eaT6s8awHuPta8olfkAeOxFiCK9D2/Y26h0KhKKwW', 'Vestifirm', 'admin', NULL, 0, 'active', '2025-10-30 00:07:00.344568', false),
('07e14077-cd1f-415f-b3ab-bf79dfd6958f', 'manager@vestifirm.com', '$2b$10$MP4ax8JVq/KucyIyaIds7.qUEBOc1qoixDe2tKH1Al5vQOHFPUYCu', 'Sirack', 'manager', NULL, 0, 'active', '2025-10-30 00:51:43.313499', false),
('cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', 'user@vestifirm.com', '$2b$10$hxn7y8xJX0OQbZIGRJheSusf8f9jGXRE0DORe6d4q3laywJ9AZj.C', 'Regular User', 'user', NULL, 0, 'active', '2025-10-30 00:51:43.404024', false),
('48f787c0-3e1e-4f0a-bc66-992205557faf', 'invitee@vestifirm.com', '$2b$10$ipNOEgAZP4BcN7wW0tkhNOT35KpCMpDgNnQVncDHv35VCBHA8yq0C', 'Invitee User', 'invitee', NULL, 0, 'active', '2025-10-30 00:51:43.497026', false),
('50e0cfc5-e32a-4d7a-9b99-4f77db0a5208', 'promise@vestifirm.com', '$2b$10$Dqo.5nEWcxX/KZRHXu6Aj.cV5FgfQ4L8/AsAxp/./.lM0lCgzljvK', 'Promise N', 'user', 'USER27ADCE5B', 0, 'active', '2025-10-30 23:04:37.515607', false);

-- ============================================================================
-- 3. INVITATION CODES
-- ============================================================================
INSERT INTO invitation_codes (id, code, role, max_uses, current_uses, status, created_by, expires_at, created_at, uses_left) VALUES
('eca4bb90-1953-40fa-87d8-3acd12032f51', 'ADMIN2025', 'admin', 5, 0, 'active', NULL, NULL, '2025-10-30 00:07:00.392223', NULL),
('d3de6414-dacb-4585-a94c-c4b120b0491b', 'MANAGER2025', 'manager', 10, 0, 'active', NULL, NULL, '2025-10-30 00:07:00.453216', NULL),
('808c9633-8a1c-4b1b-930d-5144ff6a5589', 'USER2025', 'user', 50, 0, 'active', NULL, NULL, '2025-10-30 00:07:00.48757', NULL),
('248d1080-3920-4a07-a1ae-177fd3b59a8c', 'INVITEE2025', 'invitee', 100, 0, 'active', NULL, NULL, '2025-10-30 00:07:00.523173', NULL),
('91c238e1-a1e8-44bb-9124-d9c5c7852743', 'TEST1761787678067', 'user', 10, 0, 'active', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', '2025-10-31 00:00:00', '2025-10-30 01:28:10.840415', NULL),
('c637b50c-e83b-4163-8966-7f7ec496f9f2', 'MYREF3095', 'user', 5, 0, 'active', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, '2025-10-30 21:02:24.941459', NULL),
('0a8b96e3-90da-4dcd-921c-2b6b90889489', 'MYREF5625', 'invitee', 10, 0, 'active', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, '2025-10-30 21:03:23.358386', NULL),
('40acf40f-d971-47fb-91c8-6421dab2830a', 'PROXIMTY321', 'invitee', 5, 0, 'active', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, '2025-10-30 22:05:47.281805', NULL),
('aef5d5f2-b6f8-453a-9ab9-b6fc3c400c96', 'TEST-SIGNIN-CODE', 'user', 100, 0, 'active', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', NULL, '2025-10-30 22:06:55.213443', NULL),
('42d86ded-faf8-439d-9950-760ba81572c3', 'REF-MY09E7UX', 'invitee', 10, 0, 'active', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, '2025-10-30 22:08:50.441173', NULL);

-- ============================================================================
-- 4. TRADE SYMBOLS
-- ============================================================================
INSERT INTO trade_symbols (id, symbol, name, exchange, added_by, created_at) VALUES
('d2c5c2ab-09c1-48d8-8466-cb89ce000f47', 'AAPL', 'Apple Inc.', 'NASDAQ', NULL, '2025-10-30 00:07:00.562287'),
('ee43f9f2-99be-4627-96a5-caa70d3a702a', 'GOOGL', 'Alphabet Inc.', 'NASDAQ', NULL, '2025-10-30 00:07:00.598424'),
('8bc88357-4a14-411b-8291-df87ab44423d', 'MSFT', 'Microsoft Corporation', 'NASDAQ', NULL, '2025-10-30 00:07:00.631946'),
('215b866a-9834-4293-92f6-d4c9a8d387ac', 'TSLA', 'Tesla, Inc.', 'NASDAQ', NULL, '2025-10-30 00:07:00.666455'),
('0b2895ad-4787-46d2-a81f-8530d547a494', 'AMZN', 'Amazon.com, Inc.', 'NASDAQ', NULL, '2025-10-30 00:07:00.699684'),
('93b29ffb-c41a-4620-b3ee-ee21a2690154', 'NVDA', 'NVIDIA Corporation', 'NASDAQ', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', '2025-10-30 01:28:47.129241'),
('bdee763c-092b-4218-90dd-51f1f7314607', 'TS51996', 'Test Symbol Inc.', 'NASDAQ', '07e14077-cd1f-415f-b3ab-bf79dfd6958f', '2025-10-30 01:37:36.652109'),
('714ed056-2133-42e3-8fe6-38c5360cc952', 'PLTR', 'Palantir Technologies Inc', 'NASDAQ', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', '2025-10-31 01:27:11.628208');

-- ============================================================================
-- 5. PORTFOLIOS
-- ============================================================================
-- No portfolio records in development database

-- ============================================================================
-- 6. TRANSACTIONS
-- ============================================================================
INSERT INTO transactions (id, user_id, portfolio_id, type, amount, symbol, balance_after, description, transaction_date, created_at, created_by, status, quantity, price_per_share, direction, funding_source) VALUES
('565fb1a9-6af7-4308-953d-fb72ace296a8', '50e0cfc5-e32a-4d7a-9b99-4f77db0a5208', NULL, 'deposit', 15000.00, NULL, 15000.00, NULL, '2025-10-30 23:05:26.726', '2025-10-30 23:05:26.73428', '50e0cfc5-e32a-4d7a-9b99-4f77db0a5208', 'approved', NULL, NULL, NULL, NULL),
('1e7f54ff-ba12-416e-a54c-571b631b8020', '50e0cfc5-e32a-4d7a-9b99-4f77db0a5208', NULL, 'trade', 5000.00, 'PLTR', 20000.00, NULL, '2025-10-31 00:22:19.111', '2025-10-31 00:22:19.125208', '50e0cfc5-e32a-4d7a-9b99-4f77db0a5208', 'rejected', NULL, NULL, NULL, NULL),
('435bd45c-0771-4261-803b-3e82fedfdb15', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, 'trade', -594.00, 'PLTR', -594.00, NULL, '2025-10-31 01:24:08.028', '2025-10-31 01:24:08.039434', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', 'approved', 3.0000, 198.00, 'buy', NULL),
('ce84a2b2-c12b-4c70-8be3-b343e7c8268a', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, 'withdrawal', -3265.00, NULL, -3265.00, NULL, '2025-10-31 01:24:35.427', '2025-10-31 01:24:35.437424', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', 'approved', NULL, NULL, NULL, NULL),
('37519b08-f893-4538-8e78-11196788e653', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', NULL, 'deposit', 1500.00, NULL, 1500.00, 'Deposit for AAPL trade', '2025-10-31 03:01:21.92', '2025-10-31 03:01:21.928844', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', 'approved', NULL, NULL, NULL, NULL),
('65e177a5-649a-4d34-8c8f-237d2bd962ff', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', NULL, 'trade', -1500.00, 'AAPL', 0.00, NULL, '2025-10-31 03:01:21.952', '2025-10-31 03:01:21.960746', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', 'approved', 10.0000, 150.00, 'buy', 'new_deposit'),
('83faca0b-6e24-466b-999e-14fd12869c42', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', NULL, 'trade', 1500.00, 'AAPL', 1500.00, NULL, '2025-10-31 03:02:48.069', '2025-10-31 03:02:48.077636', '41868c8c-d59e-40fc-bb0c-f33c77c60e32', 'approved', 10.0000, 150.00, 'sell', NULL),
('36b474fb-5f9d-4fc7-b6c1-b96a3b9a9c0a', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, 'deposit', 1250.00, NULL, -2015.00, 'Deposit for AAPL trade', '2025-10-31 03:12:50.558', '2025-10-31 03:12:50.567952', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', 'approved', NULL, NULL, NULL, NULL),
('c69990dc-66cc-40ca-b19a-f49453828257', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, 'trade', -1250.00, 'TSLA', -3265.00, NULL, '2025-10-31 03:12:50.62', '2025-10-31 03:12:50.6291', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', 'approved', 5.0000, 250.00, 'buy', 'new_deposit'),
('1d3a6730-cc0a-42f2-babf-a7ecbd4c942c', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, 'trade', 540.00, 'AAPL', -2725.00, NULL, '2025-10-31 03:14:04.879', '2025-10-31 03:14:04.89306', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', 'approved', 3.0000, 180.00, 'sell', NULL),
('a80e48ad-8903-4ab7-b682-f6163220677b', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', NULL, 'deposit', 6800.00, NULL, 3535.00, NULL, '2025-10-31 03:14:11.811', '2025-10-31 03:14:11.819819', 'cbb6cd81-7c32-4b5e-842c-c7e2d5cfbacd', 'approved', NULL, NULL, NULL, NULL);

-- ============================================================================
-- 7. REFERRALS
-- ============================================================================
-- No referral records in development database

-- ============================================================================
-- COMPLETION NOTES
-- ============================================================================
-- This seed file contains:
-- - 5 users (1 admin, 1 manager, 2 regular users, 1 invitee)
-- - 10 invitation codes
-- - 8 trade symbols (AAPL, GOOGL, MSFT, TSLA, AMZN, NVDA, test symbols)
-- - 11 transactions (deposits, withdrawals, trades)
-- - No portfolios or referrals (tables were empty in dev)
--
-- PASSWORDS (bcrypt hashed):
-- - admin@vestifirm.com: admin123
-- - manager@vestifirm.com: manager123  
-- - user@vestifirm.com: user123
-- - invitee@vestifirm.com: invitee123
-- - promise@vestifirm.com: promise123
--
-- NOTE: You may want to change these passwords in production for security!
--
-- USAGE:
-- psql -h <production_host> -U <production_user> -d <production_db> -f production_seed.sql
