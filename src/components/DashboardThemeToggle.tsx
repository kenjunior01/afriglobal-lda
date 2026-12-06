import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang } from '@/contexts/LanguageContext';

export default function DashboardThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { lang } = useLang();
  const dark = resolvedTheme === 'dark';
  const label = lang === 'en' ? (dark ? 'Switch to day mode' : 'Switch to night mode') : (dark ? 'Ativar modo diurno' : 'Ativar modo noturno');
  return <Button size="icon" variant="outline" aria-label={label} title={label} onClick={() => setTheme(dark ? 'light' : 'dark')} className="dashboard-theme-toggle">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button>;
}