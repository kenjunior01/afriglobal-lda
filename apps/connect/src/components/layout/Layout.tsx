import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, Bell, User, LogOut, Settings, Building2, BarChart3, MessageSquare, Search, Globe, CreditCard, Shield, Users, FileText } from 'lucide-react';
import { Button } from '@afriglobal/ui/components/ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '@afriglobal/ui/components/ui/Avatar';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel } from '@afriglobal/ui/components/ui/DropdownMenu';
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from '@afriglobal/ui/components/ui/Sheet';
import { cn } from '@afriglobal/ui/lib/utils';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useProviders } from '@/contexts/Providers';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
  { name: 'Oportunidades', href: '/opportunities', icon: Search },
  { name: 'Marketplace', href: '/marketplace', icon: Building2 },
  { name: 'Conversas', href: '/conversations', icon: MessageSquare },
  { name: 'Intelligence', href: '/intelligence', icon: Globe },
];

const userNavigation = [
  { name: 'Perfil', href: '/profile', icon: User },
  { name: 'Empresa', href: '/company', icon: Building2 },
  { name: 'Configurações', href: '/settings', icon: Settings },
];

const adminNavigation = [
  { name: 'Dashboard Admin', href: '/admin/dashboard', icon: BarChart3 },
  { name: 'Utilizadores', href: '/admin/users', icon: Users },
  { name: 'Empresas', href: '/admin/companies', icon: Building2 },
  { name: 'Negócios', href: '/admin/deals', icon: FileText },
  { name: 'Subscrições', href: '/admin/subscriptions', icon: CreditCard },
  { name: 'KYC / Verificação', href: '/admin/kyc', icon: Shield },
  { name: 'Alertas', href: '/admin/alerts', icon: Bell },
  { name: 'Configurações', href: '/admin/settings', icon: Settings },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useLocation();
  const { profile, company, setProfile, setCompany } = useAuthStore();
  const { user } = useProviders();

  const handleSignOut = async () => {
    const { supabase } = await import('@/lib/supabase');
    await supabase.auth.signOut();
    setProfile(null);
    setCompany(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="p-4 border-b">
            <SheetTitle className="text-heading-md">AfriGlobal Connect</SheetTitle>
          </SheetHeader>
          <nav className="p-4 space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-body transition-colors',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.name}
              </NavLink>
            ))}
            {userNavigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-body transition-colors',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 w-64 border-r bg-card transition-transform duration-200 lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b px-4">
            <span className="text-heading-md font-semibold">AfriGlobal Connect</span>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label="Fechar menu"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-body transition-colors',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.name}
              </NavLink>
            ))}
            {profile?.role && ['super_admin', 'growth_lead', 'operations', 'risk_compliance', 'finance', 'support', 'country_lead'].includes(profile.role) && (
              <>
                <div className="pt-4 pb-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Administração
                </div>
                {adminNavigation.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.href}
                    className={({ isActive }) => cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-body transition-colors',
                      isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.name}
                  </NavLink>
                ))}
              </>
            )}
          </nav>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/80 backdrop-blur-sm px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden lg:block"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label={sidebarOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 max-w-xl mx-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="search"
                placeholder="Buscar empresas, oportunidades, produtos..."
                className="w-full h-9 rounded-lg border border-input bg-background pl-10 pr-4 text-body placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                aria-label="Busca global"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground flex items-center justify-center">
                    3
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notificações</DropdownMenuLabel>
                <DropdownMenuItem className="flex flex-col gap-1 p-3">
                  <span className="font-medium">Nova oportunidade: Milho do Malawi</span>
                  <span className="text-body-xs text-muted-foreground">Há 10 min</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex flex-col gap-1 p-3">
                  <span className="font-medium">Pagamento confirmado - Deal #AFR-2024-001</span>
                  <span className="text-body-xs text-muted-foreground">Há 1 hora</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex flex-col gap-1 p-3">
                  <span className="font-medium">Match 92%: Exportador de caju no Gana</span>
                  <span className="text-body-xs text-muted-foreground">Há 3 horas</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="/notifications" className="w-full text-center text-primary">Ver todas</a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user?.user_metadata?.avatar_url || company?.logo_url} alt={profile?.full_name || company?.name} />
                    <AvatarFallback name={profile?.full_name || company?.name || 'Utilizador'} />
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user?.user_metadata?.avatar_url || company?.logo_url} alt={profile?.full_name || company?.name} />
                    <AvatarFallback name={profile?.full_name || company?.name || 'Utilizador'} />
                  </Avatar>
                  <div>
                    <p className="font-medium truncate">{profile?.full_name || company?.name || 'Utilizador'}</p>
                    <p className="text-body-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <NavLink to="/profile" onClick={() => setMobileMenuOpen(false)}>Perfil</NavLink>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <NavLink to="/company" onClick={() => setMobileMenuOpen(false)}>Minha Empresa</NavLink>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <NavLink to="/settings" onClick={() => setMobileMenuOpen(false)}>Configurações</NavLink>
                </DropdownMenuItem>
                {profile?.role && ['super_admin', 'growth_lead', 'operations', 'risk_compliance', 'finance', 'support', 'country_lead'].includes(profile.role) && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <NavLink to="/admin/dashboard" onClick={() => setMobileMenuOpen(false)}>Painel Admin</NavLink>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}