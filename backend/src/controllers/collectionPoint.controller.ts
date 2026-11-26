import { Request, Response } from 'express';
import { CollectionPoint } from '../models/CollectionPoint';
import mongoose from 'mongoose';

export const createCollectionPoint = async (req: Request, res: Response) => {
  try {
    const { name, address, location } = req.body;
    const collectionPoint = await CollectionPoint.create({
      name,
      owner: req.user._id,
      address,
      location,
    });
    res.status(201).json(collectionPoint);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar ponto de coleta' });
  }
};

export const getAllCollectionPoints = async (req: Request, res: Response) => {
  try {
    const collectionPoints = await CollectionPoint.find()
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    res.json({ collectionPoints });
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar pontos de coleta" });
  }
};

export const getCollectionPointById = async (req: Request, res: Response) => {
  try {
    const point = await CollectionPoint.findById(req.params.id)
      .populate('owner', 'name email');
    if (!point) return res.status(404).json({ message: 'Ponto não encontrado' });
    res.json(point);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar ponto' });
  }
};

export const getCollectionPointsByUserId = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'ID de usuário inválido' });
    }

    const { page = 1, limit = 10 } = req.query;
    const skip = (+page - 1) * +limit;

    const collectionPoints = await CollectionPoint.find({ owner: userId })
      .populate('owner', 'name email')
      .skip(skip)
      .limit(+limit)
      .sort({ createdAt: -1 });

    const total = await CollectionPoint.countDocuments({ owner: userId });

    res.json({
      collectionPoints,
      pagination: {
        currentPage: +page,
        totalPages: Math.ceil(total / +limit),
        total,
        hasNext: skip + collectionPoints.length < total,
        hasPrev: +page > 1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar pontos de coleta do usuário' });
  }
};