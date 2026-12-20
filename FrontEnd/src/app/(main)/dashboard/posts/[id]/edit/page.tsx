// src/app/(main)/dashboard/posts/[id]/edit/page.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AlertCircle, ArrowLeft, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import PostForm from "@/components/posts/PostForm";
import { UnsavedChangesModal } from "@/components/posts/UnsavedChangesModal";
import { DeletePostModal } from "@/components/posts/DeletePostModal";
import { fetchPostById, updatePost, deletePost } from "@/lib/redux/slices/postsSlice";
import { AppDispatch, RootState } from "@/lib/redux/store";
import { IPost } from "@/types/post";

export default function EditPostPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const params = useParams();

  const id = params.id as string;

  const { currentPost, detailStatus, detailError } = useSelector(
    (state: RootState) => state.posts
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormBusy, setIsFormBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [pendingDestination, setPendingDestination] = useState<string | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isBusy = isSubmitting || isFormBusy || isDeleting;

  useEffect(() => {
    if (id) {
      dispatch(fetchPostById(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (!isDirty || isSubmitting || isDeleting) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, isSubmitting, isDeleting]);

  const handleNavigateAway = (destination: string) => {
    if (isBusy) return;
    if (isDirty) {
      setPendingDestination(destination);
      return;
    }
    router.push(destination);
  };

  const handleConfirmDiscard = () => {
    const destination = pendingDestination || `/dashboard/posts/${id}`;
    setPendingDestination(null);
    router.push(destination);
  };

  const handleRetryLoad = () => {
    if (id) {
      dispatch(fetchPostById(id));
    }
  };

  const handleSubmit = async (postData: IPost | Omit<IPost, "id">) => {
    setLocalError(null);
    setIsSubmitting(true);

    try {
      await dispatch(updatePost({ id, data: postData })).unwrap();
      toast.success("Publicação atualizada com sucesso.");
      router.push(`/dashboard/posts/${id}`);
    } catch (err: unknown) {
      const message =
        typeof err === "string" && err.trim()
          ? err
          : err instanceof Error && err.message.trim()
            ? err.message
            : "Não foi possível atualizar a publicação. Tente novamente.";
      setLocalError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);

    try {
      await dispatch(deletePost(id)).unwrap();
      setIsDeleteModalOpen(false);
      toast.success("Publicação excluída com sucesso.");
      router.push("/dashboard/posts");
    } catch (err: unknown) {
      const message =
        typeof err === "string" && err.trim()
          ? err
          : err instanceof Error && err.message.trim()
            ? err.message
            : "Não foi possível excluir a publicação.";
      toast.error(message);
    } finally {
      setIsDeleting(false);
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
              {detailError || "Não foi possível carregar os dados da publicação."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetryLoad}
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
          aria-label="Carregando dados da publicação"
          className="bg-card border border-border rounded-md p-6 space-y-6 animate-pulse"
        >
          <div className="h-8 bg-muted rounded-md w-1/3" />
          <div className="h-10 bg-muted rounded-md w-full" />
          <div className="h-24 bg-muted rounded-md w-full" />
          <div className="h-64 bg-muted rounded-md w-full" />
        </div>
      </div>
    );
  }

  if (!currentPost || currentPost.id !== id) {
    return (
      <div className="max-w-5xl mx-auto w-full px-4 py-6 pb-12 space-y-6">
        <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 text-center text-muted-foreground">
          <p className="text-lg font-medium">Publicação não encontrada.</p>
          <Link
            href="/dashboard/posts"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-md text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para publicações
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto w-full px-4 py-6 pb-12 break-words space-y-6">
      <div>
        <nav
          aria-label="Navegação da edição"
          className="flex flex-wrap items-center gap-x-4 gap-y-1"
        >
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleNavigateAway(`/dashboard/posts/${id}`)}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-md pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Voltar para a publicação
          </button>
          <span aria-hidden="true" className="text-border hidden sm:inline">
            /
          </span>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleNavigateAway("/dashboard/posts")}
            className="inline-flex items-center min-h-[44px] text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Publicações
          </button>
        </nav>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-2">
          Editar Publicação
        </h1>
      </div>

      <PostForm
        onSubmit={handleSubmit}
        onCancel={() => handleNavigateAway(`/dashboard/posts/${id}`)}
        onDirtyChange={setIsDirty}
        onBusyChange={setIsFormBusy}
        submitLabel="Salvar Alterações"
        initialData={currentPost}
        isLoading={isSubmitting}
        serverError={localError}
      />

      <div className="pt-6 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          Deseja remover esta publicação permanentemente?
        </p>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => setIsDeleteModalOpen(true)}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground h-11 sm:h-10 px-4 gap-2 w-full sm:w-auto shrink-0"
        >
          <Trash2 size={16} />
          Excluir Publicação
        </button>
      </div>

      <UnsavedChangesModal
        isOpen={Boolean(pendingDestination)}
        onContinueEditing={() => setPendingDestination(null)}
        onDiscard={handleConfirmDiscard}
      />

      <DeletePostModal
        isOpen={isDeleteModalOpen}
        postTitle={currentPost.title}
        isDeleting={isDeleting}
        onClose={() => {
          if (!isDeleting) setIsDeleteModalOpen(false);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
