import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Plus, Search, Star, Users, Edit, Trash2 } from 'lucide-react';
import { useState } from 'react';

const mockTrainers = [
  { id: 1, name: 'Rajesh Kumar', email: 'rajesh@fitgenius.com', specialization: 'Strength & Conditioning', clients: 25, rating: 4.9, status: 'Active', avatar: 'RK' },
  { id: 2, name: 'Priyanka Verma', email: 'priyanka@fitgenius.com', specialization: 'Yoga & Flexibility', clients: 32, rating: 4.8, status: 'Active', avatar: 'PV' },
  { id: 3, name: 'Arjun Singh', email: 'arjun@fitgenius.com', specialization: 'CrossFit & HIIT', clients: 18, rating: 4.7, status: 'Active', avatar: 'AS' },
  { id: 4, name: 'Sneha Reddy', email: 'sneha@fitgenius.com', specialization: 'Weight Loss & Nutrition', clients: 28, rating: 4.9, status: 'On Leave', avatar: 'SR' },
  { id: 5, name: 'Vikram Patel', email: 'vikram@fitgenius.com', specialization: 'Boxing & MMA', clients: 15, rating: 4.6, status: 'Active', avatar: 'VP' },
];

export default function Trainers() {
  const [search, setSearch] = useState('');
  const filtered = mockTrainers.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-foreground">Trainers</h2>
          <p className="text-muted-foreground text-sm">Manage your gym trainers</p>
        </div>
        <Button className="gradient-primary border-0 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" /> Add Trainer
        </Button>
      </div>

      <div className="relative max-w-sm mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search trainers..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-card" />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((t) => (
          <div key={t.id} className="bg-card border border-border rounded-xl shadow-card hover:shadow-elevated transition-all overflow-hidden">
            <div className="gradient-hero p-4 flex items-center gap-3">
              <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold font-display shadow-neon">
                {t.avatar}
              </div>
              <div>
                <h3 className="font-display font-semibold text-white">{t.name}</h3>
                <p className="text-white/60 text-xs">{t.specialization}</p>
              </div>
            </div>
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1"><Users className="w-4 h-4" /> Clients</span>
                <span className="font-semibold text-foreground">{t.clients}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500" /> Rating</span>
                <span className="font-semibold text-foreground">{t.rating}/5.0</span>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant={t.status === 'Active' ? 'default' : 'secondary'}
                  className={t.status === 'Active' ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                  {t.status}
                </Badge>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
