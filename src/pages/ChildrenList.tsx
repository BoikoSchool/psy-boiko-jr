import React, { useEffect, useMemo, useState } from 'react';
import { AppLayout } from '@/components/Navigation/AppLayout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { NavLink } from 'react-router-dom';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Eye, Search, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ChildItem {
  name: string;
  slug: string;
  folder: string;
  assessmentId: string | null;
  assessmentsCount: number;
  createdById?: string | null;
  createdBy?: string | null;
}

interface DocsInfo {
  count: number;
  lastCreatorId: string | null;
  lastCreatorEmail: string | null;
  lastCreatedAt: string | null;
}

interface ChildFile {
  path: string;
  name: string;
  title?: string | null;
  createdAt: string;
  creatorId: string | null;
  creatorEmail: string | null;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zа-яёіїєґ0-9-]/gi, '')
    .replace(/-+/g, '-');

// ASCII-safe slug for Storage folder names
const toAsciiSlug = (input: string) => {
  const s = input.toLowerCase().trim();
  const map: Record<string, string> = {
    'а':'a','б':'b','в':'v','г':'h','ґ':'g','д':'d','е':'e','є':'ie','ж':'zh','з':'z','и':'y','і':'i','ї':'yi','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'shch','ю':'yu','я':'ya','ь':'','ъ':'','ы':'y','э':'e','ё':'yo'
  };
  const translit = Array.from(s).map((ch) => map[ch] ?? ch).join('');
  const slug = translit
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) {
    const hash = Math.abs(Array.from(input).reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, 0)).toString(36);
    return `child-${hash}`;
  }
  return slug;
};

const beautifyFromSlug = (s: string) => {
  const base = s.replace(/\.json$/i, '').replace(/[_-]+/g, ' ').trim();
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : 'Без назви';
};

const titleFromLegacy = (createdAtISO?: string) => {
  const d = createdAtISO ? new Date(createdAtISO) : new Date();
  return `Документ від ${d.toLocaleString()}`;
};

const titleFromFilename = (name: string, createdAtISO?: string) => {
  return name.includes('__') ? titleFromLegacy(createdAtISO) : beautifyFromSlug(name);
};

