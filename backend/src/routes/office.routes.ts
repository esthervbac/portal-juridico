import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { Lawsuit } from "../models/Lawsuit";
import { LawyerNote } from "../models/LawyerNote";
import { authenticate, requireAdmin } from "../middlewares/auth";
import { fetchLawsuitFromDatajud } from "../services/datajud.service";

const router = Router();
router.use(authenticate, requireAdmin);

// Estatísticas do Dashboard
router.get("/stats", async (_req, res) => {
  try {
    const [totalClients, totalLawsuits, activeLawsuits, recentLawsuits] =
      await Promise.all([
        User.countDocuments({ role: "CLIENT" }),
        Lawsuit.countDocuments(),
        Lawsuit.countDocuments({ status: "ATIVO" }),
        Lawsuit.find()
          .populate("clientId", "name cpf")
          .sort({ updatedAt: -1 })
          .limit(5),
      ]);

    res.json({ totalClients, totalLawsuits, activeLawsuits, recentLawsuits });
  } catch {
    res.status(500).json({ message: "Erro ao carregar estatísticas." });
  }
});

// Listar Clientes
router.get("/clients", async (req, res) => {
  try {
    const search = (req.query.search as string)?.trim();
    const filter: Record<string, unknown> = { role: "CLIENT" };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { cpf: { $regex: search.replace(/\D/g, ""), $options: "i" } },
      ];
    }

    const clients = await User.find(filter).sort({ createdAt: -1 });
    res.json({ clients });
  } catch {
    res.status(500).json({ message: "Erro ao listar clientes." });
  }
});

// Cadastrar Cliente
router.post("/clients", async (req, res) => {
  try {
    const { name, email, cpf, phone, password } = req.body;
    if (!name || !email || !cpf || !password) {
      res.status(400).json({
        message: "Nome, e-mail, CPF e senha inicial são obrigatórios.",
      });
      return;
    }

    const cleanCpf = cpf.replace(/\D/g, "");
    const exists = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { cpf: cleanCpf }],
    });
    if (exists) {
      res
        .status(409)
        .json({ message: "Já existe um usuário com este e-mail ou CPF." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const client = await User.create({
      name,
      email,
      cpf: cleanCpf,
      phone,
      passwordHash,
      role: "CLIENT",
    });

    res.status(201).json({
      client: {
        id: client._id,
        name: client.name,
        email: client.email,
        cpf: client.cpf,
        phone: client.phone,
      },
    });
  } catch {
    res.status(500).json({ message: "Erro ao cadastrar cliente." });
  }
});

// Listar Processos do Escritório
router.get("/lawsuits", async (_req, res) => {
  try {
    const lawsuits = await Lawsuit.find()
      .populate("clientId", "name email cpf")
      .sort({ updatedAt: -1 });
    res.json({ lawsuits });
  } catch {
    res.status(500).json({ message: "Erro ao listar processos." });
  }
});

// Cadastrar Processo e Vincular a Cliente
router.post("/lawsuits", async (req, res) => {
  try {
    const { cnjNumber, title, clientId, court, initialNote } = req.body;
    if (!cnjNumber || !title || !clientId) {
      res
        .status(400)
        .json({ message: "Número CNJ, título e cliente são obrigatórios." });
      return;
    }

    const existing = await Lawsuit.findOne({ cnjNumber: cnjNumber.trim() });
    if (existing) {
      res
        .status(409)
        .json({ message: "Este número de processo já está cadastrado." });
      return;
    }

    const datajudData = await fetchLawsuitFromDatajud(cnjNumber.trim());

    const lawsuit = await Lawsuit.create({
      cnjNumber: cnjNumber.trim(),
      tribunal: datajudData.tribunal,
      title,
      court: court || datajudData.court,
      proceduralClass: datajudData.proceduralClass,
      clientId,
      movements: datajudData.movements,
      lastSyncedAt: new Date(),
    });

    if (initialNote?.trim()) {
      await LawyerNote.create({
        lawsuitId: lawsuit._id,
        authorId: req.user!.userId,
        title: "Resumo Inicial do Escritório",
        content: initialNote.trim(),
      });
    }

    res.status(201).json({ lawsuit });
  } catch (error) {
    console.error("Erro ao cadastrar processo:", error);
    res.status(500).json({ message: "Erro ao cadastrar processo." });
  }
});

