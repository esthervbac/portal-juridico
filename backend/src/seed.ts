import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db";
import { User } from "./models/User";
import { Lawsuit } from "./models/Lawsuit";
import { LawyerNote } from "./models/LawyerNote";

async function runSeed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Lawsuit.deleteMany({}),
    LawyerNote.deleteMany({}),
  ]);

  const adminPassword = await bcrypt.hash("admin123", 10);
  const clientPassword = await bcrypt.hash("cliente123", 10);

  const admin = await User.create({
    name: "Dra. Esther Valentim",
    email: "admin@escritorio.com.br",
    cpf: "11122233344",
    passwordHash: adminPassword,
    role: "ADMIN",
  });

  const client = await User.create({
    name: "Carlos Eduardo Silva",
    email: "cliente@exemplo.com.br",
    cpf: "55566677788",
    phone: "(21) 99999-0000",
    passwordHash: clientPassword,
    role: "CLIENT",
  });

  const lawsuit = await Lawsuit.create({
    cnjNumber: "0012345-67.2026.8.19.0002",
    tribunal: "TJRJ",
    title: "Ação de Obrigação de Fazer c/c Indenização",
    court: "3ª Vara Cível da Comarca de Niterói",
    proceduralClass: "Procedimento Comum Cível",
    status: "ATIVO",
    clientId: client._id,
    lastSyncedAt: new Date(),
    movements: [
      {
        code: 11010,
        description: "Juntada de Petição de Contestação",
        occurredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        code: 122,
        description: "Expedido Mandado de Citação e Intimação",
        occurredAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      },
      {
        code: 26,
        description: "Distribuição por sorteio",
        occurredAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  await LawyerNote.create({
    lawsuitId: lawsuit._id,
    authorId: admin._id,
    title: "A parte contrária apresentou defesa",
    content:
      "A empresa ré protocolou a resposta oficial no processo. Nossa equipe já está analisando os argumentos para apresentar a réplica dentro do prazo legal.",
  });

  console.log("Seed concluído!");
  console.log("Admin: admin@escritorio.com.br / admin123");
  console.log(
    "Cliente: cliente@exemplo.com.br (ou CPF 55566677788) / cliente123",
  );
  process.exit(0);
}

runSeed();
