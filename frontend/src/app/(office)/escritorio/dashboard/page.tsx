"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, FolderOpen, Activity, Plus } from "lucide-react";
import { apiFetch } from "@/services/api";
import { Lawsuit } from "@/types/portal";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface StatsResponse {
  totalClients: number;
  totalLawsuits: number;
  activeLawsuits: number;
  recentLawsuits: Lawsuit[];
}

export default function OfficeDashboardPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);

  useEffect(() => {
    apiFetch<StatsResponse>("/office/stats").then(setStats);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            Painel do Escritório
          </h1>
          <p className="text-sm text-slate-500">
            Visão geral de clientes e processos monitorados no RJ
          </p>
        </div>
        <Link
          href="/escritorio/processos/novo"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Processo
        </Link>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-slate-100 text-slate-700">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              Clientes Cadastrados
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {stats?.totalClients ?? "-"}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-amber-50 text-amber-600">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              Processos Ativos
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {stats?.activeLawsuits ?? "-"}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
            <FolderOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">
              Total de Processos
            </p>
            <p className="text-2xl font-bold text-slate-900">
              {stats?.totalLawsuits ?? "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Processos Recentes */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h2 className="font-semibold text-slate-900">
          Atualizados Recentemente
        </h2>
        <div className="divide-y divide-slate-100">
          {stats?.recentLawsuits.map((lawsuit) => (
            <Link
              key={lawsuit._id}
              href={`/escritorio/processos/${lawsuit._id}`}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 px-2 rounded-lg transition-colors"
            >
              <div>
                <p className="font-medium text-sm text-slate-900">
                  {lawsuit.title}
                </p>
                <p className="text-xs text-slate-500">
                  {lawsuit.cnjNumber} • Cliente:{" "}
                  {typeof lawsuit.clientId === "object"
                    ? lawsuit.clientId.name
                    : ""}
                </p>
              </div>
              <StatusBadge status={lawsuit.status} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
