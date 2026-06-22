// src/pages/Home.jsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            if (user.role === 'Freelancer') {
                navigate('/freelancer/dashboard', { replace: true });
            } else if (user.role === 'Client') {
                navigate('/client/dashboard', { replace: true });
            }
        }
    }, [user, navigate]);

    return (
        <div className="text-center mt-5 p-5">
            <h1>Welcome to the Freelancer Micro-Service Marketplace 👋</h1>
            <p className="lead">
                Find the perfect micro-service for your project or offer your skills to the world.
            </p>
            <div className="mt-4">
                {user ? (
                    <p className="text-success fs-5">Redirecting you to your dashboard...</p>
                ) : (
                    <>
                        <p>Get started today!</p>
                        <button
                            className="btn btn-primary btn-lg mx-2"
                            onClick={() => navigate('/login')}
                        >
                            Log In
                        </button>
                        <button
                            className="btn btn-outline-secondary btn-lg mx-2"
                            onClick={() => navigate('/register')}
                        >
                            Register
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default Home;
