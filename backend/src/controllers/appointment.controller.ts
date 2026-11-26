import { Request, Response } from "express";
import { Appointment } from "../models/Appointment";
import { User } from "../models/User";

export const createAppointment = async (req: Request, res: Response) => {
  try {
    const { collectionPoint, wasteType, estimatedWeightKg, date } = req.body;

    const appointment = await Appointment.create({
      provider: req.user._id,
      consumer: null,
      collectionPoint,
      wasteType,
      estimatedWeightKg,
      date,
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate("provider", "name email")
      .populate("consumer", "name email")
      .populate("collectionPoint", "name address");

    res.status(201).json(populatedAppointment);
  } catch (error) {
    console.error("Erro ao criar agendamento:", error);
    res.status(500).json({ message: "Erro ao criar agendamento" });
  }
};

export const getAllAppointments = async (req: Request, res: Response) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (+page - 1) * +limit;

  try {
    const appointments = await Appointment.find()
      .populate("provider", "name email")
      .populate("consumer", "name email")
      .populate("collectionPoint", "name address")
      .skip(skip)
      .limit(+limit)
      .sort({ date: -1 });

    const total = await Appointment.countDocuments();

    res.json({
      appointments,
      pagination: {
        currentPage: +page,
        totalPages: Math.ceil(total / +limit),
        total,
        hasNext: skip + appointments.length < total,
        hasPrev: +page > 1,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar agendamentos" });
  }
};

export const updateAppointmentStatus = async (req: Request, res: Response) => {
  try {
    const { status, actualWeightKg, consumerId } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Agendamento não encontrado" });
    }

    let pointsAdded = 0;

    if (status) {
      appointment.status = status;

      if (status === "COMPLETED" || status === "CANCELLED") {
        if (!actualWeightKg) {
          return res.status(400).json({
            message: "Peso real é obrigatório para concluir o agendamento",
          });
        }

        appointment.actualWeightKg = actualWeightKg;
        appointment.done = true;

        if (consumerId) {
          appointment.consumer = consumerId;
        }

        pointsAdded = actualWeightKg * 10;
        await User.findByIdAndUpdate(appointment.provider, {
          $inc: { contributionPoints: pointsAdded },
        });
      }

      if (status === "MATCHED" && consumerId) {
        appointment.consumer = consumerId;
      }
    }

    if (actualWeightKg && status !== "COMPLETED") {
      appointment.actualWeightKg = actualWeightKg;
    }

    await appointment.save();

    const updatedAppointment = await Appointment.findById(req.params.id)
      .populate("provider", "name email contributionPoints")
      .populate("consumer", "name email")
      .populate("collectionPoint", "name address");

    res.json({
      appointment: updatedAppointment,
      pointsAdded: pointsAdded,
      message:
        pointsAdded > 0
          ? `Agendamento concluído! ${pointsAdded} pontos foram adicionados ao provider.`
          : "Agendamento atualizado com sucesso",
    });
  } catch (error) {
    console.error("Erro ao atualizar agendamento:", error);
    res.status(500).json({ message: "Erro ao atualizar agendamento" });
  }
};
