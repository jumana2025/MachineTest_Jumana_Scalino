import { Navigate, useLocation } from "react-router-dom";
import { isAdminSignedIn } from "../../admin/adminAuth";

export default function RequireAdmin({ children }) {
    const location = useLocation();
    return isAdminSignedIn()
        ? children
        : <Navigate to="/admin/login" replace state={{ from: location }} />;
}
