import { Request, Response } from "express";
import mongoose from "mongoose";
import { TelemetryPoint } from "../models/Telemetry";

interface IncomingPoint {
  lat: number;
  lng: number;
  speed?: number | null;
  accuracy?: number | null;
  heading?: number | null;
  deviceId?: string;
  capturedAt: number | string;
}

function isValidPoint(point: any): point is IncomingPoint {
  return (
    point &&
    typeof point.lat === "number" &&
    typeof point.lng === "number" &&
    !!point.capturedAt
  );
}

function toDocument(userId: string, point: IncomingPoint) {
  return {
    device: userId,
    deviceId: point.deviceId ?? "desconhecido",
    lat: point.lat,
    lng: point.lng,
    speed: point.speed ?? null,
    accuracy: point.accuracy ?? null,
    heading: point.heading ?? null,
    capturedAt: new Date(point.capturedAt),
  };
}

/** RF03: um ponto, enviado em tempo real pelo app mobile. */
export const createTelemetryPoint = async (req: Request, res: Response) => {
  try {
    if (!isValidPoint(req.body)) {
      return res
        .status(400)
        .json({ message: "lat, lng e capturedAt são obrigatórios" });
    }

    const saved = await TelemetryPoint.create(
      toDocument(req.user._id, req.body)
    );
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: "Erro ao registrar ponto de telemetria" });
  }
};

/** RF04: sincronização em lote do buffer offline do app mobile. */
export const createTelemetryBatch = async (req: Request, res: Response) => {
  try {
    const { points } = req.body;

    if (!Array.isArray(points) || points.length === 0) {
      return res
        .status(400)
        .json({ message: "points deve ser um array não vazio" });
    }

    if (!points.every(isValidPoint)) {
      return res
        .status(400)
        .json({ message: "Todos os pontos precisam de lat, lng e capturedAt" });
    }

    const docs = points.map((p: IncomingPoint) => toDocument(req.user._id, p));
    const saved = await TelemetryPoint.insertMany(docs);
    res.status(201).json({ inserted: saved.length });
  } catch (error) {
    res.status(500).json({ message: "Erro ao sincronizar lote de telemetria" });
  }
};

/** Perfis que podem consultar a telemetria de qualquer dispositivo (os demais veem só a própria). */
const canSeeAll = (req: Request) =>
  ["ADMIN", "COLETOR"].includes(req.user?.role);

/**
 * RF06/RF07: histórico de posições para exibir no mapa/replay.
 * O parâmetro :deviceId aceita tanto o ID do usuário (campo `device`) quanto o ID de
 * instalação do aplicativo (campo `deviceId`). Query opcional: limit, from, to (datas ISO).
 */
export const getTelemetryByDevice = async (req: Request, res: Response) => {
  try {
    const { deviceId } = req.params;
    const { limit = 200, from, to } = req.query;

    const ids: any[] = [{ deviceId }];
    if (mongoose.isValidObjectId(deviceId)) ids.push({ device: deviceId });

    const filter: any = { $or: ids };
    if (!canSeeAll(req)) filter.device = req.user._id;
    if (from || to) {
      filter.capturedAt = {};
      if (from) filter.capturedAt.$gte = new Date(String(from));
      if (to) filter.capturedAt.$lte = new Date(String(to));
    }

    const max = Math.min(Math.max(+limit || 200, 1), 20000);
    const points = await TelemetryPoint.find(filter)
      .sort({ capturedAt: -1 })
      .limit(max);

    res.json({ points });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erro ao buscar telemetria do dispositivo" });
  }
};

/** Lista os dispositivos que já enviaram telemetria, para o painel web escolher qual exibir. */
export const listTelemetryDevices = async (req: Request, res: Response) => {
  try {
    const match: any = canSeeAll(req) ? {} : { device: req.user._id };

    const rows = await TelemetryPoint.aggregate([
      { $match: match },
      {
        $group: {
          _id: { device: "$device", deviceId: "$deviceId" },
          count: { $sum: 1 },
          firstAt: { $min: "$capturedAt" },
          lastAt: { $max: "$capturedAt" },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id.device",
          foreignField: "_id",
          as: "user",
        },
      },
      { $sort: { lastAt: -1 } },
    ]);

    const devices = rows.map((r: any) => ({
      userId: r._id.device,
      deviceId: r._id.deviceId,
      userName: r.user?.[0]?.name ?? null,
      userEmail: r.user?.[0]?.email ?? null,
      count: r.count,
      firstAt: r.firstAt,
      lastAt: r.lastAt,
    }));

    res.json({ devices });
  } catch (error) {
    res.status(500).json({ message: "Erro ao listar dispositivos de telemetria" });
  }
};
