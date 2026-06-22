// src/pages/Payment.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Payment = () => {
    const { requestId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [requestDetails, setRequestDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [paymentStatus, setPaymentStatus] = useState('Pending');
    const [transactionId, setTransactionId] = useState(null);

    const generateTransactionId = () => {
        return 'TXN-' + Math.random().toString(36).substring(2, 15).toUpperCase();
    };

    useEffect(() => {
        const fetchRequest = async () => {
            if (!user) return navigate('/login');
            try {
                const res = await axios.get(`http://localhost:5000/api/requests/${requestId}`, {
                    headers: { Authorization: `Bearer ${user.token}` },
                });
                const data = res.data;

                if (data.status === 'Paid') {
                    setPaymentStatus('Completed');
                    setTransactionId(data.transactionId);
                } else if (data.status !== 'Accepted') {
                    alert(`Cannot pay. Request status is: ${data.status}`);
                    navigate('/client/dashboard');
                    return;
                }

                setRequestDetails(data);
            } catch (err) {
                setError('Failed to load payment details or request not accepted.');
            } finally {
                setLoading(false);
            }
        };
        fetchRequest();
    }, [requestId, user, navigate]);

    const handlePayment = async () => {
        if (!requestDetails) return;
        setPaymentStatus('Processing...');

        setTimeout(async () => {
            const newTransactionId = generateTransactionId();
            try {
                await axios.put(
                    `http://localhost:5000/api/requests/${requestId}/payment`,
                    { transactionId: newTransactionId },
                    { headers: { Authorization: `Bearer ${user.token}` } }
                );
                setPaymentStatus('Completed');
                setTransactionId(newTransactionId);
                alert('Payment Successful! The freelancer has been notified.');
            } catch (err) {
                setPaymentStatus('Failed');
                setError('Payment failed. Please try again.');
            }
        }, 1500);
    };

    if (loading) return (
        <div className="text-center mt-5">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    );
    if (error) return <div className="alert alert-danger mt-4">{error}</div>;
    if (!requestDetails) return <div className="alert alert-warning mt-4">No request details found.</div>;

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-8">
                    <div className="card shadow-lg">
                        <div className="card-header bg-success text-white">
                            <h4 className="mb-0">Secure Payment Checkout</h4>
                        </div>
                        <div className="card-body p-5">
                            <h5 className="card-title text-primary">{requestDetails.service?.title}</h5>
                            <p className="card-text mb-4">{requestDetails.service?.description}</p>

                            <ul className="list-group mb-4">
                                <li className="list-group-item d-flex justify-content-between">
                                    <span>Freelancer</span>
                                    <strong>{requestDetails.freelancerName}</strong>
                                </li>
                                <li className="list-group-item d-flex justify-content-between fs-5">
                                    <span>Total Amount Due</span>
                                    <strong className="text-success">${requestDetails.price}</strong>
                                </li>
                            </ul>

                            <p className="mb-3">
                                Current Status:{' '}
                                <span
                                    className={`badge bg-${
                                        paymentStatus === 'Completed'
                                            ? 'success'
                                            : paymentStatus === 'Processing...'
                                            ? 'warning'
                                            : 'info'
                                    }`}
                                >
                                    {paymentStatus}
                                </span>
                            </p>

                            {transactionId && (
                                <div className="alert alert-info mt-3">
                                    <strong>Transaction ID:</strong> {transactionId}
                                    <p className="mt-1 mb-0">The service request is now marked as Paid.</p>
                                </div>
                            )}

                            {paymentStatus === 'Pending' && (
                                <button
                                    className="btn btn-success btn-lg w-100"
                                    onClick={handlePayment}
                                >
                                    Pay ${requestDetails.price} Now
                                </button>
                            )}

                            {paymentStatus === 'Processing...' && (
                                <button disabled className="btn btn-secondary btn-lg w-100">
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        role="status"
                                        aria-hidden="true"
                                    ></span>
                                    Processing Payment...
                                </button>
                            )}

                            <div className="text-center mt-3">
                                <Link to="/client/dashboard" className="btn btn-outline-secondary">
                                    Back to Dashboard
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Payment;
