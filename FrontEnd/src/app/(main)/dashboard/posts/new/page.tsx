// src/app/(main)/dashboard/posts/new/page.tsx
"use client";

import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import PostForm from "@/components/posts/PostForm";
import { UnsavedChangesModal } from "@/components/posts/UnsavedChangesModal";
import { createNewPost } from "@/lib/redux/slices/postsSlice";
import { AppDispatch } from "@/lib/redux/store";
import { IPost } from "@/types/post";

export default function NewPostPage() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFormBusy, setIsFormBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [pendingDestination, setPendingDestination] = useState<string | null>(null);

  const isBusy = isSubmitting || isFormBusy;

  useEffect(() => {
    if (!isDirty || isSubmitting) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty, isSubmitting]);

  const handleNavigateAway = (destination: string) => {
    if (isBusy) return;
    if (isDirty) {
      setPendingDestination(destination);
      return;
    }
    router.push(destination);
  };

  const handleConfirmDiscard = () => {
    const destination = pendingDestination || "/dashboard/posts";
    setPendingDestination(null);
    router.push(destination);
  };

  const handleSubmit = async (postData: Omit<IPost, "id"> | IPost) => {
    setLocalError(null);
    setIsSubmitting(true);

    try {
      const created = await dispatch(
        createNewPost(postData as Omit<IPost, "id">)
      ).unwrap();
      toast.success("Publicação criada com sucesso.");
      router.push(created?.id ? `/dashboard/posts/${created.id}` : "/dashboard/posts");
    } catch (err: unknown) {
      const message =
        typeof err === "string" && err.trim()
          ? err
          : err instanceof Error && err.message.trim()
            ? err.message
            : "Ocorreu um erro ao salvar a publicação. Verifique os dados.";
      setLocalError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full px-4 py-6 pb-12 break-words space-y-6">
      <div>
        <button
          type="button"
          onClick={() => handleNavigateAway("/dashboard/posts")}
          disabled={isBusy}
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-md pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Voltar para publicações
        </button>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground mt-2">
          Criar Nova Publicação
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Registre um novo comunicado interno, procedimento operacional ou instrução normativa.
        </p>
      </div>

      <PostForm
        onSubmit={handleSubmit}
        onCancel={() => handleNavigateAway("/dashboard/posts")}
        onDirtyChange={setIsDirty}
        onBusyChange={setIsFormBusy}
        submitLabel="Criar Publicação"
        isLoading={isSubmitting}
        serverError={localError}
      />

      <UnsavedChangesModal
        isOpen={Boolean(pendingDestination)}
        onContinueEditing={() => setPendingDestination(null)}
        onDiscard={handleConfirmDiscard}
      />
    </div>
  );
}
