import DashboardLayout from '@/components/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, Phone, Mail, Clock, Award, MessageSquare, Calendar, Dumbbell } from 'lucide-react';

const trainer = {
  name: 'Rajesh Kumar',
  specialization: 'Strength & Conditioning',
  experience: '8 years',
  rating: 4.9,
  reviews: 124,
  phone: '+91 98765 43210',
  email: 'rajesh@fitgenius.com',
  avatar: 'RK',
  certifications: ['ACE Certified', 'NASM-CPT', 'CrossFit L2', 'Sports Nutrition'],
  bio: 'Specializing in strength training and body transformation. Helped 500+ clients achieve their fitness goals with personalized programs and nutritional guidance.',
  schedule: [
    { day: 'Monday', time: '6:00 AM - 7:00 AM', type: 'Personal Training' },
    { day: 'Wednesday', time: '6:00 AM - 7:00 AM', type: 'Personal Training' },
    { day: 'Friday', time: '7:00 AM - 8:00 AM', type: 'Personal Training' },
    { day: 'Saturday', time: '8:00 AM - 9:00 AM', type: 'Group Session' },
  ],
  stats: [
    { label: 'Clients Trained', value: '500+' },
    { label: 'Success Rate', value: '96%' },
    { label: 'Avg. Transformation', value: '12 weeks' },
    { label: 'Specialties', value: '4' },
  ],
};

const recentMessages = [
  { text: 'Great session today! Increase bench press by 2.5kg next time.', time: '2 hours ago' },
  { text: 'Remember to foam roll before tomorrow\'s leg day.', time: '1 day ago' },
  { text: 'Your form on deadlifts has improved significantly. Keep it up!', time: '3 days ago' },
];

export default function MyTrainer() {
  return (
    <DashboardLayout>
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold text-foreground">My Trainer</h2>
        <p className="text-muted-foreground text-sm">Your personal trainer details and schedule</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Trainer profile */}
        <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
          <div className="gradient-hero p-6 text-center">
            <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-2xl font-bold font-display mx-auto mb-3 shadow-neon">
              {trainer.avatar}
            </div>
            <h3 className="font-display text-xl font-bold text-white">{trainer.name}</h3>
            <p className="text-white/60 text-sm">{trainer.specialization}</p>
            <div className="flex items-center justify-center gap-1 mt-2">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="text-white font-semibold text-sm">{trainer.rating}</span>
              <span className="text-white/50 text-xs">({trainer.reviews} reviews)</span>
            </div>
          </div>
          <div className="p-5 space-y-4">
            <p className="text-sm text-muted-foreground">{trainer.bio}</p>
            <div className="grid grid-cols-2 gap-2">
              {trainer.stats.map((s) => (
                <div key={s.label} className="bg-accent/30 rounded-lg p-3 text-center">
                  <p className="text-lg font-display font-bold text-foreground">{s.value}</p>
                  <p className="text-[10px] text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="w-4 h-4 text-primary" /> {trainer.phone}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4 text-primary" /> {trainer.email}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Award className="w-4 h-4 text-primary" /> {trainer.experience} experience
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {trainer.certifications.map((c) => (
                <Badge key={c} variant="secondary" className="text-xs">{c}</Badge>
              ))}
            </div>
            <Button className="w-full gradient-primary border-0 text-primary-foreground">
              <MessageSquare className="w-4 h-4 mr-2" /> Message Trainer
            </Button>
          </div>
        </div>

        {/* Schedule + Messages */}
        <div className="lg:col-span-2 space-y-6">
          {/* Schedule */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="font-display text-lg font-semibold text-foreground mb-4">
              <Calendar className="w-5 h-5 inline mr-2 text-primary" />
              Training Schedule
            </h3>
            <div className="space-y-3">
              {trainer.schedule.map((s, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-accent/20 border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                      <Dumbbell className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{s.day}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> {s.time}</p>
                    </div>
                  </div>
                  <Badge variant="secondary">{s.type}</Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Recent messages */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h3 className="font-display text-lg font-semibold text-foreground mb-4">
              <MessageSquare className="w-5 h-5 inline mr-2 text-primary" />
              Trainer Notes
            </h3>
            <div className="space-y-3">
              {recentMessages.map((msg, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-lg bg-background">
                  <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
                    RK
                  </div>
                  <div>
                    <p className="text-sm text-foreground">{msg.text}</p>
                    <p className="text-xs text-muted-foreground mt-1">{msg.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
