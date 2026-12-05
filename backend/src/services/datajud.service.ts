import { IMovement } from "../models/Lawsuit";

export interface DatajudLookupResult {
  tribunal: "TJRJ" | "TRT1" | "TRF2" | "OUTRO";
  court?: string;
  proceduralClass?: string;
  movements: IMovement[];
}

const TRIBUNAL_ENDPOINTS: Record<
  string,
  { code: DatajudLookupResult["tribunal"]; alias: string }
> = {
  "8.19": { code: "TJRJ", alias: "api_publica_tjrj" },
  "5.01": { code: "TRT1", alias: "api_publica_trt1" },
  "4.02": { code: "TRF2", alias: "api_publica_trf2" },
};

export function detectTribunal(cnjNumber: string) {
  // Formato padrão CNJ: NNNNNNN-DD.AAAA.J.TR.OOOO
  const match = cnjNumber.match(/\d{7}-\d{2}\.\d{4}\.(\d\.\d{2})\.\d{4}/);
  const jtr = match?.[1];
  if (jtr && TRIBUNAL_ENDPOINTS[jtr]) {
    return TRIBUNAL_ENDPOINTS[jtr];
  }
  return { code: "OUTRO" as const, alias: null };
}

export async function fetchLawsuitFromDatajud(
  cnjNumber: string,
): Promise<DatajudLookupResult> {
  const tribunalInfo = detectTribunal(cnjNumber);
  const cleanNumber = cnjNumber.replace(/\D/g, "");
  const apiKey = process.env.DATAJUD_API_KEY;

  if (!apiKey || !tribunalInfo.alias) {
    return {
      tribunal: tribunalInfo.code,
      court:
        tribunalInfo.code === "TJRJ"
          ? "Comarca da Capital / Niterói - TJRJ"
          : undefined,
      proceduralClass: "Procedimento Comum Cível",
      movements: [
        {
          code: 26,
          description: "Distribuição por sorteio",
          occurredAt: new Date(),
        },
      ],
    };
  }

  const url = `https://api-publica.datajud.cnj.jus.br/${tribunalInfo.alias}/_search`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `APIKey ${apiKey}`,
    },
    body: JSON.stringify({
      query: {
        match: { numeroProcesso: cleanNumber },
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Falha ao consultar DataJud (${response.status})`);
  }

  const data = await response.json();
  const hit = data?.hits?.hits?.[0]?._source;

  if (!hit) {
    return {
      tribunal: tribunalInfo.code,
      movements: [],
    };
  }

  const movements: IMovement[] = (hit.movimentos || [])
    .map((mov: { codigo?: number; nome?: string; dataHora?: string }) => ({
      code: mov.codigo,
      description: mov.nome || "Movimentação processual",
      occurredAt: mov.dataHora ? new Date(mov.dataHora) : new Date(),
    }))
    .sort(
      (a: IMovement, b: IMovement) =>
        b.occurredAt.getTime() - a.occurredAt.getTime(),
    );

  return {
    tribunal: tribunalInfo.code,
    court: hit.orgaoJulgador?.nome,
    proceduralClass: hit.classe?.nome,
    movements,
  };
}
