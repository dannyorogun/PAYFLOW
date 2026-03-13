import React from "react";
import { Link } from "react-router-dom";

const Sidebar = ({ isAdmin }) => {
  return (
    <div className="w-64 bg-gray-800 text-white h-screen p-4">
      <h1 className="text-2xl font-bold mb-6">PayFlow</h1>
      <ul>
        <li className="mb-3 hover:bg-gray-700 p-2 rounded">
          <Link to="/dashboard">Dashboard</Link>
        </li>
        <li className="mb-3 hover:bg-gray-700 p-2 rounded">
          <Link to="/transactions">Transactions</Link>
        </li>
        <li className="mb-3 hover:bg-gray-700 p-2 rounded">
          <Link to="/withdraw-salary">Withdraw Salary</Link>
        </li>
        <li className="mb-3 hover:bg-gray-700 p-2 rounded">
          <Link to="/payout-requests">Payout Requests</Link>
        </li>
        {isAdmin && (
          <li className="mb-3 hover:bg-gray-700 p-2 rounded">
            <Link to="/admin-panel">Admin Panel</Link>
          </li>
        )}
        <li className="mt-6 hover:bg-gray-700 p-2 rounded">
          <Link to="/login">Logout</Link>
        </li>
        <li className="mt-6 hover:bg-gray-700 p-2 rounded">
          <Link to="/admin/payouts">Admin Payouts</Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;