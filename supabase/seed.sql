-- Seed data for QuoteFast Dashboard
-- Created: 2025-01-27

-- Insert test users (these will be created automatically when auth users are created)
-- But we can insert some test data for development

-- Insert test users first
INSERT INTO users (id, email, name, avatar_url) VALUES
('00000000-0000-0000-0000-000000000000', 'admin@example.com', 'Admin User', null);

-- Insert test customers (linked to the test user)
INSERT INTO customers (id, user_id, name, email, phone, company, address, city, postal_code, country, status, notes) VALUES
('550e8400-e29b-41d4-a716-446655440001', '00000000-0000-0000-0000-000000000000', 'Jan de Vries', 'jan.devries@example.com', '+31 6 12345678', 'De Vries BV', 'Hoofdstraat 123', 'Amsterdam', '1012 AB', 'Nederland', 'customer', 'Reguliere klant, altijd op tijd betalen'),
('550e8400-e29b-41d4-a716-446655440002', '00000000-0000-0000-0000-000000000000', 'Maria van der Berg', 'maria@vanderberg.nl', '+31 6 87654321', 'Van der Berg Advies', 'Kerkstraat 45', 'Rotterdam', '3011 AA', 'Nederland', 'prospect', 'Interesse in maandelijkse facturatie'),
('550e8400-e29b-41d4-a716-446655440003', '00000000-0000-0000-0000-000000000000', 'Piet Bakker', 'piet@bakker.com', '+31 6 11223344', 'Bakker & Partners', 'Marktplein 67', 'Utrecht', '3511 AB', 'Nederland', 'customer', 'Grote klant, veel projecten'),
('550e8400-e29b-41d4-a716-446655440004', '00000000-0000-0000-0000-000000000000', 'Lisa Jansen', 'lisa@jansen.nl', '+31 6 55667788', 'Jansen Design', 'Nieuwstraat 89', 'Den Haag', '2511 BC', 'Nederland', 'prospect', 'Startup, kleine budgetten'),
('550e8400-e29b-41d4-a716-446655440005', '00000000-0000-0000-0000-000000000000', 'Tom Mulder', 'tom@mulder.nl', '+31 6 99887766', 'Mulder IT Solutions', 'Techlaan 12', 'Eindhoven', '5612 AB', 'Nederland', 'customer', 'IT bedrijf, regelmatige opdrachten');

-- Insert test quotes
INSERT INTO quotes (id, user_id, customer_id, quote_number, title, description, amount, status, due_date) VALUES
('660e8400-e29b-41d4-a716-446655440001', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440001', 'Q20250001', 'Website redesign', 'Complete redesign van de website met moderne UI/UX', 2500.00, 'sent', '2025-02-15'),
('660e8400-e29b-41d4-a716-446655440002', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440002', 'Q20250002', 'Marketing campagne', 'Social media marketing campagne voor 3 maanden', 1800.00, 'draft', '2025-02-20'),
('660e8400-e29b-41d4-a716-446655440003', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440003', 'Q20250003', 'E-commerce platform', 'Ontwikkeling van een volledig e-commerce platform', 8500.00, 'accepted', '2025-03-01'),
('660e8400-e29b-41d4-a716-446655440004', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440004', 'Q20250004', 'Logo design', 'Nieuw logo en huisstijl voor startup', 750.00, 'sent', '2025-02-10'),
('660e8400-e29b-41d4-a716-446655440005', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440005', 'Q20250005', 'IT consultancy', 'Maandelijkse IT ondersteuning en consultancy', 1200.00, 'draft', '2025-02-25');

-- Insert test invoices
INSERT INTO invoices (id, user_id, customer_id, invoice_number, description, amount, status, due_date, paid_at) VALUES
('770e8400-e29b-41d4-a716-446655440001', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440001', 'F20250001', 'Website redesign - Voorschot', 1250.00, 'paid', '2025-01-15', '2025-01-10'),
('770e8400-e29b-41d4-a716-446655440002', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440003', 'F20250002', 'E-commerce platform - Fase 1', 3000.00, 'paid', '2025-01-20', '2025-01-18'),
('770e8400-e29b-41d4-a716-446655440003', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440005', 'F20250003', 'IT consultancy januari', 1200.00, 'sent', '2025-02-15', NULL),
('770e8400-e29b-41d4-a716-446655440004', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440001', 'F20250004', 'Website redesign - Restant', 1250.00, 'sent', '2025-02-20', NULL),
('770e8400-e29b-41d4-a716-446655440005', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440003', 'F20250005', 'E-commerce platform - Fase 2', 2500.00, 'draft', '2025-02-25', NULL);

-- Insert test projects
INSERT INTO projects (id, user_id, customer_id, name, description, status, start_date, end_date, budget) VALUES
('880e8400-e29b-41d4-a716-446655440001', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440001', 'Website Redesign', 'Complete redesign van de website', 'active', '2025-01-01', '2025-03-01', 2500.00),
('880e8400-e29b-41d4-a716-446655440002', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440003', 'E-commerce Platform', 'Ontwikkeling van een volledig e-commerce platform', 'active', '2025-01-15', '2025-04-15', 8500.00),
('880e8400-e29b-41d4-a716-446655440003', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440004', 'Logo Design', 'Nieuw logo en huisstijl', 'planning', '2025-02-01', '2025-02-15', 750.00),
('880e8400-e29b-41d4-a716-446655440004', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440005', 'IT Ondersteuning', 'Maandelijkse IT ondersteuning', 'active', '2025-01-01', '2025-12-31', 1200.00),
('880e8400-e29b-41d4-a716-446655440005', '00000000-0000-0000-0000-000000000000', '550e8400-e29b-41d4-a716-446655440002', 'Marketing Campagne', 'Social media marketing campagne', 'planning', '2025-02-15', '2025-05-15', 1800.00);
