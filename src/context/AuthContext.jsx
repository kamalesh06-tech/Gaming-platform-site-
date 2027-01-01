import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const stored = localStorage.getItem("gaming-platform-users");
      const parsed = stored ? JSON.parse(stored) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("gaming-platform-users", JSON.stringify(registeredUsers));
    } catch {
      // Keep the in-memory list available for the current session.
    }
  }, [registeredUsers]);

  const registerUser = (user) => {
    setRegisteredUsers((current) => [...current, { ...user, id: crypto.randomUUID(), createdAt: new Date().toISOString() }]);
  };

  return <AuthContext.Provider value={{ registeredUsers, registerUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
