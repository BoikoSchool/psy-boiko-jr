import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/Navigation/AppLayout';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Calendar, User, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { uk } from 'date-fns/locale';

interface ChangeLogEntry {
  id: string;
  record_id: string;
  record_type: 'psychological_assessment' | 'profile' | 'user_role' | 'child_document';
  user_id: string;
  change_type: 'INSERT' | 'UPDATE' | 'DELETE';
  old_data: any;
  new_data: any;
  created_at: string;
  user_name: string;
  user_email: string;
  record_name: string;
}

interface DocumentLogEntry {
  id: string;
  child_name: string;
  document_title: string;
  action_type: string;
  file_path: string;
  user_id: string;
  created_at: string;
}

const ChangeLog: React.FC = () => {
  const [entries, setEntries] = useState<ChangeLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [recordTypeFilter, setRecordTypeFilter] = useState<string>('all');
  const [changeTypeFilter, setChangeTypeFilter] = useState<string>('all');

  const recordTypeLabels = {
    psychological_assessment: 'Психологічна карта',
    profile: 'Профіль користувача',
    user_role: 'Роль користувача',
    child_document: 'Документ дитини'
  };

  const changeTypeLabels = {
    INSERT: 'Створення',
    UPDATE: 'Оновлення',
    DELETE: 'Видалення',
    create: 'Створення',
    update: 'Оновлення'
  };

  const changeTypeColors = {
    INSERT: 'bg-green-100 text-green-800 border-green-200',
    UPDATE: 'bg-blue-100 text-blue-800 border-blue-200',
    DELETE: 'bg-red-100 text-red-800 border-red-200',
    create: 'bg-green-100 text-green-800 border-green-200',
    update: 'bg-blue-100 text-blue-800 border-blue-200'
  };

  useEffect(() => {
    fetchChangeLog();
  }, []);

  const fetchChangeLog = async () => {
    try {
      setLoading(true);
      
      // Fetch change log entries
      const { data: changeLogData, error: changeLogError } = await supabase
        .from('change_log')
        .select('*')
        .order('created_at', { ascending: false });

      if (changeLogError) throw changeLogError;

      // Fetch document log entries
      const { data: documentLogData, error: documentLogError } = await supabase
        .from('child_documents_log')
        .select('*')
        .order('created_at', { ascending: false });

      if (documentLogError) throw documentLogError;

      // Combine both sources
      const allEntries: any[] = [];
      
      // Add change log entries
      (changeLogData || []).forEach(entry => {
        allEntries.push({
          ...entry,
          source: 'change_log'
        });
      });

      // Add document log entries formatted as ChangeLogEntry
      (documentLogData || []).forEach(entry => {
        allEntries.push({
          id: entry.id,
          record_id: entry.id, // Use log entry ID as record ID
          record_type: 'child_document',
          user_id: entry.user_id,
          change_type: entry.action_type,
          old_data: null,
          new_data: {
            child_name: entry.child_name,
            document_title: entry.document_title,
            file_path: entry.file_path
          },
          created_at: entry.created_at,
          source: 'document_log'
        });
      });

      // Sort by created_at desc
      allEntries.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      // Fetch user profiles separately, filtering out null user_ids
      const userIds = Array.from(new Set(allEntries.map(entry => entry.user_id).filter(id => id) || []));
      const { data: profilesData, error: profilesError } = userIds.length > 0 
        ? await supabase
            .from('profiles')
            .select('user_id, first_name, last_name, email')
            .in('user_id', userIds)
        : { data: [], error: null };

      if (profilesError) throw profilesError;

      // Create a map of user profiles
      const profilesMap = new Map();
      profilesData?.forEach(profile => {
        profilesMap.set(profile.user_id, profile);
      });

      // Enhance entries with user and record information
      const enhancedEntries: ChangeLogEntry[] = allEntries.map((entry) => {
        const profile = profilesMap.get(entry.user_id);
        let recordName = '';
        
        // Get record name based on record type
        if (entry.record_type === 'psychological_assessment') {
          const newData = entry.new_data as any;
          const oldData = entry.old_data as any;
          recordName = newData?.patient_name || oldData?.patient_name || 'Без назви';
        } else if (entry.record_type === 'profile') {
          const newData = entry.new_data as any;
          const oldData = entry.old_data as any;
          const firstName = newData?.first_name || oldData?.first_name || '';
          const lastName = newData?.last_name || oldData?.last_name || '';
          recordName = `${firstName} ${lastName}`.trim() || 'Без назви';
        } else if (entry.record_type === 'user_role') {
          const newData = entry.new_data as any;
          const oldData = entry.old_data as any;
          recordName = newData?.role || oldData?.role || 'Без назви';
        } else if (entry.record_type === 'child_document') {
          const newData = entry.new_data as any;
          recordName = `${newData?.document_title || 'Документ'} (${newData?.child_name || 'Дитина'})`;
        }

        return {
          ...entry,
          user_name: profile ? `${profile.first_name} ${profile.last_name}`.trim() || profile.email : 'Невідомий користувач',
          user_email: profile?.email || '',
          record_name: recordName
        };
      });

      setEntries(enhancedEntries);
    } catch (error) {
      console.error('Error fetching change log:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = 
      entry.record_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.user_email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRecordType = recordTypeFilter === 'all' || entry.record_type === recordTypeFilter;
    const matchesChangeType = changeTypeFilter === 'all' || entry.change_type === changeTypeFilter;
    
    return matchesSearch && matchesRecordType && matchesChangeType;
  });

  const formatChanges = (entry: ChangeLogEntry) => {
    if (entry.change_type === 'INSERT') {
      return 'Запис створено';
    } else if (entry.change_type === 'DELETE') {
      return 'Запис видалено';
    } else if (entry.change_type === 'UPDATE' && entry.old_data && entry.new_data) {
      const changes = [];
      const oldData = entry.old_data as any;
      const newData = entry.new_data as any;
      
      // Compare relevant fields based on record type
      if (entry.record_type === 'psychological_assessment') {
        if (oldData.patient_name !== newData.patient_name) {
          changes.push(`Ім'я: ${oldData.patient_name} → ${newData.patient_name}`);
        }
        if (oldData.patient_age !== newData.patient_age) {
          changes.push(`Вік: ${oldData.patient_age} → ${newData.patient_age}`);
        }
        if (oldData.notes !== newData.notes) {
          changes.push('Примітки змінено');
        }
        if (JSON.stringify(oldData.assessment_data) !== JSON.stringify(newData.assessment_data)) {
          changes.push('Дані карти змінено');
        }
      } else if (entry.record_type === 'profile') {
        if (oldData.first_name !== newData.first_name) {
          changes.push(`Ім'я: ${oldData.first_name} → ${newData.first_name}`);
        }
        if (oldData.last_name !== newData.last_name) {
          changes.push(`Прізвище: ${oldData.last_name} → ${newData.last_name}`);
        }
        if (oldData.position !== newData.position) {
          changes.push(`Посада: ${oldData.position} → ${newData.position}`);
        }
        if (oldData.is_active !== newData.is_active) {
          changes.push(`Статус: ${oldData.is_active ? 'Активний' : 'Неактивний'} → ${newData.is_active ? 'Активний' : 'Неактивний'}`);
        }
      } else if (entry.record_type === 'user_role') {
        if (oldData.role !== newData.role) {
          changes.push(`Роль: ${oldData.role} → ${newData.role}`);
        }
      }
      
      return changes.length > 0 ? changes.join(', ') : 'Зміни не визначено';
    }
    
    return '';
  };

  if (loading) {
    return (
      <AppLayout title="Журнал змін">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Журнал змін">
      <div className="space-y-6">
        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Фільтри
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Пошук</label>
                <Input
                  placeholder="Шукати за записом, користувачем..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Тип запису</label>
                <Select value={recordTypeFilter} onValueChange={setRecordTypeFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Всі типи</SelectItem>
                    <SelectItem value="psychological_assessment">Психологічні карти</SelectItem>
                    <SelectItem value="profile">Профілі користувачів</SelectItem>
                    <SelectItem value="user_role">Ролі користувачів</SelectItem>
                    <SelectItem value="child_document">Документи дітей</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Тип зміни</label>
                <Select value={changeTypeFilter} onValueChange={setChangeTypeFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Всі зміни</SelectItem>
                    <SelectItem value="INSERT">Створення</SelectItem>
                    <SelectItem value="UPDATE">Оновлення</SelectItem>
                    <SelectItem value="DELETE">Видалення</SelectItem>
                    <SelectItem value="create">Створення документів</SelectItem>
                    <SelectItem value="update">Оновлення документів</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Change Log Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Журнал змін ({filteredEntries.length} записів)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Дата та час</TableHead>
                    <TableHead>Користувач</TableHead>
                    <TableHead>Тип запису</TableHead>
                    <TableHead>Назва запису</TableHead>
                    <TableHead>Тип зміни</TableHead>
                    <TableHead>Деталі змін</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div className="text-sm">
                            <div>{format(new Date(entry.created_at), 'dd.MM.yyyy', { locale: uk })}</div>
                            <div className="text-muted-foreground">
                              {format(new Date(entry.created_at), 'HH:mm:ss')}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div className="text-sm">
                            <div className="font-medium">{entry.user_name}</div>
                            <div className="text-muted-foreground">{entry.user_email}</div>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Badge variant="outline">
                          {recordTypeLabels[entry.record_type]}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="font-medium">
                        {entry.record_name || 'Без назви'}
                      </TableCell>
                      
                      <TableCell>
                        <Badge className={changeTypeColors[entry.change_type]}>
                          {changeTypeLabels[entry.change_type]}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="max-w-md">
                        <div className="text-sm text-muted-foreground break-words">
                          {formatChanges(entry)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  
                  {filteredEntries.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        Записи не знайдено
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default ChangeLog;