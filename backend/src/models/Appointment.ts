import mongoose, { Document, Schema } from 'mongoose';
import { AppointmentStatus } from '../types/AppointmentStatus';
import { WasteType } from '../types/WasteType';

export interface IAppointment extends Document {
  provider: mongoose.Types.ObjectId;
  consumer: mongoose.Types.ObjectId | null;
  collectionPoint: mongoose.Types.ObjectId;
  wasteType: WasteType;
  estimatedWeightKg: number;
  actualWeightKg?: number;
  date: Date;
  status: AppointmentStatus;
  done: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>({
  provider: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  consumer: { type: Schema.Types.ObjectId, ref: 'User' },
  collectionPoint: { type: Schema.Types.ObjectId, ref: 'CollectionPoint', required: true },
  wasteType: { type: String, required: true },
  estimatedWeightKg: { type: Number, required: true },
  actualWeightKg: { type: Number },
  date: { type: Date, required: true },
  status: { 
    type: String, 
    enum: Object.values(AppointmentStatus), 
    default: AppointmentStatus.PENDING 
  },
  done: { type: Boolean, default: false },
}, { timestamps: true });

export const Appointment = mongoose.model<IAppointment>('Appointment', AppointmentSchema);