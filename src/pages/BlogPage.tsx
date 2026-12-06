import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Newspaper, Clock, ArrowRight } from 'lucide-react';
import PageShell from '@/components/PageShell';
import { supabase } from '@/integrations/supabase/client';
import { kickBlogAutopublish, formatPostDate } from '@/lib/blog';

const BlogPage = () => {
  useEffect(() => {
    document.title = 'Notícias de logística em Moçambique | Afri Global';
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'Notícias de transporte, portos, estradas e alfândegas em Moçambique, explicadas para quem envia carga.');
    kickBlogAutopublish();
  }, []);

  const { data: posts, isLoading } = useQuery({
    queryKey: ['blog-posts'],
    queryFn: async () => {
      const { data, error } = await supabase.from('blog_posts').select('slug,title,excerpt,tags,published_at').eq('status', 'published').order('published_at', { ascending: false }).limit(60);
      if (error) throw error;
      return data;
    },
  });

  return (
    <PageShell title="Notícias">
      <section className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-semibold"><Newspaper className="w-3.5 h-3.5" /> Logística em Moçambique</div>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mt-3 leading-tight">O que muda para quem <span className="text-primary">envia carga</span></h2>
        <p className="text-muted-foreground mt-2">Notícias reais de portos, estradas e alfândegas, explicadas em linguagem simples e com as fontes.</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {isLoading && [0, 1, 2].map((i) => <div key={i} className={`h-36 rounded-3xl bg-muted animate-pulse ${i === 0 ? 'md:col-span-2 h-56' : ''}`} />)}
          {!isLoading && !posts?.length && <p className="text-muted-foreground">O primeiro artigo está a ser preparado. Volte daqui a pouco.</p>}
          {posts?.map((p, i) => i === 0 ? (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="group md:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-secondary p-6 md:p-8 text-primary-foreground shadow-lg">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary-foreground/20">Em destaque</span>
              <h3 className="font-display font-bold text-2xl md:text-3xl mt-4 leading-tight">{p.title}</h3>
              <p className="mt-3 opacity-90 max-w-xl">{p.excerpt}</p>
              <div className="flex items-center justify-between mt-6 text-xs opacity-90">
                <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {formatPostDate(p.published_at)}</span>
                <span className="flex items-center gap-1 font-semibold">Ler artigo <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
              </div>
            </Link>
          ) : (
            <Link key={p.slug} to={`/blog/${p.slug}`} className="group flex flex-col rounded-3xl border border-border bg-card p-5 hover:border-primary hover:shadow-md transition-all">
              <div className="flex flex-wrap gap-1.5">{p.tags.slice(0, 2).map((t) => <span key={t} className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">{t}</span>)}</div>
              <h3 className="font-display font-bold text-lg text-foreground mt-3 leading-snug group-hover:text-primary transition-colors">{p.title}</h3>
              <p className="text-sm text-muted-foreground mt-2 line-clamp-3 flex-1">{p.excerpt}</p>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-4"><Clock className="w-3 h-3" /> {formatPostDate(p.published_at)}</div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
};

export default BlogPage;
