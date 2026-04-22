import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, EyeOff, MapPin, Navigation, Loader2, ArrowRight, Building2, CheckCircle, XCircle, Lock, Search, X } from 'lucide-react';
import gymPointLogo from '@/assets/gympoint-logo.png';
import { useAuth } from '@/contexts/AuthContext';
import { authService, gymService } from '@/services/endpoints';
import { getApiErrorMessage } from '@/lib/apiError';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const PASSWORD_MIN_LENGTH = 8;
const EMAIL_DEBOUNCE_MS = 500;

type EmailCheckStatus = 'idle' | 'checking' | 'available' | 'taken';

function getPasswordChecks(password: string) {
  return {
    length: password.length >= PASSWORD_MIN_LENGTH,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
  };
}

function getPasswordStrength(password: string): number {
  if (!password) return 0;
  const c = getPasswordChecks(password);
  return [c.length, c.uppercase, c.lowercase, c.number, c.special].filter(Boolean).length;
}

function isPasswordValid(password: string): boolean {
  const c = getPasswordChecks(password);
  return c.length && c.uppercase && c.lowercase && c.number && c.special;
}

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'gym_admin' as 'gym_admin' | 'trainer' | 'member',
    gym_name: '', gym_location: '', gym_id: '',
    lat: 0, lng: 0,
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [emailCheckStatus, setEmailCheckStatus] = useState<EmailCheckStatus>('idle');
  
  // Gym search functionality
  const [gymsList, setGymsList] = useState<{ id: string; name: string }[]>([]);
  const [gymsLoading, setGymsLoading] = useState(false);
  const [gymSearch, setGymSearch] = useState('');
  const [showGymOptions, setShowGymOptions] = useState(false);

  const emailCheckRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  const checkEmailAvailability = useCallback(async (email: string) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailCheckStatus('idle');
      return;
    }
    setEmailCheckStatus('checking');
    try {
      const { data } = await authService.checkEmail(trimmed);
      setEmailCheckStatus(data.available ? 'available' : 'taken');
      if (!data.available) {
        toast.error('Email already registered', {
          description: 'This email is already in use. Sign in or use a different email.',
          icon: <XCircle className="w-4 h-4 text-destructive" />,
        });
      }
    } catch {
      setEmailCheckStatus('idle');
    }
  }, []);

  useEffect(() => {
    if (emailCheckRef.current) clearTimeout(emailCheckRef.current);
    setEmailCheckStatus('idle');
    const email = form.email.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    emailCheckRef.current = setTimeout(() => checkEmailAvailability(email), EMAIL_DEBOUNCE_MS);
    return () => {
      if (emailCheckRef.current) clearTimeout(emailCheckRef.current);
    };
  }, [form.email, checkEmailAvailability]);

  const showGymDropdown = form.role === 'trainer' || form.role === 'member';

  // Load gyms from database
  useEffect(() => {
    if (!showGymDropdown) return;
    setGymsLoading(true);
    gymService
      .listPublic()
      .then((res) => {
        const gyms = Array.isArray(res.data) ? res.data : [];
        setGymsList(gyms);
        if (gyms.length === 0) {
          toast.info('No gyms available', { 
            description: 'No gyms are currently registered in the system.' 
          });
        }
      })
      .catch(() => {
        setGymsList([]);
        toast.error('Failed to load gyms', { 
          description: 'Unable to fetch gym list. Please try again.' 
        });
      })
      .finally(() => setGymsLoading(false));
  }, [showGymDropdown]);

  // Filter gyms based on search
  const filteredGyms = gymsList.filter((gym) =>
    gym.name.toLowerCase().includes(gymSearch.toLowerCase())
  );

  const selectedGym = gymsList.find((g) => g.id === form.gym_id);

  const handleGymSelect = (gym: { id: string; name: string }) => {
    setForm((f) => ({ ...f, gym_id: gym.id }));
    setGymSearch('');
    setShowGymOptions(false);
    toast.success('Gym selected', { description: `You're joining ${gym.name}` });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error('Missing name', { description: 'Please enter your full name.' });
      return;
    }

    if (emailCheckStatus === 'taken') {
      toast.error('Email already registered', { description: 'Please use a different email.' });
      return;
    }

    if (!isPasswordValid(form.password)) {
      toast.error('Weak password', { description: 'Password must meet all requirements.' });
      return;
    }

    if (showGymDropdown && !form.gym_id) {
      toast.error('Select a gym', { description: 'Please choose the gym you are associated with.' });
      return;
    }

    if (form.role === 'gym_admin' && !form.gym_name.trim()) {
      toast.error('Gym name required', { description: 'Please enter your gym name.' });
      return;
    }

    setLoading(true);
    try {
      await authService.register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
        gym_name: form.role === 'gym_admin' ? form.gym_name.trim() : undefined,
        gym_location: form.role === 'gym_admin' ? form.gym_location.trim() : undefined,
        gym_id: showGymDropdown && form.gym_id ? form.gym_id : undefined,
      });
      toast.success('Account created!', {
        description: 'We sent a 6-digit verification code to your email.',
      });
      navigate(`/verify-email?email=${encodeURIComponent(form.email)}`);
    } catch (err: unknown) {
      toast.error('Registration failed', { description: getApiErrorMessage(err, 'Please try again.') });
    } finally {
      setLoading(false);
    }
  };

  // Map initialization for gym location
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
      marker.on('dragend', () => { const pos = marker.getLatLng(); setForm((f) => ({ ...f, lat: pos.lat, lng: pos.lng })); reverseGeocode(pos.lat, pos.lng); });
      map.on('click', (e: any) => { marker.setLatLng(e.latlng); setForm((f) => ({ ...f, lat: e.latlng.lat, lng: e.latlng.lng })); reverseGeocode(e.latlng.lat, e.latlng.lng); });
      mapInstanceRef.current = map;
      markerRef.current = marker;
      setTimeout(() => map.invalidateSize(), 200);
    };
    initMap();
    return () => { if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; } };
  }, [form.role]);

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
      const data = await res.json();
      if (data.display_name) setForm((f) => ({ ...f, gym_location: data.display_name }));
    } catch { /* silent */ }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setForm((f) => ({ ...f, lat: latitude, lng: longitude }));
        if (mapInstanceRef.current && markerRef.current) { mapInstanceRef.current.setView([latitude, longitude], 14); markerRef.current.setLatLng([latitude, longitude]); }
        reverseGeocode(latitude, longitude);
        setLocating(false);
        toast.success('Location detected!');
      },
      () => { setLocating(false); toast.error('Unable to get location'); },
    );
  };

  const pwChecks = getPasswordChecks(form.password);
  const strength = getPasswordStrength(form.password);

  return (
    <div className="min-h-screen lg:h-screen flex overflow-hidden">
      <div className="hidden lg:flex lg:w-[45%] h-full gradient-hero items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=1200&q=80" alt="Gym" className="absolute inset-0 w-full h-full object-cover opacity-10 mix-blend-luminosity" />
          <div className="absolute top-20 right-10 w-72 h-72 bg-primary/30 rounded-full blur-[100px] floating" />
          <div className="absolute bottom-20 left-20 w-96 h-96 bg-secondary/20 rounded-full blur-[120px] floating-delayed" />
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} className="relative z-10 text-center p-12">
          <Link to="/">
            <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.3, stiffness: 200 }} className="w-24 h-24 rounded-3xl gradient-primary flex items-center justify-center mx-auto mb-8 shadow-neon cursor-pointer">
              <img src={gymPointLogo} alt="GymPoint" className="w-14 h-14 object-contain" />
            </motion.div>
          </Link>
          <h2 className="font-display text-5xl font-bold text-white mb-4">Get Started</h2>
          <p className="text-white/50 text-lg max-w-md">Register your gym and start managing members with AI-powered health plans today.</p>
        </motion.div>
      </div>

      <div className="flex-1 h-full flex items-start justify-center p-4 sm:p-8 bg-background overflow-y-auto">
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="w-full max-w-md py-6">
          <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-foreground mb-8 lg:hidden">
            <img src={gymPointLogo} alt="GymPoint" className="w-9 h-9 rounded-lg object-contain" />
            GymPoint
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
              <div className="relative">
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className={`bg-card pr-10 ${emailCheckStatus === 'taken' ? 'border-destructive focus-visible:ring-destructive' : ''}`}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-5 h-5">
                  {emailCheckStatus === 'checking' && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                  {emailCheckStatus === 'available' && <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-500" />}
                  {emailCheckStatus === 'taken' && <XCircle className="w-5 h-5 text-destructive" />}
                </span>
              </div>
              {emailCheckStatus === 'available' && <p className="text-xs text-green-600 dark:text-green-500">Email is available</p>}
              {emailCheckStatus === 'taken' && <p className="text-xs text-destructive">This email is already registered</p>}
            </motion.div>

            <motion.div className="space-y-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Label className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-muted-foreground" /> Password
              </Label>
              <div className="relative">
                <Input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  className="bg-card pr-10"
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" aria-label={showPw ? 'Hide password' : 'Show password'}>
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-colors ${
                        i <= strength ? (strength <= 2 ? 'bg-destructive' : strength <= 3 ? 'bg-amber-500' : 'bg-green-500') : 'bg-muted'
                      }`}
                    />
                  ))}
                </div>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li className={pwChecks.length ? 'text-green-600 dark:text-green-500' : ''}>
                    {pwChecks.length ? <CheckCircle className="w-3.5 h-3.5 inline mr-1.5 align-middle" /> : <span className="inline-block w-3.5 h-3.5 mr-1.5 align-middle rounded-full border border-current" />}
                    At least {PASSWORD_MIN_LENGTH} characters
                  </li>
                  <li className={pwChecks.uppercase ? 'text-green-600 dark:text-green-500' : ''}>
                    {pwChecks.uppercase ? <CheckCircle className="w-3.5 h-3.5 inline mr-1.5 align-middle" /> : <span className="inline-block w-3.5 h-3.5 mr-1.5 align-middle rounded-full border border-current" />}
                    One uppercase letter
                  </li>
                  <li className={pwChecks.lowercase ? 'text-green-600 dark:text-green-500' : ''}>
                    {pwChecks.lowercase ? <CheckCircle className="w-3.5 h-3.5 inline mr-1.5 align-middle" /> : <span className="inline-block w-3.5 h-3.5 mr-1.5 align-middle rounded-full border border-current" />}
                    One lowercase letter
                  </li>
                  <li className={pwChecks.number ? 'text-green-600 dark:text-green-500' : ''}>
                    {pwChecks.number ? <CheckCircle className="w-3.5 h-3.5 inline mr-1.5 align-middle" /> : <span className="inline-block w-3.5 h-3.5 mr-1.5 align-middle rounded-full border border-current" />}
                    One number
                  </li>
                  <li className={pwChecks.special ? 'text-green-600 dark:text-green-500' : ''}>
                    {pwChecks.special ? <CheckCircle className="w-3.5 h-3.5 inline mr-1.5 align-middle" /> : <span className="inline-block w-3.5 h-3.5 mr-1.5 align-middle rounded-full border border-current" />}
                    One special character (!@#$%^&* etc.)
                  </li>
                </ul>
              </div>
            </motion.div>

            <motion.div className="space-y-2" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <Label>Role</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as 'gym_admin' | 'trainer' | 'member', gym_id: '' })}>
                <SelectTrigger className="bg-card"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="gym_admin">Gym Owner</SelectItem>
                  <SelectItem value="trainer">Trainer</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>

            {form.role === 'gym_admin' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /> Gym Name</Label>
                  <Input placeholder="My Fitness Gym" value={form.gym_name} onChange={(e) => setForm({ ...form, gym_name: e.target.value })} className="bg-card" />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> Gym Location</Label>
                  <div className="flex gap-2">
                    <Input placeholder="Enter address or pick on map" value={form.gym_location} onChange={(e) => setForm({ ...form, gym_location: e.target.value })} className="bg-card flex-1" />
                    <Button type="button" variant="outline" size="icon" onClick={getCurrentLocation} disabled={locating} className="shrink-0" title="Use current location">
                      {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div ref={mapRef} className="w-full h-48 rounded-xl border border-border overflow-hidden bg-muted" style={{ zIndex: 0 }} />
                <p className="text-xs text-muted-foreground">Click on the map or drag the marker to set your gym's location</p>
              </motion.div>
            )}

            {showGymDropdown && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-2 overflow-hidden">
                <Label className="flex items-center gap-2"><Building2 className="w-4 h-4 text-primary" /> Select Your Gym</Label>
                
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      type="text"
                      placeholder="Search for your gym..."
                      value={selectedGym ? selectedGym.name : gymSearch}
                      onChange={(e) => {
                        setGymSearch(e.target.value);
                        setForm((f) => ({ ...f, gym_id: '' }));
                        setShowGymOptions(true);
                      }}
                      onFocus={() => setShowGymOptions(true)}
                      disabled={loading || gymsLoading}
                      className="bg-card pl-10 pr-10"
                      autoComplete="off"
                    />
                    {form.gym_id && (
                      <button
                        type="button"
                        onClick={() => {
                          setForm((f) => ({ ...f, gym_id: '' }));
                          setGymSearch('');
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label="Clear selection"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Dropdown options */}
                  {showGymOptions && !form.gym_id && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto"
                    >
                      {gymsLoading ? (
                        <div className="flex items-center justify-center py-8">
                          <Loader2 className="w-4 h-4 animate-spin text-muted-foreground mr-2" />
                          <span className="text-sm text-muted-foreground">Loading gyms...</span>
                        </div>
                      ) : filteredGyms.length === 0 ? (
                        <div className="py-6 px-4 text-center">
                          <Building2 className="w-8 h-8 text-muted-foreground/50 mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground">
                            {gymSearch ? 'No gyms match your search' : 'No gyms available'}
                          </p>
                          {!gymSearch && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Contact your gym admin to register your gym
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="py-1">
                          {filteredGyms.map((gym) => (
                            <button
                              key={gym.id}
                              type="button"
                              onClick={() => handleGymSelect(gym)}
                              className="w-full text-left px-4 py-3 hover:bg-muted transition-colors border-b border-border last:border-b-0 flex items-center justify-between"
                            >
                              <div className="flex items-center gap-3 flex-1">
                                <Building2 className="w-4 h-4 text-primary shrink-0" />
                                <span className="text-sm font-medium text-foreground">{gym.name}</span>
                              </div>
                              <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
                            </button>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Selected gym display */}
                  {form.gym_id && selectedGym && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-green-500/10 border border-green-500/30 rounded-lg p-3 flex items-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{selectedGym.name}</p>
                        <p className="text-xs text-muted-foreground">Selected</p>
                      </div>
                    </motion.div>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">
                  {gymsLoading ? 'Loading available gyms from database...' : `${gymsList.length} gym${gymsList.length !== 1 ? 's' : ''} available`}
                </p>
              </motion.div>
            )}

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              <Button
                type="submit"
                className="w-full gradient-primary border-0 text-primary-foreground h-12 text-base shadow-lg hover:shadow-neon transition-all duration-300"
                disabled={loading || emailCheckStatus === 'taken' || emailCheckStatus === 'checking'}
              >
                {loading ? <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" />Creating...</span> : <span className="flex items-center gap-2">Create Account <ArrowRight className="w-4 h-4" /></span>}
              </Button>
            </motion.div>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
          <p className="text-center text-sm text-muted-foreground mt-2">
            <Link to="/" className="text-primary font-medium hover:underline">← Back to Home</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
