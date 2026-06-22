import { getArticleData, getAllArticles, slugAliases } from '@/lib/articles';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  const articles = getAllArticles();
  const params = articles.map((article) => ({
    slug: article.slug,
  }));
  
  // Add fallback alias slugs to the static generator so they compile during build
  Object.keys(slugAliases).forEach((alias) => {
    params.push({ slug: alias });
  });

  return params;
}

export default async function ArticlePage({ params }) {
  const resolvedParams = await params;
  const article = getArticleData(resolvedParams.slug);

  if (!article) {
    notFound();
  }

  const transformImageUri = (uri) => {
    if (!uri) return uri;
    if (uri.startsWith('http') || uri.startsWith('/')) {
      return uri;
    }
    // Use the resolved article.slug (e.g. overton-dashboard) instead of resolvedParams.slug (e.g. overton-dashoard)
    return `/articles/${article.slug}/${uri}`;
  };

  const transformLinkHref = (href) => {
    if (!href) return href;
    // Intercept naowak.fr or www.naowak.fr absolute links and make them relative
    let cleanHref = href.replace(/^https?:\/\/(www\.)?naowak\.fr/, '');
    
    // If it's a relative link to articles (e.g. /articles/some-slug), make it root relative
    if (cleanHref.startsWith('/articles/')) {
      cleanHref = cleanHref.replace(/^\/articles/, '');
    }
    
    // Remove trailing slash if any
    if (cleanHref.endsWith('/') && cleanHref.length > 1) {
      cleanHref = cleanHref.slice(0, -1);
    }
    
    return cleanHref;
  };

  return (
    <main className="article-page">
      <Link href="/" className="back-link">
        ← Retour aux articles
      </Link>
      
      <header className="article-header">
        <h1 className="article-title">{article.title}</h1>
        <p className="article-date">{article.date}</p>
      </header>

      <article className="markdown-body">
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={{
            img: ({node, src, ...props}) => {
              const transformedSrc = transformImageUri(src);
              return <img {...props} src={transformedSrc} alt={props.alt || ''} />;
            },
            a: ({node, href, children, ...props}) => {
              const transformedHref = transformLinkHref(href);
              const isInternal = transformedHref.startsWith('/');
              
              if (isInternal) {
                return (
                  <Link href={transformedHref} {...props}>
                    {children}
                  </Link>
                );
              }
              
              return (
                <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                  {children}
                </a>
              );
            }
          }}
        >
          {article.content}
        </ReactMarkdown>
      </article>
    </main>
  );
}
