// src/components/posts/PostForm.tsx
"use client";

import { useState, FormEvent, useEffect, useMemo } from "react";
import { useTheme } from "next-themes";
import { IPost } from "@/types/post";
import MarkdownPreview from "./MarkdownPreview";
import { summaryService } from "@/lib/services/summaryService";
import { Wand2, Save, AlertCircle, Loader2, RotateCcw } from "lucide-react";
import { selectCurrentUser } from "@/lib/redux/slices/authSlice";
import { useSelector } from "react-redux";
import MDEditor from "@uiw/react-md-editor";

interface PostFormProps {
  onSubmit: (post: Omit<IPost, "id"> | IPost) => void;
  onCancel?: () => void;
  submitLabel?: string;
  onDirtyChange?: (isDirty: boolean) => void;
  onBusyChange?: (isBusy: boolean) => void;
  initialData?: IPost | null;
  isLoading: boolean;
  serverError?: string | null;
}

interface PostFieldErrors {
  title?: string;
  image?: string;
  content?: string;
}

function normalizeImageUrl(raw: string): { value: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: "" };

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname.includes(".")) {
      return {
        value: trimmed,
        error: "Informe uma URL de imagem válida (ex: https://exemplo.com/imagem.png).",
      };
    }
    return { value: parsed.toString() };
  } catch {
    return {
      value: trimmed,
      error: "Informe uma URL de imagem válida (ex: https://exemplo.com/imagem.png).",
    };
  }
}

