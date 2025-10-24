import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const { data: invoice, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customer:customers(*)
      `)
      .eq('id', id)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ invoice });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch invoice' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const {
      customer_id,
      title,
      description,
      amount,
      subtotal,
      vat_rate,
      vat_amount,
      due_date,
      status,
      items,
      ai_generated,
      confidence,
      template,
    } = body;

    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    // Only update fields that are provided
    if (customer_id !== undefined) {updateData.customer_id = customer_id;}
    if (title !== undefined) {updateData.title = title;}
    if (description !== undefined) {updateData.description = description;}
    if (amount !== undefined) {updateData.amount = parseFloat(amount);}
    if (subtotal !== undefined) {updateData.subtotal = parseFloat(subtotal);}
    if (vat_rate !== undefined) {updateData.vat_rate = parseFloat(vat_rate);}
    if (vat_amount !== undefined) {updateData.vat_amount = parseFloat(vat_amount);}
    if (due_date !== undefined) {updateData.due_date = due_date;}
    if (status !== undefined) {updateData.status = status;}
    if (items !== undefined) {updateData.items = JSON.stringify(items);}
    if (ai_generated !== undefined) {updateData.ai_generated = ai_generated;}
    if (confidence !== undefined) {updateData.confidence = parseFloat(confidence);}
    if (template !== undefined) {updateData.template = template;}

    const { data: invoice, error } = await supabase
      .from('invoices')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        customer:customers(*)
      `)
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ invoice });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update invoice' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete invoice' }, { status: 500 });
  }
}
