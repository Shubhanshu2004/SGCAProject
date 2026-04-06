# Service Desk Pro Edition - Resource & Support Management System

**Company:** SGCA Technologies Pvt. Ltd.  
**Role:** Full Stack Development Intern (Backend / Full Stack)  
**Duration:** 45 Minutes Assignment  
**Submission Date:** April 2026

---

## 📋 Overview

Service Desk Pro Edition is a comprehensive Resource & Support Management System designed for enterprises to manage IT support tickets, track resolution costs, and monitor asset health. The system enables admins to log tickets, assign them to technicians, track support costs, and automatically flag high-maintenance resources.

**Key Features:**
- Complete ticket lifecycle management (Pending → In-Repair → Resolved → Billed)
- Intelligent cost calculation with critical SLA handling
- Real-time analytics and revenue tracking
- Asset maintenance warnings for high-failure resources
- Robust validation and edge case handling
- Read-only lockdown for billed tickets

---

## 🛠 Tech Stack

### **Frontend**
- **Framework:** Next.js 15+ (App Router)
- **UI Components:** shadcn/ui with Tailwind CSS v4
- **HTTP Client:** SWR (for data fetching and caching)
- **State Management:** SWR hooks (client-side state sync)
- **Language:** TypeScript

### **Backend**
- **Runtime:** Node.js on Vercel (Next.js API Routes)
- **Authentication:** None (Admin access - deployable with Auth.js)
- **Validation:** Zod (schema validation)
- **Error Handling:** Custom error handler with specific error classes

### **Database**
- **System:** Supabase (PostgreSQL)
- **Connection:** @supabase/supabase-js
- **Schema:** Relational with 1:N relationship between Assets and Tickets
- **Features:** UNIQUE constraints, Indexes, Query optimization

### **Deployment**
- **Platform:** Vercel (Node.js runtime)
- **Package Manager:** pnpm
- **Environment Variables:** NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY

## 🔁 GitHub & Deploy (CI/CD)

### 1) Push to GitHub

If you haven't already, create a Git repository, commit your code and push to GitHub:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin git@github.com:<your-username>/<repo>.git
git push -u origin main
```

### 2) Continuous Integration (GitHub Actions)

A CI workflow is included at `.github/workflows/ci.yml`. It runs on push and PR to `main`, installs dependencies, lints, and builds the project.

You can customize the workflow to run tests or additional checks.

### 3) Deploy to Vercel (recommended)

Vercel integrates directly with GitHub — this is the simplest way to deploy:

- Go to https://vercel.com/new and import your GitHub repository.
- Set the framework to `Next.js` (Vercel usually detects automatically).
- Add the required Environment Variables in the Vercel project settings:
  - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase URL
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your public anon key

After that, every push to `main` will trigger a new deployment.

### 4) Optional: Deploy via GitHub Actions

An optional workflow to deploy with the `amondnet/vercel-action` is included at `.github/workflows/vercel-deploy.yml`.
To use it, add these repository secrets in GitHub Settings → Secrets:
- `VERCEL_TOKEN` — a Vercel personal token (from https://vercel.com/account/tokens)
- `VERCEL_ORG_ID` — your Vercel organization ID
- `VERCEL_PROJECT_ID` — your Vercel project ID

Once secrets are set, pushes to `main` will automatically deploy to Vercel using the action.

### 5) Local deploy with Vercel CLI

Install the Vercel CLI and deploy from your machine:

```bash
npm i -g vercel
vercel login
vercel --prod
```

This will prompt you to configure and deploy the project.


---

## 📁 Project Structure

```
service-desk-pro/
├── app/
│   ├── api/
│   │   ├── tickets/
│   │   │   ├── route.ts           # GET/POST tickets
│   │   │   └── [id]/route.ts      # GET/PATCH/DELETE single ticket
│   │   ├── assets/
│   │   │   └── route.ts           # GET/POST assets
│   │   └── analytics/
│   │       └── route.ts           # GET analytics data
│   ├── page.tsx                   # Main dashboard
│   ├── layout.tsx                 # Root layout
│   └── globals.css                # Tailwind + design tokens
├── components/
│   ├── analytics-cards.tsx        # Dashboard metrics display
│   ├── tickets-table.tsx          # Tickets table with filters
│   ├── create-ticket-dialog.tsx   # New ticket form
│   └── ticket-detail-dialog.tsx   # Ticket detail & edit
├── lib/
│   ├── validators.ts              # Zod schemas with edge cases
│   ├── ticket-service.ts          # Business logic functions
│   └── error-handler.ts           # Custom error classes & handler
├── hooks/
│   └── use-tickets.ts             # SWR hooks for data fetching
├── scripts/
│   └── 01-create-schema.sql       # Database migration
├── public/                        # Static assets
├── package.json
├── tsconfig.json
└── README.md                      # This file
```

---

## 🚀 Setup Instructions

### **1. Prerequisites**
- Node.js 18+ installed
- pnpm package manager (`npm install -g pnpm`)
- Supabase account with a PostgreSQL database
- Git (for version control)

### **2. Clone & Install**
```bash
# Clone the repository
git clone <repository-url>
cd service-desk-pro

