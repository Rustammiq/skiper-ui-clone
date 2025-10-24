import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { data: invoices, error } = await supabase
      .from('invoices')
      .select(`
        *,
        customer:customers(*)
      `)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ invoices })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch invoices' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer_id, description, amount, due_date, status } = body

    // In a real app, you'd get the user ID from the session
    const userId = 'temp-user-id' // This should come from authentication

    // Generate invoice number
    const invoiceNumber = `INV-${Date.now()}`

    const { data: invoice, error } = await supabase
      .from('invoices')
      .insert({
        user_id: userId,
        customer_id,
        invoice_number: invoiceNumber,
        description,
        amount: parseFloat(amount),
        status: status || 'draft',
        due_date
      })
      .select(`
        *,
        customer:customers(*)
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ invoice }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create invoice' }, { status: 500 })
  }
}
