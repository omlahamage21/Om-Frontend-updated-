import DashboardLayout from '@/components/DashboardLayout';
import StatCard from '@/components/StatCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, CreditCard, TrendingUp, IndianRupee, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const stats = [
  { title: 'Monthly Revenue', value: '₹4,25,000', icon: <IndianRupee className="w-5 h-5" />, change: '+18% vs last month', positive: true },
  { title: 'Active Subscriptions', value: 38, icon: <CreditCard className="w-5 h-5" />, change: '90% retention', positive: true },
  { title: 'Expiring This Month', value: 5, icon: <RefreshCw className="w-5 h-5" />, change: '3 renewals pending', positive: false },
  { title: 'Avg. Revenue/Gym', value: '₹11,184', icon: <TrendingUp className="w-5 h-5" />, change: '+8% growth', positive: true },
];

const subscriptions = [
  { id: 1, gym: 'FitZone Mumbai', plan: 'Enterprise', amount: '₹25,000/mo', startDate: '2025-01-15', expiryDate: '2027-01-15', status: 'Active', autoRenew: true },
  { id: 2, gym: 'PowerHouse Delhi', plan: 'Pro', amount: '₹15,000/mo', startDate: '2025-03-20', expiryDate: '2026-03-20', status: 'Active', autoRenew: true },
  { id: 3, gym: 'Iron Gym Pune', plan: 'Basic', amount: '₹5,000/mo', startDate: '2025-06-10', expiryDate: '2026-06-10', status: 'Expiring', autoRenew: false },
  { id: 4, gym: 'Flex Fitness Bangalore', plan: 'Pro', amount: '₹15,000/mo', startDate: '2025-08-01', expiryDate: '2026-08-01', status: 'Active', autoRenew: true },
  { id: 5, gym: 'Alpha Gym Hyderabad', plan: 'Enterprise', amount: '₹25,000/mo', startDate: '2024-11-01', expiryDate: '2026-02-28', status: 'Overdue', autoRenew: false },
];

const plans = [
  { name: 'Basic', price: '₹5,000/mo', features: ['Up to 100 members', 'Basic reports', 'Email support'] },
  { name: 'Pro', price: '₹15,000/mo', features: ['Up to 500 members', 'AI plans', 'Priority support', 'WhatsApp notifications'] },
  { name: 'Enterprise', price: '₹25,000/mo', features: ['Unlimited members', 'Custom branding', 'Dedicated account manager', 'API access'] },
];

export default function Subscriptions() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">Gym Subscriptions</h2>
        <p className="text-muted-foreground text-sm">Master admin — manage gym billing and plans</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((s) => <StatCard key={s.title} {...s} />)}
      </div>

      {/* Plan tiers */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {plans.map((p) => (
          <div key={p.name} className="bg-card border border-border rounded-xl p-5 shadow-card hover:shadow-elevated transition-all">
            <h3 className="font-display font-bold text-foreground text-lg">{p.name}</h3>
            <p className="text-2xl font-bold text-primary font-display my-2">{p.price}</p>
            <ul className="space-y-1.5">
              {p.features.map((f) => (
                <li key={f} className="text-sm text-muted-foreground flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0" /> {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Subscription table */}
      <div className="bg-card border border-border rounded-xl shadow-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gym</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Start</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Auto-Renew</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subscriptions.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium text-foreground">
                  <div className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" />{s.gym}</div>
                </TableCell>
                <TableCell><Badge variant="secondary">{s.plan}</Badge></TableCell>
                <TableCell className="font-semibold">{s.amount}</TableCell>
                <TableCell className="text-muted-foreground">{s.startDate}</TableCell>
                <TableCell className="text-muted-foreground">{s.expiryDate}</TableCell>
                <TableCell>{s.autoRenew ? <CheckCircle className="w-4 h-4 text-primary" /> : <XCircle className="w-4 h-4 text-muted-foreground" />}</TableCell>
                <TableCell>
                  <Badge
                    variant={s.status === 'Active' ? 'default' : s.status === 'Expiring' ? 'secondary' : 'destructive'}
                    className={s.status === 'Active' ? 'gradient-primary border-0 text-primary-foreground' : ''}
                  >
                    {s.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm">Manage</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
