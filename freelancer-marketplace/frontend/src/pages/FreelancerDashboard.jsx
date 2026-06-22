// src/pages/FreelancerDashboard.jsx

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FreelancerDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [clientRequests, setClientRequests] = useState([]);
    const [myServices, setMyServices] = useState([]);
    const [loading, setLoading] = useState(true);

    const getStatusBadge = (status) => {
        const map = {
            Pending: 'warning',
            Accepted: 'success',
            Rejected: 'danger',
            Paid: 'primary',
        };
        return map[status] || 'secondary';
    };

    const fetchFreelancerRequests = useCallback(async () => {
        if (!user) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get(`http://localhost:5000/api/requests/freelancer/${user.id}`, config);
            setClientRequests(res.data);
        } catch (err) {
            console.error('Error fetching freelancer requests:', err);
        }
    }, [user]);

    const fetchMyServices = useCallback(async () => {
        if (!user) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get('http://localhost:5000/api/services/me', config);
            setMyServices(res.data);
        } catch (err) {
            console.error('Error fetching my services:', err);
        }
    }, [user]);

    const handleUpdateStatus = async (requestId, newStatus) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(
                `http://localhost:5000/api/requests/${requestId}/status`,
                { status: newStatus },
                config
            );
            fetchFreelancerRequests();
        } catch (err) {
            alert('Failed to update status. Check console.');
            console.error(err);
        }
    };

    const handleDeleteService = async (serviceId) => {
        if (!window.confirm('Are you sure you want to delete this service?')) return;
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`http://localhost:5000/api/services/${serviceId}`, config);
            alert('Service deleted successfully.');
            fetchMyServices();
        } catch (err) {
            alert('Failed to delete service. Check console.');
            console.error(err);
        }
    };

    useEffect(() => {
        if (!user || user.role !== 'Freelancer') {
            navigate('/login');
            return;
        }
        const loadData = async () => {
            setLoading(true);
            await Promise.all([fetchFreelancerRequests(), fetchMyServices()]);
            setLoading(false);
        };
        loadData();
    }, [user, navigate, fetchFreelancerRequests, fetchMyServices]);

    if (loading) return <div className="text-center mt-5"><div className="spinner-border text-success" role="status"><span className="visually-hidden">Loading...</span></div></div>;

    return (
        <div className="container mt-5">
            <h2 className="text-center text-success mb-4">👋 Freelancer Dashboard</h2>

            <div className="text-end mb-4">
                <Link to="/freelancer/add-service" className="btn btn-success">
                    + Add New Service
                </Link>
            </div>

            {/* Client Requests Section */}
            <h3 className="mb-3">Client Requests ({clientRequests.length})</h3>
            {clientRequests.length === 0 ? (
                <div className="alert alert-info">No requests yet. Add services to receive requests!</div>
            ) : (
                <div className="row mb-5">
                    {clientRequests.map((request) => (
                        <div className="col-md-4 mb-4" key={request._id}>
                            <div className="card shadow-sm h-100">
                                <div className="card-body">
                                    <h5 className="card-title">{request.serviceTitle}</h5>
                                    <p className="mb-1"><strong>Client:</strong> {request.clientName}</p>
                                    <p className="mb-1"><strong>Price:</strong> ${request.price}</p>
                                    <p className="mb-2">
                                        <strong>Status: </strong>
                                        <span className={`badge bg-${getStatusBadge(request.status)}`}>
                                            {request.status}
                                        </span>
                                    </p>
                                    {request.status === 'Pending' && (
                                        <div className="d-flex justify-content-between mt-2">
                                            <button
                                                className="btn btn-success btn-sm me-2 flex-grow-1"
                                                onClick={() => handleUpdateStatus(request._id, 'Accepted')}
                                            >
                                                ✅ Accept
                                            </button>
                                            <button
                                                className="btn btn-danger btn-sm flex-grow-1"
                                                onClick={() => handleUpdateStatus(request._id, 'Rejected')}
                                            >
                                                ❌ Reject
                                            </button>
                                        </div>
                                    )}
                                    {request.status === 'Paid' && (
                                        <p className="text-primary small mt-2">
                                            ✅ Payment Received! (Txn: {request.transactionId})
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <hr className="my-5" />

            {/* My Services Section */}
            <h3 className="mb-3">My Services ({myServices.length})</h3>
            {myServices.length === 0 ? (
                <div className="alert alert-info">
                    You haven't added any services yet.{' '}
                    <Link to="/freelancer/add-service">Add your first service!</Link>
                </div>
            ) : (
                <div className="row">
                    {myServices.map((service) => (
                        <div className="col-md-4 mb-4" key={service._id}>
                            <div className="card shadow-sm h-100">
                                <div className="card-body">
                                    <h5 className="card-title text-success">{service.title}</h5>
                                    <p className="text-muted small">{service.category}</p>
                                    <p className="card-text">{service.description}</p>
                                    <h5 className="text-primary">${service.price}</h5>
                                    <button
                                        className="btn btn-outline-danger btn-sm w-100 mt-2"
                                        onClick={() => handleDeleteService(service._id)}
                                    >
                                        🗑️ Delete Service
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FreelancerDashboard;
