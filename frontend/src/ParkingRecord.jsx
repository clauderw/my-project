
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const Records = () => {
    const [records, setRecords] = useState([]);

    const loadRecords = () => {
        // Only fetch records that haven't exited yet
        axios.get('http://localhost:5000/api/records').then(res => {
            const active = res.data.filter(r => !r.ExitTime);
            setRecords(active);
        });
    };

    useEffect(() => { loadRecords(); }, []);

    const handleCheckout = async (recordId, slotNumber) => {
        try {
            const res = await axios.post('http://localhost:5000/api/records/checkout', { recordId, slotNumber });
            alert(`Check-out Complete!\nDuration: ${res.data.hours} hour(s)\nTotal Cost: ${res.data.totalAmount} RWF`);
            loadRecords(); // Refresh table
        } catch (error) {
            alert("Error during checkout");
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">Active Parking (Live)</h2>
            <div className="overflow-x-auto">
                <table className="w-full border-collapse bg- shadow-lg">
                    <thead className="bg-green-600 text-white">
                        <tr>
                            <th className="p-3 border">Plate</th>
                            <th className="p-3 border">Slot</th>
                            <th className="p-3 border">Entry Time</th>
                            <th className="p-3 border">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {records.map(r => (
                            <tr key={r.RecordID} className="text-center hover:bg-gray-50">
                                <td className="p-3 border font-bold">{r.PlateNumber}</td>
                                <td className="p-3 border">Slot {r.SlotNumber}</td>
                                <td className="p-3 border">{new Date(r.EntryTime).toLocaleString()}</td>
                                <td className="p-3 border">
                                    <button 
                                        onClick={() => handleCheckout(r.RecordID, r.SlotNumber)}
                                        className="bg-red-600 text-white px-4 py-1 rounded-full hover:bg-red-700 transition"
                                    >
                                        Remove & Pay
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Records;