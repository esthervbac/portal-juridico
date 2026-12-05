export function StatusBadge({
  status,
}: {
  status: "ATIVO" | "SUSPENSO" | "ARQUIVADO";
}) {
  const styles = {
    ATIVO: "bg-emerald-50 text-emerald-700 border-emerald-200",
    SUSPENSO: "bg-amber-50 text-amber-700 border-amber-200",
    ARQUIVADO: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}
    >
      {status}
    </span>
  );
}
