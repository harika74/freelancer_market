// src/components/ServiceCard.jsx

import React from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ServiceCard = ({ service, onServiceRequested }) => {
    const { user } = useAuth();

    const handleRequestService = async () => {
        if (!user || user.role !== 'Client') {
            alert('Please log in as a Client to request a service.');
            return;
        }

        if (window.confirm(`Are you sure you want to request "${service.title}" for $${service.price}?`)) {
            try {
                const requestData = {
                    serviceId: service._id,
                    freelancerId: service.freelancerId,
                    price: service.price,
                };

                const res = await axios.post('http://localhost:5000/api/requests', requestData, {
                    headers: {
                        Authorization: `Bearer ${user.token}`,
                    },
                });

                if (res.status === 201) {
                    alert('Service request sent successfully! The freelancer has been notified.');
                    if (onServiceRequested) {
                        onServiceRequested(service._id);
                    }
                }
            } catch (error) {
                console.error('Error requesting service:', error);
                alert('Failed to send request. Ensure the backend is running and you are logged in as a Client.');
            }
        }
    };

    return (
        <div className="col-md-4 mb-4">
            <div className="card h-100 shadow-sm">
                <div className="card-body d-flex flex-column">
                    <h5 className="card-title text-primary">{service.title}</h5>
                    <p className="card-text text-muted small">{service.category}</p>
                    <p className="card-text flex-grow-1">
                        {service.description.length > 100
                            ? service.description.substring(0, 100) + '...'
                            : service.description}
                    </p>

                    <div className="mt-2 pt-2 border-top">
                        <p className="mb-1">
                            <strong>Freelancer:</strong> {service.freelancerName || 'N/A'}
                        </p>
                        <h4 className="text-success mb-3">${service.price}</h4>

                        {user && user.role === 'Client' && (
                            <button
                                className="btn btn-primary w-100"
                                onClick={handleRequestService}
                            >
                                Request Service
                            </button>
                        )}
                        {(!user || user.role === 'Freelancer') && (
                            <button disabled className="btn btn-secondary w-100">
                                Log in as Client to Request
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceCard;
