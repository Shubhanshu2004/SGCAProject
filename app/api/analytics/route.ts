import { NextResponse } from 'next/server';
import {
  getTotalOpenTickets,
  calculateTotalRevenue,
  getMostServicedAsset,
  getCriticalIssuesCount,
} from '@/lib/ticket-service';

export async function GET() {
  try {
    const [totalOpenTickets, totalRevenue, mostServicedAsset, criticalIssuesCount] =
      await Promise.all([
        getTotalOpenTickets(),
        calculateTotalRevenue(),
        getMostServicedAsset(),
        getCriticalIssuesCount(),
      ]);

    return NextResponse.json({
      analytics: {
        totalOpenTickets,
        totalRevenue,
        mostServicedAsset: mostServicedAsset || 'N/A',
        criticalIssuesCount,
      },
    });
  } catch (error) {
    console.error('[API] Error fetching analytics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
