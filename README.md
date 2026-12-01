
# BookShop - MERN Stack

A full-stack online bookstore application built using the MERN stack (MongoDB, Express.js, React.js, and Node.js). The application allows users to browse books, search for products, manage their shopping cart, place orders, and make payments through Razorpay integration.

## Features

### Customer Features
- User registration and login
- JWT-based authentication
- Browse available books
- Search books by name
- Browse books by category
- Add books to shopping cart
- Update and remove cart items
- Checkout and place orders
- View order history
- Secure logout

### Backend Admin Features
- Protected admin APIs
- Add new books
- Update existing books
- Delete books
- Create book categories
- Role-based access control

**Note:** Admin functionality is currently available through protected backend APIs. A complete frontend admin dashboard is not included.

### Payment Integration
- Razorpay payment gateway integration
- Create Razorpay payment orders
- Verify payment signatures on the backend

Payment functionality requires valid Razorpay test credentials and proper configuration. Payment and database workflows should be tested before production deployment.

## Tech Stack

### Frontend
- React.js
- Vite
- React Router
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcryptjs

### Database
- MongoDB
- Mongoose

### Payment Gateway
- Razorpay

### Development Tools
- Visual Studio Code
- Postman
- Git
- GitHub
- npm

## Project Structure

```text
BookShop-MERN/
│
├── backend/
│   ├── src/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
│
├── .gitignore
├── NOTICE.md
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Honey249882/BookShop-MERN-Stack.git BookShop-MERN
```

### 2. Navigate to the Project

```bash
cd BookShop-MERN
```

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory using `.env.example` as a reference.

Configure the environment variables:

```env
PORT=8080
MONGODB_URI=mongodb://127.0.0.1:27017/bookshop
JWT_SECRET=your_long_random_secret
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
FRONTEND_URL=http://localhost:5173
```

Add your MongoDB connection details and JWT secret. Razorpay credentials are required when testing payment functionality.

Start the backend server:

```bash
npm run dev
```

Backend API:

```text
http://localhost:8080/api
```

Health Check:

```text
http://localhost:8080/api/health
```

### 4. Frontend Setup

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
VITE_API_URL=http://localhost:8080/api
```

Start the frontend:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get logged-in user |

### Books and Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Get all categories |
| GET | `/api/products` | Get all books |
| GET | `/api/products/search?q=` | Search books |
| GET | `/api/products/:id` | Get book details |

### Admin APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/admin/products` | Add a new book |
| PUT | `/api/admin/products/:id` | Update a book |
| DELETE | `/api/admin/products/:id` | Delete a book |
| POST | `/api/admin/categories` | Add a category |

Admin endpoints require appropriate authorization.

### Shopping Cart

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | Get cart items |
| POST | `/api/cart/items` | Add item to cart |
| PATCH | `/api/cart/items/:id` | Update cart item |
| DELETE | `/api/cart/items/:id` | Remove cart item |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders/checkout` | Place an order |
| GET | `/api/orders` | Get order history |

### Payments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment |

### Contact

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contact` | Submit contact request |

## Database

The application uses MongoDB as its database and Mongoose for database operations.

The backend can automatically insert sample book categories and books when the categories collection is empty.

Make sure MongoDB is running and the `MONGODB_URI` environment variable is configured correctly.

## Authentication and Security

- JWT-based user authentication
- Password hashing using bcryptjs
- Protected backend routes
- Role-based authorization for admin APIs
- Environment variables for sensitive configuration

## Payment Integration

Razorpay is integrated for online payment processing.

To test payments:

1. Create a Razorpay account.
2. Obtain Razorpay test API credentials.
3. Add the test credentials to the backend `.env` file.
4. Run the frontend and backend servers.
5. Test the checkout and payment verification workflow.

**Important:** Payment integration and database operations should be thoroughly tested before using the application in a production environment.

## Future Enhancements

- Complete admin dashboard
- Book reviews and ratings
- Wishlist functionality
- Order tracking
- Improved product recommendations
- Deployment to cloud platforms

## Author

**Honey**

GitHub: [Honey249882](https://github.com/Honey249882)

## License

Please refer to the `NOTICE.md` file for project attribution and licensing information.