# Install dependencies
pnpm install
```

### **3. Setup Supabase**
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. In Project Settings, copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon Key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### **4. Configure Environment Variables**
Create a `.env.local` file in the project root:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### **5. Setup Database**
1. Go to Supabase SQL Editor
2. Run the migration script: `scripts/01-create-schema.sql`
3. Verify tables are created: `assets` and `tickets`

### **6. Start Development Server**
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### **7. Build for Production**
```bash
pnpm build
pnpm start
```

---

## 📊 Database Schema

### **Assets Table**
```sql
CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_name VARCHAR(100) NOT NULL UNIQUE,
  asset_type VARCHAR(50) NOT NULL,
  total_ticket_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Tickets Table**
```sql
CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id VARCHAR(50) NOT NULL UNIQUE,
  asset_name VARCHAR(100) NOT NULL,
  issue_category VARCHAR(50) NOT NULL,
  assigned_technician VARCHAR(100) NOT NULL,
  parts_cost DECIMAL(10,2) NOT NULL DEFAULT 0,
  service_fee DECIMAL(10,2) NOT NULL DEFAULT 500,
  total_cost DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'Pending',
  is_critical BOOLEAN DEFAULT FALSE,
  is_locked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_asset ON tickets(asset_name);
CREATE INDEX idx_tickets_technician ON tickets(assigned_technician);
CREATE INDEX idx_tickets_created ON tickets(created_at DESC);
```

---

## 💼 Business Logic Implementation

### **1. Cost Calculation Engine**
- **Base Service Fee:** ₹500
- **Critical Issue Fee:** ₹1000 (for Server Down, Security)
- **Formula:** Total Cost = Service Fee + Parts Cost
- **Dynamic Calculation:** Recalculates when issue category or parts cost changes

```typescript
// Example: Server Down issue with ₹1500 parts cost
Service Fee: ₹1000 (critical)
Parts Cost: ₹1500
Total Cost: ₹2500
```

### **2. Priority & SLA Logic**
- **Critical Categories:** "Server Down", "Security"
- **Visual Indicators:** Red row highlighting, "Critical SLA" badge
- **Fee Impact:** Service fee doubled to ₹1000
- **Analytics:** Counted separately in critical issues metric

### **3. Status Lifecycle Flow**
```
Pending → In-Repair → Resolved → Billed
↓         ↓           ↓
Can      Can go      Can go
skip     back        back
to all    to any      to any
```

### **4. Ticket Locking (Read-Only)**
- Once status = "Billed", ticket becomes immutable
- No edits, updates, or deletions allowed
- Prevents accidental modifications to billing records
- UI shows "read-only" indicator

### **5. Resource Maintenance Warnings**
- Assets with **3+ tickets** trigger warning
- Message: "High Maintenance Resource - Consider Replacement"
- Helps identify failing or aging equipment
- Calculated in real-time from ticket counts

### **6. Analytics & Reporting**
- **Total Open Tickets:** Count of Pending + In-Repair tickets
- **Total Revenue:** Sum of all Billed ticket costs
- **Most Serviced Asset:** Asset with highest ticket count
- **Critical Issues Count:** Open critical priority tickets

---

## ✅ Edge Cases & Validation

### **Implemented Edge Cases**

#### 1. **Duplicate Ticket ID Prevention**
```typescript
// Error: "Ticket ID 'TKT-001' already exists"
// UNIQUE constraint at database level + application validation
```

