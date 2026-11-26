import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User, UserResponse } from "../utils/models/User";
import { UserRole } from "../utils/types/UserRole";
import { API_BASE_URL as baseUrl } from "../utils/config/apiConfig";

export const useUser = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthHeaders = async () => {
    const token = await AsyncStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const createUser = async (
    name: string,
    email: string,
    password: string,
    role: UserRole
  ): Promise<User | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/users`, {
        method: "POST",
        headers,
        body: JSON.stringify({ name, email, password, role }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao criar usuário");
      }

      const result: User = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getAllUsers = async (
    page = 1,
    limit = 10
  ): Promise<UserResponse | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(
        `${baseUrl}/users?page=${page}&limit=${limit}`,
        { headers }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao buscar usuários");
      }

      const result: UserResponse = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getUserById = async (id: string): Promise<User | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/users/${id}`, { headers });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Usuário não encontrado");
      }

      const result: User = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (
    id: string,
    data: Partial<{
      name: string;
      email: string;
      role: UserRole;
      contributionPoints: number;
    }>
  ): Promise<User | undefined> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/users/${id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao atualizar usuário");
      }

      const result: User = await response.json();
      return result;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/users/${id}`, {
        method: "DELETE",
        headers,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao excluir usuário");
      }

      return true;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getUsersRanking = async (): Promise<
    | {
        ranking: User[];
        updatedAt: string;
      }
    | undefined
  > => {
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${baseUrl}/users/ranking`, { headers });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao buscar ranking");
      }

      return await response.json();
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
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getUsersRanking,
  };
};