// Detalhes do Processo (visão Admin)
router.get("/lawsuits/:id", async (req, res) => {
  try {
    const lawsuit = await Lawsuit.findById(req.params.id).populate(
      "clientId",
      "name email cpf phone",
    );
    if (!lawsuit) {
      res.status(404).json({ message: "Processo não encontrado." });
      return;
    }
    const notes = await LawyerNote.find({ lawsuitId: lawsuit._id })
      .populate("authorId", "name")
      .sort({ createdAt: -1 });

    res.json({ lawsuit, notes });
  } catch {
    res.status(500).json({ message: "Erro ao buscar detalhes do processo." });
  }
});

// Adicionar Nota Explicativa do Advogado
router.post("/lawsuits/:id/notes", async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      res
        .status(400)
        .json({ message: "Título e conteúdo da nota são obrigatórios." });
      return;
    }

    const note = await LawyerNote.create({
      lawsuitId: req.params.id,
      authorId: req.user!.userId,
      title,
      content,
    });

    res.status(201).json({ note });
  } catch {
    res.status(500).json({ message: "Erro ao salvar nota." });
  }
});

// Sincronizar Movimentações com o DataJud
router.post("/lawsuits/:id/sync", async (req, res) => {
  try {
    const lawsuit = await Lawsuit.findById(req.params.id);
    if (!lawsuit) {
      res.status(404).json({ message: "Processo não encontrado." });
      return;
    }

    const datajudData = await fetchLawsuitFromDatajud(lawsuit.cnjNumber);
    if (datajudData.movements.length > 0) {
      lawsuit.movements = datajudData.movements;
    }
    if (datajudData.court && !lawsuit.court) {
      lawsuit.court = datajudData.court;
    }
    lawsuit.lastSyncedAt = new Date();
    await lawsuit.save();

    res.json({ lawsuit });
  } catch {
    res.status(500).json({ message: "Erro ao sincronizar com o DataJud." });
  }
});

// Excluir Processo e suas notas vinculadas
router.delete("/lawsuits/:id", async (req, res) => {
  try {
    const lawsuit = await Lawsuit.findById(req.params.id);
    if (!lawsuit) {
      res.status(404).json({ message: "Processo não encontrado." });
      return;
    }

    await LawyerNote.deleteMany({ lawsuitId: lawsuit._id });
    await lawsuit.deleteOne();

    res.json({ message: "Processo excluído com sucesso." });
  } catch {
    res.status(500).json({ message: "Erro ao excluir processo." });
  }
});

// Excluir Cliente (e em cascata seus processos e notas)
router.delete("/clients/:id", async (req, res) => {
  try {
    const client = await User.findOne({ _id: req.params.id, role: "CLIENT" });
    if (!client) {
      res.status(404).json({ message: "Cliente não encontrado." });
      return;
    }

    const clientLawsuits = await Lawsuit.find({ clientId: client._id }).select(
      "_id",
    );
    const lawsuitIds = clientLawsuits.map((l) => l._id);

    if (lawsuitIds.length > 0) {
      await LawyerNote.deleteMany({ lawsuitId: { $in: lawsuitIds } });
      await Lawsuit.deleteMany({ clientId: client._id });
    }

    await client.deleteOne();

    res.json({
      message: "Cliente e processos vinculados excluídos com sucesso.",
    });
  } catch {
    res.status(500).json({ message: "Erro ao excluir cliente." });
  }
});

export default router;
