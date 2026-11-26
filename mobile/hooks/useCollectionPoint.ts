import { useState } from "react";
import {
  CollectionPoint,
  CollectionPointResponse,
} from "@/utils/models/CollectionPoint";
import { getAuthHeaders } from "@/utils/auth/getAuthHeaders";
import { API_BASE_URL as baseUrl } from "@/utils/config/apiConfig";

export interface CreateCollectionPointData {
  name: string;
  owner: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  location: {
    type: "Point";
    coordinates: [number, number];
  };
}

export const useCollectionPoint = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCollectionPoint = async (
    data: CollectionPoint
  ): Promise<CollectionPoint | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/collection-points`, {
        method: "POST",
        headers: {
          ...headers,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao criar ponto");
      }

      const result: CollectionPoint = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getAllCollectionPoints = async (): Promise<
    CollectionPointResponse | undefined
  > => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/collection-points/`, {
        headers,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao buscar pontos");
      }

      const result: CollectionPointResponse = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCollectionPointById = async (
    id: string
  ): Promise<CollectionPoint | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/collection-points/${id}`, {
        headers,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Ponto não encontrado");
      }

      const result: CollectionPoint = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCollectionPointsByUserId = async (
    userId: string
  ): Promise<CollectionPointResponse | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${baseUrl}/collection-points/user/${userId}`,
        { headers }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao buscar pontos do usuário");
      }

      const result: CollectionPointResponse = await response.json();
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
    createCollectionPoint,
    getAllCollectionPoints,
    getCollectionPointById,
    getCollectionPointsByUserId,
  };
};
