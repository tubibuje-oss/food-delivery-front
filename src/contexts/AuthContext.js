"use client";

import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(undefined);

const getUserIdFromToken = (token) => {
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload?._id || payload?.id || null;
  } catch (err) {
    console.error("Failed to decode token:", err);
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          return JSON.parse(storedUser);
        } catch (err) {
          console.error("Failed to parse user from localStorage:", err);
        }
      }
    }
    return null;
  });
  const [token, setToken] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("token");
    }
    return null;
  });
  const [loading, setLoading] = useState(true);
  const userId = user?._id || user?.id || getUserIdFromToken(token);

  useEffect(() => {
    const syncFromStorage = () => {
      try {
        const storedUser = localStorage.getItem("user");
        const storedToken = localStorage.getItem("token");

        setUser(storedUser ? JSON.parse(storedUser) : null);
        setToken(storedToken || null);
      } catch (err) {
        console.error("Failed to sync auth from localStorage:", err);
      }
    };

    window.addEventListener("storage", syncFromStorage);
    window.addEventListener("auth-changed", syncFromStorage);

    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener("auth-changed", syncFromStorage);
    };
  }, []);

  useEffect(() => {
    const syncUser = async () => {
      if (!token || !userId) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/users/${userId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          throw new Error("Failed to sync user");
        }

        const latestUser = await res.json();
        setUser(latestUser);
        localStorage.setItem("user", JSON.stringify(latestUser));
      } catch (err) {
        console.error("Failed to sync auth user:", err);
      } finally {
        setLoading(false);
      }
    };

    syncUser();
  }, [token, userId]);

  // User нэвтрэх
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken || null);

    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData));
    } else {
      localStorage.removeItem("user");
    }

    if (authToken) {
      localStorage.setItem("token", authToken);
    } else {
      localStorage.removeItem("token");
    }

    window.dispatchEvent(new Event("auth-changed"));
  };

  // User гарах
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-changed"));
  };

  // User мэдээлэл шинэчлэх
  const updateUser = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    window.dispatchEvent(new Event("auth-changed"));
  };

  // User нэвтэрсэн эсэхийг шалгах
  const isAuthenticated = () => {
    return user !== null;
  };

  // User ID авах
  const getUserId = () => {
    return user?._id || user?.id || null;
  };

  // Admin эрхтэй эсэхийг шалгах
  const isAdmin = () => {
    return user?.role === "admin";
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated,
    getUserId,
    isAdmin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook: Auth context ашиглах
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
