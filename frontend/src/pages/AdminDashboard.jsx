import React, { useEffect, useState } from "react";
import api from "../api/axios";

const AdminDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await api.get("/payroll/admin/summary/");
        setSummary(response.data);
      } catch (err) {
        console.error("Failed to fetch admin summary:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (!summary) return <p>Error loading summary.</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-blue-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Total Employees</h2>
          <p className="text-2xl mt-2">{summary.total_employees}</p>
        </div>
        <div className="bg-green-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Total Salary</h2>
          <p className="text-2xl mt-2">${summary.total_salary}</p>
        </div>
        <div className="bg-yellow-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Total Approved Payouts</h2>
          <p className="text-2xl mt-2">${summary.total_payouts}</p>
        </div>
        <div className="bg-red-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Pending Payouts</h2>
          <p className="text-2xl mt-2">${summary.pending_payouts}</p>
        </div>
        <div className="bg-purple-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Total Withdrawals</h2>
          <p className="text-2xl mt-2">${summary.total_withdrawals}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;