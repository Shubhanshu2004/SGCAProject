'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Loader2 } from 'lucide-react';
import { ReactNode } from 'react';

interface TicketDetailDialogProps {
  ticket: any;
  onSuccess?: () => void;
  trigger: ReactNode;
}

export function TicketDetailDialog({
  ticket,
  onSuccess,
  trigger,
}: TicketDetailDialogProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    asset_name: ticket.asset_name,
    issue_category: ticket.issue_category,
    assigned_technician: ticket.assigned_technician,
    parts_cost: ticket.parts_cost.toString(),
    status: ticket.status,
  });
  const [error, setError] = useState('');

  const isLocked = ticket.status === 'Billed';

  const handleUpdate = async () => {
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`/api/tickets/${ticket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          asset_name: formData.asset_name,
          issue_category: formData.issue_category,
          assigned_technician: formData.assigned_technician,
          parts_cost: parseFloat(formData.parts_cost),
          status: formData.status,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to update ticket');
        return;
      }

      setEditing(false);
      onSuccess?.();
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <DialogTitle>Ticket: {ticket.ticket_id}</DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                {ticket.is_critical && (
                  <Badge variant="destructive">Critical SLA</Badge>
                )}
                <Badge className={getStatusColor(ticket.status)}>
                  {ticket.status}
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        {isLocked && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              This ticket is locked (Billed status). No edits are allowed.
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          {/* View Mode */}
          {!editing && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground">
                  Asset Name
                </Label>
                <p className="font-medium">{ticket.asset_name}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground">
                  Issue Category
                </Label>
                <p className="font-medium">{ticket.issue_category}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground">
                  Assigned Technician
                </Label>
                <p className="font-medium">{ticket.assigned_technician}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground">
                  Status
                </Label>
                <p className="font-medium">{ticket.status}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground">
                  Service Fee
                </Label>
                <p className="font-medium">₹{ticket.service_fee.toLocaleString('en-IN')}</p>
              </div>
              <div className="space-y-2">
                <Label className="text-xs uppercase text-muted-foreground">
                  Parts Cost
                </Label>
                <p className="font-medium">₹{ticket.parts_cost.toLocaleString('en-IN')}</p>
              </div>
              <div className="col-span-2 pt-2 border-t">
                <div className="flex justify-between items-center">
                  <Label className="text-sm uppercase text-muted-foreground">
                    Total Cost
                  </Label>
                  <p className="text-2xl font-bold text-blue-600">
                    ₹{ticket.total_cost.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div className="col-span-2 text-xs text-muted-foreground">
                Created: {new Date(ticket.created_at).toLocaleDateString()}
              </div>
            </div>
          )}

          {/* Edit Mode */}
          {editing && !isLocked && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="asset_name">Asset Name</Label>
                <Input
                  id="asset_name"
                  value={formData.asset_name}
                  onChange={(e) =>
                    setFormData({ ...formData, asset_name: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Issue Category</Label>
                <Select
                  value={formData.issue_category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, issue_category: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Hardware Issue">Hardware Issue</SelectItem>
                    <SelectItem value="Software Issue">Software Issue</SelectItem>
                    <SelectItem value="Server Down">Server Down</SelectItem>
                    <SelectItem value="Security">Security</SelectItem>
                    <SelectItem value="Connectivity">Connectivity</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="technician">Assigned Technician</Label>
                <Input
                  id="technician"
                  value={formData.assigned_technician}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      assigned_technician: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="parts_cost">Parts Cost (₹)</Label>
                <Input
                  id="parts_cost"
                  type="number"
                  min="0"
                  step="10"
                  value={formData.parts_cost}
                  onChange={(e) =>
                    setFormData({ ...formData, parts_cost: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) =>
                    setFormData({ ...formData, status: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In-Repair">In-Repair</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                    <SelectItem value="Billed">Billed</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Once marked as Billed, the ticket becomes read-only
                </p>
              </div>

              <div className="bg-muted p-3 rounded">
                <p className="text-sm">
                  <strong>Total Cost:</strong> ₹
                  {(
                    (formData.issue_category === 'Server Down' ||
                    formData.issue_category === 'Security'
                      ? 1000
                      : 500) + parseFloat(formData.parts_cost)
                  ).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 justify-end">
          {isLocked ? (
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
          ) : editing ? (
            <>
              <Button
                variant="outline"
                onClick={() => setEditing(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdate} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Close
              </Button>
              <Button onClick={() => setEditing(true)}>Edit Ticket</Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
