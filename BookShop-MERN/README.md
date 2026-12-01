# BookShop – Full Stack MERN E-Commerce Application

A full-stack online bookstore built with **MongoDB, Express.js, React.js, and Node.js (MERN)**. Users can browse and search books, create accounts, manage a shopping cart, place orders, and pay through Razorpay test mode.

## Technology stack
- **Frontend:** React 18, Vite, React Router, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT), bcrypt password hashing
- **Payments:** Razorpay Node.js SDK (test mode)
- **API testing:** Postman
- **Version control:** Git and GitHub

## Features
- User registration, login, logout and JWT-protected routes
- Password hashing with bcrypt
- Browse books, categories and book details
- Search books by title, author or description
- Add books to cart, change quantities and remove items
- Create orders and view order history
- Razorpay order creation and server-side payment-signature verification
- Admin-protected APIs to add, update and delete books and create categories
- Starter categories and sample books are inserted automatically on first database setup

## Project structure
```text
BookShop-MERN/
├── backend/
│   ├── src/server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/book-covers/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── .gitignore
├── NOTICE.md
└── README.md
```

## Prerequisites
- Node.js 20 or later and npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- VS Code (recommended)
- Razorpay test account/keys (optional; only needed to test payments)

## Run locally on Windows

### 1. Clone and open the project
```bash
git clone https://github.com/Honey249882/BookShop--Web-Applications-FullStack-Java.git BookShop-MERN
cd BookShop-MERN
```

### 2. Configure the backend
Open a terminal in the `backend` folder:
```bash
cd backend
npm install
```
Create a file named `.env` by copying `.env.example`. Set your own values:
```env
PORT=8080
MONGODB_URI=mongodb://127.0.0.1:27017/bookshop
JWT_SECRET=replace_with_a_long_random_secret
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
FRONTEND_URL=http://localhost:5173
```
For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Never commit `.env` or real credentials to GitHub.

Start the backend:
```bash
npm run dev
```
The API runs at `http://localhost:8080/api`. You can check `http://localhost:8080/api/health` for the health response.

### 3. Start the React frontend
Open a second terminal in the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. The frontend uses `http://localhost:8080/api` by default. To change it, create `frontend/.env` with `VITE_API_URL=http://localhost:8080/api`.

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in and receive JWT |
| GET | `/api/auth/me` | Get current user (JWT required) |
| GET | `/api/products` | List books; optional `categoryId` filter |
| GET | `/api/products/:id` | Get one book |
| GET | `/api/products/search?q=` | Search books |
| GET | `/api/categories` | List categories |
| POST/PUT/DELETE | `/api/admin/products` | Admin book management (JWT + ADMIN role) |
| GET | `/api/cart` | View cart (JWT required) |
| POST | `/api/cart/items` | Add a book to cart (JWT required) |
| PATCH/DELETE | `/api/cart/items/:id` | Update/remove cart item (JWT required) |
| POST | `/api/orders/checkout` | Create an order (JWT required) |
| GET | `/api/orders` | View order history (JWT required) |
| POST | `/api/payments/create-order` | Create Razorpay order (JWT required) |
| POST | `/api/payments/verify` | Verify Razorpay signature (JWT required) |
| POST | `/api/contact` | Submit contact message |

## Razorpay test payments
Add your Razorpay **test** key ID and key secret to `backend/.env`. Payment checkout will return a configuration error until both values are set. Do not use live payment keys for development. The backend verifies the Razorpay signature before marking an order as `PAID`.

## Create an admin user (local development only)
Register normally through the app first. Then use `mongosh` to switch that account's role:
```javascript
use bookshop
db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "ADMIN" } })
```
Log out and log in again so the new role is included in the JWT.

## Before production deployment
This is a learning project. Add Razorpay webhook verification, payment idempotency, inventory reservation, rate limiting, stronger validation, automated tests, logging/monitoring, HTTPS, and managed secret storage before production use. Configure MongoDB backups and access controls as well.

## Attribution
This repository is a MERN reimplementation of the BookShop application. Review `NOTICE.md` and the original project's license/asset terms before redistributing the project or its images.
