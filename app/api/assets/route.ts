import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { createAssetSchema } from '@/lib/validators';
import { getAssetTicketCount, shouldShowMaintenanceWarning } from '@/lib/ticket-service';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export async function GET(request: NextRequest) {
  try {
    const { data, error } = await supabase
      .from('assets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch assets', details: error.message },
        { status: 500 }
      );
    }

    // Enrich assets with ticket counts and maintenance warnings
    const enrichedAssets = await Promise.all(
      (data || []).map(async (asset) => ({
        ...asset,
        total_ticket_count: await getAssetTicketCount(asset.asset_name),
        needs_maintenance_warning: await shouldShowMaintenanceWarning(asset.asset_name),
      }))
    );

    return NextResponse.json({ assets: enrichedAssets });
  } catch (error) {
    console.error('[API] Error fetching assets:', error);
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
    const validation = createAssetSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const { asset_name, asset_type } = validation.data;

    // Create asset
    const { data, error } = await supabase
      .from('assets')
      .insert({
        asset_name,
        asset_type,
        total_ticket_count: 0,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to create asset', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ asset: data }, { status: 201 });
  } catch (error) {
    console.error('[API] Error creating asset:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
