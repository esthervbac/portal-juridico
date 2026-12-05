"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { apiFetch } from "@/services/api";
import { Lawsuit } from "@/types/portal";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function OfficeLawsuitsPage() {
  const [lawsuits, setLawsuits] = useState<Lawsuit[]>([]);

  useEffect(() => {
    apiFetch<{ lawsuits: Lawsuit[] }>("/office/lawsuits").then((res) =>
      setLawsuits(res.lawsuits),
    );
  }, []);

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
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {l.tribunal}
              </span>
              <StatusBadge status={l.status} />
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
