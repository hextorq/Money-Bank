import { Navigate } from "react-router-dom";
import { getToken } from "../api/auth";

function ProtectedRoute({ children }) {
  return getToken() ? children : <Navigate to="/signin" replace />;
}

export default ProtectedRoute;
