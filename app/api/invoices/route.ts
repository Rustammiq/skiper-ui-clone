import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const aiGenerated = searchParams.get('ai_generated');
    const customerId = searchParams.get('customer_id');

    let query = supabase
      .from('invoices')
      .select(`
        *,
        customer:customers(*)
      `)
      .order('created_at', { ascending: false });

    // Apply filters
    if (status) {
      query = query.eq('status', status);
    }
    if (aiGenerated !== null) {
      query = query.eq('ai_generated', aiGenerated === 'true');
    }
    if (customerId) {
      query = query.eq('customer_id', customerId);
    }

    const { data: invoices, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ invoices });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      customer_id,
      title,
      description,
      amount,
      subtotal,
      vat_rate = 0.21,
      vat_amount,
      due_date,
      status = 'draft',
      items = [],
      ai_generated = false,
      confidence = 0.0,
      template = null,
    } = body;

    // In a real app, you'd get the user ID from the session
    const userId = 'temp-user-id'; // This should come from authentication

    // Generate invoice number
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

    // Calculate amounts if not provided
    const calculatedSubtotal = subtotal || (amount / (1 + vat_rate));
    const calculatedVatAmount = vat_amount || (amount - calculatedSubtotal);

    const { data: invoice, error } = await supabase
      .from('invoices')
      .insert({
        user_id: userId,
        customer_id,
        invoice_number: invoiceNumber,
        title: title || description,
        description,
        amount: parseFloat(amount),
        subtotal: calculatedSubtotal,
        vat_rate: parseFloat(vat_rate),
        vat_amount: calculatedVatAmount,
        status,
        due_date,
        items: JSON.stringify(items),
        ai_generated,
        confidence: parseFloat(confidence),
        template,
      })
      .select(`
        *,
        customer:customers(*)
      `)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 });
  }
}
