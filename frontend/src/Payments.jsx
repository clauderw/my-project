import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [stats, setStats] = useState({ total: 0, count: 0 });

    const fetchPayments = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/payments');
            setPayments(res.data);
            
            // Calculate quick stats
            const totalRevenue = res.data.reduce((acc, curr) => acc + curr.AmountPaid, 0);
            setStats({ total: totalRevenue, count: res.data.length });
        } catch (err) {
            console.error("Error fetching payment logs:", err);
        }
    };

    useEffect(() => {
        fetchPayments();
    }, []);
    return (
        <div className="p-6 max-w-6xl mx-auto bg-gray-50 min-h-screen">
            {/* Header Section */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-extrabold text-gray-900">Financial Records</h2>
                    <p className="text-gray-500">View and track all automated parking payments</p>
                </div>
                <button 
                    onClick={fetchPayments}
                    className="flex items-center bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-700 shadow-md transition-all"
                >
                    Refresh Data
                </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-500 uppercase">Total Revenue</p>
                    <p className="text-3xl font-bold text-green-600">{stats.total.toLocaleString()} 
                        RWF</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm font-medium text-gray-500 uppercase">Total Transactions</p>
                    <p className="text-3xl font-bold text-blue-600">{stats.count}</p>
                </div>
            </div>

            {/* Table Section */}
            <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-200">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-800 text-white">
                        <tr>
                            <th className="p-4 uppercase text-xs font-bold">ID</th>
                            <th className="p-4 uppercase text-xs font-bold">Plate Number</th>
                            <th className="p-4 uppercase text-xs font-bold">Duration</th>
                            <th className="p-4 uppercase text-xs font-bold">Amount Paid</th>
                            <th className="p-4 uppercase text-xs font-bold">Payment Date</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {payments.map((pay) => (
                            <tr key={pay.PaymentID} className="hover:bg-green-50 transition-colors">
                                <td className="p-4 text-gray-400 font-mono text-sm">#{pay.PaymentID}</td>
                                <td className="p-4 font-bold text-gray-700">{pay.PlateNumber || `Rec-${pay.RecordID}`}</td>
                                <td className="p-4 text-gray-600">{pay.Duration || 'N/A'}</td>
                                <td className="p-4 font-black text-green-700">
                                    {pay.AmountPaid.toLocaleString()} RWF
                                </td>
                                <td className="p-4 text-gray-500 text-sm">
                                    {new Date(pay.PaymentDate).toLocaleString('en-GB', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {payments.length === 0 && (
                    <div className="p-20 text-center">
                        <p className="text-gray-400 text-lg italic">No financial records available yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Payments;