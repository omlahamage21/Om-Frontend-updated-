import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Navigation, Loader2, ArrowRight, Building2, UserCheck } from 'lucide-react';
import gymPointLogo from '@/assets/gympoint-logo.png';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function Onboarding() {
  const [form, setForm] = useState({
    role: 'gym_admin' as 'gym_admin' | 'trainer' | 'member',
    gym_name: '',
    gym_location: '',
    lat: 0,
    lng: 0,
  });
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const { user, updateUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    if (user?.onboarding_completed !== false) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, user?.onboarding_completed, navigate]);

  useEffect(() => {
    if (form.role !== 'gym_admin' || !mapRef.current) return;
    const initMap = async () => {
      const L = (await import('leaflet')).default;
      await import('leaflet/dist/leaflet.css');
      if (mapInstanceRef.current) mapInstanceRef.current.remove();
      const lat = form.lat || 20.5937;
      const lng = form.lng || 78.9629;
      const map = L.map(mapRef.current!, { scrollWheelZoom: false }).setView([lat, lng], form.lat ? 14 : 5);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
      const marker = L.marker([lat, lng], { draggable: true }).addTo(map);
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setForm((f) => ({ ...f, lat: pos.lat, lng: pos.lng }));
        reverseGeocode(pos.lat, pos.lng);
      });
      map.on('click', (e: { latlng: { lat: number; lng: number } }) => {
        marker.setLatLng(e.latlng);
        setForm((f) => ({ ...f, lat: e.latlng.lat, lng: e.latlng.lng }));
        reverseGeocode(e.latlng.lat, e.latlng.lng);
      });
      mapInstanceRef.current = map;
      markerRef.current = marker;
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
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      );
      const data = await res.json();
      if (data.display_name) setForm((f) => ({ ...f, gym_location: data.display_name }));
    } catch {
      /* silent */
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
        toast.success('Location detected');
      },
      () => {
        setLocating(false);
        toast.error('Unable to get your location');
      }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authService.completeOnboarding({
        role: form.role,
        gym_name: form.role === 'gym_admin' ? (form.gym_name || undefined) : undefined,
        gym_location: form.role === 'gym_admin' ? (form.gym_location || undefined) : undefined,
      });
      const updatedUser = res.data?.user;
      if (updatedUser) {
        updateUser(updatedUser);
      }
      toast.success('Profile complete', {
        description: 'You can now access your dashboard.',
      });
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      toast.error('Could not save', {
        description: getApiErrorMessage(err, 'Please try again.'),
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.onboarding_completed !== false) {
    return null;
  }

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
            <UserCheck className="w-14 h-14 text-primary-foreground" />
          </motion.div>
          <h2 className="font-display text-5xl font-bold text-white mb-4">Complete your profile</h2>
          <p className="text-white/50 text-lg max-w-md">
            Choose your role and gym details so we can set up your GymPoint experience.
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
            <img src={gymPointLogo} alt="GymPoint" className="w-9 h-9 rounded-lg object-contain" />
            GymPoint
          </Link>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Welcome, {user.name || 'there'}
          </h1>
          <p className="text-muted-foreground mb-6">
            Tell us how you&apos;ll use GymPoint so we can personalize your dashboard.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>I am a</Label>
              <Select
                value={form.role}
                onValueChange={(v) => setForm({ ...form, role: v as typeof form.role })}
              >
                <SelectTrigger className="bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gym_admin">Gym Owner</SelectItem>
                  <SelectItem value="trainer">Trainer</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {form.role === 'gym_admin' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-4 overflow-hidden"
              >
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-primary" /> Gym name
                  </Label>
                  <Input
                    placeholder="My Fitness Gym"
                    value={form.gym_name}
                    onChange={(e) => setForm({ ...form, gym_name: e.target.value })}
                    className="bg-card"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" /> Gym location
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Address or pick on map"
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
                      {locating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Navigation className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <div
                  ref={mapRef}
                  className="w-full h-48 rounded-xl border border-border overflow-hidden bg-muted"
                  style={{ zIndex: 0 }}
                />
                <p className="text-xs text-muted-foreground">
                  Click the map or drag the marker to set your gym&apos;s location.
                </p>
              </motion.div>
            )}

            <Button
              type="submit"
              className="w-full gradient-primary border-0 text-primary-foreground h-12 text-base shadow-lg"
              disabled={loading || (form.role === 'gym_admin' && !form.gym_name?.trim())}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Continue to dashboard <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