#### 2. **Negative Cost Prevention**
```typescript
// Validation: parts_cost >= 0
// Applied at schema level and API enforcement
```

#### 3. **Zero Cost Billed Prevention**
```typescript
// Error: "Cannot mark as Billed with zero parts cost"
// Prevents incomplete financial records
```

#### 4. **Status Transition Validation**
```typescript
// Example invalid transitions (prevented):
// Billed → Pending (locked state, no transitions)
// Pending → Resolved (must go through In-Repair)
```

#### 5. **Ticket Lock Enforcement**
```typescript
// Once Billed:
// - Cannot edit ticket details
// - Cannot delete ticket
// - Cannot change status
// - Read-only access only
```

#### 6. **Input Sanitization**
- Zod schemas validate all inputs
- Maximum length checks (50-100 chars)
- Regex validation for Ticket IDs (alphanumeric with hyphens)
- Trimming of whitespace

#### 7. **Asset Consistency**
- When ticket is created for an asset, counts are tracked
- Asset warnings calculated dynamically
- No orphaned records

---

## 🔌 API Endpoints

### **Tickets API**

#### **GET /api/tickets**
Fetch all tickets with optional filters
```bash
curl "http://localhost:3000/api/tickets?asset_name=Mac&technician=John"
```
**Query Parameters:**
- `asset_name` (optional) - Filter by asset name
- `technician` (optional) - Filter by technician name

#### **POST /api/tickets**
Create a new ticket
```bash
curl -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{
    "ticket_id": "TKT-001",
    "asset_name": "Mac Studio",
    "issue_category": "Server Down",
    "assigned_technician": "John Doe",
    "parts_cost": 2000
  }'
```

#### **GET /api/tickets/[id]**
Fetch single ticket details
```bash
curl http://localhost:3000/api/tickets/uuid-here
```

#### **PATCH /api/tickets/[id]**
Update ticket details
```bash
curl -X PATCH http://localhost:3000/api/tickets/uuid-here \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Resolved",
    "parts_cost": 2500
  }'
```

#### **DELETE /api/tickets/[id]**
Delete ticket (only if not Billed)
```bash
curl -X DELETE http://localhost:3000/api/tickets/uuid-here
```

### **Analytics API**

#### **GET /api/analytics**
Fetch system analytics
```bash
curl http://localhost:3000/api/analytics
```
**Response:**
```json
{
  "analytics": {
    "totalOpenTickets": 5,
    "totalRevenue": 15000,
    "mostServicedAsset": "Mac Studio",
    "criticalIssuesCount": 2
  }
}
```

### **Assets API**

#### **GET /api/assets**
Fetch all assets with ticket counts
```bash
curl http://localhost:3000/api/assets
```

#### **POST /api/assets**
Create new asset
```bash
curl -X POST http://localhost:3000/api/assets \
  -H "Content-Type: application/json" \
  -d '{
    "asset_name": "Mac Studio",
    "asset_type": "Workstation"
  }'
```

---

## 🎨 UI Components & Features

### **Analytics Dashboard Cards**
- Real-time metrics with icon indicators
- Color-coded by category (blue, green, purple, red)
- Loading states with skeleton UI

### **Tickets Master Table**
- Sortable columns
- Search filters (by asset name, technician)
- Status badges with color coding
- Critical issue indicators
- Action buttons (View, Edit, Delete)
- Responsive design (mobile-friendly)

### **Create Ticket Dialog**
- Validation feedback
- Dropdown selections for categories
- Auto-calculated cost display
- Disabled submit on loading

### **Ticket Detail Dialog**
- View mode with formatted costs
- Edit mode with full form
- Status transition validation feedback
- Lock status indicator for billed tickets
- Cost recalculation preview

---

## 🧪 Testing the System

### **Test Case 1: Create & Cost Calculation**
```bash
# Create a normal ticket
Ticket ID: TKT-001
Asset: Mac Studio
Category: Hardware Issue
Technician: John Doe
Parts Cost: ₹1500

Expected:
- Service Fee: ₹500 (normal)
- Total: ₹2000
- Status: Pending
```

### **Test Case 2: Critical SLA**
```bash
# Create critical ticket
Ticket ID: TKT-002
Category: Server Down

Expected:
- Service Fee: ₹1000 (doubled)
- Critical badge: RED
- Row highlighted: RED
- Analytics: +1 critical count
```

