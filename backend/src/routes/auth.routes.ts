import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { authenticate } from "../middlewares/auth";

const router = Router();

router.post("/login", async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      res.status(400).json({ message: "Informe e-mail/CPF e senha." });
      return;
    }

    const cleanIdentifier = identifier.trim();
    const numericCpf = cleanIdentifier.replace(/\D/g, "");

    const user = await User.findOne({
      $or: [
        { email: cleanIdentifier.toLowerCase() },
        ...(numericCpf ? [{ cpf: numericCpf }] : []),
      ],
    }).select("+passwordHash");

    if (!user) {
      res.status(401).json({ message: "Credenciais inválidas." });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ message: "Credenciais inválidas." });
      return;
    }

    const token = jwt.sign(
      { userId: user._id.toString(), role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" },
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Erro no login:", error);
    res.status(500).json({ message: "Erro interno ao autenticar." });
  }
});

router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "Usuário não encontrado." });
      return;
    }
    res.json({ user });
  } catch {
    res.status(500).json({ message: "Erro ao buscar perfil." });
  }
});

export default router;
