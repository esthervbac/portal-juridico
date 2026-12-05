"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Building2 } from "lucide-react";
import { apiFetch } from "@/services/api";
import { Lawsuit } from "@/types/portal";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function ClientLawsuitsPage() {
  const [lawsuits, setLawsuits] = useState<Lawsuit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ lawsuits: Lawsuit[] }>("/client/lawsuits")
      .then((res) => setLawsuits(res.lawsuits))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Meus Processos
        </h1>
        <p className="text-sm text-slate-500">
          Clique sobre um processo para ver as atualizações do escritório e a
          linha do tempo.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Carregando processos...</p>
      ) : lawsuits.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          Nenhum processo vinculado ao seu cadastro no momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lawsuits.map((item) => (
            <Link
              key={item._id}
              href={`/cliente/processos/${item._id}`}
              className="group bg-white border border-slate-200 hover:border-slate-400 rounded-xl p-5 shadow-xs transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {item.tribunal}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <h2 className="font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
                  {item.title}
                </h2>
                <p className="text-xs font-mono text-slate-500">
                  {item.cnjNumber}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5 truncate">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {item.court || "Vara não informada"}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