### **Test Case 3: Status Transition**
```bash
# Valid flow
Pending → In-Repair → Resolved → Billed

# Ticket becomes read-only after Billed
Try to edit after Billed: ERROR
```

### **Test Case 4: Validation**
```bash
# Try duplicate Ticket ID: ERROR
# Try negative cost: ERROR
# Try mark as Billed with 0 cost: ERROR
# Try transition Pending → Resolved: ERROR (must go through In-Repair)
```

---

## 📝 Major Logic Assumptions

### **Assumption 1: Stateless API**
- The system is designed as a stateless REST API
- Each request is independent
- State is persisted in the database
- Frontend manages UI state with SWR for caching
- **Rationale:** Enables horizontal scaling and deployment on serverless platforms like Vercel

### **Assumption 2: Role-Based Access Control (Not Implemented)**
- Current system assumes all users are admin-level
- A production implementation would add Auth.js with role-based middleware
- Supabase RLS policies would be configured per role
- **Rationale:** Assignment scope was for admin dashboard; authentication can be layered on top without changing core business logic

### **Assumption 3: Rupee (₹) as Primary Currency**
- All monetary values are in Indian Rupees
- Costs are stored as DECIMAL(10,2) for precision
- Future extensibility: A `currency` field could be added to assets table
- **Rationale:** Assignment explicitly requested ₹ currency support throughout; easily generalized for multi-currency by adding currency_code field

---

## 📦 Database Export

### **Export SQL Schema**
```bash
# In Supabase SQL Editor, run:
SELECT * FROM information_schema.tables WHERE table_schema = 'public';
```

### **Export Data (Backup)**
```bash
# Using Supabase CLI:
supabase db pull
```

Exported files included in submission:
- `database-schema.sql` - Table definitions with constraints
- `database-sample-data.json` - Sample tickets for testing

---

## 🔒 Security Considerations

### **Current Implementation:**
- ✅ Input validation with Zod
- ✅ SQL injection prevention (parameterized queries via Supabase)
- ✅ Unique constraints at database level
- ✅ Immutable records (Billed tickets locked)

### **Recommended for Production:**
- Add Auth.js with NextAuth for authentication
- Implement Supabase RLS (Row Level Security) policies
- Use HTTP-only cookies for session management
- Add rate limiting (Vercel middleware)
- Enable CORS headers appropriately
- Add audit logging for ticket modifications

---

## 📊 Performance Optimizations

1. **Database Indexes:** Created on status, asset_name, technician, created_at
2. **Query Optimization:** SWR caching prevents redundant API calls
3. **Lazy Loading:** Ticket counts calculated on-demand
4. **Pagination Ready:** Table structure supports cursor-based pagination (future enhancement)

---

## 🚨 Troubleshooting

### **Issue: Supabase Connection Error**
```
Error: "SUPABASE_URL or SUPABASE_KEY not set"
Solution: Check .env.local file has correct keys from Supabase dashboard
```

### **Issue: Duplicate Ticket ID Error**
```
Error: "violates unique constraint"
Solution: Use a unique Ticket ID, or delete the existing ticket first
```

### **Issue: Cannot Update Billed Ticket**
```
Error: "Cannot edit a billed ticket (read-only)"
Solution: This is intentional. Billed tickets are locked. Create a new ticket if needed.
```

### **Issue: API 404 Not Found**
```
Solution: Ensure database tables are created by running migration script
```

---

## 📄 Submission Contents

```
service-desk-pro-submission/
├── README.md (this file)
├── source-code/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── hooks/
│   ├── scripts/
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.mjs
├── database/
│   ├── 01-create-schema.sql (migration)
│   ├── database-schema-backup.json
│   └── sample-data.json
└── TECH-STACK.md (detailed tech stack info)
```

---

## 📞 Support & Questions

For issues or clarifications:
1. Check the **Troubleshooting** section above
2. Review API endpoint examples
3. Verify Supabase credentials in `.env.local`
4. Check browser console for frontend errors
5. Check Vercel logs for backend errors

---

## 📄 License

This project is created for SGCA Technologies Pvt. Ltd. as part of an internship technical assignment.

---

**Project Status:** ✅ Complete  
**Last Updated:** April 2026  
**Version:** 1.0.0
