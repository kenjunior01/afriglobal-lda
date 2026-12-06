import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ExternalLink, MessageCircle, Calculator } from 'lucide-react';
import PageShell from '@/components/PageShell';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { formatPostDate } from '@/lib/blog';
import { whatsappLink } from '@/config/company';

const BlogPostPage = () => {
  const { slug } = useParams();
  const { data: post, isLoading } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: async () => {
      const { data, error } = await supabase.from('blog_posts').select('*').eq('slug', slug!).maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} | Afri Global`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', post.excerpt);
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.text = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'NewsArticle', headline: post.title, description: post.excerpt,
      datePublished: post.published_at, author: { '@type': 'Organization', name: post.author },
      publisher: { '@type': 'Organization', name: 'Afri Global' }, mainEntityOfPage: window.location.href,
    });
    document.head.appendChild(ld);
    return () => { ld.remove(); };
  }, [post]);

  const sources = (post?.sources ?? []) as { title: string; url: string }[];

  return (
    <PageShell title="Notícias">
      <article className="container mx-auto px-4 py-8 max-w-2xl">
        {isLoading && <div className="h-64 rounded-2xl bg-muted animate-pulse" />}
        {!isLoading && !post && <p className="text-muted-foreground">Artigo não encontrado. <Link to="/blog" className="text-primary underline">Ver todas as notícias</Link></p>}
        {post && (
          <>
            <p className="text-xs text-muted-foreground">{formatPostDate(post.published_at)} · {post.author}</p>
            <h2 className="font-display text-3xl font-bold text-foreground mt-2 leading-tight">{post.title}</h2>
            <p className="text-lg text-muted-foreground mt-3">{post.excerpt}</p>
            <div className="prose prose-neutral dark:prose-invert max-w-none mt-6 prose-headings:font-display prose-a:text-primary">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
            </div>

            {sources.length > 0 && (
              <div className="mt-8 rounded-2xl border border-border p-4">
                <p className="text-sm font-semibold text-foreground">Fontes</p>
                <ul className="mt-2 space-y-1.5">
                  {sources.map((s) => (
                    <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="text-sm text-primary inline-flex items-start gap-1 hover:underline"><ExternalLink className="w-3.5 h-3.5 mt-0.5 shrink-0" />{s.title || s.url}</a></li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 rounded-2xl bg-muted p-5 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <p className="text-sm text-foreground font-medium">Precisa de enviar carga?</p>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline"><Link to="/cotar"><Calculator className="w-4 h-4 mr-1" />Ver preço</Link></Button>
                <Button asChild size="sm"><a href={whatsappLink(`Olá! Li o artigo "${post.title}" e quero falar sobre um envio.`)} target="_blank" rel="noopener noreferrer"><MessageCircle className="w-4 h-4 mr-1" />WhatsApp</a></Button>
              </div>
            </div>
            <Link to="/blog" className="block mt-6 text-sm text-primary">← Todas as notícias</Link>
          </>
        )}
      </article>
    </PageShell>
  );
};

export default BlogPostPage;
