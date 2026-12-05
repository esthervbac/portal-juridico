import { Router } from "express";
import { Lawsuit } from "../models/Lawsuit";
import { LawyerNote } from "../models/LawyerNote";
import { authenticate } from "../middlewares/auth";

const router = Router();
router.use(authenticate);

// Lista apenas os processos vinculados ao cliente logado
router.get("/lawsuits", async (req, res) => {
  try {
    const lawsuits = await Lawsuit.find({ clientId: req.user!.userId })
      .select("-movements")
      .sort({ updatedAt: -1 });

    res.json({ lawsuits });
  } catch {
    res.status(500).json({ message: "Erro ao carregar seus processos." });
  }
});

// Detalhes + Timeline + Notas do Advogado (com verificação de posse)
router.get("/lawsuits/:id", async (req, res) => {
  try {
    const lawsuit = await Lawsuit.findOne({
      _id: req.params.id,
      clientId: req.user!.userId,
    });

    if (!lawsuit) {
      res.status(404).json({ message: "Processo não encontrado." });
      return;
    }

    const notes = await LawyerNote.find({ lawsuitId: lawsuit._id })
      .populate("authorId", "name")
      .sort({ createdAt: -1 });

    res.json({ lawsuit, notes });
  } catch {
    res
      .status(500)
      .json({ message: "Erro ao carregar andamento do processo." });
  }
});

export default router;
