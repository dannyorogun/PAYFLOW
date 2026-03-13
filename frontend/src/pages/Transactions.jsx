import React, { useEffect, useState } from "react";
import api from "../api/axios";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/payroll/dashboard/");
        setDashboard(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (!dashboard) return <p>Error loading dashboard.</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Monthly Salary</h2>
          <p className="text-2xl mt-2">${dashboard.monthly_salary}</p>
        </div>
        <div className="bg-green-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Earned</h2>
          <p className="text-2xl mt-2">${dashboard.earned}</p>
        </div>
        <div className="bg-red-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Withdrawn</h2>
          <p className="text-2xl mt-2">${dashboard.withdrawn}</p>
        </div>
        <div className="bg-yellow-500 text-white p-6 rounded shadow">
          <h2 className="text-xl font-semibold">Available</h2>
          <p className="text-2xl mt-2">${dashboard.available}</p>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-semibold mb-4">Recent Payout Requests</h2>
        {dashboard.recent_requests.length === 0 ? (
          <p>No recent requests.</p>
        ) : (
          <table className="min-w-full bg-white shadow rounded">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">Amount</th>
                <th className="py-2 px-4 border-b">Status</th>
                <th className="py-2 px-4 border-b">Requested At</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recent_requests.map((req) => (
                <tr key={req.id} className="text-center">
                  <td className="py-2 px-4 border-b">${req.amount}</td>
                  <td className="py-2 px-4 border-b">{req.status}</td>
                  <td className="py-2 px-4 border-b">
                    {new Date(req.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;