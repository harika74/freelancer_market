// src/pages/ClientDashboard.jsx

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ServiceCard from '../components/ServiceCard';

const ClientDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [clientRequests, setClientRequests] = useState([]);
    const [availableServices, setAvailableServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const getStatusBadge = (status) => {
        const map = {
            Pending: 'warning',
            Accepted: 'success',
            Rejected: 'danger',
            Paid: 'primary',
        };
        return map[status] || 'secondary';
    };

    const fetchClientRequests = useCallback(async () => {
        if (!user) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get(`http://localhost:5000/api/requests/client/${user.id}`, config);
            setClientRequests(res.data);
        } catch (err) {
            console.error('Error fetching client requests:', err);
        }
    }, [user]);

    const fetchAvailableServices = useCallback(async () => {
        if (!user) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get('http://localhost:5000/api/services', config);
            setAvailableServices(res.data);
        } catch (err) {
            console.error('Error fetching services:', err);
            setError('Failed to load services.');
        }
    }, [user]);

    const handlePayment = async (requestId) => {
        const transactionId = 'TXN-' + Math.random().toString(36).substring(2, 12).toUpperCase();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(
                `http://localhost:5000/api/requests/${requestId}/payment`,
                { transactionId },
                config
            );
            alert(`Payment successful! Transaction ID: ${transactionId}`);
            fetchClientRequests();
        } catch (err) {
            alert('Payment processing failed. Check console.');
            console.error(err);
        }
    };

    useEffect(() => {
        if (!user || user.role !== 'Client') {
            navigate('/login');
            return;
        }
        const loadData = async () => {
            setLoading(true);
            await Promise.all([fetchClientRequests(), fetchAvailableServices()]);
            setLoading(false);
        };
        loadData();
    }, [user, navigate, fetchClientRequests, fetchAvailableServices]);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div></div>;

    return (
        <div className="container mt-5">
            <h2 className="text-center text-primary mb-4">👋 Client Dashboard</h2>

            {/* My Requests Section */}
            <h3 className="mb-3">My Requests ({clientRequests.length})</h3>
            {error && <div className="alert alert-danger">{error}</div>}
            {clientRequests.length === 0 ? (
                <div className="alert alert-info">You haven't made any service requests yet.</div>
            ) : (
                <div className="row mb-5">
                    {clientRequests.map((request) => (
                        <div className="col-md-4 mb-4" key={request._id}>
                            <div className="card shadow-sm h-100">
                                <div className="card-body">
                                    <h5 className="card-title">{request.serviceTitle}</h5>
                                    <p className="text-muted small">{request.serviceDescription}</p>
                                    <p className="mb-1"><strong>Freelancer:</strong> {request.freelancerName}</p>
                                    <p className="mb-1"><strong>Price:</strong> ${request.price}</p>
                                    <p className="mb-2">
                                        <strong>Status: </strong>
                                        <span className={`badge bg-${getStatusBadge(request.status)}`}>
                                            {request.status}
                                        </span>
                                    </p>
                                    {request.status === 'Accepted' && (
                                        <button
                                            className="btn btn-success w-100 mt-2"
                                            onClick={() => handlePayment(request._id)}
                                        >
                                            💰 Proceed to Payment
                                        </button>
                                    )}
                                    {request.status === 'Paid' && (
                                        <p className="text-primary small mt-2">
                                            ✅ Payment Completed! (Txn: {request.transactionId})
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <hr className="my-5" />

            {/* Available Services Section */}
            <h3 className="mb-3">Available Services ({availableServices.length})</h3>
            {availableServices.length === 0 ? (
                <div className="alert alert-info">No services available at the moment.</div>
            ) : (
                <div className="row">
                    {availableServices.map((service) => (
                        <ServiceCard
                            key={service._id}
                            service={service}
                            onServiceRequested={fetchClientRequests}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ClientDashboard;
