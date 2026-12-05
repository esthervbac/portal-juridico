"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, RefreshCw, Send, Trash2 } from "lucide-react";
import { apiFetch } from "@/services/api";
import { Lawsuit, LawyerNote } from "@/types/portal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LawsuitTimeline } from "@/components/timeline/LawsuitTimeline";

function OfficeLawsuitDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [lawsuit, setLawsuit] = useState<Lawsuit | null>(null);
  const [notes, setNotes] = useState<LawyerNote[]>([]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    const res = await apiFetch<{ lawsuit: Lawsuit; notes: LawyerNote[] }>(
      `/office/lawsuits/${id}`,
    );
    setLawsuit(res.lawsuit);
    setNotes(res.notes);
  }, [id]);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      if (!id) return;
      const res = await apiFetch<{ lawsuit: Lawsuit; notes: LawyerNote[] }>(
        `/office/lawsuits/${id}`,
      );
      if (cancelled) return;
      setLawsuit(res.lawsuit);
      setNotes(res.notes);
    }

    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSync() {
    setSyncing(true);
    try {
      await apiFetch(`/office/lawsuits/${id}/sync`, { method: "POST" });
      await loadData();
    } finally {
      setSyncing(false);
    }
  }

  async function handleDeleteLawsuit() {
    if (!lawsuit) return;
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir o processo "${lawsuit.title}"? Todas as notas vinculadas também serão removidas.`,
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await apiFetch(`/office/lawsuits/${id}`, { method: "DELETE" });
      router.push("/escritorio/processos");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro ao excluir processo.");
      setDeleting(false);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch(`/office/lawsuits/${id}/notes`, {
      method: "POST",
      body: JSON.stringify({ title: noteTitle, content: noteContent }),
    });
    setNoteTitle("");
    setNoteContent("");
    await loadData();
  }

  if (!lawsuit)
    return <p className="text-sm text-slate-500">Carregando processo...</p>;

  return (
    <div className="space-y-6">
      <Link
        href="/escritorio/processos"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para processos
      </Link>

      {/* Cabeçalho do Processo */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-900 text-white">
              {lawsuit.tribunal}
            </span>
            <StatusBadge status={lawsuit.status} />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            {lawsuit.title}
          </h1>
          <p className="text-xs font-mono text-slate-500">
            {lawsuit.cnjNumber}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleSync}
            disabled={syncing || deleting}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-medium rounded-lg cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Sincronizando..." : "Atualizar DataJud"}
          </button>

          <button
            onClick={handleDeleteLawsuit}
            disabled={deleting || syncing}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium rounded-lg cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            {deleting ? "Excluindo..." : "Excluir Processo"}
          </button>
        </div>
      </div>

      {/* Formulário para Nova Nota Explicativa */}
      <form
        onSubmit={handleAddNote}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
      >
        <h2 className="font-semibold text-sm text-slate-900">
          Publicar Atualização em Linguagem Simples para o Cliente
        </h2>
        <input
          required
          placeholder="Título da atualização (ex: Audiência marcada)"
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <textarea
          required
          rows={2}
          placeholder="Explique o que aconteceu e quais são os próximos passos..."
          value={noteContent}
          onChange={(e) => setNoteContent(e.target.value)}
          className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          Publicar Nota
        </button>
      </form>

      <LawsuitTimeline notes={notes} movements={lawsuit.movements || []} />
    </div>
  );
}

export default function OfficeLawsuitDetailPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-slate-500">Carregando processo...</p>
      }
    >
      <OfficeLawsuitDetailContent />
    </Suspense>
  );
}
