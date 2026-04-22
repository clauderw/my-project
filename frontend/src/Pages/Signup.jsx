import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Signup = () => {
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });
    const Navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/signup', formData);
            alert("Signup Successful! You can now log in.");
            Navigate('/Login')
        } catch (err) {
            alert("Signup failed. Check if user already exists.");
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-100">
            <form onSubmit={handleSubmit} className="bg-blue p-8 rounded-lg shadow-md w-96">
                <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">PSSMS Signup</h2>
                
                <input 
                    type="text" 
                    placeholder="Username" 
                    className="w-full p-2 mb-4 border rounded"
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    required 
                />
                
                <input 
                    type="email" 
                    placeholder="Email" 
                    className="w-full p-2 mb-4 border rounded"
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required 
                />
                
                <input 
                    type="password" 
                    placeholder="Password" 
                    className="w-full p-2 mb-6 border rounded"
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required 
                />
                
                <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-green-700 transition">
                    Register
                </button>
            </form>
        </div>
    );
};

export default Signup;