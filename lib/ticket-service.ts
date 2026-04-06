import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

const BASE_SERVICE_FEE = 500; // ₹500
const CRITICAL_SERVICE_FEE = 1000; // ₹1000 for critical issues
const CRITICAL_CATEGORIES = ['Server Down', 'Security'];
const HIGH_MAINTENANCE_THRESHOLD = 3;

export interface Ticket {
  id: string;
  ticket_id: string;
  asset_name: string;
  issue_category: string;
  assigned_technician: string;
  parts_cost: number;
  service_fee: number;
  total_cost: number;
  status: 'Pending' | 'In-Repair' | 'Resolved' | 'Billed';
  is_critical: boolean;
  is_locked: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Calculate service fee based on issue category
 * Critical issues (Server Down, Security) have double fee
 */
export function calculateServiceFee(issueCategory: string): number {
  return CRITICAL_CATEGORIES.includes(issueCategory) ? CRITICAL_SERVICE_FEE : BASE_SERVICE_FEE;
}

/**
 * Check if issue is critical
 */
export function isCriticalIssue(issueCategory: string): boolean {
  return CRITICAL_CATEGORIES.includes(issueCategory);
}

/**
 * Calculate total cost
 */
export function calculateTotalCost(serviceFee: number, partsCost: number): number {
  return serviceFee + partsCost;
}

/**
 * Check if ticket is locked (Billed status = read-only)
 */
export function isTicketLocked(status: string): boolean {
  return status === 'Billed';
}

/**
 * Validate status transition
 */
export function isValidStatusTransition(currentStatus: string, newStatus: string): boolean {
  const validTransitions: Record<string, string[]> = {
    'Pending': ['In-Repair', 'Pending'],
    'In-Repair': ['Resolved', 'In-Repair', 'Pending'],
    'Resolved': ['Billed', 'Resolved', 'In-Repair'],
    'Billed': [], // No transitions from Billed (locked state)
  };

  return validTransitions[currentStatus]?.includes(newStatus) ?? false;
}

/**
 * Get asset maintenance count
 */
export async function getAssetTicketCount(assetName: string): Promise<number> {
  const { count } = await supabase
    .from('tickets')
    .select('*', { count: 'exact' })
    .eq('asset_name', assetName);

  return count || 0;
}

/**
 * Check if asset requires maintenance warning
 */
export async function shouldShowMaintenanceWarning(assetName: string): Promise<boolean> {
  const count = await getAssetTicketCount(assetName);
  return count >= HIGH_MAINTENANCE_THRESHOLD;
}

/**
 * Calculate total revenue from billed tickets
 */
export async function calculateTotalRevenue(): Promise<number> {
  const { data } = await supabase
    .from('tickets')
    .select('total_cost')
    .eq('status', 'Billed');

  return data?.reduce((sum, ticket) => sum + ticket.total_cost, 0) || 0;
}

/**
 * Get most serviced asset
 */
export async function getMostServicedAsset(): Promise<string | null> {
  const { data } = await supabase
    .from('tickets')
    .select('asset_name');

  if (!data || data.length === 0) return null;

  const assetCounts = data.reduce(
    (acc, ticket) => {
      acc[ticket.asset_name] = (acc[ticket.asset_name] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return Object.entries(assetCounts).sort(([, a], [, b]) => b - a)[0]?.[0] || null;
}

/**
 * Get critical issues count
 */
export async function getCriticalIssuesCount(): Promise<number> {
  const { count } = await supabase
    .from('tickets')
    .select('*', { count: 'exact' })
    .in('issue_category', CRITICAL_CATEGORIES)
    .neq('status', 'Billed');

  return count || 0;
}

/**
 * Get total open tickets count
 */
export async function getTotalOpenTickets(): Promise<number> {
  const { count } = await supabase
    .from('tickets')
    .select('*', { count: 'exact' })
    .neq('status', 'Billed');

  return count || 0;
}

/**
 * Check for duplicate ticket ID
 */
export async function ticketIdExists(ticketId: string): Promise<boolean> {
  const { count } = await supabase
    .from('tickets')
    .select('*', { count: 'exact' })
    .eq('ticket_id', ticketId);

  return (count || 0) > 0;
}
