import { AppointmentStatus } from '../types/AppointmentStatus';
import { User } from './User';
import { CollectionPoint } from './CollectionPoint';
import { Pagination } from './Pagination';
import { WasteType } from '../types/WasteType';

export interface Appointment {
  _id: string;
  provider: User;
  consumer: User | null;
  collectionPoint: CollectionPoint;
  wasteType: WasteType;
  estimatedWeightKg: number;
  actualWeightKg?: number;
  date: string;
  status: AppointmentStatus;
  done: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentResponse {
  appointments: Appointment[];
  pagination: Pagination;
}