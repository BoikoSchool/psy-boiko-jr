import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/Navigation/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Plus, 
  Search, 
  Filter,
  User,
  Mail,
  Calendar,
  Shield,
  UserCog,
  Loader2,
  Trash2
} from 'lucide-react';
import { format } from 'date-fns';
import { uk } from 'date-fns/locale';

interface UserProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  position: string;
  created_at: string;
  email?: string;
  role?: 'admin' | 'psychologist';
  assessments_count?: number;
}

const inviteSchema = z.object({
  email: z.string().email('Невірний формат email'),
  firstName: z.string().min(2, 'Ім\'я має містити мінімум 2 символи'),
  lastName: z.string().min(2, 'Прізвище має містити мінімум 2 символи'),
});

type InviteForm = z.infer<typeof inviteSchema>;

const UserManagement = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [deletingUser, setDeletingUser] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
    },
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Отримуємо профілі тільки активних користувачів
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_active', true);

      if (profilesError) {
        console.error('Помилка завантаження профілів:', profilesError);
        toast({
          title: "Помилка",
          description: "Не вдалося завантажити список користувачів",
          variant: "destructive",
        });
        return;
      }

      // Отримуємо ролі окремо
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) {
        console.error('Помилка завантаження ролей:', rolesError);
        toast({
          title: "Помилка", 
          description: "Не вдалося завантажити ролі користувачів",
          variant: "destructive",
        });
        return;
      }

      const usersWithDetails = profiles?.map(profile => {
        const userRole = userRoles?.find(role => role.user_id === profile.user_id);
        
        return {
          ...profile,
          role: userRole?.role,
        };
      }) || [];

      // Додаємо підрахунок анкет для кожного користувача
      const usersWithCounts = await Promise.all(
        usersWithDetails.map(async (user) => {
          const { count } = await supabase
            .from('psychological_assessments')
            .select('*', { count: 'exact', head: true })
            .eq('created_by', user.user_id);
          
          return {
            ...user,
            assessments_count: count || 0,
          };
        })
      );

      setUsers(usersWithCounts);
    } catch (error) {
      console.error('Помилка:', error);
      toast({
        title: "Помилка",
        description: "Сталася помилка при завантаженні даних",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  const onInviteSubmit = async (data: InviteForm) => {
    try {
      setSendingInvite(true);
      
      // Викликаємо edge function для надсилання запрошення
      const { data: result, error } = await supabase.functions.invoke('invite-user', {
        body: {
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
        },
      });

      if (error) {
        throw error;
      }

      toast({
        title: "Запрошення надіслано",
        description: `Запрошення надіслано на ${data.email}`,
      });

      setIsInviteDialogOpen(false);
      form.reset();
      fetchUsers(); // Оновлюємо список користувачів
    } catch (error) {
      console.error('Помилка надсилання запрошення:', error);
      toast({
        title: "Помилка",
        description: "Не вдалося надіслати запрошення",
        variant: "destructive",
      });
    } finally {
      setSendingInvite(false);
    }
  };

  const updateUserRole = async (userId: string, newRole: 'admin' | 'psychologist') => {
    try {
      setUpdatingRole(userId);
      
      const { error } = await supabase
        .from('user_roles')
        .update({ role: newRole })
        .eq('user_id', userId);

      if (error) {
        throw error;
      }

      toast({
        title: "Роль оновлено",
        description: `Роль користувача успішно змінено на ${newRole === 'admin' ? 'Адміністратор' : 'Психолог'}`,
      });

      fetchUsers(); // Оновлюємо список
    } catch (error) {
      console.error('Помилка зміни ролі:', error);
      toast({
        title: "Помилка",
        description: "Не вдалося змінити роль користувача",
        variant: "destructive",
      });
    } finally {
      setUpdatingRole(null);
    }
  };

  const deleteUser = async (userId: string, userEmail: string) => {
    try {
      setDeletingUser(userId);
      
      // Деактивуємо користувача через edge function
      const { error } = await supabase.functions.invoke('delete-user', {
        body: { userId }
      });
      
      if (error) {
        throw error;
      }

      toast({
        title: "Користувача деактивовано",
        description: `Користувача ${userEmail} успішно деактивовано. Анкети збережено.`,
      });

      fetchUsers(); // Оновлюємо список
    } catch (error) {
      console.error('Помилка деактивації користувача:', error);
      toast({
        title: "Помилка",
        description: "Не вдалося деактивувати користувача",
        variant: "destructive",
      });
    } finally {
      setDeletingUser(null);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Управління користувачами">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Управління користувачами">
      <div className="space-y-6">
        {/* Статистика */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Всього користувачів</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Адміністраторів</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter(u => u.role === 'admin').length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Психологів</CardTitle>
              <UserCog className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter(u => u.role === 'psychologist').length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Фільтри та дії */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>Користувачі системи</CardTitle>
                <CardDescription>Управління користувачами та їх ролями</CardDescription>
              </div>
              <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Запросити психолога
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Запросити нового психолога</DialogTitle>
                    <DialogDescription>
                      Заповніть форму для надсилання запрошення новому співробітнику
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onInviteSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email адреса</FormLabel>
                            <FormControl>
                              <Input placeholder="example@email.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Ім'я</FormLabel>
                            <FormControl>
                              <Input placeholder="Введіть ім'я" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Прізвище</FormLabel>
                            <FormControl>
                              <Input placeholder="Введіть прізвище" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end space-x-2">
                        <Button type="button" variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                          Скасувати
                        </Button>
                        <Button type="submit" disabled={sendingInvite}>
                          {sendingInvite && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                          Надіслати запрошення
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-4 mb-4">
              <div className="flex-1">
                <Label htmlFor="search">Пошук</Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Пошук по імені або email..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="w-48">
                <Label htmlFor="role-filter">Фільтр по ролі</Label>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Всі ролі" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Всі ролі</SelectItem>
                    <SelectItem value="admin">Адміністратори</SelectItem>
                    <SelectItem value="psychologist">Психологи</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Таблиця користувачів */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Користувач</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Роль</TableHead>
                    <TableHead>Анкет створено</TableHead>
                    <TableHead>Дата реєстрації</TableHead>
                    <TableHead>Дії</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                        Користувачів не знайдено
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="font-medium">
                            {user.first_name && user.last_name 
                              ? `${user.first_name} ${user.last_name}`.trim()
                              : user.first_name || user.email?.split('@')[0] || 'Користувач'
                            }
                          </div>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'}>
                            {user.role === 'admin' ? 'Адміністратор' : 'Психолог'}
                          </Badge>
                        </TableCell>
                        <TableCell>{user.assessments_count}</TableCell>
                        <TableCell>
                          {format(new Date(user.created_at), 'dd MMM yyyy', { locale: uk })}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  disabled={updatingRole === user.user_id}
                                >
                                  {updatingRole === user.user_id && (
                                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                  )}
                                  Змінити роль
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Змінити роль користувача</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Змінити роль користувача {user.first_name} {user.last_name} на{' '}
                                    {user.role === 'admin' ? 'Психолог' : 'Адміністратор'}?
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Скасувати</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => updateUserRole(
                                      user.user_id, 
                                      user.role === 'admin' ? 'psychologist' : 'admin'
                                    )}
                                  >
                                    Змінити роль
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                            
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  variant="destructive" 
                                  size="sm"
                                  disabled={deletingUser === user.user_id}
                                >
                                  {deletingUser === user.user_id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3 w-3" />
                                  )}
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Деактивувати користувача</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Ви впевнені, що хочете деактивувати користувача {user.first_name} {user.last_name}? 
                                    Користувач не зможе увійти в систему, але всі його анкети будуть збережені.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Скасувати</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => deleteUser(user.user_id, user.email || '')}
                                  >
                                    Деактивувати
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default UserManagement;