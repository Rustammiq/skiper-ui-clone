-- Auth configuration and user management functions
-- Created: 2025-01-27

-- Create a function to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to generate quote numbers
CREATE OR REPLACE FUNCTION generate_quote_number()
RETURNS TEXT AS $$
DECLARE
    new_number TEXT;
    counter INTEGER;
BEGIN
    -- Get the current year
    counter := EXTRACT(YEAR FROM NOW());
    
    -- Find the highest quote number for this year
    SELECT COALESCE(MAX(CAST(SUBSTRING(quote_number FROM 'Q' || counter || '(\d+)') AS INTEGER)), 0) + 1
    INTO counter
    FROM quotes
    WHERE quote_number LIKE 'Q' || EXTRACT(YEAR FROM NOW()) || '%';
    
    -- Format as Q{year}{counter} with leading zeros
    new_number := 'Q' || EXTRACT(YEAR FROM NOW()) || LPAD(counter::TEXT, 4, '0');
    
    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Create function to generate invoice numbers
CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS TEXT AS $$
DECLARE
    new_number TEXT;
    counter INTEGER;
BEGIN
    -- Get the current year
    counter := EXTRACT(YEAR FROM NOW());
    
    -- Find the highest invoice number for this year
    SELECT COALESCE(MAX(CAST(SUBSTRING(invoice_number FROM 'F' || counter || '(\d+)') AS INTEGER)), 0) + 1
    INTO counter
    FROM invoices
    WHERE invoice_number LIKE 'F' || EXTRACT(YEAR FROM NOW()) || '%';
    
    -- Format as F{year}{counter} with leading zeros
    new_number := 'F' || EXTRACT(YEAR FROM NOW()) || LPAD(counter::TEXT, 4, '0');
    
    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Create function to get dashboard statistics
CREATE OR REPLACE FUNCTION get_dashboard_stats(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'total_customers', (SELECT COUNT(*) FROM customers WHERE user_id = user_uuid),
        'total_quotes', (SELECT COUNT(*) FROM quotes WHERE user_id = user_uuid),
        'total_invoices', (SELECT COUNT(*) FROM invoices WHERE user_id = user_uuid),
        'total_projects', (SELECT COUNT(*) FROM projects WHERE user_id = user_uuid),
        'pending_quotes', (SELECT COUNT(*) FROM quotes WHERE user_id = user_uuid AND status = 'sent'),
        'unpaid_invoices', (SELECT COUNT(*) FROM invoices WHERE user_id = user_uuid AND status = 'sent'),
        'total_revenue', (SELECT COALESCE(SUM(amount), 0) FROM invoices WHERE user_id = user_uuid AND status = 'paid'),
        'monthly_revenue', (
            SELECT COALESCE(SUM(amount), 0) 
            FROM invoices 
            WHERE user_id = user_uuid 
            AND status = 'paid' 
            AND paid_at >= DATE_TRUNC('month', NOW())
        )
    ) INTO result;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
