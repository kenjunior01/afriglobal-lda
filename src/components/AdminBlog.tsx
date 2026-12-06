import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Newspaper, RefreshCw, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { formatPostDate } from '@/lib/blog';

const AdminBlog = () => {
  const { toast } = useToast();
  const [publishing, setPublishing] = useState(false);
  const { data: posts, refetch } = useQuery({
    queryKey: ['admin-blog'],
    queryFn: async () => {
      const { data, error } = await supabase.from('blog_posts').select('slug,title,status,published_at').order('published_at', { ascending: false }).limit(20);
      if (error) throw error;
      return data;
    },
  });

  const publishNow = async () => {
    setPublishing(true);
    try {
      const { data, error } = await supabase.functions.invoke('blog-autopublish', { body: { force: true } });
      if (error) throw error;
      if (data?.status === 'published') toast({ title: 'Artigo publicado', description: data.slug });
      else if (data?.status === 'paused') toast({ title: 'Publicação em pausa', description: 'A publicação de novos artigos está temporariamente indisponível. Os artigos existentes continuam disponíveis.', variant: 'destructive' });
      else toast({ title: 'Nada novo agora', description: 'Não foi encontrada notícia nova relevante. Tente no próximo horário.' });
      refetch();
    } catch (e) {
      toast({ title: 'Não foi possível publicar', description: 'Tente novamente mais tarde.', variant: 'destructive' });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-foreground flex items-center gap-2"><Newspaper className="w-4 h-4 text-secondary" /> Notícias (blog)</h3>
        <Button size="sm" onClick={publishNow} disabled={publishing}>
          <RefreshCw className={`w-4 h-4 mr-1 ${publishing ? 'animate-spin' : ''}`} /> {publishing ? 'A publicar…' : 'Publicar artigo agora'}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Publicação automática às 07:00 e 17:00 (hora de Maputo). Artigos assinados pela Equipa Afri Global, sempre com fontes.</p>
      <div className="divide-y divide-border">
        {posts?.map((p) => (
          <div key={p.slug} className="py-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{p.title}</p>
              <p className="text-xs text-muted-foreground">{formatPostDate(p.published_at)} · {p.status}</p>
            </div>
            <Button asChild size="icon" variant="ghost"><Link to={`/blog/${p.slug}`} aria-label="Ver"><Eye className="w-4 h-4" /></Link></Button>
          </div>
        ))}
        {!posts?.length && <p className="text-sm text-muted-foreground py-2">Ainda sem artigos.</p>}
      </div>
    </section>
  );
};

export default AdminBlog;
