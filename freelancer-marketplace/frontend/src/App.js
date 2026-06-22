// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import { useAuth } from './context/AuthContext';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/ClientDashboard';
import FreelancerDashboard from './pages/FreelancerDashboard';
import AddService from './pages/AddService';
import Payment from './pages/Payment';

const ProtectedRoute = ({ element: Element, allowedRole, ...rest }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="text-center mt-5">Loading...</div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRole && user.role !== allowedRole) {
        return <Navigate to="/" replace />;
    }

    return <Element {...rest} />;
};

function App() {
    return (
        <Router>
            <Header />
            <div className="container mt-4">
                <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Client Protected Routes */}
                    <Route
                        path="/client/dashboard"
                        element={<ProtectedRoute element={ClientDashboard} allowedRole="Client" />}
                    />
                    <Route
                        path="/client/payment/:requestId"
                        element={<ProtectedRoute element={Payment} allowedRole="Client" />}
                    />

                    {/* Freelancer Protected Routes */}
                    <Route
                        path="/freelancer/dashboard"
                        element={<ProtectedRoute element={FreelancerDashboard} allowedRole="Freelancer" />}
                    />
                    <Route
                        path="/freelancer/add-service"
                        element={<ProtectedRoute element={AddService} allowedRole="Freelancer" />}
                    />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
