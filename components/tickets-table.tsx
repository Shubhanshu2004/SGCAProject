'use client';

import { useState, useCallback } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useTickets } from '@/hooks/use-tickets';
import { AlertCircle, Trash2, Edit2, Eye } from 'lucide-react';
import { TicketDetailDialog } from './ticket-detail-dialog';
import { CreateTicketDialog } from './create-ticket-dialog';

export function TicketsTable() {
  const [assetFilter, setAssetFilter] = useState('');
  const [technicianFilter, setTechnicianFilter] = useState('');
  const { tickets, isLoading, mutate } = useTickets(assetFilter, technicianFilter);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ticket?')) return;

    try {
      const res = await fetch(`/api/tickets/${id}`, { method: 'DELETE' });
      if (res.ok) {
        mutate();
      } else {
        alert('Failed to delete ticket');
      }
    } catch (error) {
      alert('Error deleting ticket');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'In-Repair':
        return 'bg-blue-100 text-blue-800';
      case 'Resolved':
        return 'bg-green-100 text-green-800';
      case 'Billed':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getIssueIcon = (issueCategory: string, isCritical: boolean) => {
    if (isCritical) {
      return <AlertCircle className="h-4 w-4 text-red-600" />;
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2 md:flex-row md:gap-4 flex-1">
          <Input
            placeholder="Search by asset name..."
            value={assetFilter}
            onChange={(e) => setAssetFilter(e.target.value)}
            className="w-full md:max-w-xs"
          />
          <Input
            placeholder="Search by technician..."
            value={technicianFilter}
            onChange={(e) => setTechnicianFilter(e.target.value)}
            className="w-full md:max-w-xs"
          />
        </div>
        <CreateTicketDialog onSuccess={mutate} />
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted">
              <TableHead>Ticket ID</TableHead>
              <TableHead>Asset</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Technician</TableHead>
              <TableHead className="text-right">Cost (₹)</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  Loading tickets...
                </TableCell>
              </TableRow>
            ) : tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  No tickets found
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket: any) => (
                <TableRow
                  key={ticket.id}
                  className={
                    ticket.is_critical
                      ? 'bg-red-50 hover:bg-red-100'
                      : ticket.status === 'Billed'
                      ? 'bg-purple-50 hover:bg-purple-100'
                      : 'hover:bg-muted/50'
                  }
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {ticket.ticket_id}
                      {ticket.is_critical && (
                        <Badge variant="destructive" className="text-xs">
                          Critical
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{ticket.asset_name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getIssueIcon(ticket.issue_category, ticket.is_critical)}
                      <span>{ticket.issue_category}</span>
                    </div>
                  </TableCell>
                  <TableCell>{ticket.assigned_technician}</TableCell>
                  <TableCell className="text-right font-semibold">
                    ₹{ticket.total_cost.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(ticket.status)}>
                      {ticket.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <TicketDetailDialog
                        ticket={ticket}
                        onSuccess={mutate}
                        trigger={
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        }
                      />
                      {ticket.status !== 'Billed' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedTicket(ticket)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(ticket.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
