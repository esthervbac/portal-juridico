"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/services/api";
import { Lawsuit } from "@/types/portal";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function OfficeLawsuitsPage() {
  const [lawsuits, setLawsuits] = useState<Lawsuit[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ lawsuits: Lawsuit[] }>("/office/lawsuits").then((res) =>
      setLawsuits(res.lawsuits),
    );
  }, []);

  async function handleDelete(e: React.MouseEvent, lawsuit: Lawsuit) {
    e.preventDefault();
    e.stopPropagation();

    const confirmed = window.confirm(
      `Deseja excluir o processo "${lawsuit.title}" (${lawsuit.cnjNumber})? Esta ação não pode ser desfeita.`,
    );
    if (!confirmed) return;

    setDeletingId(lawsuit._id);
    try {
      await apiFetch(`/office/lawsuits/${lawsuit._id}`, { method: "DELETE" });
      setLawsuits((prev) => prev.filter((item) => item._id !== lawsuit._id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro ao excluir processo.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Processos Monitorados
        </h1>
        <Link
          href="/escritorio/processos/novo"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg"
        >
          <Plus className="w-4 h-4" />
          Cadastrar Processo
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lawsuits.map((l) => (
          <Link
            key={l._id}
            href={`/escritorio/processos/${l._id}`}
            className="bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-5 space-y-2 transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {l.tribunal}
              </span>
              <div className="flex items-center gap-2">
                <StatusBadge status={l.status} />
                <button
                  type="button"
                  onClick={(e) => handleDelete(e, l)}
                  disabled={deletingId === l._id}
                  title="Excluir processo"
                  aria-label={`Excluir processo ${l.title}`}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h2 className="font-semibold text-slate-900">{l.title}</h2>
            <p className="text-xs font-mono text-slate-500">{l.cnjNumber}</p>
            <p className="text-xs text-slate-600 pt-1">
              Cliente:{" "}
              <strong>
                {typeof l.clientId === "object" ? l.clientId.name : ""}
              </strong>
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
