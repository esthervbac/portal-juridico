import { MessageSquareQuote, Clock } from "lucide-react";
import { LawyerNote, Movement } from "@/types/portal";

export function LawsuitTimeline({
  notes,
  movements,
}: {
  notes: LawyerNote[];
  movements: Movement[];
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Coluna de Notas Explicativas do Escritório */}
      <section className="lg:col-span-5 space-y-4">
        <div className="flex items-center gap-2 text-slate-900 font-semibold">
          <MessageSquareQuote className="w-5 h-5 text-amber-600" />
          <h2>Atualizações do Escritório</h2>
        </div>

        {notes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-5 text-sm text-slate-500">
            Nenhuma nota explicativa publicada ainda para este processo.
          </div>
        ) : (
          notes.map((note) => (
            <article
              key={note._id}
              className="bg-amber-50/70 border-l-4 border-amber-500 rounded-r-xl p-4 shadow-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-900 text-sm">
                  {note.title}
                </h3>
                <span className="text-xs text-slate-500 shrink-0">
                  {new Date(note.createdAt).toLocaleDateString("pt-BR")}
                </span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {note.content}
              </p>
            </article>
          ))
        )}
      </section>

      {/* Coluna de Movimentações Oficiais (Tribunal / DataJud) */}
      <section className="lg:col-span-7 space-y-4">
        <div className="flex items-center gap-2 text-slate-900 font-semibold">
          <Clock className="w-5 h-5 text-slate-700" />
          <h2>Movimentações Oficiais no Tribunal</h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
          {movements.length === 0 ? (
            <p className="text-sm text-slate-500">
              Nenhuma movimentação sincronizada até o momento.
            </p>
          ) : (
            <ol className="relative border-l-2 border-slate-200 ml-2 space-y-6">
              {movements.map((mov, index) => (
                <li key={index} className="ml-5">
                  <span
                    className={`absolute -left-2.25 w-4 h-4 rounded-full border-2 border-white ${
                      index === 0 ? "bg-amber-500" : "bg-slate-400"
                    }`}
                  />
                  <time className="block text-xs font-medium text-slate-500 mb-0.5">
                    {new Date(mov.occurredAt).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                  <p className="text-sm font-medium text-slate-800">
                    {mov.description}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}
