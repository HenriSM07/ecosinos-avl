import { Request, Response } from "express";
import bcrypt from 'bcrypt';
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { JWT_SECRET } from "../config/jwt";

  export const getAllUsers = async (req: Request, res: Response) => {
    const { page = 1, limit = 10 } = req.query;
    const skip = (+page - 1) * +limit;

    try {
      const users = await User.find()
        .select("-password")
        .skip(skip)
        .limit(+limit)
        .sort({ createdAt: -1 });

      const total = await User.countDocuments();

      res.json({
        users,
        pagination: {
          currentPage: +page,
          totalPages: Math.ceil(total / +limit),
          total,
          hasNext: skip + users.length < total,
          hasPrev: +page > 1,
        },
      });
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar usuários" });
    }
  }

  export const getUserById = async(req: Request, res: Response) => {
    try {
      const user = await User.findById(req.params.id).select("-password");
      if (!user)
        return res.status(404).json({ message: "Usuário não encontrado" });
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar usuário" });
    }
  }

  export const createUser = async (req: Request, res: Response) =>{
    try {
      const { name, email, password, role } = req.body;

      const userExists = await User.findOne({ email });
      if (userExists)
        return res.status(400).json({ message: "Email já cadastrado" });

      const user = new User({ name, email, password, role });
      await user.save();

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        contributionPoints: user.contributionPoints,
      });
    } catch (error: any) {
      res.status(400).json({
        message: "Erro ao criar usuário",
        error: error.message,
      });
    }
  }

  export const login = async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user)
        return res.status(401).json({ message: "Credenciais inválidas" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch)
        return res.status(401).json({ message: "Credenciais inválidas" });

      const token = jwt.sign({ id: user._id }, JWT_SECRET, {
        expiresIn: "1h",
      });

      res.json({
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          contributionPoints: user.contributionPoints,
        },
      });
    } catch (error) {
      res.status(500).json({ message: "Erro no servidor" });
    }
  }

  export const updateUser = async (req: Request, res: Response) =>  {
    try {
      const { id } = req.params;
      const { name, email, role, contributionPoints } = req.body;

      const user = await User.findById(id);
      if (!user)
        return res.status(404).json({ message: "Usuário não encontrado" });

      if (email && email !== user.email) {
        const emailExists = await User.findOne({ email });
        if (emailExists)
          return res.status(400).json({ message: "Email já em uso" });
      }

      user.name = name || user.name;
      user.email = email || user.email;
      user.role = role || user.role;
      if (contributionPoints !== undefined) user.contributionPoints = contributionPoints;

      await user.save();

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        contributionPoints: user.contributionPoints,
      });
    } catch (error) {
      res.status(500).json({ message: "Erro ao atualizar usuário" });
    }
  }

  export const deleteUser = async (req: Request, res: Response) => {
    try {
      const user = await User.findByIdAndDelete(req.params.id);
      if (!user)
        return res.status(404).json({ message: "Usuário não encontrado" });

      res.json({ message: "Usuário excluído com sucesso" });
    } catch (error) {
      res.status(500).json({ message: "Erro ao excluir usuário" });
    }
  }