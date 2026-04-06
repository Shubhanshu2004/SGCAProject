import { z } from 'zod';

// Ticket ID must be unique and properly formatted
export const ticketIdSchema = z
  .string()
  .min(1, 'Ticket ID is required')
  .max(50, 'Ticket ID too long')
  .regex(/^[A-Z0-9-]+$/, 'Ticket ID must be uppercase alphanumeric with hyphens');

// Asset name validation
export const assetNameSchema = z
  .string()
  .min(1, 'Asset name is required')
  .max(100, 'Asset name too long')
  .trim();

// Technician name validation
export const technicianSchema = z
  .string()
  .min(1, 'Technician name is required')
  .max(100, 'Technician name too long')
  .trim();

// Parts cost validation - must be non-negative
export const partsCostSchema = z
  .number()
  .min(0, 'Parts cost cannot be negative')
  .max(999999, 'Parts cost exceeds maximum')
  .finite('Parts cost must be a valid number');

// Issue category enum
export const issueCategorySchema = z.enum(
  ['Hardware Issue', 'Software Issue', 'Server Down', 'Security', 'Connectivity'],
  {
    errorMap: () => ({ message: 'Invalid issue category' }),
  }
);

// Status enum with explicit ordering
export const statusSchema = z.enum(
  ['Pending', 'In-Repair', 'Resolved', 'Billed'],
  {
    errorMap: () => ({ message: 'Invalid status' }),
  }
);

export const createTicketSchema = z.object({
  ticket_id: ticketIdSchema,
  asset_name: assetNameSchema,
  issue_category: issueCategorySchema,
  assigned_technician: technicianSchema,
  parts_cost: partsCostSchema.default(0),
});

export const updateTicketSchema = z.object({
  asset_name: assetNameSchema.optional(),
  issue_category: issueCategorySchema.optional(),
  assigned_technician: technicianSchema.optional(),
  parts_cost: partsCostSchema.optional(),
  status: statusSchema.optional(),
});

export const createAssetSchema = z.object({
  asset_name: assetNameSchema,
  asset_type: z
    .string()
    .min(1, 'Asset type is required')
    .max(50, 'Asset type too long')
    .trim(),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type CreateAssetInput = z.infer<typeof createAssetSchema>;
