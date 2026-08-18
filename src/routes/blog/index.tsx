import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MarketingShell } from "@/components/layout/marketing-shell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/blog/")({
  component: BlogIndex,
  head: () => ({
    meta: [
      { title: "Articles — Resume, ATS & Career Guides | Resume Wise AI" },
      {
        name: "description",
        content:
          "Original articles on resume writing, ATS optimisation, cover letters, career guidance and using AI responsibly in job applications.",
      },
      { property: "og:title", content: "Resume & Career Blog — Resume Wise AI" },
      { property: "og:description", content: "Guides on ATS resumes, keywords and job search." },
      { property: "og:url", content: "/blog" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/blog" }],
  }),
});

function BlogIndex() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("slug,title,excerpt,category,read_minutes,published_at")
        .eq("published", true)
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts],
  );

  const filtered = posts.filter((post) => {
    const matchesCategory = category === "All" || post.category === category;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      post.title.toLowerCase().includes(term) ||
      (post.excerpt ?? "").toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  return (
    <MarketingShell>
      <section className="bg-hero-gradient py-14">
        <div className="section-shell max-w-3xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">Resume and career articles</h1>
          <p className="mt-4 text-base text-muted-foreground">
            Practical, original guides on resume writing, ATS-friendly formatting, cover letters
            and job applications — written for Resume Wise AI.
          </p>
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search articles…"
            aria-label="Search articles"
            className="mt-6 h-11 bg-card"
          />
        </div>
      </section>

      <section className="py-14">
        <div className="section-shell">
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  category === item
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:bg-secondary"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {isLoading ? (
            <p className="mt-10 text-sm text-muted-foreground">Loading articles…</p>
          ) : filtered.length === 0 ? (
            <p className="mt-10 text-sm text-muted-foreground">
              No articles match that search yet.
            </p>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post) => (
                <Card key={post.slug} className="transition-shadow hover:shadow-card">
                  <CardContent className="p-6">
                    <Badge variant="secondary">{post.category}</Badge>
                    <h2 className="mt-4 text-lg font-bold leading-snug">
                      <Link to="/blog/$slug" params={{ slug: post.slug }} className="hover:text-primary">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>
                    <p className="mt-4 text-xs text-muted-foreground">
                      {post.published_at
                        ? new Date(post.published_at).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "Draft"}{" "}
                      · {post.read_minutes} min read
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </MarketingShell>
  );
}
