import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { Customer } from '@/types/database';

export async function GET(request: NextRequest) {
  try {
    const { data: customers, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ customers });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch customers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, company, address, city, postal_code, country, status, notes } = body;

    // In a real app, you'd get the user ID from the session
    const userId = 'temp-user-id'; // This should come from authentication

    const { data: customer, error } = await supabase
      .from('customers')
      .insert({
        user_id: userId,
        name,
        email,
        phone,
        company,
        address,
        city,
        postal_code,
        country: country || 'Nederland',
        status: status || 'prospect',
        notes,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ customer }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}
