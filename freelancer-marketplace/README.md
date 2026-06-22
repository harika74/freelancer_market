# Freelancer Micro-Service Marketplace

A full-stack MERN application where Clients can browse and request services from Freelancers, who can manage and respond to requests.

## Project Structure

```
freelancer-marketplace/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Service.js
│   │   └── Request.js
│   ├── routes/
│   │   ├── userRoutes.js
│   │   ├── serviceRoutes.js
│   │   └── requestRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Header.jsx
    │   │   └── ServiceCard.jsx
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── ClientDashboard.jsx
    │   │   ├── FreelancerDashboard.jsx
    │   │   ├── AddService.jsx
    │   │   └── Payment.jsx
    │   ├── App.js
    │   └── index.js
    └── package.json
```

## Prerequisites

- Node.js (v16+)
- MongoDB (running locally or MongoDB Atlas URI)

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
# Edit .env with your MONGO_URI and JWT_SECRET
npm run dev
```

Backend runs on: `http://localhost:5000`

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs on: `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/users/register | Public | Register user |
| POST | /api/users/login | Public | Login user |
| GET | /api/services | Protected | Get all services |
| GET | /api/services/me | Freelancer | Get own services |
| POST | /api/services | Freelancer | Create service |
| DELETE | /api/services/:id | Freelancer | Delete service |
| POST | /api/requests | Client | Create request |
| GET | /api/requests/:id | Protected | Get single request |
| GET | /api/requests/client/:id | Client | Get client's requests |
| GET | /api/requests/freelancer/:id | Freelancer | Get freelancer's requests |
| PUT | /api/requests/:id/status | Freelancer | Accept/Reject request |
| PUT | /api/requests/:id/payment | Client | Mark as paid |

## Features

- JWT-based authentication with role-based access (Client / Freelancer)
- Clients can browse all services and send requests
- Freelancers can add/delete services and accept/reject requests
- Simulated payment flow with transaction ID generation
- Protected routes on both frontend and backend
