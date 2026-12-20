// src/components/posts/BlogPostContent.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { ArrowLeft, Calendar, User, Edit2 } from "lucide-react";
import { IPost } from "@/types/post";
import { RootState } from "@/lib/redux/store";
import MarkdownPreview from "./MarkdownPreview";

function formatPostDate(raw?: string | Date): string | null {
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(date);
}

export const BlogPostContent = ({ post }: { post: IPost | null }) => {
  const currentOrg = useSelector(
    (state: RootState) => state.organizations.currentOrganization
  );
  const user = useSelector((state: RootState) => state.auth.user);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [post?.image]);

  const isAdmin =
    currentOrg?.role === "ADMIN" ||
    currentOrg?.role === "OWNER" ||
    (user as { role?: string } | null)?.role === "ADMIN";
  const isImageValid = Boolean(post?.image && post.image.trim() !== "" && !imageError);

  if (!post) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 text-muted-foreground px-4 text-center">
        <p className="text-lg font-medium">Publicação não encontrada.</p>
        <Link
          href="/dashboard/posts"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para publicações
        </Link>
      </div>
    );
  }

  const formattedDate = formatPostDate(post.modified_at || post.created_at);

  return (
    <div className="bg-background text-foreground min-h-screen transition-colors duration-300">
      <div className="flex-1 mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
          <Link
            href="/dashboard/posts"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-md pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Voltar para publicações
          </Link>

          {isAdmin && (
            <Link
              href={`/dashboard/posts/${post.id}/edit`}
              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-secondary text-secondary-foreground border border-border hover:bg-muted h-11 sm:h-10 px-4 gap-2 w-full sm:w-auto shrink-0"
            >
              <Edit2 size={14} />
              Editar
            </Link>
          )}
        </div>

        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight mb-6">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground border-b border-border pb-8">
            {post.author && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{post.author}</span>
              </div>
            )}

            {formattedDate && (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{formattedDate}</span>
              </div>
            )}
          </div>
        </header>

        {isImageValid && (
          <div className="relative w-full aspect-video overflow-hidden rounded-md border border-border bg-muted mb-10 shadow-sm">
            <img
              src={post.image}
              alt={post.title}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <article className="typography max-w-none">
          <MarkdownPreview markdown={post.content || "Sem conteúdo disponível."} />
        </article>

        <div className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            href="/dashboard/posts"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-md pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Voltar para publicações
          </Link>

          {isAdmin && (
            <Link
              href={`/dashboard/posts/${post.id}/edit`}
              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-secondary text-secondary-foreground border border-border hover:bg-muted h-11 sm:h-10 px-4 gap-2 w-full sm:w-auto shrink-0"
            >
              <Edit2 size={14} />
              Editar
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
