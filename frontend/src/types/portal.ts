export type UserRole = "ADMIN" | "CLIENT";

export interface UserProfile {
  id: string;
  _id?: string;
  name: string;
  email: string;
  cpf: string;
  phone?: string;
  role: UserRole;
}

export interface Movement {
  code?: number;
  description: string;
  occurredAt: string;
}

export interface Lawsuit {
  _id: string;
  cnjNumber: string;
  tribunal: "TJRJ" | "TRT1" | "TRF2" | "OUTRO";
  title: string;
  court?: string;
  proceduralClass?: string;
  status: "ATIVO" | "SUSPENSO" | "ARQUIVADO";
  clientId: UserProfile | string;
  movements?: Movement[];
  lastSyncedAt?: string;
  updatedAt: string;
}

export interface LawyerNote {
  _id: string;
  title: string;
  content: string;
  authorId?: { name: string };
  createdAt: string;
}
