import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { createTicketSchema } from '@/lib/validators';
import {
  calculateServiceFee,
  calculateTotalCost,
  isCriticalIssue,
  ticketIdExists,
} from '@/lib/ticket-service';
import { handleError, ValidationError, ConflictError } from '@/lib/error-handler';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const assetName = searchParams.get('asset_name');
    const technician = searchParams.get('technician');

    let query = supabase.from('tickets').select('*');

    if (assetName) {
      query = query.ilike('asset_name', `%${assetName}%`);
    }

    if (technician) {
      query = query.ilike('assigned_technician', `%${technician}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch tickets', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ tickets: data || [] });
  } catch (error) {
    console.error('[API] Error fetching tickets:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = createTicketSchema.safeParse(body);
    if (!validation.success) {
      return handleError(validation.error);
    }

    const { ticket_id, asset_name, issue_category, assigned_technician, parts_cost } =
      validation.data;

    // Edge case: Check for duplicate ticket ID
    const exists = await ticketIdExists(ticket_id);
    if (exists) {
      return handleError(
        new ConflictError(
          `Ticket ID "${ticket_id}" already exists. Please use a unique ID.`
        )
      );
    }

    // Edge case: Validate parts cost (cannot be negative)
    if (parts_cost < 0) {
      return handleError(
        new ValidationError('Parts cost cannot be negative')
      );
    }

    // Calculate fees
    const service_fee = calculateServiceFee(issue_category);
    const total_cost = calculateTotalCost(service_fee, parts_cost);
    const is_critical = isCriticalIssue(issue_category);

    // Create ticket with transaction-like behavior
    const { data, error } = await supabase
      .from('tickets')
      .insert({
        ticket_id,
        asset_name,
        issue_category,
        assigned_technician,
        parts_cost,
        service_fee,
        total_cost,
        status: 'Pending',
        is_critical,
        is_locked: false,
      })
      .select()
      .single();

    if (error) {
      // Handle unique constraint violation
      if (error.message.includes('unique constraint')) {
        return handleError(
          new ConflictError(
            `Ticket ID "${ticket_id}" already exists. Please use a unique ID.`
          )
        );
      }
      return handleError(error);
    }

    return NextResponse.json({ ticket: data }, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
