// src/components/posts/PostList.tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/lib/redux/store";
import { fetchPosts, deletePost } from "@/lib/redux/slices/postsSlice";
import {
  Trash2,
  Edit2,
  Plus,
  Search,
  X,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { DeletePostModal } from "./DeletePostModal";

function formatPostDate(raw?: string | Date): string {
  if (!raw) return "Data indisponível";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "Data indisponível";
  return Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(date);
}

function stripMarkdown(md?: string): string {
  if (!md) return "";
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/^\d+\.\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const PostList = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { posts, status, error, currentPage, totalPages } = useSelector(
    (state: RootState) => state.posts
  );
  const currentOrg = useSelector(
    (state: RootState) => state.organizations.currentOrganization
  );
  const user = useSelector((state: RootState) => state.auth.user);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const [postToDelete, setPostToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isAdmin =
    currentOrg?.role === "ADMIN" ||
    currentOrg?.role === "OWNER" ||
    (user as { role?: string } | null)?.role === "ADMIN";

  const isSearching =
    searchTerm !== debouncedTerm || (status === "loading" && posts.length > 0);

  // Debounce lógico
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Disparo da API (Reseta a página ao buscar)
  useEffect(() => {
    dispatch(fetchPosts({ page: 1, term: debouncedTerm }));
  }, [dispatch, debouncedTerm]);

  const handlePageChange = (newPage: number) => {
    dispatch(fetchPosts({ page: newPage, term: debouncedTerm }));
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setDebouncedTerm("");
  };

  const handleRetry = () => {
    dispatch(fetchPosts({ page: currentPage || 1, term: debouncedTerm }));
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete || deletingId) return;
    const { id } = postToDelete;
    setDeletingId(id);

    try {
      await dispatch(deletePost(id)).unwrap();
      const targetPage =
        posts.length === 1 && currentPage > 1 ? currentPage - 1 : currentPage;
      await dispatch(fetchPosts({ page: targetPage, term: debouncedTerm }));
      setPostToDelete(null);
      toast.success("Publicação excluída com sucesso.");
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message.trim()
          ? err.message
          : typeof err === "string" && err.trim()
            ? err
            : "Não foi possível excluir a publicação.";
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  if (status === "failed") {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-4 py-16 text-center bg-background">
        <div className="flex items-center gap-2 p-4 text-sm font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-md max-w-lg">
          <AlertCircle size={18} className="shrink-0" />
          <p role="alert">Erro ao carregar publicações: {error || "Falha de comunicação."}</p>
        </div>
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-secondary text-secondary-foreground border border-border hover:bg-muted h-11 sm:h-10 px-5 gap-2"
        >
          <RefreshCw size={16} />
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground transition-colors duration-300">
      {/* Header e Barra de Busca */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-4 pt-8 pb-6 gap-4 border-b border-border mb-8 mx-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Avisos e Publicações
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Comunicados internos, procedimentos e instruções normativas da organização.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          {/* Input de Busca */}
          <div className="relative w-full sm:w-80">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
              {isSearching ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Search size={16} />
              )}
            </span>
            <input
              type="text"
              aria-label="Buscar publicações"
              placeholder="Buscar título, conteúdo ou autor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 h-11 sm:h-10 rounded-md border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Limpar busca"
                className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {isAdmin && (
            <Link
              href="/dashboard/posts/new"
              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-primary text-primary-foreground hover:bg-primary/90 h-11 sm:h-10 px-4 gap-2 shadow-sm shrink-0 w-full sm:w-auto"
            >
              <Plus size={16} />
              Nova Publicação
            </Link>
          )}
        </div>
      </div>

      {/* Loading Skeleton ou Empty State */}
      {status === "loading" && posts.length === 0 ? (
        <div
          aria-busy="true"
          aria-label="Carregando publicações"
          className="px-4 pb-16 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-6 rounded-md border border-border bg-card shadow-sm animate-pulse space-y-4"
            >
              <div className="h-6 bg-muted rounded-md w-3/4" />
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded-md w-full" />
                <div className="h-4 bg-muted rounded-md w-5/6" />
              </div>
              <div className="pt-4 border-t border-border flex items-center justify-between">
                <div className="h-4 bg-muted rounded-md w-1/3" />
                <div className="h-8 bg-muted rounded-md w-20" />
              </div>
            </div>
          ))}
        </div>
      ) : status === "succeeded" && posts.length === 0 ? (
        <div className="min-h-[45vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
          <p className="text-lg text-muted-foreground font-medium">
            {debouncedTerm
              ? `Nenhum resultado encontrado para "${debouncedTerm}".`
              : "Nenhuma publicação encontrada nesta organização."}
          </p>
          {debouncedTerm ? (
            <button
              type="button"
              onClick={handleClearSearch}
              className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-secondary text-secondary-foreground border border-border hover:bg-muted h-11 sm:h-10 px-5 gap-2"
            >
              <X size={16} />
              Limpar busca
            </button>
          ) : (
            isAdmin && (
              <Link
                href="/dashboard/posts/new"
                className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-primary text-primary-foreground hover:bg-primary/90 h-11 sm:h-10 px-6 gap-2 shadow-sm mt-2"
              >
                <Plus size={16} />
                Criar Primeira Publicação
              </Link>
            )
          )}
        </div>
      ) : (
        <>
          {/* Grid de Publicações */}
          <div
            className={`relative pb-16 px-4 overflow-hidden grid grid-cols-1 gap-6 md:grid-cols-2 transition-opacity duration-300 ${
              status === "loading"
                ? "opacity-60 pointer-events-none"
                : "opacity-100"
            }`}
          >
            {posts.map((post) => {
              const summaryText =
                post.description?.trim() || stripMarkdown(post.content);
              const formattedDate = formatPostDate(
                post.modified_at || post.created_at
              );
              const isCardDeleting = Boolean(post.id && deletingId === post.id);

              return (
                <article
                  className="break-words flex flex-col p-6 rounded-md border border-border bg-card shadow-sm"
                  key={post.id}
                >
                  <div className="flex flex-col flex-grow gap-3">
                    <h2 className="font-sans font-semibold tracking-tight text-primary text-xl md:text-2xl hover:text-primary/80 transition-colors">
                      <Link
                        href={`/dashboard/posts/${post.id}`}
                        className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="text-sm sm:text-base leading-relaxed text-muted-foreground line-clamp-3">
                      {summaryText || "Sem resumo disponível."}
                    </p>

                    <div className="flex flex-col gap-1 mt-auto pt-4 border-t border-border">
                      <div className="text-sm font-medium text-muted-foreground mt-1">
                        {post.author || "Autor não informado"} | {formattedDate}
                      </div>

                      {isAdmin && (
                        <div className="flex items-center justify-between gap-3 mt-3">
                          <Link
                            href={`/dashboard/posts/${post.id}/edit`}
                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 h-11 sm:h-9 px-4 gap-2"
                          >
                            <Edit2 size={14} />
                            Editar
                          </Link>
                          <button
                            type="button"
                            disabled={isCardDeleting || Boolean(deletingId)}
                            onClick={() =>
                              post.id &&
                              setPostToDelete({ id: post.id, title: post.title })
                            }
                            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground h-11 sm:h-9 px-4 gap-2"
                          >
                            {isCardDeleting ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <Trash2 size={14} />
                            )}
                            Deletar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Controles de Paginação */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-4 pb-10 text-foreground border-t border-border pt-8 mx-4">
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1 || status === "loading"}
                className="h-11 sm:h-9 px-4 rounded-md text-sm font-medium transition-colors bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Anterior
              </button>
              <span className="text-sm font-medium text-muted-foreground tabular-nums">
                Página {currentPage} de {totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages || status === "loading"}
                className="h-11 sm:h-9 px-4 rounded-md text-sm font-medium transition-colors bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Próxima
              </button>
            </div>
          )}
        </>
      )}

      <DeletePostModal
        isOpen={Boolean(postToDelete)}
        postTitle={postToDelete?.title || ""}
        isDeleting={Boolean(deletingId)}
        onClose={() => {
          if (!deletingId) setPostToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
