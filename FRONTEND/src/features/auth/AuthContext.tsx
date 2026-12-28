
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import api from "../../services/api";
import {
  loginUser as loginRequest,
  type User,
} from "../../services/authService";
import { tokenStorage } from "../../services/tokenStorage";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        let accessToken = tokenStorage.getAccessToken();

        // If no access token exists, try restoring the session
        // using the HttpOnly refresh cookie.
        if (!accessToken) {
  const refreshResponse = await api.post("/auth/refresh", {});

  const newAccessToken: string =
    refreshResponse.data.data.accessToken;

  if (!newAccessToken) {
    throw new Error("Failed to restore authentication session");
  }

  accessToken = newAccessToken;

  tokenStorage.setAccessToken(newAccessToken);
}

        const response = await api.get("/auth/me");

        setUser(response.data.data.user);
      } catch (error) {
        tokenStorage.clearTokens();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await loginRequest({ email, password });

    tokenStorage.setAccessToken(data.accessToken);

    setUser(data.user);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout", {});
    } finally {
      tokenStorage.clearTokens();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
