import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Card, CardContent, CardHeader } from '@afriglobal/ui/components/ui/Card';
import { Input } from '@afriglobal/ui/components/ui/Input';
import { Label } from '@afriglobal/ui/components/ui/Label';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { Badge } from '@afriglobal/ui/components/ui/Badge';
import { Separator } from '@afriglobal/ui/components/ui/Separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@afriglobal/ui/components/ui/Tabs';
import { Switch } from '@afriglobal/ui/components/ui/Switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@afriglobal/ui/components/ui/Select';
import { Camera, Save } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/hooks/useAuthStore';
import { toast } from 'sonner';

const profileSchema = z.object({
  fullName: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  phone: z.string().optional(),
  language: z.enum(['pt', 'en', 'fr', 'sw']),
  timezone: z.string().min(1, 'Fuso horário obrigatório'),
  notifications: z.object({
    email: z.boolean(),
    push: z.boolean(),
    whatsapp: z.boolean(),
    deals: z.boolean(),
    opportunities: z.boolean(),
    intelligence: z.boolean(),
  }),
});

type ProfileForm = z.infer<typeof profileSchema>;

const languages = [
  { code: 'pt', name: 'Português', flag: '🇵🇹' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'sw', name: 'Kiswahili', flag: '🇰🇪' },
];

const isProfileLanguage = (value: string): value is ProfileForm['language'] =>
  languages.some((language) => language.code === value);

const timezones = [
  'Africa/Maputo', 'Africa/Luanda', 'Africa/Johannesburg', 'Africa/Nairobi',
  'Africa/Accra', 'Africa/Lagos', 'Africa/Kigali', 'Africa/Dar_es_Salaam',
  'Africa/Kampala', 'Africa/Harare', 'Africa/Lusaka', 'Africa/Lilongwe',
  'Africa/Abidjan', 'Africa/Douala', 'Africa/Brazzaville', 'Africa/Kinshasa',
];

