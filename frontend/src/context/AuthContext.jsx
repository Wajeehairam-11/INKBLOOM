import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem("inkbloom_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        setUser(response.data.user);
      } catch (error) {
        localStorage.removeItem("inkbloom_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);

    const { token, user } = response.data;

    localStorage.setItem("inkbloom_token", token);
    setUser(user);

    return user;
  };

  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    const { token, user } = response.data;

    localStorage.setItem("inkbloom_token", token);
    setUser(user);

    return user;
  };

  const logout = () => {
    localStorage.removeItem("inkbloom_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}