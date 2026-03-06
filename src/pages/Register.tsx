import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dumbbell, Eye, EyeOff, MapPin, Navigation, Loader2, ArrowRight, Building2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

// Gyms added by Master Admin (in real app, fetched from API)
const registeredGyms = [
  { id: 1, name: 'FitZone Mumbai' },
  { id: 2, name: 'PowerHouse Delhi' },
  { id: 3, name: 'Iron Gym Pune' },
  { id: 4, name: 'Flex Fitness Bangalore' },
  { id: 5, name: 'Alpha Gym Hyderabad' },
  { id: 6, name: 'Titan Fitness Chennai' },
  { id: 7, name: 'Beast Mode Jaipur' },
  { id: 8, name: 'CrossFit Ahmedabad' },
  { id: 9, name: 'MuscleMania Kolkata' },
  { id: 10, name: 'FitLife Lucknow' },
];

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'gym_admin',
    gym_name: '', gym_location: '', gym_id: '',
    lat: 0, lng: 0,
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const gymId = form.role === 'gym_admin' ? undefined : Number(form.gym_id) || 1;
      const demoUser = { id: 1, name: form.name, email: form.email, role: form.role as any, gym_id: gymId };
      login('demo_token', demoUser);
      toast.success('Account Created!', {
        description: 'Connect your backend for real registration.',
      });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  // Initialize map for gym_admin
  useEffect(() => {
    if (form.role !== 'gym_admin' || !mapRef.current) return;

    const initMap = async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }

      const lat = form.lat || 20.5937;
      const lng = form.lng || 78.9629;

      const map = L.map(mapRef.current!, { scrollWheelZoom: false }).setView([lat, lng], form.lat ? 14 : 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap',
      }).addTo(map);

      const marker = L.marker([lat, lng], { draggable: true }).addTo(map);
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setForm((f) => ({ ...f, lat: pos.lat, lng: pos.lng }));
        reverseGeocode(pos.lat, pos.lng);
      });

      map.on('click', (e: any) => {
        marker.setLatLng(e.latlng);
        setForm((f) => ({ ...f, lat: e.latlng.lat, lng: e.latlng.lng }));
        reverseGeocode(e.latlng.lat, e.latlng.lng);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;

      // Delay resize to ensure container is visible
      setTimeout(() => map.invalidateSize(), 200);
    };

    initMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [form.role]);

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
      const data = await res.json();
      if (data.display_name) {
        setForm((f) => ({ ...f, gym_location: data.display_name }));
      }
    } catch {
      // silent fail
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported by your browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm((f) => ({ ...f, lat: latitude, lng: longitude }));
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 14);
          markerRef.current.setLatLng([latitude, longitude]);
        }
        reverseGeocode(latitude, longitude);
        setLocating(false);
        toast.success('Location detected!');
      },
      () => {
        setLocating(false);
        toast.error('Unable to get your location');
      },
    );
  };

  const showGymDropdown = form.role === 'trainer' || form.role === 'member';

  return (
    <div className="min-h-screen flex overflow-hidden">
      <div className="hidden lg:flex lg:w-[45%] gradient-hero items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=1200&q=80"
            alt="Gym"
            className="absolute inset-0 w-full h-full object-cover opacity-10 mix-blend-luminosity"
          />
          <div className="absolute top-20 right-10 w-72 h-72 bg-primary/30 rounded-full blur-[100px] floating" />
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary/20 rounded-full blur-[120px] floating-delayed" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          className="relative z-10 text-center p-12"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.3, stiffness: 200 }}
            className="w-24 h-24 rounded-3xl gradient-primary flex items-center justify-center mx-auto mb-8 shadow-neon"
          >
            <Dumbbell className="w-12 h-12 text-primary-foreground" />
          </motion.div>
          <h2 className="font-display text-5xl font-bold text-white mb-4">Get Started</h2>
          <p className="text-white/50 text-lg max-w-md">
            Register your gym and start managing members with AI-powered health plans today.
          </p>
        </motion.div>
      </div>

      <div className="flex-1 flex items-start justify-center p-4 sm:p-8 bg-background overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md py-6"
        >
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Dumbbell className="w-5 h-5 text-primary-foreground" />
            </div>
            FitGenius
          </Link>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-2">Create Account</h1>
          <p className="text-muted-foreground mb-6">Start your 14-day free trial</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <motion.div className="space-y-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Label>Full Name</Label>
              <Input placeholder="John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="bg-card" />
            </motion.div>
            <motion.div className="space-y-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <Label>Email</Label>
              <Input type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="bg-card" />
            </motion.div>
            <motion.div className="space-y-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Label>Password</Label>
              <div className="relative">
                <Input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required className="bg-card pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </motion.div>
            <motion.div className="space-y-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v, gym_id: '' })}>
                <SelectTrigger className="bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="gym_admin">Gym Owner</SelectItem>
                  <SelectItem value="trainer">Trainer</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>

            {/* Gym Owner fields */}
            {form.role === 'gym_admin' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 overflow-hidden"
              >
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" /> Gym Name
                  </Label>
                  <Input placeholder="My Fitness Gym" value={form.gym_name} onChange={(e) => setForm({ ...form, gym_name: e.target.value })} className="bg-card" />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" /> Gym Location
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter address or pick on map"
                      value={form.gym_location}
                      onChange={(e) => setForm({ ...form, gym_location: e.target.value })}
                      className="bg-card flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={getCurrentLocation}
                      disabled={locating}
                      className="shrink-0"
                      title="Use current location"
                    >
                      {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div
                  ref={mapRef}
                  className="w-full h-48 rounded-xl border border-border overflow-hidden bg-muted"
                  style={{ zIndex: 0 }}
                />
                <p className="text-xs text-muted-foreground">
                  Click on the map or drag the marker to set your gym's location
                </p>
              </motion.div>
            )}

            {/* Trainer/Member gym selection */}
            {showGymDropdown && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2 overflow-hidden"
              >
                <Label>Select Your Gym</Label>
                <Select value={form.gym_id} onValueChange={(v) => setForm({ ...form, gym_id: v })}>
                  <SelectTrigger className="bg-card">
                    <SelectValue placeholder="Choose a gym..." />
                  </SelectTrigger>
                  <SelectContent>
                    {registeredGyms.map((gym) => (
                      <SelectItem key={gym.id} value={String(gym.id)}>
                        {gym.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Select the gym you're associated with</p>
              </motion.div>
            )}

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <Button type="submit" className="w-full gradient-primary border-0 text-primary-foreground h-12 text-base shadow-lg hover:shadow-neon transition-all duration-300" disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Creating...</span>
                ) : (
                  <span className="flex items-center gap-2">Create Account <ArrowRight className="w-4 h-4" /></span>
                )}
              </Button>
            </motion.div>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
