import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import WithdrawSalary from "./pages/WithdrawSalary";
import PayoutRequests from "./pages/PayoutRequests";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import ProtectedRoute from "./routes/ProctectedRoute";
import { Navigate } from "react-router-dom";
import { useState } from "react";
import Register from "./pages/Register";
import AdminPayouts from "./pages/AdminPayout";

function App() {
  const [user, setUser] = useState(null);

  return (
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register />} />

        {/* Employee Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user} allowedRoles={["employee"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions"
          element={
            <ProtectedRoute user={user} allowedRoles={["employee"]}>
              <Transactions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/withdraw"
          element={
            <ProtectedRoute user={user} allowedRoles={["employee"]}>
              <WithdrawSalary />
            </ProtectedRoute>
          }
        />
        <Route path="/admin/payouts" element={<AdminPayouts />} />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute user={user} allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payouts"
          element={
            <ProtectedRoute user={user} allowedRoles={["admin"]}>
              <PayoutRequests isAdmin={true} />
            </ProtectedRoute>
          }
        />

        {/* Default / redirect */}
        <Route path="*" element={<Navigate to={user ? (user.is_employee ? "/dashboard" : "/admin/dashboard") : "/login"} replace />} />
      </Routes>
  );
}

export default App;