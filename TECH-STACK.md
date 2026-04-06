# Technical Stack Documentation

## Complete Technology Stack - Service Desk Pro Edition

---

## 🖥️ Frontend Stack

### **Framework & Build**
- **Next.js 15+** (App Router)
  - Server-side rendering for optimal performance
  - API routes for backend functionality
  - Built-in optimization (images, fonts, code splitting)
  - Zero-config deployment on Vercel

### **UI & Styling**
- **React 19+** - Component library
- **shadcn/ui** - Pre-built accessible components
  - Card, Button, Input, Dialog, Table, Badge, Alert
  - Customizable with Tailwind CSS
  - Dark mode support
- **Tailwind CSS v4** - Utility-first CSS
  - @theme directive for design tokens
  - Responsive utilities (sm, md, lg breakpoints)
  - Built-in dark mode

### **HTTP Client & State Management**
- **SWR (Stale-While-Revalidate)**
  - Automatic cache invalidation
  - Real-time data synchronization
  - Built-in loading/error states
  - No Redux/Zustand complexity for this scale

### **Type Safety**
- **TypeScript 5+**
  - Strict mode enabled
  - Full type inference
  - Zod for runtime validation

### **Icons**
- **lucide-react** - 500+ SVG icons
  - Lightweight, tree-shakeable
  - Consistent design

---

## 🔧 Backend Stack

### **Runtime & Framework**
- **Node.js 18+** (Vercel serverless environment)
- **Next.js API Routes**
  - Built-in routing `/api/[route]`
  - Middleware support
  - Environment variable injection
  - No additional framework needed

### **Data Validation**
- **Zod** - Schema validation library
  - Runtime type checking
  - Error messages with detailed paths
  - Refine for custom logic
  - Used for both request/response validation

### **Error Handling**
- **Custom Error Classes**
  - AppError, ValidationError, NotFoundError
  - ConflictError, ForbiddenError
  - Structured error responses
  - HTTP status code mapping

---

## 🗄️ Database Stack

### **Database Engine**
- **PostgreSQL** (via Supabase)
  - Mature, reliable RDBMS
  - ACID transactions
  - Full-text search, JSON support
  - Perfect for relational data (Assets ↔ Tickets)

### **Access Layer**
- **@supabase/supabase-js** - Official client
  - Real-time subscriptions
  - Built-in authentication
  - Parameterized queries (SQL injection safe)
  - Automatic connection pooling

### **Schema Features**
- **UUID Primary Keys** - Better distributed systems
- **UNIQUE Constraints** - Prevent duplicates at DB level
- **CHECK Constraints** - Business rule enforcement
- **Indexes** - Query performance optimization
- **TIMESTAMPTZ** - Timezone-aware timestamps

### **Relational Design**
- **1:N Relationship** - Assets have many Tickets
- **Denormalization** - `asset_name` in tickets for easier queries
- **Calculated Fields** - `total_cost`, `is_critical` pre-calculated

---

## 🚀 Deployment & DevOps

### **Hosting**
- **Vercel** - Next.js native platform
  - Serverless deployment
  - Edge runtime for API routes
  - Automatic scaling
  - GitHub integration for CI/CD
  - Preview deployments

### **Package Manager**
- **pnpm** - Fast, disk-efficient npm alternative
  - Monorepo support (future-ready)
  - Faster dependency resolution
  - Reduced node_modules size

### **Environment Management**
- **.env.local** - Local development secrets
- **Vercel Environment Variables** - Production secrets
- **NEXT_PUBLIC_*** - Client-side variables (exposed to browser)

### **Monitoring** (Recommended)
- **Vercel Analytics** - Built-in
- **Sentry** - Error tracking (optional)
- **LogRocket** - Session replay (optional)

---

## 📦 Dependencies Breakdown

### **Core Dependencies**
```json
{
  "next": "^15.0.0",
  "react": "^19.0.0",
  "react-dom": "^19.0.0"
}
```

### **UI & Styling**
```json
{
  "@radix-ui/react-dialog": "^1.1.1",
  "@radix-ui/react-dropdown-menu": "^2.1.1",
  "@radix-ui/react-select": "^2.1.1",
  "@radix-ui/react-slot": "^2.1.0",
  "class-variance-authority": "^0.7.0",
  "clsx": "^2.1.0",
  "lucide-react": "^0.376.0",
  "shadcn-ui": "^0.7.0",
  "tailwindcss": "^4.0.0"
}
```

### **Data & Validation**
```json
{
  "@supabase/supabase-js": "^2.38.0",
  "zod": "^3.22.4",
  "swr": "^2.2.4"
}
```

### **Dev Dependencies**
```json
{
  "@types/node": "^20.0.0",
  "@types/react": "^18.2.0",
  "@types/react-dom": "^18.2.0",
  "typescript": "^5.0.0",
  "autoprefixer": "^10.4.0",
  "postcss": "^8.4.0",
  "tailwindcss": "^4.0.0"
}
```

---

## 🏗️ Architecture Patterns

### **MVC-Style Organization**
```
Models (lib/validators.ts, lib/ticket-service.ts)
    ↓
Views (components/*.tsx)
    ↓
Controllers (app/api/*/route.ts)
```