const ChildrenList: React.FC = () => {
const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<ChildItem[]>([]);
  const [docs, setDocs] = useState<Record<string, DocsInfo>>({});
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [creatorFilter, setCreatorFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [activeChild, setActiveChild] = useState<ChildItem | null>(null);
  const [docText, setDocText] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [saving, setSaving] = useState(false);

  const [expanded, setExpanded] = useState<string | null>(null);
  const [childFiles, setChildFiles] = useState<Record<string, ChildFile[]>>({});
  const [filesLoading, setFilesLoading] = useState<Record<string, boolean>>({});
  const [editPath, setEditPath] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [viewMode, setViewMode] = useState(false);
  const [docLoading, setDocLoading] = useState(false);

  useEffect(() => {
    document.title = 'Список дітей – Психологічні карти';
  }, []);

  useEffect(() => {
    const fetchChildren = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('children')
          .select('id, child_name, assessment_id, created_by')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Помилка завантаження дітей:', error);
          toast({
            variant: "destructive",
            title: "Помилка",
            description: "Не вдалося завантажити список дітей",
          });
          return;
        }

        // Додамо логування для діагностики
        console.log('Завантажено дітей з БД:', data?.length, data);

        let items = (data || []).map(row => ({
          id: row.id,
          name: row.child_name,
          slug: slugify(row.child_name),
          folder: toAsciiSlug(row.child_name),
          assessmentId: row.assessment_id,
          assessmentsCount: 1, // Тепер кожна дитина має одну анкету
          createdById: row.created_by ?? null,
        }));

        console.log('Обробленp список дітей:', items);

      const ids = Array.from(new Set(items.map((i) => i.createdById).filter(Boolean))) as string[];
      if (ids.length) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, first_name, last_name, email')
          .in('user_id', ids);
        const nameMap = new Map<string, string>();
        (profiles || []).forEach((p: any) => {
          const full = [p.first_name, p.last_name].filter(Boolean).join(' ').trim();
          nameMap.set(p.user_id, full || p.email || '');
        });
        items = items.map((it) => ({
          ...it,
          createdBy: it.createdById ? nameMap.get(it.createdById) || null : null,
        }));
      }

        setChildren(items);
        setLoading(false);
      } catch (error) {
        console.error('Помилка завантаження дітей:', error);
        setChildren([]);
        setLoading(false);
      }
    };

    fetchChildren();
  }, []);

  useEffect(() => {
    const loadDocsSummary = async () => {
      if (children.length === 0) return;
      const bucket = supabase.storage.from('child-documents');
      const newDocs: Record<string, DocsInfo> = {};
      const creatorIds = new Set<string>();

      for (const child of children) {
        // Primary: ASCII-safe folder
        let files: any[] | null = null;
        let error: any = null;
        let usedFolder = child.folder;

        const primary = await bucket.list(child.folder, { limit: 100, sortBy: { column: 'name', order: 'desc' } as any });
        files = primary.data ?? null;
        error = primary.error ?? null;

        // Fallback to legacy Cyrillic folder if needed
        if (error || (files && files.length === 0)) {
          const fallback = await bucket.list(child.slug, { limit: 100, sortBy: { column: 'name', order: 'desc' } as any });
          if ((!files || files.length === 0) && fallback.data && fallback.data.length > 0) {
            files = fallback.data;
            usedFolder = child.slug;
          }
          if (error && !fallback.error) {
            error = null;
          }
        }

        if (error) {
          console.warn('Помилка читання документів для', child.folder, error.message);
          newDocs[child.folder] = { count: 0, lastCreatorEmail: null, lastCreatorId: null, lastCreatedAt: null };
          continue;
        }
        const count = files?.length || 0;
        let lastCreatorId: string | null = null;
        let lastCreatedAt: string | null = null;
        if (count > 0) {
          // Файли у форматі: {creatorId}__{timestamp}.json
          const sorted = [...(files || [])].sort((a, b) => (a.name > b.name ? -1 : 1));
          const last = sorted[0];
          const [creatorId, tsWithExt] = last.name.split('__');
          lastCreatorId = creatorId || null;
          lastCreatedAt = tsWithExt ? new Date(Number(tsWithExt.replace(/\.json$/i, ''))).toISOString() : null;
          if (creatorId) creatorIds.add(creatorId);
        }
        newDocs[child.folder] = { count, lastCreatorEmail: null, lastCreatorId, lastCreatedAt };
      }

      if (creatorIds.size > 0) {
        const ids = Array.from(creatorIds);
        const { data: profiles, error } = await supabase
          .from('profiles')
          .select('user_id, email')
          .in('user_id', ids);
        if (!error && profiles) {
          const map = new Map<string, string | null>(profiles.map((p: any) => [p.user_id, p.email]));
          for (const key of Object.keys(newDocs)) {
            const info = newDocs[key];
            if (info.lastCreatorId) {
              info.lastCreatorEmail = map.get(info.lastCreatorId) || null;
            }
          }
        }
      }

      setDocs(newDocs);
    };

    loadDocsSummary();
  }, [children]);

  // Get unique creators for filter dropdown
  const uniqueCreators = useMemo(() => {
    const creators = new Set<string>();
    children.forEach(child => {
      if (child.createdBy) {
        creators.add(child.createdBy);
      }
    });
    return Array.from(creators).sort();
  }, [children]);

  // Filter children based on search term and creator filter
  const filteredChildren = useMemo(() => {
    return children.filter(child => {
      const matchesSearch = child.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCreator = creatorFilter === 'all' || child.createdBy === creatorFilter;
      return matchesSearch && matchesCreator;
    });
  }, [children, searchTerm, creatorFilter]);

  const clearFilters = () => {
    setSearchTerm('');
    setCreatorFilter('all');
  };

  const loadChildFiles = async (child: ChildItem) => {
    const key = child.folder;
    setFilesLoading((p) => ({ ...p, [key]: true }));
    try {
      // Try primary ASCII-safe folder
      let usedFolder = child.folder;
      let listRes = await supabase.storage
        .from('child-documents')
        .list(child.folder, { limit: 100, sortBy: { column: 'name', order: 'desc' } as any });

      if (listRes.error || (listRes.data?.length ?? 0) === 0) {
        const fallback = await supabase.storage
          .from('child-documents')
          .list(child.slug, { limit: 100, sortBy: { column: 'name', order: 'desc' } as any });
        if (!listRes.data?.length && (fallback.data?.length ?? 0) > 0) {
          listRes = fallback;
          usedFolder = child.slug;
        }
        if (listRes.error && !fallback.error) {
          listRes = fallback;
          usedFolder = child.slug;
        }
      }

      if (listRes.error) throw listRes.error;

      const files = listRes.data || [];
      const parsed: ChildFile[] = files
        .map((f) => {
          const [creatorId, tsWithExt] = f.name.split('__');
          const ts = tsWithExt ? Number(tsWithExt.replace(/\.json$/i, '')) : Date.now();
          return {
            path: `${usedFolder}/${f.name}`,
            name: f.name,
            title: titleFromFilename(f.name, new Date(ts).toISOString()),
            createdAt: new Date(ts).toISOString(),
            creatorId: creatorId || null,
            creatorEmail: null,
          } as ChildFile;
        })
        .sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1));

      // Enhance titles and metadata from JSON content (do not show filename)
      try {
        const bucket = supabase.storage.from('child-documents');
        const { data: signedBatch } = await bucket.createSignedUrls(parsed.map((p) => p.path), 60);
        if (signedBatch) {
          await Promise.all(
            signedBatch.map(async (s: any, idx: number) => {
              if (!s?.signedUrl) return;
              try {
                const res = await fetch(`${s.signedUrl}&cb=${Date.now()}`, { cache: 'no-store' });
                if (!res.ok) return;
                const text = await res.text();
                try {
                  const json = JSON.parse(text);
                  if (typeof json.title === 'string' && json.title.trim()) parsed[idx].title = json.title.trim();
                  if (typeof json.createdAt === 'string' && json.createdAt) parsed[idx].createdAt = json.createdAt;
                  if (typeof json.createdBy === 'string' && json.createdBy) parsed[idx].creatorId = json.createdBy;
                } catch {}
              } catch {}
            })
          );
        }
      } catch {}

      // Resort by createdAt desc now that we may have updated it from JSON
      parsed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      const ids = Array.from(new Set(parsed.map((p) => p.creatorId).filter(Boolean))) as string[];
      if (ids.length) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, first_name, last_name, email')
          .in('user_id', ids);
        const em = new Map<string, string>((profiles || []).map((p: any) => {
          const full = [p.first_name, p.last_name].filter(Boolean).join(' ').trim();
          return [p.user_id, full || p.email || ''];
        }));
        parsed.forEach((p) => {
          if (p.creatorId) {
            const display = em.get(p.creatorId) || '';
            p.creatorEmail = display ? display : null;
          }
        });
      }
      setChildFiles((prev) => ({ ...prev, [key]: parsed }));
    } catch (e) {
      console.error('Помилка завантаження документів дитини', child, e);
      setChildFiles((prev) => ({ ...prev, [key]: [] }));
    } finally {
      setFilesLoading((p) => ({ ...p, [key]: false }));
    }
  };

  const toggleExpand = async (child: ChildItem) => {
    setExpanded((prev) => (prev === child.folder ? null : child.folder));
    if (!childFiles[child.folder]) {
      await loadChildFiles(child);
    }
  };

  const openModal = (child: ChildItem) => {
    setActiveChild(child);
    setDocText('');
    setDocTitle('');
    setEditMode(false);
    setViewMode(false);
    setDocLoading(false);
    setEditPath(null);
    setModalOpen(true);
  };

  const openEdit = async (child: ChildItem, file: ChildFile) => {
    setActiveChild(child);
    setEditMode(true);
    setViewMode(false);
    setEditPath(file.path);
    setModalOpen(true);
    setDocLoading(true);
    try {
      // Use a signed URL with cache-busting to avoid CDN caching stale content
      const { data: signed, error: signErr } = await supabase.storage
        .from('child-documents')
        .createSignedUrl(file.path, 60);
      if (signErr || !signed?.signedUrl) throw signErr || new Error('Не вдалося створити посилання');

      const res = await fetch(`${signed.signedUrl}&cb=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Помилка завантаження документа');
      const text = await res.text();
      try {
        const json = JSON.parse(text);
        setDocText(json.text ?? text);
        setDocTitle(typeof json.title === 'string' && json.title.trim() ? json.title.trim() : titleFromFilename(file.name, file.createdAt));
      } catch {
        setDocText(text);
        setDocTitle(titleFromFilename(file.name, file.createdAt));
      }
    } catch (e) {
      console.error(e);
      setDocText('');
    } finally {
      setDocLoading(false);
    }
  };

  const openView = async (child: ChildItem, file: ChildFile) => {
    setActiveChild(child);
    setEditMode(false);
    setViewMode(true);
    setEditPath(file.path);
    setModalOpen(true);
    setDocLoading(true);
    try {
      const { data: signed, error: signErr } = await supabase.storage
        .from('child-documents')
        .createSignedUrl(file.path, 60);
      if (signErr || !signed?.signedUrl) throw signErr || new Error('Не вдалося створити посилання');

      const res = await fetch(`${signed.signedUrl}&cb=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Помилка завантаження документа');
      const text = await res.text();
      try {
        const json = JSON.parse(text);
        setDocText(json.text ?? text);
        setDocTitle(typeof json.title === 'string' && json.title.trim() ? json.title.trim() : titleFromFilename(file.name, file.createdAt));
      } catch {
        setDocText(text);
        setDocTitle(titleFromFilename(file.name, file.createdAt));
      }
    } catch (e) {
      console.error(e);
      setDocText('');
    } finally {
      setDocLoading(false);
    }
  };
  const saveDocument = async () => {
    if (!activeChild) return;
    if (!docTitle.trim()) {
      toast({ title: 'Вкажіть назву', description: 'Будь ласка, додайте назву документа.' });
      return;
    }
    if (!docText.trim()) {
      toast({ title: 'Текст порожній', description: 'Будь ласка, заповніть поле перед збереженням.' });
      return;
    }
    setSaving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData?.user?.id;
      if (!userId) throw new Error('Користувача не знайдено');

      const nowIso = new Date().toISOString();
      const payload = {
        title: docTitle.trim(),
        childName: activeChild.name,
        childSlug: activeChild.slug,
        text: docText.trim(),
        createdAt: nowIso,
        createdBy: userId,
      };

      const file = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const path = editMode && editPath ? editPath : `${activeChild.folder}/${toAsciiSlug(docTitle.trim())}.json`;
      const { error: uploadError } = await supabase.storage.from('child-documents').upload(path, file, {
        contentType: 'application/json',
        upsert: true,
      });

      if (uploadError) throw uploadError;

      // Log the action in our new log table
      const actionType = editMode ? 'update' : 'create';
      await supabase.from('child_documents_log').insert({
        child_name: activeChild.name,
        document_title: docTitle.trim(),
        action_type: actionType,
        file_path: path,
        user_id: userId
      });

      toast({ title: editMode ? 'Оновлено' : 'Збережено', description: editMode ? 'Документ оновлено.' : 'Документ успішно додано.' });
      setModalOpen(false);

      // Refresh docs summary and file list for this child
      const { data: files } = await supabase.storage.from('child-documents').list(activeChild.folder, { limit: 100 });
      const count = files?.length || 0;
      setDocs((prev) => ({
        ...prev,
        [activeChild.folder]: {
          count,
          lastCreatorId: userId,
          lastCreatorEmail: prev[activeChild.folder]?.lastCreatorEmail ?? null,
          lastCreatedAt: new Date().toISOString(),
        },
      }));

      await loadChildFiles(activeChild);
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Помилка збереження', description: e.message || 'Спробуйте ще раз.' });
    } finally {
      setSaving(false);
    }
  };
  
  type ChildRowsProps = {
    child: ChildItem;
    info?: DocsInfo;
    isExpanded: boolean;
    onOpenModal: (child: ChildItem) => void;
    onToggleExpand: (child: ChildItem) => void;
    files: ChildFile[] | undefined;
    filesLoading: boolean;
    onOpenEdit: (child: ChildItem, file: ChildFile) => void;
    onOpenView: (child: ChildItem, file: ChildFile) => void;
  };

  const ChildRows: React.FC<ChildRowsProps & Record<string, any>> = ({
    child,
    info,
    isExpanded,
    onOpenModal,
    onToggleExpand,
    files,
    filesLoading,
    onOpenEdit,
    onOpenView,
  }) => (
    <>
      <TableRow>
        <TableCell className="font-medium">{child.name}</TableCell>
        <TableCell>{child.assessmentsCount}</TableCell>
        <TableCell>
          {child.assessmentId ? (
            <NavLink to={`/assessment/${child.assessmentId}`} className="underline underline-offset-2">
              Переглянути карту
            </NavLink>
          ) : (
            '—'
          )}
        </TableCell>
        <TableCell>{child.createdBy ?? '—'}</TableCell>
        <TableCell>{info ? info.count : '—'}</TableCell>
        
        <TableCell className="text-right">
          <div className="flex gap-2 justify-end">
            <Button size="sm" variant="secondary" onClick={() => onOpenModal(child)}>
              Додати документ
            </Button>
            <Button size="sm" variant="outline" onClick={() => onToggleExpand(child)}>
              {isExpanded ? 'Сховати' : 'Документи'}
            </Button>
          </div>
        </TableCell>
      </TableRow>
      {isExpanded && (
        <TableRow>
          <TableCell colSpan={6}>
            {filesLoading ? (
              <div>Завантаження документів…</div>
            ) : files && files.length > 0 ? (
              <div className="space-y-2">
                {files.map((f) => (
                  <div key={f.path} className="flex items-center justify-between py-1 border-b border-border/40 last:border-none">
                    <div className="text-sm">
                      <div className="font-medium">{f.title ?? 'Без назви'}</div>
                      <div className="text-muted-foreground">{new Date(f.createdAt).toLocaleString()}{f.creatorEmail ? ` • ${f.creatorEmail}` : ''}</div>
                    </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => onOpenView(child, f)}>
                          <Eye className="h-4 w-4 mr-1" aria-hidden="true" />
                          Перегляд
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => onOpenEdit(child, f)}>Редагувати</Button>
                      </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">Документів не знайдено.</div>
            )}
          </TableCell>
        </TableRow>
      )}
    </>
  );

  return (
    <AppLayout title="Список дітей" initialCollapsed>
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Діти, по яких існують карти</h2>
        </div>
        
        {/* Search and Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Пошук за ім'ям та прізвищем дитини..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={creatorFilter} onValueChange={setCreatorFilter}>
            <SelectTrigger className="w-full sm:w-[250px]">
              <SelectValue placeholder="Фільтр за створювачем карти" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Всі створювачі</SelectItem>
              {uniqueCreators.map(creator => (
                <SelectItem key={creator} value={creator}>
                  {creator}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {(searchTerm || creatorFilter !== 'all') && (
            <Button
              variant="outline"
              onClick={clearFilters}
              className="w-full sm:w-auto"
            >
              <X className="h-4 w-4 mr-2" />
              Очистити
            </Button>
          )}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Імʼя та прізвище</TableHead>
                <TableHead>К-сть карт</TableHead>
                <TableHead>Карта</TableHead>
                <TableHead>Створив карту</TableHead>
                <TableHead>Документів</TableHead>
                <TableHead className="text-right">Дія</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6}>Завантаження…</TableCell>
                </TableRow>
              ) : children.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>Поки що немає жодної дитини.</TableCell>
                </TableRow>
              ) : filteredChildren.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    {searchTerm || creatorFilter !== 'all' 
                      ? 'Не знайдено дітей за вказаними критеріями.' 
                      : 'Поки що немає жодної дитини.'
                    }
                  </TableCell>
                </TableRow>
              ) : (
filteredChildren.map((c) => {
                  const info = docs[c.folder];
                  const isExpanded = expanded === c.folder;
                  return (
                    <ChildRows
                      key={c.folder}
                      child={c}
                      info={info}
                      isExpanded={isExpanded}
                      onOpenModal={openModal}
                      onToggleExpand={toggleExpand}
                      files={childFiles[c.folder]}
                      filesLoading={!!filesLoading[c.folder]}
                      onOpenEdit={openEdit}
                      onOpenView={openView}
                    />
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
<DialogTitle>{editMode ? 'Редагувати документ' : 'Новий документ'}: {activeChild?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Назва документа</label>
              <Input value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="Наприклад: Спостереження на уроці" disabled={viewMode || saving || docLoading} />
            </div>
            <div className="space-y-1">
              <label className="text-sm text-muted-foreground">Текст спостереження</label>
              <Textarea value={docText} onChange={(e) => setDocText(e.target.value)} rows={8} placeholder="Внесіть дані про перегляд дитини..." disabled={viewMode || saving || docLoading} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)} disabled={saving}>{viewMode ? 'Закрити' : 'Скасувати'}</Button>
            {!viewMode && (
              <Button onClick={saveDocument} disabled={saving}>{saving ? 'Збереження…' : 'Зберегти'}</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default ChildrenList;
