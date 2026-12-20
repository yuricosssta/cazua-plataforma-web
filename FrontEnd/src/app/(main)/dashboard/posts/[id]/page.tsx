// src/app/(main)/dashboard/posts/[id]/page.tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { AppDispatch, RootState } from "@/lib/redux/store";
import { fetchPostById } from "@/lib/redux/slices/postsSlice";
import { BlogPostContent } from "@/components/posts/BlogPostContent";

export default function PostDetailPage() {
  const dispatch = useDispatch<AppDispatch>();
  const params = useParams();

  const id = params.id as string;

  const { currentPost, detailStatus, detailError } = useSelector(
    (state: RootState) => state.posts
  );

  useEffect(() => {
    if (id) {
      dispatch(fetchPostById(id));
    }
  }, [id, dispatch]);

  const handleRetry = () => {
    if (id) {
      dispatch(fetchPostById(id));
    }
  };

  if (detailStatus === "failed") {
    return (
      <div className="max-w-5xl mx-auto w-full px-4 py-6 pb-12 space-y-6">
        <Link
          href="/dashboard/posts"
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-md pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Voltar para publicações
        </Link>

        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-4 text-center">
          <div className="flex items-center gap-2 p-4 text-sm font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-md max-w-lg">
            <AlertCircle size={18} className="shrink-0" />
            <p role="alert">
              {detailError || "Não foi possível carregar esta publicação."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-secondary text-secondary-foreground border border-border hover:bg-muted h-11 sm:h-10 px-5 gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw size={16} />
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (detailStatus === "idle" || detailStatus === "loading") {
    return (
      <div className="max-w-5xl mx-auto w-full px-4 py-6 pb-12 space-y-6">
        <Link
          href="/dashboard/posts"
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-md pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Voltar para publicações
        </Link>

        <div
          aria-busy="true"
          aria-label="Carregando publicação"
          className="space-y-6 animate-pulse"
        >
          <div className="h-12 bg-muted rounded-md w-3/4" />
          <div className="h-5 bg-muted rounded-md w-1/3" />
          <div className="border-b border-border" />
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded-md w-full" />
            <div className="h-4 bg-muted rounded-md w-5/6" />
            <div className="h-4 bg-muted rounded-md w-4/5" />
          </div>
        </div>
      </div>
    );
  }

  if (!currentPost || currentPost.id !== id) {
    return (
      <div className="max-w-5xl mx-auto w-full flex flex-col text-foreground pb-10">
        <BlogPostContent post={null} />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full flex flex-col text-foreground pb-10">
      <BlogPostContent post={currentPost} />
    </div>
  );
}
