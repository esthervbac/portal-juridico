"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/services/api";
import { UserProfile } from "@/types/portal";

export default function NewLawsuitPage() {
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [form, setForm] = useState({
    cnjNumber: "",
    title: "",
    clientId: "",
    court: "",
    initialNote: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    apiFetch<{ clients: UserProfile[] }>("/office/clients").then((res) =>
      setClients(res.clients),
    );
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiFetch("/office/lawsuits", {
        method: "POST",
        body: JSON.stringify(form),
      });
      router.push("/escritorio/processos");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao cadastrar processo.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Cadastrar Novo Processo
        </h1>
        <p className="text-sm text-slate-500">
          O sistema identifica automaticamente TJRJ (8.19), TRT1 (5.01) e TRF2
          (4.02) pelo número CNJ.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Número do Processo (Padrão CNJ)
          </label>
          <input
            required
            placeholder="0000000-00.2026.8.19.0001"
            value={form.cnjNumber}
            onChange={(e) => setForm({ ...form, cnjNumber: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm font-mono"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Título Amigável para o Cliente
          </label>
          <input
            required
            placeholder="Ex: Ação de Indenização por Danos Morais"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Cliente Vinculado
          </label>
          <select
            required
            value={form.clientId}
            onChange={(e) => setForm({ ...form, clientId: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">Selecione um cliente...</option>
            {clients.map((c) => (
              <option key={c._id || c.id} value={c._id || c.id}>
                {c.name} (CPF: {c.cpf})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Vara / Comarca (opcional — preenchido via DataJud se vazio)
          </label>
          <input
            placeholder="Ex: 2ª Vara Cível da Comarca de Niterói"
            value={form.court}
            onChange={(e) => setForm({ ...form, court: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Nota Explicativa Inicial (opcional)
          </label>
          <textarea
            rows={3}
            placeholder="Explique em linguagem simples em que pé está o processo..."
            value={form.initialNote}
            onChange={(e) => setForm({ ...form, initialNote: e.target.value })}
            className="w-full px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          {loading ? "Consultando DataJud e salvando..." : "Salvar Processo"}
        </button>
      </form>
    </div>
  );
}
