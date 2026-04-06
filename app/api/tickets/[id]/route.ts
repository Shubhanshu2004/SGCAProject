import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { updateTicketSchema } from '@/lib/validators';
import {
  calculateServiceFee,
  calculateTotalCost,
  isCriticalIssue,
  isTicketLocked,
  isValidStatusTransition,
} from '@/lib/ticket-service';
import { handleError, ValidationError, NotFoundError, ForbiddenError } from '@/lib/error-handler';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { data, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ticket: data });
  } catch (error) {
    console.error('[API] Error fetching ticket:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();

    // Validate input
    const validation = updateTicketSchema.safeParse(body);
    if (!validation.success) {
      return handleError(validation.error);
    }

    // Fetch current ticket
    const { data: currentTicket, error: fetchError } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', params.id)
      .single();

    if (fetchError || !currentTicket) {
      return handleError(
        new NotFoundError(`Ticket with ID "${params.id}" not found`)
      );
    }

    // Edge case: Check if ticket is locked (Billed status) - read-only
    if (isTicketLocked(currentTicket.status)) {
      return handleError(
        new ForbiddenError(
          'Cannot edit a billed ticket - it is now read-only and locked'
        )
      );
    }

    // Edge case: Validate status transition is allowed
    if (body.status && !isValidStatusTransition(currentTicket.status, body.status)) {
      return handleError(
        new ValidationError(
          `Invalid status transition from "${currentTicket.status}" to "${body.status}". ` +
          `Valid transitions: ${getValidTransitions(currentTicket.status)}`
        )
      );
    }

    // Edge case: Prevent marking as Billed with zero total cost
    if (body.status === 'Billed') {
      const partsCost = body.parts_cost ?? currentTicket.parts_cost;
      if (partsCost === 0) {
        return handleError(
          new ValidationError(
            'Cannot mark as Billed with zero parts cost. Parts cost must be greater than 0.'
          )
        );
      }
    }

    // Recalculate costs if issue_category or parts_cost changed
    let updateData: any = body;
    const issueCategory = body.issue_category || currentTicket.issue_category;
    const partsCost = body.parts_cost ?? currentTicket.parts_cost;

    // Edge case: Validate non-negative cost
    if (partsCost < 0) {
      return handleError(
        new ValidationError('Parts cost cannot be negative')
      );
    }

    const service_fee = calculateServiceFee(issueCategory);
    const total_cost = calculateTotalCost(service_fee, partsCost);
    const is_critical = isCriticalIssue(issueCategory);

    updateData = {
      ...updateData,
      service_fee,
      total_cost,
      is_critical,
      is_locked: body.status === 'Billed' ? true : currentTicket.is_locked,
      updated_at: new Date().toISOString(),
    };

    // Update ticket
    const { data, error } = await supabase
      .from('tickets')
      .update(updateData)
      .eq('id', params.id)
      .select()
      .single();

    if (error) {
      return handleError(error);
    }

    return NextResponse.json({ ticket: data });
  } catch (error) {
    return handleError(error);
  }
}

// Helper function to show valid transitions
function getValidTransitions(currentStatus: string): string {
  const transitions: Record<string, string> = {
    'Pending': 'In-Repair',
    'In-Repair': 'Resolved or Pending',
    'Resolved': 'Billed or In-Repair',
    'Billed': 'None (read-only)',
  };
  return transitions[currentStatus] || 'Unknown';
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Fetch ticket to check status
    const { data: ticket, error: fetchError } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', params.id)
      .single();

    if (fetchError || !ticket) {
      return NextResponse.json(
        { error: 'Ticket not found' },
        { status: 404 }
      );
    }

    // Prevent deletion of billed tickets
    if (isTicketLocked(ticket.status)) {
      return NextResponse.json(
        { error: 'Cannot delete a billed ticket' },
        { status: 403 }
      );
    }

    // Delete ticket
    const { error: deleteError } = await supabase
      .from('tickets')
      .delete()
      .eq('id', params.id);

    if (deleteError) {
      return NextResponse.json(
        { error: 'Failed to delete ticket', details: deleteError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Ticket deleted successfully' });
  } catch (error) {
    console.error('[API] Error deleting ticket:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
