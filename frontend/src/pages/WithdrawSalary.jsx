import { useState, useEffect } from "react";
import api from "../api/axios";

function WithdrawSalary() {
  const [amount, setAmount] = useState("");
  const [available, setAvailable] = useState(0);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/payroll/dashboard/");
        setAvailable(res.data.available);
      } catch (error) {
        console.error("Failed to load balance", error);
      }
    };

    fetchDashboard();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/payroll/payouts/", {
        amount: amount,
      });

      alert("Payout request submitted");
      setAmount("");
    } catch (error) {
      console.error(error);
      alert("Failed to submit payout request");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Withdraw Salary</h2>

        <p className="text-gray-700 mb-4 text-center">
          <span className="font-semibold">Available Balance:</span> ${available.toFixed(2)}
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="number"
            placeholder="Enter amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-3 rounded hover:bg-blue-600 transition font-medium"
          >
            Request Withdrawal
          </button>
        </form>
      </div>
    </div>
  );
}

export default WithdrawSalary;