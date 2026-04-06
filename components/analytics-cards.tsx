'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAnalytics } from '@/hooks/use-tickets';
import { AlertCircle, DollarSign, Package, Zap } from 'lucide-react';

export function AnalyticsCards() {
  const { analytics, isLoading } = useAnalytics();

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3 h-20" />
            <CardContent className="h-16" />
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'Open Tickets',
      value: analytics.totalOpenTickets,
      icon: Zap,
      description: 'Pending + In-Repair',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Total Revenue',
      value: `₹${analytics.totalRevenue.toLocaleString('en-IN')}`,
      icon: DollarSign,
      description: 'From billed tickets',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Most Serviced Asset',
      value: analytics.mostServicedAsset,
      icon: Package,
      description: 'Highest ticket count',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Critical Issues',
      value: analytics.criticalIssuesCount,
      icon: AlertCircle,
      description: 'Server Down + Security',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <div className={`${card.bgColor} p-2 rounded-lg`}>
                <Icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {card.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
