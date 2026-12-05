"use client";

import { useEffect, useState } from "react";
import { UserPlus, Trash2 } from "lucide-react";
import { apiFetch } from "@/services/api";
import { UserProfile } from "@/types/portal";

export default function OfficeClientsPage() {
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    cpf: "",
    phone: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  async function loadClients() {
    const res = await apiFetch<{ clients: UserProfile[] }>("/office/clients");
    setClients(res.clients);
  }

  useEffect(() => {
    let active = true;

    async function fetchClients() {
      const res = await apiFetch<{ clients: UserProfile[] }>("/office/clients");
      if (active) setClients(res.clients);
    }

    void fetchClients();
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback("");
    try {
      await apiFetch("/office/clients", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ name: "", email: "", cpf: "", phone: "", password: "" });
      setFeedback("Cliente cadastrado com sucesso!");
      await loadClients();
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Erro ao cadastrar.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(client: UserProfile) {
    const id = client._id || client.id;
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir o cliente "${client.name}"? Todos os processos e notas vinculados a ele também serão removidos.`,
    );
    if (!confirmed) return;

    setDeletingId(id);
    setFeedback("");
    try {
      await apiFetch(`/office/clients/${id}`, { method: "DELETE" });
      setClients((prev) => prev.filter((item) => (item._id || item.id) !== id));
      setFeedback("Cliente excluído com sucesso.");
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Erro ao excluir cliente.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
        Clientes do Escritório
      </h1>

      {/* Formulário de Novo Cliente */}
      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm">
          <UserPlus className="w-4 h-4 text-amber-600" />
          <h2>Cadastrar Novo Cliente</h2>
        </div>

        {feedback && (
          <p className="text-sm text-amber-700 font-medium">{feedback}</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <input
            required
            placeholder="Nome completo"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            type="email"
            placeholder="E-mail"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            placeholder="CPF (somente números)"
            value={form.cpf}
            onChange={(e) => setForm({ ...form, cpf: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            placeholder="WhatsApp / Telefone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <input
            required
            type="password"
            placeholder="Senha provisória de acesso"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg cursor-pointer"
          >
            {submitting ? "Salvando..." : "Cadastrar Cliente"}
          </button>
        </div>
      </form>

      {/* Lista de Clientes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clients.map((c) => {
          const clientId = c._id || c.id;
          return (
            <div
              key={clientId}
              className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <p className="font-semibold text-slate-900 truncate">
                  {c.name}
                </p>
                <p className="text-xs text-slate-500 truncate">{c.email}</p>
                <p className="text-xs text-slate-500 font-mono">CPF: {c.cpf}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(c)}
                disabled={deletingId === clientId}
                title="Excluir cliente"
                aria-label={`Excluir cliente ${c.name}`}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
