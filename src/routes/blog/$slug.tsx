import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { Badge } from "@/components/ui/badge";
import { fetchPublishedPost } from "@/lib/blog.server";

export const getBlogPost = createServerFn({ method: "GET" })
  .inputValidator((slug: string) => slug)
  .handler(async ({ data }) => fetchPublishedPost(data));

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const post = await getBlogPost({ data: params.slug });
    if (!post) throw notFound();
    return { post };
  },
  component: BlogPost,
  errorComponent: () => (
    <MarketingShell>
      <div className="section-shell py-24 text-center">
        <h1 className="text-2xl font-bold">This article could not be loaded</h1>
        <Link to="/blog" className="mt-4 inline-block text-primary hover:underline">
          Back to the blog
        </Link>
      </div>
    </MarketingShell>
  ),
  notFoundComponent: () => (
    <MarketingShell>
      <div className="section-shell py-24 text-center">
        <h1 className="text-2xl font-bold">Article not found</h1>
        <Link to="/blog" className="mt-4 inline-block text-primary hover:underline">
          Back to the blog
        </Link>
      </div>
    </MarketingShell>
  ),
  head: ({ params, loaderData }) => {
    const post = loaderData?.post;
    const title = post ? `${post.title} — Resume Wise AI` : "Article — Resume Wise AI";
    const description = post?.excerpt ?? "Resume and career advice from Resume Wise AI.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: `/blog/${params.slug}` },
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: `/blog/${params.slug}` }],
      scripts: post
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Article",
                headline: post.title,
                description: post.excerpt,
                datePublished: post.published_at,
                dateModified: post.published_at,
                author: { "@type": "Organization", name: "Resume Wise AI" },
                publisher: { "@type": "Organization", name: "Resume Wise AI" },
              }),
            },
          ]
        : [],
    };
  },
});

function BlogPost() {
  const { post } = Route.useLoaderData();
  const blocks: string[] = String(post.content ?? "")
    .split("\n")
    .filter((line) => line.trim().length > 0);

  return (
    <MarketingShell>
      <article className="section-shell max-w-3xl py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link to="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/blog" className="hover:text-primary">
                Articles
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-foreground">
              {post.title}
            </li>
          </ol>
        </nav>
        <Badge variant="secondary" className="mt-6">
          {post.category}
        </Badge>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{post.title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {post.published_at
            ? new Date(post.published_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : ""}{" "}
          · {post.read_minutes} min read · Written for Resume Wise AI
        </p>
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-muted-foreground">
          {blocks.map((block, index) =>
            block.startsWith("## ") ? (
              <h2 key={index} className="pt-4 text-xl font-bold text-foreground">
                {block.replace("## ", "")}
              </h2>
            ) : (
              <p key={index}>{block}</p>
            ),
          )}
        </div>
        <aside className="mt-12 rounded-2xl border border-border bg-card p-6">
          <h2 className="text-base font-bold">Keep going</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/resume-builder" className="text-primary hover:underline">
                Build an ATS-friendly resume with the free builder
              </Link>
            </li>
            <li>
              <Link to="/resume-resources" className="text-primary hover:underline">
                Resume resources and formatting checklist
              </Link>
            </li>
            <li>
              <Link to="/blog" className="text-primary hover:underline">
                More resume and career articles
              </Link>
            </li>
          </ul>
        </aside>
      </article>
    </MarketingShell>
  );
}
