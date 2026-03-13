import React, { useEffect, useState } from "react";
import api from "../api/axios";

const PayoutRequests = ({ isAdmin }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const response = await api.get("/payroll/payouts/");
        setRequests(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const handleUpdate = async (id, status) => {
    try {
      const response = await api.patch(`/payroll/payouts/${id}/`, { status });
      setRequests(
        requests.map((req) => (req.id === id ? response.data : req))
      );
    } catch (err) {
      console.error("Failed to update payout:", err);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Payout Requests</h1>

      {requests.length === 0 ? (
        <p>No payout requests found.</p>
      ) : (
        <table className="min-w-full bg-white shadow rounded">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b">User</th>
              <th className="py-2 px-4 border-b">Amount</th>
              <th className="py-2 px-4 border-b">Status</th>
              <th className="py-2 px-4 border-b">Requested At</th>
              {isAdmin && <th className="py-2 px-4 border-b">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id} className="text-center">
                <td className="py-2 px-4 border-b">{req.user?.email}</td>
                <td className="py-2 px-4 border-b">${req.amount}</td>
                <td className="py-2 px-4 border-b">{req.status}</td>
                <td className="py-2 px-4 border-b">
                  {new Date(req.created_at).toLocaleDateString()}
                </td>
                {isAdmin && (
                  <td className="py-2 px-4 border-b space-x-2">
                    <button
                      onClick={() => handleUpdate(req.id, "approved")}
                      className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleUpdate(req.id, "rejected")}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default PayoutRequests;