"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { apiFetch } from "@/services/api";
import { Lawsuit, LawyerNote } from "@/types/portal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LawsuitTimeline } from "@/components/timeline/LawsuitTimeline";

function ClientLawsuitDetailContent() {
  const { id } = useParams<{ id: string }>();
  const [lawsuit, setLawsuit] = useState<Lawsuit | null>(null);
  const [notes, setNotes] = useState<LawyerNote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    apiFetch<{ lawsuit: Lawsuit; notes: LawyerNote[] }>(
      `/client/lawsuits/${id}`,
    )
      .then((res) => {
        setLawsuit(res.lawsuit);
        setNotes(res.notes);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <p className="text-sm text-slate-500">
        Carregando detalhes do processo...
      </p>
    );
  if (!lawsuit)
    return <p className="text-sm text-red-600">Processo não encontrado.</p>;

  return (
    <div className="space-y-6">
      <Link
        href="/cliente/processos"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar para meus processos
      </Link>

      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-900 text-white">
            {lawsuit.tribunal}
          </span>
          <StatusBadge status={lawsuit.status} />
        </div>
        <h1 className="text-lg sm:text-2xl font-bold text-slate-900">
          {lawsuit.title}
        </h1>
        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-xs sm:text-sm text-slate-500">
          <span className="font-mono">{lawsuit.cnjNumber}</span>
          {lawsuit.court && <span>• {lawsuit.court}</span>}
        </div>
      </div>

      <LawsuitTimeline notes={notes} movements={lawsuit.movements || []} />
    </div>
  );
}

export default function ClientLawsuitDetailPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-slate-500">Carregando processo...</p>
      }
    >
      <ClientLawsuitDetailContent />
    </Suspense>
  );
}
