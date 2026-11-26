import { useState, useEffect, createContext, useContext } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "../utils/models/User";
import {
  decodeToken,
  isTokenExpired,
  DecodedToken,
} from "../utils/auth/jwtUtils";
import { API_BASE_URL as baseUrl } from "../utils/config/apiConfig";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  getUserFromToken: (token: string) => Promise<User>;
  refreshUserData: () => Promise<void>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const getUserFromToken = async (token: string): Promise<User> => {
    try {
      if (isTokenExpired(token)) {
        throw new Error("Token expirado");
      }

      const decodedToken = decodeToken(token);
      const userId = decodedToken.id;

      const response = await fetch(
        `${baseUrl}/users/${userId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Erro ao buscar usuário");
      }

      const userData: User = await response.json();
      return userData;
    } catch (error) {
      console.error("Erro ao obter usuário do token:", error);
      throw error;
    }
  };

  const refreshUserData = async (): Promise<void> => {
    if (!token) return;

    try {
      const userData = await getUserFromToken(token);
      setUser(userData);
      await AsyncStorage.setItem("user", JSON.stringify(userData));
    } catch (error) {
      console.error("Erro ao atualizar dados do usuário:", error);
      await logout();
    }
  };

  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const savedToken = await AsyncStorage.getItem("token");
        const savedUser = await AsyncStorage.getItem("user");

        if (savedToken) {
          if (!isTokenExpired(savedToken)) {
            setTokenState(savedToken);

            if (savedUser) {
              setUser(JSON.parse(savedUser));
            } else {
              try {
                const userData = await getUserFromToken(savedToken);
                setUser(userData);
                await AsyncStorage.setItem("user", JSON.stringify(userData));
              } catch (error) {
                console.error("Erro ao carregar usuário do token:", error);
                await AsyncStorage.removeItem("token");
              }
            }
          } else {
            await AsyncStorage.removeItem("token");
            await AsyncStorage.removeItem("user");
          }
        }
      } catch (err) {
        console.error("Erro ao carregar dados de autenticação", err);
      } finally {
        setLoading(false);
      }
    };

    loadAuthData();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${baseUrl}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      console.log(email, password);
      console.log("Login response:", response);

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Credenciais inválidas");
      }

      const data = await response.json();
      const { token: newToken, user: userData } = data;

      setTokenState(newToken);
      setUser(userData);

      await AsyncStorage.setItem("token", newToken);
      await AsyncStorage.setItem("user", JSON.stringify(userData));
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    setTokenState(null);
    await AsyncStorage.removeItem("token");
    await AsyncStorage.removeItem("user");
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    getUserFromToken,
    refreshUserData,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
