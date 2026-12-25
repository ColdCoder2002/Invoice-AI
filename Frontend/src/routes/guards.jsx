import { Navigate, Outlet, useLocation } from "react-router-dom";
import { PageSpinner } from "../components/ui/Spinner.jsx";
import { useAuthStore } from "../store/authStore.js";

export const ProtectedRoute = () => {
  const status = useAuthStore((state) => state.status);
  const location = useLocation();

  if (status === "loading") return <PageSpinner />;
  if (status === "out") {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
};

export const PublicRoute = () => {
  const status = useAuthStore((state) => state.status);
  const location = useLocation();

  if (status === "loading") return <PageSpinner />;
  if (status === "in") return <Navigate to={location.state?.from ?? "/"} replace />;
  return <Outlet />;
};
