import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription as DialogDesc,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getApiErrorMessage } from '@/lib/apiError';
import {
  websiteService,
  type WebsitePage,
  type WebsiteMenu,
  type WebsiteContentBlock,
  type WebsiteMediaAsset,
  type WebsiteSeoEntry,
  type WebsiteBlogPost,
  type WebsitePromotion,
  type WebsiteForm,
  type WebsiteBrandAsset,
  type WebsiteIntegration,
  type WebsiteAnalyticsSetting,
} from '@/services/endpoints';
import { auditService, type AuditEvent } from '@/services/endpoints';
import { Download, Eye, Loader2, Plus, Search, Trash2, Pencil, Copy, ExternalLink, BookOpen } from 'lucide-react';

type SectionKey =
  | 'overview'
  | 'pages'
  | 'navigation'
  | 'content'
  | 'media'
  | 'seo'
  | 'blog'
  | 'promotions'
  | 'forms'
  | 'branding'
  | 'integrations'
  | 'analytics';

function exportCsv(filename: string, rows: Array<Record<string, unknown>>) {
  if (!rows.length) return;
  const esc = (v: unknown) => `"${String(v ?? '').split('"').join('""')}"`;
  const header = Object.keys(rows[0]).join(',');
  const csv = [header, ...rows.map((r) => Object.values(r).map(esc).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function WebsiteManagement({ fixedSectionKey }: { fixedSectionKey?: SectionKey } = {}) {
  const { toast } = useToast();
  const params = useParams();
  const sectionKey = fixedSectionKey || (params.section as SectionKey) || 'overview';

  // Shared controls
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'draft' | 'published' | 'active' | 'inactive'>('all');
  const [seoIndexable, setSeoIndexable] = useState<'all' | 'indexable' | 'noindex'>('all');
  const [seoNeeds, setSeoNeeds] = useState<'all' | 'missing_title' | 'missing_description' | 'missing_canonical' | 'missing_og' | 'missing_schema'>('all');
  const [seoSelected, setSeoSelected] = useState<Record<string, boolean>>({});
  const [blogTag, setBlogTag] = useState<string>('all');
  const [sort, setSort] = useState<'newest' | 'oldest' | 'title_az'>('newest');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<10 | 20 | 50>(10);
  const offset = (page - 1) * pageSize;

  // Overview
  const [overviewLoading, setOverviewLoading] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [kpis, setKpis] = useState<any | null>(null);
  const [overviewGeneratedAt, setOverviewGeneratedAt] = useState<string | null>(null);
  const [recentWebsiteChanges, setRecentWebsiteChanges] = useState<AuditEvent[]>([]);
  const [recentLoading, setRecentLoading] = useState(false);

  // Lists (per section)
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);
  const [total, setTotal] = useState(0);

  // Dialogs
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [selected, setSelected] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Forms per module (kept simple; JSON fields use textarea)
  const [form, setForm] = useState<Record<string, any>>({});

  const title = useMemo(() => {
    const map: Record<SectionKey, string> = {
      overview: 'Website Overview',
      pages: 'Pages & Layouts',
      navigation: 'Navigation & Menus',
      content: 'Content',
      media: 'Media Library',
      seo: 'SEO & Metadata',
      blog: 'Blog & News',
      promotions: 'Promotions & Banners',
      forms: 'Forms & Lead Capture',
      branding: 'Brand Assets',
      integrations: 'Integrations',
      analytics: 'Tracking & Analytics',
    };
    return map[sectionKey] || 'Website Management';
  }, [sectionKey]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const seoSelectedIds = useMemo(() => Object.keys(seoSelected).filter((id) => seoSelected[id]), [seoSelected]);

  useEffect(() => {
    setPage(1);
  }, [sectionKey, search, status, pageSize, sort, seoIndexable, seoNeeds, blogTag]);

  const loadOverview = async () => {
    setOverviewLoading(true);
    try {
      const res = await websiteService.overview();
      setCounts(res.data?.counts ?? {});
      setKpis(res.data?.kpis ?? null);
      setOverviewGeneratedAt(res.data?.generated_at ?? null);
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setCounts({});
      setKpis(null);
      setOverviewGeneratedAt(null);
    } finally {
      setOverviewLoading(false);
    }
  };

  const loadRecentChanges = async () => {
    setRecentLoading(true);
    try {
      const res = await auditService.list({ q: 'website.', limit: 15, offset: 0 });
      setRecentWebsiteChanges(res.data?.items ?? []);
    } catch {
      setRecentWebsiteChanges([]);
    } finally {
      setRecentLoading(false);
    }
  };

  const loadList = async () => {
    setLoading(true);
    try {
      const q = search.trim() || undefined;
      const st = status === 'all' ? undefined : status;
      const indexable =
        sectionKey === 'seo'
          ? seoIndexable === 'all'
            ? undefined
            : seoIndexable === 'indexable'
              ? true
              : false
          : undefined;

      let res:
        | { data: { items: any[]; total: number } }
        | undefined;

      if (sectionKey === 'pages') res = await websiteService.pages.list({ q, status: st === 'active' || st === 'inactive' ? undefined : st, limit: pageSize, offset });
      if (sectionKey === 'navigation') res = await websiteService.menus.list({ q, status: st === 'draft' || st === 'published' ? undefined : (st as any), limit: pageSize, offset });
      if (sectionKey === 'content') res = await websiteService.content.list({ q, status: st === 'draft' || st === 'published' ? undefined : (st as any), limit: pageSize, offset });
      if (sectionKey === 'media') res = await websiteService.media.list({ q, limit: pageSize, offset });
      if (sectionKey === 'seo') res = await websiteService.seo.list({ q, indexable, limit: pageSize, offset });
      if (sectionKey === 'blog') {
        const tag = blogTag === 'all' ? undefined : blogTag;
        res = await websiteService.blog.list({ q, tag, status: st === 'active' || st === 'inactive' ? undefined : st, limit: pageSize, offset });
      }
      if (sectionKey === 'promotions') res = await websiteService.promotions.list({ q, status: st === 'draft' || st === 'published' ? undefined : (st as any), limit: pageSize, offset });
      if (sectionKey === 'forms') res = await websiteService.forms.list({ q, status: st === 'draft' || st === 'published' ? undefined : (st as any), limit: pageSize, offset });
      if (sectionKey === 'branding') res = await websiteService.branding.list({ q, limit: pageSize, offset });
      if (sectionKey === 'integrations') res = await websiteService.integrations.list({ q, status: st === 'draft' || st === 'published' ? undefined : (st as any), limit: pageSize, offset });
      if (sectionKey === 'analytics') res = await websiteService.analytics.list({ q, status: st === 'draft' || st === 'published' ? undefined : (st as any), limit: pageSize, offset });

      const data = res?.data;
      let next = (data?.items ?? []) as any[];
      if (sort === 'oldest') next = [...next].sort((a, b) => new Date(a.created_at || a.updated_at || 0).getTime() - new Date(b.created_at || b.updated_at || 0).getTime());
      if (sort === 'title_az') next = [...next].sort((a, b) => String(a.title || a.name || a.key || '').localeCompare(String(b.title || b.name || b.key || '')));
      if (sectionKey === 'seo' && seoNeeds !== 'all') {
        next = (next as WebsiteSeoEntry[]).filter((s) => {
          const missingTitle = !String(s.title || '').trim();
          const missingDescription = !String(s.description || '').trim();
          const missingCanonical = !String((s as any).canonical_url || '').trim();
          const missingOg = !String((s as any).og_image_url || '').trim();
          const missingSchema = !String((s as any).schema_json || '').trim();
          if (seoNeeds === 'missing_title') return missingTitle;
          if (seoNeeds === 'missing_description') return missingDescription;
          if (seoNeeds === 'missing_canonical') return missingCanonical;
          if (seoNeeds === 'missing_og') return missingOg;
          if (seoNeeds === 'missing_schema') return missingSchema;
          return true;
        });
      }
      setItems(next);
      setTotal(data?.total ?? 0);
      if (sectionKey === 'seo') setSeoSelected({});
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
      setItems([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sectionKey === 'overview') {
      loadOverview();
      loadRecentChanges();
      return;
    }
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionKey, offset, pageSize]);

  useEffect(() => {
    if (sectionKey === 'overview') return;
    loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, sectionKey]);

  const openCreate = () => {
    setSelected(null);
    setForm({});
    setCreateOpen(true);
  };
  const openEdit = (row: any) => {
    setSelected(row);
    setForm({ ...row });
    setEditOpen(true);
  };
  const openView = (row: any) => {
    setSelected(row);
    setViewOpen(true);
  };

  const publishPage = async (row: WebsitePage, nextStatus: 'draft' | 'published') => {
    try {
      await websiteService.pages.update(String(row.id), { status: nextStatus });
      toast({ title: 'Updated', description: nextStatus === 'published' ? 'Page published.' : 'Page moved to draft.' });
      loadList();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    }
  };

  const publishBlog = async (row: WebsiteBlogPost, nextStatus: 'draft' | 'published') => {
    try {
      await websiteService.blog.update(String(row.id), { status: nextStatus });
      toast({ title: 'Updated', description: nextStatus === 'published' ? 'Post published.' : 'Post moved to draft.' });
      loadList();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    }
  };

  const duplicateBlog = async (row: WebsiteBlogPost) => {
    try {
      const baseSlug = String(row.slug || '').trim() || '/blog/post';
      const ts = new Date().toISOString().slice(0, 10);
      const nextSlug = `${baseSlug.replace(/\/$/, '')}-copy-${ts}`;
      await websiteService.blog.create({
        title: `${row.title} (Copy)`,
        slug: nextSlug,
        excerpt: row.excerpt || null,
        content: row.content || '',
        status: 'draft',
        tags: row.tags || [],
      } as any);
      toast({ title: 'Created', description: 'Duplicate created as draft.' });
      loadList();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    }
  };

  const duplicatePage = async (row: WebsitePage) => {
    try {
      const baseSlug = String(row.slug || '').trim() || '/page';
      const ts = new Date().toISOString().slice(0, 10);
      const nextSlug = `${baseSlug.replace(/\/$/, '')}-copy-${ts}`;
      await websiteService.pages.create({
        title: `${row.title} (Copy)`,
        slug: nextSlug,
        status: 'draft',
        layout: row.layout || null,
        sections_json: row.sections_json || null,
      });
      toast({ title: 'Created', description: 'Duplicate created as draft.' });
      loadList();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    }
  };

  const openPublicPage = (row: { slug?: string | null }) => {
    try {
      const slug = String(row.slug || '/').trim();
      const path = slug.startsWith('/') ? slug : `/${slug}`;
      window.open(path, '_blank', 'noopener,noreferrer');
    } catch {
      // ignore
    }
  };

  const openPath = (path: string) => {
    try {
      const p = path.startsWith('/') ? path : `/${path}`;
      window.open(p, '_blank', 'noopener,noreferrer');
    } catch {
      // ignore
    }
  };

  const openBlogPublic = (row: WebsiteBlogPost) => {
    // Existing app uses /blog route. If slug is a path, just open it.
    const slug = String(row.slug || '').trim();
    if (!slug) return;
    if (slug.startsWith('/')) return openPath(slug);
    openPath(`/blog/${slug}`);
  };

  const onDelete = async (row: any) => {
    const ok = window.confirm(`Delete this item? This cannot be undone.`);
    if (!ok) return;
    try {
      if (sectionKey === 'pages') await websiteService.pages.delete(row.id);
      if (sectionKey === 'navigation') await websiteService.menus.delete(row.id);
      if (sectionKey === 'content') await websiteService.content.delete(row.id);
      if (sectionKey === 'media') await websiteService.media.delete(row.id);
      if (sectionKey === 'seo') await websiteService.seo.delete(row.id);
      if (sectionKey === 'blog') await websiteService.blog.delete(row.id);
      if (sectionKey === 'promotions') await websiteService.promotions.delete(row.id);
      if (sectionKey === 'forms') await websiteService.forms.delete(row.id);
      if (sectionKey === 'branding') await websiteService.branding.delete(row.id);
      if (sectionKey === 'integrations') await websiteService.integrations.delete(row.id);
      if (sectionKey === 'analytics') await websiteService.analytics.delete(row.id);
      toast({ title: 'Deleted' });
      loadList();
      if (sectionKey === 'overview') loadOverview();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    }
  };

  const bulkSetSeoIndexable = async (indexable: boolean) => {
    const ids = seoSelectedIds;
    if (!ids.length) return;
    setSubmitting(true);
    try {
      await Promise.all(ids.map((id) => websiteService.seo.update(id, { indexable } as any)));
      toast({ title: 'Updated', description: `Updated ${ids.length} entries` });
      setSeoSelected({});
      loadList();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const bulkDeleteSeo = async () => {
    const ids = seoSelectedIds;
    if (!ids.length) return;
    const ok = window.confirm(`Delete ${ids.length} SEO entries? This cannot be undone.`);
    if (!ok) return;
    setSubmitting(true);
    try {
      await Promise.all(ids.map((id) => websiteService.seo.delete(id)));
      toast({ title: 'Deleted', description: `Deleted ${ids.length} entries` });
      setSeoSelected({});
      loadList();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const onSave = async (mode: 'create' | 'edit') => {
    setSubmitting(true);
    try {
      if (sectionKey === 'pages') {
        const payload: Partial<WebsitePage> = {
          title: String(form.title || '').trim(),
          slug: String(form.slug || '').trim(),
          status: (form.status || 'draft') as any,
          layout: form.layout || null,
          sections_json: form.sections_json || null,
        };
        if (mode === 'create') await websiteService.pages.create(payload as any);
        else await websiteService.pages.update(selected.id, payload);
      }
      if (sectionKey === 'navigation') {
        const payload: Partial<WebsiteMenu> = {
          name: String(form.name || '').trim(),
          location: (form.location || 'header') as any,
          items_json: String(form.items_json || '').trim(),
          is_active: Boolean(form.is_active),
        };
        if (mode === 'create') await websiteService.menus.create(payload as any);
        else await websiteService.menus.update(selected.id, payload);
      }
      if (sectionKey === 'content') {
        const payload: Partial<WebsiteContentBlock> = {
          key: String(form.key || '').trim(),
          label: form.label || null,
          value: form.value || null,
          type: (form.type || 'text') as any,
          is_active: Boolean(form.is_active),
        };
        if (mode === 'create') await websiteService.content.create(payload as any);
        else await websiteService.content.update(selected.id, payload);
      }
      if (sectionKey === 'media') {
        const payload: Partial<WebsiteMediaAsset> = {
          name: String(form.name || '').trim(),
          url: String(form.url || '').trim(),
          kind: (form.kind || 'image') as any,
          tags: Array.isArray(form.tags) ? form.tags : String(form.tags || '').split(',').map((t: string) => t.trim()).filter(Boolean),
        };
        if (mode === 'create') await websiteService.media.create(payload as any);
        else await websiteService.media.update(selected.id, payload);
      }
      if (sectionKey === 'seo') {
        const payload: Partial<WebsiteSeoEntry> = {
          path: String(form.path || '').trim(),
          title: form.title || null,
          description: form.description || null,
          canonical_url: form.canonical_url || null,
          og_title: form.og_title || null,
          og_description: form.og_description || null,
          og_type: form.og_type || null,
          og_image_url: form.og_image_url || null,
          twitter_card: (form.twitter_card || 'summary_large_image') as any,
          twitter_title: form.twitter_title || null,
          twitter_description: form.twitter_description || null,
          twitter_image_url: form.twitter_image_url || null,
          robots_directives: Array.isArray(form.robots_directives)
            ? form.robots_directives
            : String(form.robots_directives || '')
                .split(',')
                .map((t: string) => t.trim())
                .filter(Boolean),
          schema_json: form.schema_json || null,
          keywords: Array.isArray(form.keywords) ? form.keywords : String(form.keywords || '').split(',').map((t: string) => t.trim()).filter(Boolean),
          indexable: Boolean(form.indexable ?? true),
        };
        if (mode === 'create') await websiteService.seo.create(payload as any);
        else await websiteService.seo.update(selected.id, payload);
      }
      if (sectionKey === 'blog') {
        const payload: Partial<WebsiteBlogPost> = {
          title: String(form.title || '').trim(),
          slug: String(form.slug || '').trim(),
          excerpt: form.excerpt || null,
          content: String(form.content || '').trim(),
          status: (form.status || 'draft') as any,
          tags: Array.isArray(form.tags) ? form.tags : String(form.tags || '').split(',').map((t: string) => t.trim()).filter(Boolean),
        };
        if (mode === 'create') await websiteService.blog.create(payload as any);
        else await websiteService.blog.update(selected.id, payload);
      }
      if (sectionKey === 'promotions') {
        const payload: Partial<WebsitePromotion> = {
          title: String(form.title || '').trim(),
          placement: (form.placement || 'global') as any,
          message: String(form.message || '').trim(),
          cta_label: form.cta_label || null,
          cta_url: form.cta_url || null,
          start_at: form.start_at || null,
          end_at: form.end_at || null,
          is_active: Boolean(form.is_active ?? true),
        };
        if (mode === 'create') await websiteService.promotions.create(payload as any);
        else await websiteService.promotions.update(selected.id, payload);
      }
      if (sectionKey === 'forms') {
        const payload: Partial<WebsiteForm> = {
          name: String(form.name || '').trim(),
          key: String(form.key || '').trim(),
          fields_json: String(form.fields_json || '').trim(),
          is_active: Boolean(form.is_active ?? true),
        };
        if (mode === 'create') await websiteService.forms.create(payload as any);
        else await websiteService.forms.update(selected.id, payload);
      }
      if (sectionKey === 'branding') {
        const payload: Partial<WebsiteBrandAsset> = {
          name: String(form.name || '').trim(),
          kind: (form.kind || 'other') as any,
          url: form.url || null,
          notes: form.notes || null,
        };
        if (mode === 'create') await websiteService.branding.create(payload as any);
        else await websiteService.branding.update(selected.id, payload);
      }
      if (sectionKey === 'integrations') {
        const payload: Partial<WebsiteIntegration> = {
          provider: String(form.provider || '').trim(),
          name: String(form.name || '').trim(),
          config_json: form.config_json || null,
          is_enabled: Boolean(form.is_enabled ?? true),
        };
        if (mode === 'create') await websiteService.integrations.create(payload as any);
        else await websiteService.integrations.update(selected.id, payload);
      }
      if (sectionKey === 'analytics') {
        const payload: Partial<WebsiteAnalyticsSetting> = {
          key: String(form.key || '').trim(),
          value: form.value || null,
          type: (form.type || 'text') as any,
          is_enabled: Boolean(form.is_enabled ?? true),
        };
        if (mode === 'create') await websiteService.analytics.create(payload as any);
        else await websiteService.analytics.update(selected.id, payload);
      }

      toast({ title: mode === 'create' ? 'Created' : 'Updated' });
      setCreateOpen(false);
      setEditOpen(false);
      setSelected(null);
      loadList();
      if (sectionKey === 'overview') loadOverview();
    } catch (err) {
      toast({ title: 'Error', description: getApiErrorMessage(err), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const exportCurrent = () => {
    exportCsv(
      `website-${sectionKey}-${new Date().toISOString().slice(0, 10)}.csv`,
      items.map((r) => ({ ...r }))
    );
  };

  const createLabel = useMemo(() => {
    const map: Record<SectionKey, string> = {
      overview: 'Create',
      pages: 'New page',
      navigation: 'New menu',
      content: 'New content',
      media: 'Add media',
      seo: 'New SEO entry',
      blog: 'New post',
      promotions: 'New promotion',
      forms: 'New form',
      branding: 'New asset',
      integrations: 'New integration',
      analytics: 'New tracking key',
    };
    return map[sectionKey] || 'Create';
  }, [sectionKey]);

  const renderEditorFields = () => {
    if (sectionKey === 'pages') {
      return (
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title || ''} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={form.slug || ''} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className="bg-background font-mono" placeholder="/pricing" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status || 'draft'} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Layout</Label>
              <Input value={form.layout || ''} onChange={(e) => setForm((f) => ({ ...f, layout: e.target.value }))} className="bg-background" placeholder="default / landing / pricing" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Sections JSON (optional)</Label>
            <Textarea value={form.sections_json || ''} onChange={(e) => setForm((f) => ({ ...f, sections_json: e.target.value }))} rows={8} className="bg-background font-mono resize-none" />
          </div>
        </div>
      );
    }
    if (sectionKey === 'navigation') {
      return (
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={form.name || ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Select value={form.location || 'header'} onValueChange={(v) => setForm((f) => ({ ...f, location: v }))}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="header">Header</SelectItem>
                  <SelectItem value="footer">Footer</SelectItem>
                  <SelectItem value="dashboard">Dashboard</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Items JSON</Label>
            <Textarea value={form.items_json || ''} onChange={(e) => setForm((f) => ({ ...f, items_json: e.target.value }))} rows={10} className="bg-background font-mono resize-none" placeholder='[{"label":"Home","path":"/"}]' />
          </div>
          <div className="space-y-2">
            <Label>Active</Label>
            <Select value={String(Boolean(form.is_active ?? true))} onValueChange={(v) => setForm((f) => ({ ...f, is_active: v === 'true' }))}>
              <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="true">Active</SelectItem>
                <SelectItem value="false">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );
    }
    if (sectionKey === 'seo') {
      const titleText = String(form.title || '').trim();
      const descText = String(form.description || '').trim();
      const canonicalText = String(form.canonical_url || '').trim();
      const pathText = String(form.path || '').trim();
      const ogTitleText = String(form.og_title || '').trim() || titleText;
      const ogDescText = String(form.og_description || '').trim() || descText;
      const ogTypeText = String(form.og_type || '').trim() || 'website';
      const ogImgText = String(form.og_image_url || '').trim();
      const twitterImgText = String(form.twitter_image_url || '').trim() || ogImgText;
      const robotsArr =
        Array.isArray(form.robots_directives)
          ? form.robots_directives
          : String(form.robots_directives || '')
              .split(',')
              .map((t) => String(t).trim())
              .filter(Boolean);
      const robotsEffective = Array.from(
        new Set([...(Boolean(form.indexable ?? true) ? [] : ['noindex']), ...robotsArr])
      ).filter(Boolean);
      const titleLen = titleText.length;
      const descLen = descText.length;

      return (
        <div className="grid gap-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Path</Label>
              <Input
                value={form.path || ''}
                onChange={(e) => setForm((f) => ({ ...f, path: e.target.value }))}
                className="bg-background font-mono"
                placeholder="/pricing"
              />
            </div>
            <div className="space-y-2">
              <Label>Indexability</Label>
              <Select
                value={String(form.indexable ?? true)}
                onValueChange={(v) => setForm((f) => ({ ...f, indexable: v === 'true' }))}
              >
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Indexable</SelectItem>
                  <SelectItem value="false">Noindex</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Canonical URL (recommended)</Label>
            <Input
              value={form.canonical_url || ''}
              onChange={(e) => setForm((f) => ({ ...f, canonical_url: e.target.value }))}
              className="bg-background font-mono"
              placeholder="https://gympoint.com/pricing"
            />
            <p className="text-xs text-muted-foreground">Use canonical to consolidate duplicates and improve ranking signals.</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>Title</Label>
              <span className={`text-xs ${titleLen >= 30 && titleLen <= 60 ? 'text-foreground' : 'text-muted-foreground'}`}>{titleLen}/60</span>
            </div>
            <Input value={form.title || ''} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="bg-background" />
            <p className="text-xs text-muted-foreground">Best practice: 30–60 characters.</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>Description</Label>
              <span className={`text-xs ${descLen >= 70 && descLen <= 160 ? 'text-foreground' : 'text-muted-foreground'}`}>{descLen}/160</span>
            </div>
            <Textarea value={form.description || ''} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="bg-background resize-none" />
            <p className="text-xs text-muted-foreground">Best practice: 70–160 characters.</p>
          </div>
          <Card className="border-border shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Open Graph (social)</CardTitle>
              <CardDescription>Used by WhatsApp/Facebook/LinkedIn.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>OG title (optional)</Label>
                  <Input value={form.og_title || ''} onChange={(e) => setForm((f) => ({ ...f, og_title: e.target.value }))} className="bg-background" placeholder="Defaults to Title" />
                </div>
                <div className="space-y-2">
                  <Label>OG type</Label>
                  <Input value={form.og_type || ''} onChange={(e) => setForm((f) => ({ ...f, og_type: e.target.value }))} className="bg-background" placeholder="website / article / product" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>OG description (optional)</Label>
                <Textarea value={form.og_description || ''} onChange={(e) => setForm((f) => ({ ...f, og_description: e.target.value }))} rows={3} className="bg-background resize-none" placeholder="Defaults to Description" />
              </div>
              <div className="space-y-2">
                <Label>OG image URL</Label>
                <Input value={form.og_image_url || ''} onChange={(e) => setForm((f) => ({ ...f, og_image_url: e.target.value }))} className="bg-background font-mono" placeholder="https://..." />
                {ogImgText ? (
                  <div className="rounded-lg border border-border overflow-hidden bg-muted/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ogImgText} alt="OG preview" className="w-full h-32 object-cover" />
                  </div>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Twitter/X (optional)</CardTitle>
              <CardDescription>Defaults to Open Graph if left empty.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Card</Label>
                  <Select value={String(form.twitter_card || 'summary_large_image')} onValueChange={(v) => setForm((f) => ({ ...f, twitter_card: v }))}>
                    <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="summary_large_image">summary_large_image</SelectItem>
                      <SelectItem value="summary">summary</SelectItem>
                      <SelectItem value="app">app</SelectItem>
                      <SelectItem value="player">player</SelectItem>
                      <SelectItem value="other">other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Twitter image URL</Label>
                  <Input value={form.twitter_image_url || ''} onChange={(e) => setForm((f) => ({ ...f, twitter_image_url: e.target.value }))} className="bg-background font-mono" placeholder="Defaults to OG image" />
                </div>
              </div>
              {twitterImgText ? (
                <div className="rounded-lg border border-border overflow-hidden bg-muted/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={twitterImgText} alt="Twitter preview" className="w-full h-32 object-cover" />
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="border-border shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Robots directives</CardTitle>
              <CardDescription>Comma-separated (nofollow, noarchive, nosnippet, noimageindex).</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Input
                value={Array.isArray(form.robots_directives) ? form.robots_directives.join(', ') : String(form.robots_directives || '')}
                onChange={(e) => setForm((f) => ({ ...f, robots_directives: e.target.value }))}
                className="bg-background font-mono"
                placeholder="nofollow, noarchive"
              />
              <p className="text-xs text-muted-foreground">
                Effective robots: <span className="font-mono">{robotsEffective.length ? robotsEffective.join(', ') : '—'}</span>
              </p>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Label>Keywords (comma-separated)</Label>
            <Textarea
              value={Array.isArray(form.keywords) ? form.keywords.join(', ') : String(form.keywords || '')}
              onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
              rows={3}
              className="bg-background resize-none"
              placeholder="gym management, ai diet, membership"
            />
            <p className="text-xs text-muted-foreground">Stored as an array on save.</p>
          </div>

          <div className="space-y-2">
            <Label>Structured data (Schema.org JSON-LD)</Label>
            <Textarea
              value={form.schema_json || ''}
              onChange={(e) => setForm((f) => ({ ...f, schema_json: e.target.value }))}
              rows={8}
              className="bg-background font-mono resize-none"
              placeholder='{"@context":"https://schema.org","@type":"Organization","name":"GymPoint"}'
            />
          </div>
            </div>

            <Card className="border-border shadow-card h-fit">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Previews</CardTitle>
                <CardDescription>Google + social sanity checks.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-border p-4 bg-muted/10">
                  <p className="text-xs text-muted-foreground mb-2">Google preview (approx.)</p>
                  <p className="text-sm text-blue-600 dark:text-blue-400 font-medium line-clamp-2">{titleText || 'Title goes here'}</p>
                  <p className="text-xs text-green-700 dark:text-green-400 font-mono truncate">
                    {canonicalText || (pathText ? `https://your-domain.com${pathText}` : 'https://your-domain.com/path')}
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-3 mt-1">{descText || 'Description goes here.'}</p>
                </div>

                <div className="rounded-xl border border-border p-4 bg-muted/10">
                  <p className="text-xs text-muted-foreground mb-2">Open Graph preview</p>
                  <div className="rounded-lg overflow-hidden border border-border bg-background">
                    <div className="h-32 bg-muted/30">
                      {ogImgText ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={ogImgText} alt="OG" className="w-full h-32 object-cover" />
                      ) : (
                        <div className="h-32 flex items-center justify-center text-xs text-muted-foreground">No image</div>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">{ogTypeText}</p>
                      <p className="text-sm font-medium text-foreground line-clamp-2">{ogTitleText || 'OG title'}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{ogDescText || 'OG description'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }
    if (sectionKey === 'blog') {
      return (
        <div className="grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title || ''} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="bg-background" />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={form.slug || ''} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className="bg-background font-mono" placeholder="my-first-post" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status || 'draft'} onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}>
                <SelectTrigger className="bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tags (comma-separated)</Label>
              <Input
                value={Array.isArray(form.tags) ? form.tags.join(', ') : String(form.tags || '')}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                className="bg-background"
                placeholder="fitness, product, update"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Excerpt (optional)</Label>
            <Textarea value={form.excerpt || ''} onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))} rows={3} className="bg-background resize-none" />
          </div>
          <div className="space-y-2">
            <Label>Content (Markdown supported)</Label>
            <Textarea value={form.content || ''} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} rows={10} className="bg-background font-mono resize-none" />
            <p className="text-xs text-muted-foreground">Tip: use Markdown headings, lists, and links.</p>
          </div>
        </div>
      );
    }
    // For all other modules we use a generic JSON-ish editor (professional but simple).
    return (
      <div className="space-y-2">
        <Label>Fields</Label>
        <Textarea
          value={JSON.stringify(form, null, 2)}
          onChange={(e) => {
            try {
              const obj = JSON.parse(e.target.value);
              setForm(obj);
            } catch {
              // ignore parse errors while typing
            }
          }}
          rows={14}
          className="bg-background font-mono resize-none"
        />
        <p className="text-xs text-muted-foreground">
          Tip: this editor accepts JSON for advanced configuration. Use the View action to inspect saved records.
        </p>
      </div>
    );
  };

  return (
    <DashboardLayout>
      <div className="w-full min-w-0 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Website management</p>
            <div className="flex items-center gap-2 mt-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground truncate">{title}</h2>
              <Badge variant="secondary">CMS</Badge>
            </div>
            <p className="text-muted-foreground text-sm sm:text-base mt-2 max-w-3xl">
              Manage pages, navigation, content, media, SEO, blog, promotions, lead capture, brand, integrations, and analytics.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {sectionKey !== 'overview' && (
              <>
                <Button variant="outline" onClick={exportCurrent} disabled={loading || items.length === 0}>
                  <Download className="w-4 h-4 mr-2" /> Export
                </Button>
                <Button className="gradient-primary border-0 text-primary-foreground" onClick={openCreate}>
                  <Plus className="w-4 h-4 mr-2" /> {createLabel}
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Website modules card removed (requested) */}

        {sectionKey === 'overview' ? (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-card border border-border rounded-xl p-4 shadow-card">
                <p className="text-xs text-muted-foreground">Pages</p>
                <p className="text-2xl font-bold text-foreground font-display">
                  {overviewLoading ? '—' : String(kpis?.pages?.total ?? counts.website_pages ?? 0)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {overviewLoading ? '—' : `${kpis?.pages?.published ?? 0} published • ${kpis?.pages?.draft ?? 0} draft`}
                </p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4 shadow-card">
                <p className="text-xs text-muted-foreground">Blog</p>
                <p className="text-2xl font-bold text-foreground font-display">
                  {overviewLoading ? '—' : String(kpis?.blog?.total ?? counts.website_blog_posts ?? 0)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {overviewLoading ? '—' : `${kpis?.blog?.published ?? 0} published • ${kpis?.blog?.draft ?? 0} draft`}
                </p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4 shadow-card">
                <p className="text-xs text-muted-foreground">Promotions</p>
                <p className="text-2xl font-bold text-foreground font-display">
                  {overviewLoading ? '—' : String(kpis?.promotions?.total ?? counts.website_promotions ?? 0)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {overviewLoading ? '—' : `${kpis?.promotions?.active ?? 0} active • ${kpis?.promotions?.inactive ?? 0} inactive`}
                </p>
              </div>
              <div className="bg-card border border-border rounded-xl p-4 shadow-card">
                <p className="text-xs text-muted-foreground">SEO coverage</p>
                <p className="text-2xl font-bold text-foreground font-display">
                  {overviewLoading ? '—' : `${Math.round(((kpis?.seo?.coverage_ratio ?? 0) as number) * 100)}%`}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {overviewLoading ? '—' : `${kpis?.seo?.total ?? counts.website_seo ?? 0} SEO entries`}
                </p>
              </div>
        </div>

        <Card className="border-border shadow-card">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <CardTitle className="text-lg">Website inventory</CardTitle>
                  <CardDescription>
                    {overviewGeneratedAt ? `Snapshot generated ${new Date(overviewGeneratedAt).toLocaleString('en-IN')}` : 'Live snapshot'}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => { loadOverview(); loadRecentChanges(); }} disabled={overviewLoading || recentLoading}>
                    {overviewLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Refresh'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      exportCsv(`website-overview-${new Date().toISOString().slice(0, 10)}.csv`, [
                        {
                          generated_at: overviewGeneratedAt || '',
                          pages_total: kpis?.pages?.total ?? 0,
                          pages_published: kpis?.pages?.published ?? 0,
                          pages_draft: kpis?.pages?.draft ?? 0,
                          blog_total: kpis?.blog?.total ?? 0,
                          promos_total: kpis?.promotions?.total ?? 0,
                          promos_active: kpis?.promotions?.active ?? 0,
                          menus_total: kpis?.menus?.total ?? 0,
                          integrations_total: kpis?.integrations?.total ?? 0,
                          analytics_total: kpis?.analytics?.total ?? 0,
                          media_total: kpis?.media?.total ?? 0,
                          forms_total: kpis?.forms?.total ?? 0,
                        },
                      ])
                    }
                    disabled={overviewLoading}
                  >
                    <Download className="w-4 h-4 mr-2" /> Export snapshot
                  </Button>
                </div>
          </CardHeader>
              <CardContent className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  ['Menus (active)', `${kpis?.menus?.active ?? 0}/${kpis?.menus?.total ?? 0}`],
                  ['Content (active)', `${kpis?.content?.active ?? 0}/${kpis?.content?.total ?? 0}`],
                  ['Integrations (enabled)', `${kpis?.integrations?.enabled ?? 0}/${kpis?.integrations?.total ?? 0}`],
                  ['Tracking (enabled)', `${kpis?.analytics?.enabled ?? 0}/${kpis?.analytics?.total ?? 0}`],
                  ['Media assets', String(kpis?.media?.total ?? counts.website_media_assets ?? 0)],
                  ['Forms', String(kpis?.forms?.total ?? counts.website_forms ?? 0)],
                  ['Brand assets', String(kpis?.branding?.total ?? counts.website_brand_assets ?? 0)],
                  ['All modules', String(Object.values(counts || {}).reduce((a, b) => a + (Number(b) || 0), 0))],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-border bg-muted/20 p-4">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-xl font-bold text-foreground font-display mt-1">{value}</p>
                  </div>
                ))}
          </CardContent>
        </Card>

        <Card className="border-border shadow-card">
          <CardHeader>
                <CardTitle className="text-lg">Recent website changes</CardTitle>
                <CardDescription>Latest CMS changes captured by Audit Log (website.*)</CardDescription>
          </CardHeader>
              <CardContent>
                {recentLoading ? (
                  <div className="flex items-center gap-2 text-muted-foreground py-6">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading…
                  </div>
                ) : recentWebsiteChanges.length === 0 ? (
                  <div className="text-sm text-muted-foreground py-6">No website changes yet.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table className="min-w-[900px]">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Time</TableHead>
                          <TableHead>Action</TableHead>
                          <TableHead>Actor</TableHead>
                          <TableHead>Summary</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentWebsiteChanges.map((e) => (
                          <TableRow key={e.id}>
                            <TableCell className="text-muted-foreground text-sm">
                              {new Date(e.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                            </TableCell>
                            <TableCell className="font-medium text-foreground">{e.action}</TableCell>
                            <TableCell className="text-muted-foreground">
                              {e.actor_email || e.actor_name || '—'}
                            </TableCell>
                            <TableCell className="text-muted-foreground max-w-[440px] truncate">{e.summary || '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl shadow-card">
            <div className="p-4 border-b border-border">
              <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
                <div className="relative max-w-sm flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 bg-background w-full"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  {sectionKey === 'blog' ? (
                    <Select value={blogTag} onValueChange={setBlogTag}>
                      <SelectTrigger className="w-full sm:w-[180px] bg-background"><SelectValue placeholder="Tag" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All tags</SelectItem>
                        {Array.from(new Set((items as WebsiteBlogPost[]).flatMap((p) => p.tags || [])))
                          .sort((a, b) => a.localeCompare(b))
                          .map((t) => (
                            <SelectItem key={t} value={t}>{t}</SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  ) : sectionKey === 'seo' ? (
                    <>
                      <Select value={seoIndexable} onValueChange={(v) => setSeoIndexable(v as any)}>
                        <SelectTrigger className="w-full sm:w-[170px] bg-background"><SelectValue placeholder="Indexability" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="indexable">Indexable</SelectItem>
                          <SelectItem value="noindex">Noindex</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={seoNeeds} onValueChange={(v) => setSeoNeeds(v as any)}>
                        <SelectTrigger className="w-full sm:w-[210px] bg-background"><SelectValue placeholder="Needs attention" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="missing_title">Missing title</SelectItem>
                          <SelectItem value="missing_description">Missing description</SelectItem>
                          <SelectItem value="missing_canonical">Missing canonical</SelectItem>
                          <SelectItem value="missing_og">Missing OG image</SelectItem>
                          <SelectItem value="missing_schema">Missing schema</SelectItem>
                        </SelectContent>
                      </Select>
                    </>
                  ) : sectionKey === 'pages' ? (
                    <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                      <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                      <SelectTrigger className="w-full sm:w-[160px] bg-background"><SelectValue placeholder="Status" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  <Select value={sort} onValueChange={(v) => setSort(v as any)}>
                    <SelectTrigger className="w-full sm:w-[170px] bg-background"><SelectValue placeholder="Sort" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="oldest">Oldest</SelectItem>
                      <SelectItem value="title_az">Title (A–Z)</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v) as any)}>
                    <SelectTrigger className="w-full sm:w-[140px] bg-background"><SelectValue placeholder="Page size" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10 / page</SelectItem>
                      <SelectItem value="20">20 / page</SelectItem>
                      <SelectItem value="50">50 / page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {sectionKey === 'seo' && seoSelectedIds.length > 0 && (
              <div className="px-4 pb-4">
                <div className="rounded-xl border border-border bg-muted/10 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">{seoSelectedIds.length}</span> selected
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" onClick={() => bulkSetSeoIndexable(true)} disabled={submitting}>
                      Set indexable
                    </Button>
                    <Button variant="outline" onClick={() => bulkSetSeoIndexable(false)} disabled={submitting}>
                      Set noindex
                    </Button>
                    <Button variant="destructive" onClick={bulkDeleteSeo} disabled={submitting}>
                      Delete selected
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {loading ? (
              <div className="p-10 flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" /> Loading…
              </div>
            ) : sectionKey === 'pages' ? (
              <div className="overflow-x-auto">
                <Table className="min-w-[1100px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Layout</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-10">
                          No pages found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      (items as WebsitePage[]).map((p) => (
                        <TableRow key={String(p.id)}>
                          <TableCell className="font-medium text-foreground max-w-[340px] truncate">{p.title}</TableCell>
                          <TableCell className="text-muted-foreground font-mono text-xs max-w-[260px] truncate">{p.slug}</TableCell>
                          <TableCell className="text-muted-foreground">{p.layout || 'default'}</TableCell>
                          <TableCell>
                            <Badge
                              variant={p.status === 'published' ? 'default' : 'secondary'}
                              className={p.status === 'published' ? 'gradient-primary border-0 text-primary-foreground' : ''}
                            >
                              {p.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {p.updated_at ? new Date(p.updated_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openPublicPage(p)} title="Open public page">
                                <ExternalLink className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => openView(p)} title="View raw">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => openEdit(p)} title="Edit">
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => duplicatePage(p)} title="Duplicate">
                                <Copy className="w-4 h-4" />
                              </Button>
              <Button
                                variant="ghost"
                size="sm"
                                onClick={() => publishPage(p, p.status === 'published' ? 'draft' : 'published')}
                                className="h-8"
                                title={p.status === 'published' ? 'Unpublish' : 'Publish'}
              >
                                {p.status === 'published' ? 'Unpublish' : 'Publish'}
              </Button>
                              <Button variant="ghost" size="icon" onClick={() => onDelete(p)} title="Delete">
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            ) : sectionKey === 'blog' ? (
              <div className="overflow-x-auto">
                <Table className="min-w-[1200px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Tags</TableHead>
                      <TableHead>Published</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-10">
                          No blog posts found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      (items as WebsiteBlogPost[]).map((p) => (
                        <TableRow key={String(p.id)}>
                          <TableCell className="font-medium text-foreground max-w-[360px] truncate">
                            <div className="flex items-center gap-2">
                              <BookOpen className="w-4 h-4 text-muted-foreground" />
                              <span>{p.title}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground font-mono text-xs max-w-[260px] truncate">{p.slug}</TableCell>
                          <TableCell>
                            <Badge
                              variant={p.status === 'published' ? 'default' : 'secondary'}
                              className={p.status === 'published' ? 'gradient-primary border-0 text-primary-foreground' : ''}
                            >
                              {p.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {(p.tags || []).slice(0, 3).join(', ')}
                            {(p.tags || []).length > 3 ? ` +${(p.tags || []).length - 3}` : ''}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {p.published_at ? new Date(p.published_at).toLocaleDateString('en-IN') : '—'}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {p.updated_at ? new Date(p.updated_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openBlogPublic(p)} title="Open public post">
                                <ExternalLink className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => openView(p)} title="View raw">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => openEdit(p)} title="Edit">
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => duplicateBlog(p)} title="Duplicate">
                                <Copy className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => publishBlog(p, p.status === 'published' ? 'draft' : 'published')}
                                className="h-8"
                                title={p.status === 'published' ? 'Unpublish' : 'Publish'}
                              >
                                {p.status === 'published' ? 'Unpublish' : 'Publish'}
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => onDelete(p)} title="Delete">
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            ) : sectionKey === 'seo' ? (
              <div className="overflow-x-auto">
                <Table className="min-w-[1200px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[44px]">
                        <Checkbox
                          checked={items.length > 0 && (items as WebsiteSeoEntry[]).every((s) => seoSelected[String(s.id)])}
                          onCheckedChange={(v) => {
                            const on = Boolean(v);
                            const next: Record<string, boolean> = {};
                            (items as WebsiteSeoEntry[]).forEach((s) => {
                              next[String(s.id)] = on;
                            });
                            setSeoSelected(next);
                          }}
                        />
                      </TableHead>
                      <TableHead>Path</TableHead>
                      <TableHead>Health</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Canonical</TableHead>
                      <TableHead>OG</TableHead>
                      <TableHead>Schema</TableHead>
                      <TableHead>Index</TableHead>
                      <TableHead>Keywords</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={11} className="text-center text-muted-foreground py-10">
                          No SEO entries found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      (items as WebsiteSeoEntry[]).map((s) => (
                        <TableRow key={String(s.id)}>
                          <TableCell>
                            <Checkbox
                              checked={Boolean(seoSelected[String(s.id)])}
                              onCheckedChange={(v) => setSeoSelected((m) => ({ ...m, [String(s.id)]: Boolean(v) }))}
                            />
                          </TableCell>
                          <TableCell className="font-mono text-xs text-foreground max-w-[260px] truncate">{s.path}</TableCell>
                          <TableCell>
                            {(() => {
                              const titleLen = String(s.title || '').trim().length;
                              const descLen = String(s.description || '').trim().length;
                              const hasCanonical = Boolean(String((s as any).canonical_url || '').trim());
                              const hasOg = Boolean(String((s as any).og_image_url || '').trim());
                              const hasSchema = Boolean(String((s as any).schema_json || '').trim());
                              let score = 0;
                              if (titleLen >= 30 && titleLen <= 60) score += 25;
                              if (descLen >= 70 && descLen <= 160) score += 25;
                              if (hasCanonical) score += 20;
                              if (hasOg) score += 15;
                              if (hasSchema) score += 15;
                              const label = score >= 80 ? 'Great' : score >= 55 ? 'Good' : 'Needs work';
                              return (
                                <Badge variant={score >= 80 ? 'default' : score >= 55 ? 'secondary' : 'outline'} className={score >= 80 ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                                  {label} • {score}
                                </Badge>
                              );
                            })()}
                          </TableCell>
                          <TableCell className="font-medium text-foreground max-w-[280px] truncate">{s.title || '—'}</TableCell>
                          <TableCell className="text-muted-foreground max-w-[360px] truncate">{s.description || '—'}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{(s as any).canonical_url ? 'Yes' : '—'}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{(s as any).og_image_url ? 'Yes' : '—'}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{(s as any).schema_json ? 'Yes' : '—'}</TableCell>
                          <TableCell>
                            <Badge variant={s.indexable ? 'default' : 'secondary'} className={s.indexable ? 'gradient-primary border-0 text-primary-foreground' : ''}>
                              {s.indexable ? 'indexable' : 'noindex'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {(s.keywords || []).length ? `${(s.keywords || []).length}` : '0'}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {s.updated_at ? new Date(s.updated_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openPath(s.path)} title="Open page">
                                <ExternalLink className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => openView(s)} title="View raw"><Eye className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => openEdit(s)} title="Edit"><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => onDelete(s)} title="Delete"><Trash2 className="w-4 h-4 text-destructive" /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[980px]">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Primary</TableHead>
                      <TableHead>Secondary</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                          No records found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      items.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell className="font-medium text-foreground max-w-[360px] truncate">
                            {r.title || r.name || r.key || r.path || r.slug || r.provider || r.url || r.id}
                          </TableCell>
                          <TableCell className="text-muted-foreground max-w-[360px] truncate">
                            {r.slug || r.location || r.label || r.kind || r.cta_url || r.provider || r.path || r.key || '—'}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {r.status ?? (r.is_active === false ? 'inactive' : r.is_active === true ? 'active' : r.is_enabled === false ? 'inactive' : r.is_enabled === true ? 'active' : '—')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {r.updated_at ? new Date(r.updated_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button variant="ghost" size="icon" onClick={() => openView(r)}><Eye className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => openEdit(r)}><Pencil className="w-4 h-4" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => onDelete(r)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        )}

        {sectionKey !== 'overview' && !loading && total > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="text-sm text-muted-foreground">
              Page <span className="font-medium text-foreground">{page}</span> of{' '}
              <span className="font-medium text-foreground">{totalPages}</span> •{' '}
              <span className="font-medium text-foreground">{total}</span> total
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>Prev</Button>
              <Button variant="outline" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next</Button>
            </div>
          </div>
        )}

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Create</DialogTitle>
              <DialogDesc>Create a new record in {title}.</DialogDesc>
            </DialogHeader>
            {renderEditorFields()}
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={submitting}>Cancel</Button>
              <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => onSave('create')} disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>Edit</DialogTitle>
              <DialogDesc>Edit this record in {title}.</DialogDesc>
            </DialogHeader>
            {renderEditorFields()}
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditOpen(false)} disabled={submitting}>Cancel</Button>
              <Button className="gradient-primary border-0 text-primary-foreground" onClick={() => onSave('edit')} disabled={submitting}>
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={viewOpen} onOpenChange={setViewOpen}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle>View</DialogTitle>
            </DialogHeader>
            <pre className="text-xs bg-muted/30 border border-border rounded-lg p-3 max-h-[420px] overflow-auto whitespace-pre-wrap break-words">
              {JSON.stringify(selected ?? {}, null, 2)}
            </pre>
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