### **Component Architecture**
- **Page Components** - Routes, layouts
- **Feature Components** - Dialogs, cards (business logic)
- **UI Components** - From shadcn/ui (presentational)
- **Hooks** - Data fetching with SWR

### **Data Flow**
```
UI Component
    ↓ (SWR hook)
API Route (Next.js)
    ↓ (Zod validation)
Business Logic (ticket-service.ts)
    ↓
Database (Supabase)
    ↓
Cache (SWR)
    ↓
UI Component (re-render)
```

---

## ⚙️ Configuration Files

### **next.config.mjs**
- Font optimization
- Image optimization
- Compression settings

### **tsconfig.json**
- Strict type checking
- Path aliases (`@/` prefix)
- Module resolution

### **tailwind.config.js**
- Custom theme tokens
- Dark mode configuration
- Plugin configuration

### **package.json**
- Scripts: dev, build, start
- Dependencies and versions
- Package manager specification (pnpm)

---

## 🔐 Security Features

### **Built-In**
- XSS Protection (React escaping)
- CSRF Protection (Next.js middleware ready)
- SQL Injection Prevention (Parameterized queries)
- Secure Headers (Vercel defaults)

### **Recommended Additions**
- **Auth.js** - Authentication layer
- **Supabase RLS** - Row-level security policies
- **Rate Limiting** - Vercel middleware
- **Input Sanitization** - Additional HTML/script filtering

---

## 📊 Performance Optimizations

### **Frontend**
- Code splitting by route
- Image lazy loading
- Font optimization (next/font)
- CSS minification and purging

### **Backend**
- Database indexes on common queries
- Connection pooling via Supabase
- Caching with SWR on client
- Efficient database queries

### **Deployment**
- Edge caching on Vercel CDN
- Automatic gzip compression
- Minification of JS/CSS
- Dynamic import for large libraries

---

## 🧪 Testing Infrastructure (Recommended Setup)

### **Unit Testing**
```bash
npm install --save-dev vitest @testing-library/react
```

### **E2E Testing**
```bash
npm install --save-dev playwright
```

### **API Testing**
```bash
npm install --save-dev supertest
```

---

## 📈 Scalability Considerations

### **Current Capacity**
- Handles 1000s of tickets
- Sub-second query response times
- Suitable for SMB to enterprise use

### **Future Scaling**
1. **Database** - Add read replicas via Supabase
2. **API** - Implement caching layer (Redis)
3. **Frontend** - Add pagination to large tables
4. **Background Jobs** - Queue system for bulk operations
5. **Search** - Full-text search with Elasticsearch

---

## 📚 Key Libraries & Why

| Library | Purpose | Why Chosen |
|---------|---------|-----------|
| **Next.js** | Framework | Fullstack, SSR, API routes, Vercel-native |
| **Supabase** | Database | PostgreSQL, real-time, RLS, authentication |
| **SWR** | Data Fetching | Lightweight, caching, no Redux complexity |
| **Zod** | Validation | Type-safe, runtime validation, small bundle |
| **shadcn/ui** | UI Components | Accessible, customizable, no breaking updates |
| **Tailwind CSS** | Styling | Utility-first, responsive, dark mode |

---

## 🔄 Development Workflow

### **Local Development**
```bash
pnpm install
pnpm dev
# http://localhost:3000
```

### **Database Changes**
```bash
# Edit schema in Supabase SQL editor
# Or run migration scripts via scripts/ folder
```

### **Deploy to Production**
```bash
# Push to GitHub → Automatic Vercel deployment
# Or: vercel deploy
```

---

## 📞 Technology Support & Documentation

| Technology | Official Docs |
|------------|---------------|
| Next.js | https://nextjs.org/docs |
| React | https://react.dev |
| Tailwind CSS | https://tailwindcss.com/docs |
| shadcn/ui | https://ui.shadcn.com |
| Supabase | https://supabase.com/docs |
| SWR | https://swr.vercel.app |
| Zod | https://zod.dev |
| Vercel | https://vercel.com/docs |

---

## 🎯 Technology Decisions

### **Why Next.js?**
- ✅ Fullstack (frontend + API routes in one project)
- ✅ Built-in optimization and deployment
- ✅ Server Components for better performance
- ✅ SEO-friendly by default

### **Why Supabase?**
- ✅ PostgreSQL (proven, relational)
- ✅ Real-time capabilities
- ✅ Built-in authentication (extensible)
- ✅ RLS for security
- ✅ Free tier generous for learning/MVP

### **Why SWR?**
- ✅ Simple, lightweight (2.6kb)
- ✅ Automatic cache revalidation
- ✅ No action creators like Redux
- ✅ Perfect for CRUD applications

### **Why Tailwind CSS?**
- ✅ Utility-first (faster development)
- ✅ Smaller CSS bundle (purges unused)
- ✅ Consistency across teams
- ✅ Dark mode out of the box

---

**Technology Stack Version:** 1.0.0  
**Last Updated:** April 2026  
**Compatibility:** Node 18+, Modern Browsers
