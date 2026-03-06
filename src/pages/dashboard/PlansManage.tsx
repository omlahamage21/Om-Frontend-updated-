import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Loader2, CreditCard } from 'lucide-react';
import { pricingService, type PricingPlan } from '@/services/endpoints';
import api from '@/services/api';

export default function PlansManage() {
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/plans')
      .then((res) => setPlans(res.data))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">Plans & Pricing</h2>
        <p className="text-muted-foreground text-sm">Public pricing plans shown on the Pricing page. Manage via API or add admin CRUD UI.</p>
      </div>
      {loading ? (
        <div className="flex items-center gap-2 text-muted-foreground py-8">
          <Loader2 className="w-5 h-5 animate-spin" /> Loading…
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((p) => (
            <div key={p.id} className="bg-card border border-border rounded-xl p-5 shadow-card">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <span className="font-display font-semibold text-foreground">{p.name}</span>
                {p.is_featured && <Badge className="gradient-primary border-0 text-primary-foreground text-[10px]">Popular</Badge>}
              </div>
              <p className="text-2xl font-bold text-primary mb-1">{p.price_display}{p.period_label}</p>
              <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
              <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
                {p.features.slice(0, 3).map((f, i) => (
                  <li key={i}>• {f}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {!loading && plans.length === 0 && (
        <p className="text-muted-foreground">No plans yet. Run seed or add via API.</p>
      )}
    </DashboardLayout>
  );
}
