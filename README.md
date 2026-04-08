# MERN Order Tracking System

A full-stack, portfolio-level Order Tracking application built using the MERN stack (MongoDB, Express, React, Node.js). This system provides extensive features for both customers and administrators to place, manage, and track orders efficiently.

## 🌟 Key Features

### User/Customer Features
* **Customer Authentication:** Secure sign-up and login with JWT and bcrypt.
* **Order Placement & Management:** Easy-to-use interface for customers to place orders.
* **Order Activity Timeline:** Visual, real-time tracking of an order's status (Placed, Processing, Dispatched, Delivered).
* **Smart Cancellation Logic:** Ability for customers to cancel orders before they reach certain stages of processing.
* **Animated Delivery Vehicle:** Engaging UI elements showing the current status of the delivery.
* **Delivery Rating System:** Allows users to leave feedback and rate their delivery experience.
* **Invoice PDF Generation:** Downloadable invoice PDFs containing order details, along with the user's name and masked phone number (`987*******`).

### Admin Features
* **Admin Authentication:** Secure admin login to control the system.
* **Admin Analytics Dashboard:** Comprehensive view of total orders, revenue, active deliveries, and other key metrics.
* **Order Management System:** Admins can view, update the status of, or delete any order.
* **Pagination:** Efficient data fetching and display for high volumes of orders.
* **Real-time Updates:** WebSocket (Socket.io) integration ensures that the admin dashboard and user views are always in sync with live order state changes.

## 💻 Tech Stack

**Frontend:**
* React (Vite)
* Tailwind CSS for styling and responsive design
* React Router DOM for client-side routing
* Context API / State Management
* Axios for API requests
* Socket.io-client for real-time tracking updates
* jsPDF & jsPDF-AutoTable for invoice generation
* React Hot Toast for modern notifications

**Backend:**
* Node.js & Express.js
* MongoDB & Mongoose ORM
* JSON Web Tokens (JWT) for authentication
* Socket.io for WebSocket communication
* bcryptjs for secure password hashing

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed:
* [Node.js](https://nodejs.org/) (v16 or higher)
* [MongoDB](https://www.mongodb.com/) (Local or Atlas URI)
* Git

## 🛠️ Installation & Setup

1. **Clone the repository** (if applicable):
   ```bash
   git clone <repository-url>
   cd WebProject
   ```

2. **Install Server Dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install Client Dependencies:**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Variables Configuration:**
   Create a `.env` file in the `server` directory and configure the following required variables:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key_for_jwt
   ```

## 🚀 Running the Application

1. **Start the Backend Server:**
   Open a terminal and run:
   ```bash
   cd server
   npm run dev
   ```
   *The server will typically start on `http://localhost:5000`*

2. **Start the Frontend Client:**
   Open a new terminal and run:
   ```bash
   cd client
   npm run dev
   ```
   *The React app will typically run on `http://localhost:5173`*

## 📁 Project Structure

```text
WebProject/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components (InvoiceDownload, etc.)
│   │   ├── pages/          # Page components (LoginPage, AdminLoginPage, etc.)
│   │   ├── App.jsx         # App routing and layout
│   │   └── ...
│   ├── vite.config.js
│   └── package.json
├── server/                 # Node.js + Express Backend
│   ├── controllers/        # Business logic (adminController.js, orderController.js)
│   ├── middleware/         # Custom middleware (auth, admin, etc.)
│   ├── models/             # Mongoose schemas (User, Order)
│   ├── routes/             # API route definitions
│   ├── .env                # Environment variables
│   └── package.json
└── README.md
```

## 📝 License

This project is licensed under the ISC License.
