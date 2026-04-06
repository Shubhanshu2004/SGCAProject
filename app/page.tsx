'use client';

import { AnalyticsCards } from '@/components/analytics-cards';
import { TicketsTable } from '@/components/tickets-table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <a href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">SD</div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Service Desk Pro</h1>
                <p className="text-xs text-muted-foreground">Resource & Support Management</p>
              </div>
            </a>
          </div>
          <nav aria-label="Main navigation">
            <ul className="flex items-center gap-4">
              <li><a className="text-sm text-foreground hover:text-primary" href="#">Dashboard</a></li>
              <li><a className="text-sm text-foreground hover:text-primary" href="#tickets">Tickets</a></li>
              <li><a className="text-sm text-foreground hover:text-primary" href="#info">Info</a></li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 lg:grid-cols-2 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl lg:text-5xl font-extrabold leading-tight text-foreground">
              Service Desk Pro — Support, analytics, and cost control
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl">
              Streamline ticket handling, track maintenance costs, and get actionable analytics — all in one lightweight dashboard.
            </p>
            <div className="flex items-center gap-4">
              <a href="#tickets" className="btn">Get Started</a>
              <a href="#info" className="btn btn-outline">Learn More</a>
            </div>
            <div className="mt-4 text-sm text-muted-foreground">Trusted by small teams and enterprises.</div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <img src="/placeholder.jpg" alt="Illustration" className="hero-illustration" />
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="card-elevated">
            <div className="flex items-start gap-4">
              <div className="feature-icon">📊</div>
              <div>
                <h3 className="text-lg font-semibold">Analytics</h3>
                <p className="text-sm text-muted-foreground mt-1">Real-time metrics, trends, and exportable reports to help you prioritize work.</p>
              </div>
            </div>
          </div>

          <div className="card-elevated">
            <div className="flex items-start gap-4">
              <div className="feature-icon">🛠️</div>
              <div>
                <h3 className="text-lg font-semibold">Ticketing</h3>
                <p className="text-sm text-muted-foreground mt-1">Create, assign, and track tickets with clear SLA and priority handling.</p>
              </div>
            </div>
          </div>

          <div className="card-elevated">
            <div className="flex items-start gap-4">
              <div className="feature-icon">💰</div>
              <div>
                <h3 className="text-lg font-semibold">Cost Control</h3>
                <p className="text-sm text-muted-foreground mt-1">Automatic cost calculations and billing controls to prevent revenue loss.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Analytics Section */}
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
            <p className="text-muted-foreground mt-1">Real-time metrics and system overview</p>
          </div>
          <AnalyticsCards />
        </section>

        <Separator className="my-8" />

        {/* Tickets Section */}
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Tickets</h2>
            <p className="text-muted-foreground mt-1">Manage all support tickets and track their progress</p>
          </div>
          <TicketsTable />
        </section>

        {/* Information Cards */}
        <Separator className="my-8" />
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">System Info</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cost Calculation</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p><strong>Base Service Fee:</strong> ₹500</p>
                <p><strong>Critical Issues Fee:</strong> ₹1000</p>
                <p className="text-xs text-muted-foreground">Critical categories: Server Down, Security</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Status Flow</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p>Pending → In-Repair → Resolved → Billed</p>
                <p className="text-xs text-muted-foreground">Billed tickets are read-only</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Maintenance Warning</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-2">
                <p>3+ tickets on an asset triggers warning</p>
                <p className="text-xs text-muted-foreground">Consider asset replacement</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t bg-card mt-12">
          <div className="container mx-auto px-4 py-6 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">© {new Date().getFullYear()} SGCA Technologies</div>
            <div className="text-sm">
              <a className="mr-4 text-foreground hover:text-primary" href="#">Privacy</a>
              <a className="text-foreground hover:text-primary" href="#">Support</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
