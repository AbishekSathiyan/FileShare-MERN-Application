import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// ✅ Import pages/components
import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import SharedFileView from "./components/SharedFileView";

// ✅ Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (user === undefined) return null; // avoid flicker before context loads
  return user ? children : <Navigate to="/login" replace />;
};

// ✅ Public Route Component
const PublicRoute = ({ children }) => {
  const { user } = useAuth();
  if (user === undefined) return null;
  return !user ? children : <Navigate to="/" replace />;
};

// ✅ All Routes
const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />
      <Route path="/shared/:token" element={<SharedFileView />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