export function Profile() {
  const { profile, setProfile, user } = useAuthStore();
  const [avatar, setAvatar] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile?.full_name || '',
      email: user?.email || '',
      phone: profile?.phone || '',
      language: 'pt',
      timezone: 'Africa/Maputo',
      notifications: {
        email: true,
        push: true,
        whatsapp: false,
        deals: true,
        opportunities: true,
        intelligence: false,
      },
    },
  });

  const onSubmit = async (data: ProfileForm) => {
    setSaving(true);
    try {
      if (avatar) {
        const fileExt = avatar.name.split('.').pop();
        const fileName = `${user?.id}-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(fileName, avatar);
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('avatars')
          .getPublicUrl(fileName);

        await supabase.auth.updateUser({ data: { avatar_url: publicUrl } });
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: data.fullName,
          phone: data.phone,
          language: data.language,
          timezone: data.timezone,
          notification_preferences: data.notifications,
        })
        .eq('id', user?.id);

      if (error) throw error;

      setProfile({ ...profile, ...data });
      toast.success('Perfil atualizado com sucesso!');
    } catch (err: any) {
      toast.error(err.message || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-display-sm font-bold text-foreground">Perfil</h1>
          <p className="text-body text-muted-foreground">Gerencie suas informações pessoais e preferências</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user?.user_metadata?.avatar_url} alt={profile?.full_name} />
                <AvatarFallback name={profile?.full_name || 'U'} />
              </Avatar>
              <label className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full cursor-pointer hover:bg-primary/90 transition-colors">
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && setAvatar(e.target.files[0])} />
              </label>
            </div>
            <div>
              <h2 className="text-heading-lg font-semibold">{profile?.full_name || 'Utilizador'}</h2>
              <p className="text-body text-muted-foreground">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant={profile?.verification_level ? `verification${profile.verification_level}` as any : 'muted'}>
                  {profile?.verification_level ? `Verificação Nível ${profile.verification_level}` : 'Não verificado'}
                </Badge>
                {profile?.role && <Badge variant="secondary">{profile.role}</Badge>}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="personal" className="space-y-4">
              <TabsList>
                <TabsTrigger value="personal">Pessoal</TabsTrigger>
                <TabsTrigger value="notifications">Notificações</TabsTrigger>
                <TabsTrigger value="preferences">Preferências</TabsTrigger>
                <TabsTrigger value="security">Segurança</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nome completo *</Label>
                    <Input id="fullName" error={errors.fullName?.message} {...register('fullName')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" disabled error={errors.email?.message} {...register('email')} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input id="phone" placeholder="+258 84 000 0000" {...register('phone')} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="language">Idioma *</Label>
                    <Select
                      value={watch('language')}
                      onValueChange={(v) => {
                        if (isProfileLanguage(v)) setValue('language', v);
                      }}
                    >
                      <SelectTrigger error={!!errors.language}><SelectValue placeholder="Selecionar idioma" /></SelectTrigger>
                      <SelectContent>
                        {languages.map((l) => <SelectItem key={l.code} value={l.code}>{l.flag} {l.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    {errors.language && <p className="text-sm text-destructive" role="alert">{errors.language.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timezone">Fuso horário *</Label>
                    <Select
                      value={watch('timezone')}
                      onValueChange={(v) => setValue('timezone', v)}
                    >
                      <SelectTrigger error={!!errors.timezone}><SelectValue placeholder="Selecionar fuso" /></SelectTrigger>
                      <SelectContent>
                        {timezones.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    {errors.timezone && <p className="text-sm text-destructive" role="alert">{errors.timezone.message}</p>}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="notifications" className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Canais de notificação</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {([
                      { key: 'email', label: 'Email', desc: 'Receber notificações por email' },
                      { key: 'push', label: 'Push', desc: 'Notificações no navegador/app' },
                      { key: 'whatsapp', label: 'WhatsApp', desc: 'Notificações via WhatsApp Business' },
                    ] as const).map((n) => (
                      <div key={n.key} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{n.label}</p>
                          <p className="text-body-sm text-muted-foreground">{n.desc}</p>
                        </div>
                        <Switch
                          checked={watch(`notifications.${n.key}`)}
                          onCheckedChange={(c) => setValue(`notifications.${n.key}`, c)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <Separator />
                <div className="space-y-3">
                  <h4 className="font-medium">Tipos de alerta</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {([
                      { key: 'deals', label: 'Negócios', desc: 'Atualizações de deals e pagamentos' },
                      { key: 'opportunities', label: 'Oportunidades', desc: 'Novos matches e listagens' },
                      { key: 'intelligence', label: 'Intelligence', desc: 'Alertas de mercado e regulatórios' },
                    ] as const).map((n) => (
                      <div key={n.key} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{n.label}</p>
                          <p className="text-body-sm text-muted-foreground">{n.desc}</p>
                        </div>
                        <Switch
                          checked={watch(`notifications.${n.key}`)}
                          onCheckedChange={(c) => setValue(`notifications.${n.key}`, c)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="preferences" className="space-y-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Configurações de visualização</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Tema</Label>
                      <Select defaultValue="system">
                        <SelectTrigger><SelectValue placeholder="Selecionar tema" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Claro</SelectItem>
                          <SelectItem value="dark">Escuro</SelectItem>
                          <SelectItem value="system">Sistema</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Formato de data</Label>
                      <Select defaultValue="DD/MM/YYYY">
                        <SelectTrigger><SelectValue placeholder="Formato" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DD/MM/YYYY">DD/MM/AAAA</SelectItem>
                          <SelectItem value="MM/DD/YYYY">MM/DD/AAAA</SelectItem>
                          <SelectItem value="YYYY-MM-DD">AAAA-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Moeda padrão</Label>
                      <Select defaultValue="USD">
                        <SelectTrigger><SelectValue placeholder="Moeda" /></SelectTrigger>
                        <SelectContent>
                          {['USD', 'EUR', 'MZN', 'KES', 'GHS', 'NGN', 'ZAR', 'AOA'].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Unidade de medida</Label>
                      <Select defaultValue="metric">
                        <SelectTrigger><SelectValue placeholder="Sistema" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="metric">Métrico (kg, ton, km)</SelectItem>
                          <SelectItem value="imperial">Imperial (lb, mi)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="security" className="space-y-4">
                <div className="space-y-4">
                  <h4 className="font-medium">Alterar palavra-passe</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Palavra-passe atual</Label>
                      <Input id="currentPassword" type="password" placeholder="••••••••" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">Nova palavra-passe</Label>
                      <Input id="newPassword" type="password" placeholder="Mín. 8 caracteres" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirmar nova palavra-passe</Label>
                      <Input id="confirmPassword" type="password" placeholder="Repita a palavra-passe" />
                    </div>
                  </div>
                  <Button variant="outline">Atualizar palavra-passe</Button>
                </div>
                <Separator />
                <div className="space-y-4">
                  <h4 className="font-medium">Autenticação de dois fatores (2FA)</h4>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Autenticador (Google Authenticator, Authy, etc.)</p>
                      <p className="text-body-sm text-muted-foreground">Adicione uma camada extra de segurança à sua conta</p>
                    </div>
                    <Button variant="outline">Ativar 2FA</Button>
                  </div>
                </div>
                <Separator />
                <div className="space-y-4">
                  <h4 className="font-medium">Sessões ativas</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 border rounded-lg bg-green/50">
                      <div>
                        <p className="font-medium">Esta sessão (Chrome no Windows)</p>
                        <p className="text-body-sm text-muted-foreground">Ativa agora • Maputo, Moçambique</p>
                      </div>
                      <Badge variant="success">Atual</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">Chrome no Android</p>
                        <p className="text-body-sm text-muted-foreground">Última atividade: 2 dias atrás • Nairobi, Quénia</p>
                      </div>
                      <Button variant="ghost" size="sm" className="text-destructive">Revogar</Button>
                    </div>
                    <Button variant="ghost" size="sm" className="text-destructive">Revogar todas as outras sessões</Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            <div className="flex justify-end pt-4 border-t">
              <Button type="submit" loading={saving}>
                <Save className="h-4 w-4 mr-2" />
                Salvar alterações
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}