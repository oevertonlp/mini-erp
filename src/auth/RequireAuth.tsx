import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";
import { LoadingSpinner } from "@/components/LoadingSpinner";

export function RequireAuth() {
  const { session, usuario, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner label="Verificando sessão..." />;
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!usuario) {
    return <Navigate to="/completar-cadastro" replace />;
  }

  return <Outlet />;
}
