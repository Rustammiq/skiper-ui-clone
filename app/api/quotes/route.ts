import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { data: quotes, error } = await supabase
      .from('quotes')
      .select(`
        *,
        customer:customers(*)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ quotes });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch quotes' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customer_id, title, description, amount, due_date, status } = body;

    // In a real app, you'd get the user ID from the session
    const userId = 'temp-user-id'; // This should come from authentication

    // Generate quote number
    const quoteNumber = `QUO-${Date.now()}`;

    const { data: quote, error } = await supabase
      .from('quotes')
      .insert({
        user_id: userId,
        customer_id,
        quote_number: quoteNumber,
        title,
        description,
        amount: parseFloat(amount),
        status: status || 'draft',
        due_date,
      })
      .select(`
        *,
        customer:customers(*)
      `)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ quote }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create quote' }, { status: 500 });
  }
}
