import { useEffect, useMemo, useRef, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { getApiErrorMessage } from '@/lib/apiError';
import { gymService, type Gym } from '@/services/endpoints';
import { Loader2, MapPin, Navigation, UploadCloud, X, Building2 } from 'lucide-react';

import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import leafletIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import leafletIcon from 'leaflet/dist/images/marker-icon.png';
import leafletShadow from 'leaflet/dist/images/marker-shadow.png';

function initLeafletIconsOnce() {
  try {
    // Fix missing marker icons in production builds (Vite doesn't expose Leaflet's default images at site root).
    // This matches the proven fix used elsewhere in the project.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: leafletIcon2x,
      iconUrl: leafletIcon,
      shadowUrl: leafletShadow,
    });
  } catch {
    // ignore
  }
}

function ClickToSetMarker({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function GymProfilePage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [suggestedAddress, setSuggestedAddress] = useState<string | null>(null);

  const [gym, setGym] = useState<Gym | null>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const photosInputRef = useRef<HTMLInputElement | null>(null);
  const geocodeAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    initLeafletIconsOnce();
  }, []);

  const center = useMemo(() => {
    if (lat != null && lng != null) return { lat, lng };
    // Default: India (good UX for your target audience)
    return { lat: 20.5937, lng: 78.9629 };
  }, [lat, lng]);

  const hasLocation = lat != null && lng != null;

  const load = async () => {
    setLoading(true);
    try {
      const res = await gymService.me();
      const g = res.data;
      setGym(g);
      setName(g?.name ?? '');
      setAddress(g?.address ?? '');
      setLat(g?.location?.lat ?? null);
      setLng(g?.location?.lng ?? null);
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setGym(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast({ title: 'Validation', description: 'Gym name is required', variant: 'destructive' });
      return;
    }
    setSaving(true);
    try {
      const payload: any = { name: trimmed, address: address.trim() || null };
      if (lat != null && lng != null) {
        payload.lat = lat;
        payload.lng = lng;
      }
      const res = await gymService.updateMe(payload);
      setGym(res.data);
      setName(res.data?.name ?? '');
      setAddress(res.data?.address ?? '');
      setLat(res.data?.location?.lat ?? lat);
      setLng(res.data?.location?.lng ?? lng);
      toast({ title: 'Saved', description: 'Gym profile updated.' });
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const setPickedLocation = (nextLat: number, nextLng: number) => {
    setLat(nextLat);
    setLng(nextLng);
  };

  const reverseGeocodeToAddress = async (nextLat: number, nextLng: number): Promise<string | null> => {
    try {
      if (geocodeAbortRef.current) {
        try {
          geocodeAbortRef.current.abort();
        } catch {
          // ignore
        }
      }
      const controller = new AbortController();
      geocodeAbortRef.current = controller;
      setGeocoding(true);
      const t = window.setTimeout(() => controller.abort(), 8000);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
          String(nextLat)
        )}&lon=${encodeURIComponent(String(nextLng))}`,
        {
          signal: controller.signal,
          headers: {
            'Accept': 'application/json',
          },
        }
      );
      window.clearTimeout(t);
      if (!res.ok) return null;
      const data = await res.json();
      const display = String(data?.display_name || '').trim();
      return display || null;
    } catch {
      return null;
    } finally {
      setGeocoding(false);
    }
  };

  const applyLocationAndMaybeAddress = async (nextLat: number, nextLng: number) => {
    setPickedLocation(nextLat, nextLng);
    const a = await reverseGeocodeToAddress(nextLat, nextLng);
    if (!a) return;
    setSuggestedAddress(a);
    // Auto-fill only when empty; otherwise keep as suggestion (professional UX)
    const current = address.trim();
    if (current.length <= 3) setAddress(a);
  };

  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      toast({ title: 'Location not supported', description: 'Your browser does not support location.', variant: 'destructive' });
      return;
    }
    setLocating(true);
    const attempt = (opts: PositionOptions) =>
      new Promise<GeolocationPosition>((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, opts));

    try {
      try {
        // Attempt 1: high accuracy
        const pos = await attempt({ enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 });
        await applyLocationAndMaybeAddress(pos.coords.latitude, pos.coords.longitude);
        toast({ title: 'Location set', description: 'Current location applied to map marker.' });
        return;
      } catch {
        // Attempt 2: relaxed accuracy
      }

      try {
        const pos = await attempt({ enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000 });
        await applyLocationAndMaybeAddress(pos.coords.latitude, pos.coords.longitude);
        toast({ title: 'Location set', description: 'Current location applied to map marker.' });
        return;
      } catch {
        // Attempt 3: short watchPosition burst
      }

      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        const watchId = navigator.geolocation.watchPosition(
          (p) => {
            navigator.geolocation.clearWatch(watchId);
            resolve(p);
          },
          (err) => {
            navigator.geolocation.clearWatch(watchId);
            reject(err);
          },
          { enableHighAccuracy: false, timeout: 12_000, maximumAge: 60_000 }
        );
        window.setTimeout(() => {
          try {
            navigator.geolocation.clearWatch(watchId);
          } catch {
            // ignore
          }
          reject(new Error('Timed out while trying to watch location'));
        }, 12_000);
      });
      await applyLocationAndMaybeAddress(pos.coords.latitude, pos.coords.longitude);
      toast({ title: 'Location set', description: 'Current location applied to map marker.' });
    } catch (err: any) {
      toast({
        title: 'Location unavailable',
        description: err?.message || 'Please allow location permission or pick on map.',
        variant: 'destructive',
      });
    } finally {
      setLocating(false);
    }
  };

  const uploadPhotos = async (files: File[]) => {
    if (!gym) return;
    if (!files.length) return;
    const existingCount = (gym.business_photos || []).length;
    const remaining = Math.max(0, 10 - existingCount);
    if (remaining <= 0) {
      toast({ title: 'Limit reached', description: 'Maximum 10 business photos allowed.', variant: 'destructive' });
      return;
    }
    const toUpload = files.slice(0, remaining);
    const invalid = toUpload.find((f) => !f.type.startsWith('image/'));
    if (invalid) {
      toast({ title: 'Invalid file', description: 'Please select image files only.', variant: 'destructive' });
      return;
    }
    const maxBytes = 5 * 1024 * 1024;
    const tooLarge = toUpload.find((f) => f.size > maxBytes);
    if (tooLarge) {
      toast({ title: 'File too large', description: 'Please keep each image under 5MB.', variant: 'destructive' });
      return;
    }

    setUploadingPhotos(true);
    try {
      for (const file of toUpload) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });
        const res = await gymService.addBusinessPhoto({ data_url: dataUrl });
        setGym(res.data);
      }
      toast({ title: 'Uploaded', description: `Uploaded ${toUpload.length} photo(s).` });
    } catch (err) {
      toast({ title: 'Upload failed', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setUploadingPhotos(false);
    }
  };

  const removePhoto = async (index: number) => {
    if (!gym) return;
    setUploadingPhotos(true);
    try {
      const res = await gymService.deleteBusinessPhoto(index);
      setGym(res.data);
      toast({ title: 'Removed', description: 'Photo removed.' });
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setUploadingPhotos(false);
    }
  };

  const fileToDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });

  const uploadLogo = async (file: File) => {
    if (!gym) return;
    if (!file || !file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please select an image file.', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Logo must be under 5MB.', variant: 'destructive' });
      return;
    }
    setUploadingLogo(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await gymService.updateMyLogo({ data_url: dataUrl });
      setGym(res.data);
      toast({ title: 'Updated', description: 'Gym logo updated.' });
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setUploadingLogo(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="w-full min-w-0 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Gym admin</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground truncate mt-2">Gym profile</h2>
            <p className="text-muted-foreground text-sm sm:text-base mt-2 max-w-3xl">
              Manage your gym branding, business details, and location.
            </p>
          </div>
          <Button onClick={save} disabled={saving || loading} className="gradient-primary border-0 text-primary-foreground">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Save changes
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-muted-foreground py-6">
            <Loader2 className="w-5 h-5 animate-spin" /> Loading gym profile…
          </div>
        ) : !gym ? (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            Could not load gym profile.
          </div>
        ) : (
          <>
            <Card className="border-border shadow-card">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Building2 className="w-5 h-5 text-primary" /> Gym logo
                  </CardTitle>
                  <CardDescription>Used across the platform (Trusted Partners, onboarding, and registration).</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.currentTarget.value = '';
                      if (f) void uploadLogo(f);
                    }}
                  />
                  <Button variant="outline" onClick={() => logoInputRef.current?.click()} disabled={uploadingLogo}>
                    {uploadingLogo ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Upload logo
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl border border-border bg-muted/20 overflow-hidden flex items-center justify-center">
                    {gym.logo_url ? (
                      <img src={gym.logo_url} alt="Gym logo" className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-display font-bold text-xl text-muted-foreground">
                        {(gym.name || 'G')[0]?.toUpperCase?.() ?? 'G'}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {gym.logo_url ? 'Logo is set and visible across GymPoint.' : 'No logo yet. Upload one for better branding.'}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Building2 className="w-5 h-5 text-primary" /> Business information
                </CardTitle>
                <CardDescription>These details represent your gym on the platform.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Gym name</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-background" />
                  </div>
                  <div className="space-y-2">
                    <Label>Address / location</Label>
                    <Input value={address} onChange={(e) => setAddress(e.target.value)} className="bg-background" />
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="text-xs text-muted-foreground">
                        {geocoding ? (
                          <span className="inline-flex items-center gap-2">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Finding address from marker…
                          </span>
                        ) : suggestedAddress ? (
                          <span>
                            Suggested from map: <span className="text-foreground line-clamp-1">{suggestedAddress}</span>
                          </span>
                        ) : (
                          <span>Tip: click the map or use “Get current location” to generate an address.</span>
                        )}
                      </div>
                      {suggestedAddress && suggestedAddress.trim() && suggestedAddress.trim() !== address.trim() && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setAddress(suggestedAddress)}
                          disabled={geocoding}
                        >
                          Apply suggested
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Verification</p>
                    <div className="font-semibold text-foreground mt-1">
                      {gym.is_verified ? (
                        <Badge className="gradient-primary border-0 text-primary-foreground">Verified</Badge>
                      ) : (
                        <Badge variant="secondary">Not verified</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {gym.verified_at ? `Verified on ${new Date(gym.verified_at).toLocaleDateString('en-IN')}` : 'Awaiting verification'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Plan</p>
                    <p className="font-semibold text-foreground mt-1">{gym.plan || 'basic'}</p>
                    <p className="text-xs text-muted-foreground mt-2">Status: {gym.status || 'active'}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-4">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Subscription</p>
                    <p className="font-semibold text-foreground mt-1">
                      {gym.subscription_expiry ? new Date(gym.subscription_expiry).toLocaleDateString('en-IN') : '—'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">Expiry date (if applicable)</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-card">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MapPin className="w-5 h-5 text-primary" /> Map location
                  </CardTitle>
                  <CardDescription>Click on the map to set your gym marker.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={getCurrentLocation} disabled={locating}>
                    {locating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Navigation className="w-4 h-4 mr-2" />}
                    Get current location
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-border bg-muted/20 p-3 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Lat:</span> {lat != null ? lat.toFixed(6) : '—'}{' '}
                    <span className="ml-4 font-medium text-foreground">Lng:</span> {lng != null ? lng.toFixed(6) : '—'}
                  </div>
                  <div className="rounded-lg border border-border bg-muted/20 p-3 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">Tip:</span> If location access fails, just click on the map.
                  </div>
                </div>

                <div className="rounded-xl overflow-hidden border border-border bg-muted/10">
                  <div className="h-[320px] w-full">
                    <MapContainer center={center} zoom={hasLocation ? 15 : 5} scrollWheelZoom className="h-full w-full">
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <ClickToSetMarker onPick={(a, b) => { void applyLocationAndMaybeAddress(a, b); }} />
                      {hasLocation ? <Marker position={center} /> : null}
                    </MapContainer>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border shadow-card">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <UploadCloud className="w-5 h-5 text-primary" /> Business photos
                  </CardTitle>
                  <CardDescription>Upload up to 10 photos. Stored on Cloudinary.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={photosInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const list = Array.from(e.target.files || []);
                      e.currentTarget.value = '';
                      uploadPhotos(list);
                    }}
                  />
                  <Button
                    variant="outline"
                    onClick={() => photosInputRef.current?.click()}
                    disabled={uploadingPhotos || (gym.business_photos || []).length >= 10}
                  >
                    {uploadingPhotos ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Add photos
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {(gym.business_photos || []).length === 0 ? (
                    <div className="col-span-full rounded-lg border border-border bg-muted/20 p-4 text-sm text-muted-foreground">
                      No photos uploaded yet.
                    </div>
                  ) : (
                    (gym.business_photos || []).map((url, idx) => (
                      <div key={`${url}-${idx}`} className="group relative rounded-lg overflow-hidden border border-border bg-muted/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={`Gym photo ${idx + 1}`} className="w-full h-28 object-cover" />
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          disabled={uploadingPhotos}
                          className="absolute top-2 right-2 rounded-md bg-black/60 text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Remove photo"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2">{Math.min((gym.business_photos || []).length, 10)}/10 used</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

