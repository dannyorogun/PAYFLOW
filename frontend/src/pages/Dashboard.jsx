import React, { useEffect, useState } from "react";
import api from "../api/axios";
import Sidebar from "../components/SideBar";

function Dashboard({ user, setUser }) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");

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

  useEffect(() => {
    fetchDashboard();
  }, []);

  useEffect(() => {
  if (!dashboard) return;

  const ratePerSecond =
    dashboard.monthly_salary / (30 * 24 * 60 * 60);

  const interval = setInterval(() => {
    setDashboard(prev => ({
      ...prev,
      earned: +(prev.earned + ratePerSecond).toFixed(2),
      available: +(
        prev.available + ratePerSecond
      ).toFixed(2),
    }));
  }, 1000);


  return () => clearInterval(interval);
}, [dashboard]);

  const handleWithdraw = async (e) => {
    e.preventDefault();
    if (!withdrawalAmount || withdrawalAmount <= 0) return alert("Enter a valid amount");
    if (withdrawalAmount > dashboard.available) return alert("Cannot withdraw more than available balance");

    try {
      await api.post("/payroll/request/", { amount: parseFloat(withdrawalAmount) });
      alert("Payout request submitted!");
      setWithdrawalAmount("");
      fetchDashboard();
    } catch (err) {
      console.error(err);
      alert("Failed to submit payout request");
    }
  };

  if (loading) return <p className="p-6 text-xl">Loading...</p>;
  if (!dashboard) return <p className="p-6 text-red-500">Error loading dashboard.</p>;

  return (
    <div className="flex min-h-screen">
      <Sidebar user={user} setUser={setUser} />

      <div className="flex-1 p-8 bg-gray-100">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

        {/* Salary Info Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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

        {/* Withdraw Salary Form */}
        <div className="bg-white p-6 rounded shadow mb-8 max-w-md">
          <h2 className="text-2xl font-semibold mb-4">Withdraw Salary</h2>
          <form onSubmit={handleWithdraw} className="flex flex-col gap-4">
            <input
              type="number"
              placeholder="Enter amount"
              value={withdrawalAmount}
              onChange={(e) => setWithdrawalAmount(e.target.value)}
              className="p-2 border rounded"
              min="1"
              max={dashboard.available}
              required
            />
            <button
              type="submit"
              className="bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
            >
              Request Withdrawal
            </button>
          </form>
        </div>

        {/* Recent Payout Requests */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Recent Payout Requests</h2>
          {dashboard.recent_requests.length === 0 ? (
            <p>No recent requests.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white shadow rounded">
                <thead>
                  <tr className="text-left bg-gray-200">
                    <th className="py-2 px-4 border-b">Amount</th>
                    <th className="py-2 px-4 border-b">Status</th>
                    <th className="py-2 px-4 border-b">Requested At</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.recent_requests.map((req) => (
                    <tr key={req.id} className="text-center">
                      <td className="py-2 px-4 border-b">${req.amount}</td>
                      <td className="py-2 px-4 border-b capitalize">{req.status}</td>
                      <td className="py-2 px-4 border-b">
                        {new Date(req.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;