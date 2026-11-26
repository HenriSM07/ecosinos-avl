import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appointment, AppointmentResponse } from '../utils/models/Appointment';
import { AppointmentStatus } from '../utils/types/AppointmentStatus';
import { API_BASE_URL as baseUrl } from '../utils/config/apiConfig';

export const useAppointment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthHeaders = async () => {
    const token = await AsyncStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  };

  const createAppointment = async (
    data: {
      provider: string;
      collectionPoint: string;
      wasteType: string;
      estimatedWeightKg: number;
      date: string;
    }
  ): Promise<Appointment | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/appointments`, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Erro ao criar agendamento');
      }

      const result: Appointment = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getAllAppointments = async (
    page = 1,
    limit = 10
  ): Promise<AppointmentResponse | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${baseUrl}/appointments?page=${page}&limit=${limit}`,
        { headers }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Erro ao buscar agendamentos');
      }

      const result: AppointmentResponse = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (
    id: string,
    status: AppointmentStatus,
    actualWeightKg?: number,
    consumerId?: string
  ): Promise<{
    appointment: Appointment;
    pointsAdded?: number;
    message: string;
  } | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/appointments/${id}/status`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status, actualWeightKg, consumerId }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Erro ao atualizar status');
      }

      const result = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createAppointment,
    getAllAppointments,
    updateAppointmentStatus,
  };
};