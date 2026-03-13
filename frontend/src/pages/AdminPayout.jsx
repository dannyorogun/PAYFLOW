import { useEffect, useState } from "react";
import api from "../api/axios";

function AdminPayouts() {
  const [payouts, setPayouts] = useState([]);

  const fetchPayouts = async () => {
    try {
      const res = await api.get("/payroll/admin/payouts/");
      setPayouts(res.data.results);
    } catch (err) {
      console.error("Failed to load payouts", err);
    }
  };

  useEffect(() => {
    fetchPayouts();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/payroll/admin/payouts/${id}/`, { status });
      fetchPayouts(); // refresh list
    } catch (err) {
      console.error("Failed to update payout", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-6">
      <div className="w-full max-w-4xl bg-white shadow-lg rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-6 text-center">Payout Requests</h2>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">User</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Amount</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {payouts.map((payout) => (
                <tr key={payout.id}>
                  <td className="px-4 py-2">{payout.user}</td>
                  <td className="px-4 py-2">${payout.amount}</td>
                  <td className="px-4 py-2 capitalize">{payout.status}</td>
                  <td className="px-4 py-2 space-x-2">
                    <button
                      onClick={() => updateStatus(payout.id, "approved")}
                      className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 transition"
                    >
                      Approve
                    </button>

                    <button
                      onClick={() => updateStatus(payout.id, "rejected")}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 transition"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}

              {payouts.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-4 py-6 text-center text-gray-500">
                    No payout requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminPayouts;