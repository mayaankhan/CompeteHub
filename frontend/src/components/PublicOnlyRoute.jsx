import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { ROLE_HOME } from "../config/constants";

export default function PublicOnlyRoute() {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return <Outlet />;
}