export default function PostForm({
  onSubmit,
  onCancel,
  submitLabel = "Salvar Publicação",
  onDirtyChange,
  onBusyChange,
  initialData,
  isLoading,
  serverError,
}: PostFormProps) {
  const user = useSelector(selectCurrentUser);
  const { resolvedTheme } = useTheme();

  const getAuthorName = () => {
    if (initialData?.author) return initialData.author;
    if (user?.name) return user.name;
    if (user?.email) return user.email.split("@")[0];
    return "";
  };

  const baseline = useMemo(
    () => ({
      title: initialData?.title || "",
      image: initialData?.image || "",
      description: initialData?.description || "",
      content: initialData?.content || "",
      published: initialData?.published !== undefined ? initialData.published : true,
    }),
    [initialData]
  );

  const [post, setPost] = useState({
    ...baseline,
    author: getAuthorName(),
  });

  const [isLoadingText, setIsLoadingText] = useState<boolean>(false);
  const [organizeError, setOrganizeError] = useState<string | null>(null);
  const [previousContent, setPreviousContent] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<PostFieldErrors>({});
  const [editorTab, setEditorTab] = useState<"edit" | "preview">("edit");

  const isBusy = isLoading || isLoadingText;

  const isDirty =
    post.title !== baseline.title ||
    post.image !== baseline.image ||
    post.description !== baseline.description ||
    post.content !== baseline.content ||
    post.published !== baseline.published;

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    onBusyChange?.(isBusy);
  }, [isBusy, onBusyChange]);

  useEffect(() => {
    if (user && !post.author) {
      const fallbackName = user.name || user.email.split("@")[0];
      setPost((prev) => ({ ...prev, author: fallbackName }));
    }
  }, [user, post.author]);

  useEffect(() => {
    if (initialData) {
      setPost((prev) => ({
        title: initialData.title,
        image: initialData.image || "",
        description: initialData.description || "",
        content: initialData.content,
        published: initialData.published !== undefined ? initialData.published : true,
        author: initialData.author || prev.author || "",
      }));
    }
    // Sincroniza apenas quando o registro carregado muda (evita sobrescrever edições ao atualizar o perfil do usuário)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData?.id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setPost((prev) => ({ ...prev, [name]: checked }));
      return;
    }

    setPost((prev) => ({ ...prev, [name]: value }));
    if (name === "title" || name === "image") {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleEditorChange = (value?: string) => {
    setPost((prev) => ({ ...prev, content: value || "" }));
    setPreviousContent(null);
    setFieldErrors((prev) => ({ ...prev, content: undefined }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;

    const errors: PostFieldErrors = {};
    const trimmedTitle = post.title.trim();
    const trimmedContent = post.content.trim();
    const normalizedImage = normalizeImageUrl(post.image);

    if (!trimmedTitle) {
      errors.title = "Informe o título do comunicado, procedimento ou aviso.";
    }
    if (!trimmedContent) {
      errors.content = "Informe o conteúdo da publicação antes de salvar.";
    }
    if (normalizedImage.error) {
      errors.image = normalizedImage.error;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      if (errors.content && !errors.title && !errors.image) {
        setEditorTab("edit");
      }
      return;
    }

    setFieldErrors({});
    const postDataToSubmit = {
      ...post,
      title: trimmedTitle,
      description: post.description.trim(),
      image: normalizedImage.value,
      content: post.content,
      author: post.author || user?.name || "Autor Desconhecido",
    };

    onSubmit(initialData ? { ...initialData, ...postDataToSubmit } : postDataToSubmit);
  };

  const organizaTexto = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isBusy) return;

    if (!post.content || !post.content.trim()) {
      setOrganizeError("Insira um texto no conteúdo antes de solicitar a organização com IA.");
      setEditorTab("edit");
      return;
    }

    setIsLoadingText(true);
    setOrganizeError(null);
    const snapshot = post.content;

    try {
      const result = await summaryService.summarizeText(snapshot);
      setPreviousContent(snapshot);
      setPost((prev) => ({ ...prev, content: result }));
      setFieldErrors((prev) => ({ ...prev, content: undefined }));
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message.trim()
          ? err.message
          : "Não foi possível organizar o conteúdo. Tente novamente em instantes.";
      setOrganizeError(message);
    } finally {
      setIsLoadingText(false);
    }
  };

  const handleUndoOrganize = () => {
    if (previousContent === null || isBusy) return;
    setPost((prev) => ({ ...prev, content: previousContent }));
    setPreviousContent(null);
  };

  const inputClass =
    "flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-foreground transition-all";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-8 bg-card p-6 rounded-md border border-border shadow-sm"
    >
      {/* Exibição de Erro do Servidor / Zod */}
      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2 p-4 text-sm font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-md"
        >
          <AlertCircle size={18} className="shrink-0" />
          <p>{serverError}</p>
        </div>
      )}

      <fieldset disabled={isBusy} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="title" className="text-sm font-medium leading-none text-foreground">
            Título
          </label>
          <input
            type="text"
            name="title"
            id="title"
            value={post.title}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? "title-error" : undefined}
            className={`${inputClass} h-11 sm:h-10 ${fieldErrors.title ? "border-destructive" : ""}`}
            placeholder="Digite o título do comunicado, procedimento ou aviso..."
          />
          {fieldErrors.title && (
            <p id="title-error" role="alert" className="text-xs font-medium text-destructive">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label htmlFor="description" className="text-sm font-medium leading-none text-foreground">
            Resumo / Descrição
          </label>
          <textarea
            name="description"
            id="description"
            value={post.description}
            onChange={handleChange}
            className={`${inputClass} min-h-[88px] resize-y`}
            placeholder="Resumo do comunicado, instrução normativa ou aviso..."
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="image" className="text-sm font-medium leading-none text-foreground">
            URL da Imagem (opcional)
          </label>
          <input
            type="text"
            inputMode="url"
            name="image"
            id="image"
            value={post.image}
            onChange={handleChange}
            aria-invalid={Boolean(fieldErrors.image)}
            aria-describedby={fieldErrors.image ? "image-error" : undefined}
            placeholder="exemplo.com/imagem.png ou https://exemplo.com/imagem.png"
            className={`${inputClass} h-11 sm:h-10 ${fieldErrors.image ? "border-destructive" : ""}`}
          />
          {fieldErrors.image && (
            <p id="image-error" role="alert" className="text-xs font-medium text-destructive">
              {fieldErrors.image}
            </p>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label htmlFor="content" className="text-sm font-medium leading-none text-foreground">
              Conteúdo
            </label>
            <div className="flex items-center justify-between sm:justify-end gap-3">
              <div
                role="tablist"
                aria-label="Modo de visualização do conteúdo"
                className="inline-flex rounded-md border border-border bg-muted/40 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorTab === "edit"}
                  onClick={() => setEditorTab("edit")}
                  className={`px-3 min-h-[44px] sm:min-h-0 sm:h-8 rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    editorTab === "edit"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Editar
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorTab === "preview"}
                  onClick={() => setEditorTab("preview")}
                  className={`px-3 min-h-[44px] sm:min-h-0 sm:h-8 rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    editorTab === "preview"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Prévia
                </button>
              </div>
              <a
                href="https://www.markdownguide.org/cheat-sheet/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] sm:min-h-0 px-1 text-xs text-primary hover:underline rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Dicas de Markdown
              </a>
            </div>
          </div>

          {editorTab === "edit" ? (
            <div
              data-color-mode={resolvedTheme === "dark" ? "dark" : "light"}
              aria-busy={isLoadingText}
              className={`rounded-md overflow-hidden border transition-opacity ${
                fieldErrors.content ? "border-destructive" : "border-input"
              } ${isBusy ? "opacity-60 pointer-events-none" : ""}`}
            >
              <MDEditor
                className="!h-auto min-h-[300px] border-none"
                value={post.content}
                onChange={handleEditorChange}
                height={300}
                preview="edit"
                textareaProps={{
                  id: "content",
                  placeholder: "Descreva o procedimento, instrução normativa ou aviso...",
                  disabled: isBusy,
                  "aria-invalid": Boolean(fieldErrors.content),
                  "aria-describedby": fieldErrors.content ? "content-error" : undefined,
                }}
              />
            </div>
          ) : (
            <div
              role="tabpanel"
              aria-label="Prévia do conteúdo"
              className="rounded-md border border-border bg-background p-6 min-h-[300px]"
            >
              <div className="typography">
                <MarkdownPreview markdown={post.content || "*A prévia aparecerá aqui...*"} />
              </div>
            </div>
          )}

          {fieldErrors.content && (
            <p id="content-error" role="alert" className="text-xs font-medium text-destructive">
              {fieldErrors.content}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={organizaTexto}
                className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 h-11 sm:h-10 px-4 py-2 w-full sm:w-auto gap-2"
              >
                {isLoadingText ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Wand2 size={16} />
                )}
                {isLoadingText ? "Organizando conteúdo..." : "Organizar conteúdo com IA"}
              </button>

              {previousContent !== null && !isLoadingText && (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleUndoOrganize}
                  className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed text-muted-foreground hover:text-foreground hover:bg-muted h-11 sm:h-10 px-4 py-2 w-full sm:w-auto gap-2"
                >
                  <RotateCcw size={14} />
                  Desfazer organização
                </button>
              )}
            </div>

            {isLoadingText && (
              <p className="text-xs text-muted-foreground">
                Aguarde enquanto a IA estrutura o texto. A edição fica bloqueada temporariamente para evitar perda de alterações.
              </p>
            )}

            {organizeError && (
              <div
                role="alert"
                className="flex items-center gap-2 p-3 text-sm font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-md"
              >
                <AlertCircle size={16} className="shrink-0" />
                <p>{organizeError}</p>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <label
            htmlFor="published"
            className="inline-flex items-center gap-3 py-2 min-h-[44px] text-sm font-medium text-foreground cursor-pointer select-none"
          >
            <input
              id="published"
              name="published"
              type="checkbox"
              checked={post.published}
              onChange={handleChange}
              className="h-4 w-4 rounded-md border border-border text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring bg-background"
            />
            Publicar imediatamente
          </label>
        </div>
      </fieldset>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed bg-secondary text-secondary-foreground border border-border hover:bg-muted h-11 px-6 w-full sm:w-auto"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={isBusy}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:cursor-not-allowed bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 gap-2 shadow-sm w-full sm:w-auto"
        >
          {isLoading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {isLoading ? "Salvando..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
