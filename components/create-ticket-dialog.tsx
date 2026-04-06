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
import { Plus, Loader2 } from 'lucide-react';

interface CreateTicketDialogProps {
  onSuccess?: () => void;
}

export function CreateTicketDialog({ onSuccess }: CreateTicketDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    ticket_id: '',
    asset_name: '',
    issue_category: '',
    assigned_technician: '',
    parts_cost: '0',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          parts_cost: parseFloat(formData.parts_cost),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to create ticket');
        return;
      }

      setFormData({
        ticket_id: '',
        asset_name: '',
        issue_category: '',
        assigned_technician: '',
        parts_cost: '0',
      });
      setOpen(false);
      onSuccess?.();
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Ticket
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Ticket</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="ticket_id">Ticket ID *</Label>
            <Input
              id="ticket_id"
              placeholder="e.g., TKT-001"
              value={formData.ticket_id}
              onChange={(e) =>
                setFormData({ ...formData, ticket_id: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="asset_name">Asset Name *</Label>
            <Input
              id="asset_name"
              placeholder="e.g., Mac Studio"
              value={formData.asset_name}
              onChange={(e) =>
                setFormData({ ...formData, asset_name: e.target.value })
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Issue Category *</Label>
            <Select
              value={formData.issue_category}
              onValueChange={(value) =>
                setFormData({ ...formData, issue_category: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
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
            <Label htmlFor="technician">Assigned Technician *</Label>
            <Input
              id="technician"
              placeholder="e.g., John Doe"
              value={formData.assigned_technician}
              onChange={(e) =>
                setFormData({ ...formData, assigned_technician: e.target.value })
              }
              required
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
            <p className="text-xs text-muted-foreground">
              Base service fee: ₹500 (₹1000 for critical issues)
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Ticket'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
