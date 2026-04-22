import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/login', formData);
            // Save token for session management
            localStorage.setItem('token', res.data.token);
            alert("Login Successful!");
            navigate('/dashboard'); // Redirect to main app
        } catch (err) {
            alert("Invalid Credentials");
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-100">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md w-96">
                <h2 className="text-2xl font-bold mb-6 text-center text-green-600">PSSMS Login</h2>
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
                <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-yellow-700">
                    Login
                </button>
                <p className="mt-4 text-sm text-center">
                    Don't have an account? <Link to="/signup" className="text-blue-500">Signup</Link>
                </p>
            </form>
        </div>
    );
};

export default Login;