import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute = ({ allowedRoles }) => {
    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("role");

    // If no user ID is found, redirect to login
    if (!userId) {
        return <Navigate to="/login" replace />;
    }

    // If roles are specified, check if user's role is allowed
    if (allowedRoles && !allowedRoles.includes(userRole)) {
        // If logged in but unauthorized, redirect based on role
        if (userRole === "admin") return <Navigate to="/admin/dashboard" replace />;
        return <Navigate to="/student/dashboard" replace />;
    }

    return <Outlet />;
};

export default PrivateRoute;
