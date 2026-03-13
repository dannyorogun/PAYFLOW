import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, user, allowedRoles }) => {
  // If user is not logged in, redirect to login
  if (!user) return <Navigate to="/login" replace />;

  // If allowedRoles is provided, check if user role matches
  if (allowedRoles && !allowedRoles.includes(user.is_employee ? "employee" : "admin")) {
    return <Navigate to="/" replace />; // redirect unauthorized access
  }

  return children;
};

export default ProtectedRoute;