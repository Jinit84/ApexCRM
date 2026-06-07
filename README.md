# ApexCRM - Lead Management CRM

A modern, highly polished, and responsive Lead Management CRM built using React (Vite) on the frontend and Node.js with Express on the backend. It features a unique dual-database design: a MongoDB (via Mongoose) core with automatic fallback to a local JSON file-based database.

---

## 🌟 Features

1. **User Authentication (JWT)**: Secure password hashing via `bcryptjs` and session tokens stored in the browser's local storage.
2. **User-Level Lead Isolation**: Strict multi-tenant data isolation. Users can only view, search, sort, filter, update, or delete leads they created.
3. **First-User Adoption Legacy Migration**: Upon registration of the very first user in the CRM, all ownerless (legacy) leads are automatically migrated/adopted by that user. Subsequent signups start with an empty, isolated dashboard.
4. **Dashboard Analytics**: Dynamic metrics (Total Leads, Status counts, Conversion rates, Recent Activity) with interactive SVG visual charts scoped to the active user's leads.
5. **Advanced Lead Queries**: Full pagination, case-insensitive multi-field search, status filters, date range filters, and multi-field sorting.
6. **Polished UI/UX**: Full dark mode obsidian theme with smooth CSS transitions, custom confirm modals, and inline field validation.

---

## 🛠️ Tech Stack

* **Frontend**: React (Vite), Context API (Authentication), Vanilla CSS (Custom Design System, Dark Mode Theme).
* **Backend**: Node.js, Express.js.
* **Database**: MongoDB (via Mongoose) with automatic local JSON file-based fallback (`fs` modules).
* **Authentication**: JWT (JSON Web Tokens), `bcryptjs` (password hashing).
* **Testing**: E2E API custom test suites.

---

## 📂 Project Structure

```text
lead-management-crm/
├── backend/
│   ├── data/                 # Local JSON Database file fallback storage
│   │   ├── leads.json        # CRM Leads list
│   │   └── users.json        # CRM Users list
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js   # Auth endpoints (Register, Login, Me)
│   │   │   └── leadController.js   # Lead CRUD and analytics endpoints
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js   # JWT verification and user context
│   │   │   ├── errorHandler.js     # Standardized global API error handler
│   │   │   ├── logger.js           # API traffic logging middleware
│   │   │   └── validation.js       # Field format validators
│   │   ├── models/
│   │   │   ├── leadModel.js        # Mongoose schema for MongoDB leads
│   │   │   └── userModel.js        # Mongoose schema for MongoDB users
│   │   ├── repositories/
│   │   │   ├── leadRepository.js   # Repository Pattern (JSON vs MongoDB)
│   │   │   └── userRepository.js   # Repository Pattern (JSON vs MongoDB)
│   │   ├── routes/
│   │   │   ├── authRoutes.js       # Authentication routers
│   │   │   └── leadRoutes.js       # Protected lead routers
│   │   └── index.js                # Express Server startup, Mongo connector
│   ├── .env.example          # Template for backend env variables
│   ├── package.json          # Backend Node.js package configurations
│   └── test-auth-api.js        # E2E test suite for auth, isolation, and migration
├── frontend/
│   ├── public/               # Static browser assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardStats.jsx  # Scoped lead metrics dashboard widgets & SVG charts
│   │   │   ├── LeadForm.jsx        # Slide-over sidebar for creating/editing leads
│   │   │   ├── LeadInspect.jsx     # Detail inspection drawer
│   │   │   ├── LeadTable.jsx       # Paginated, sortable, and filterable table view
│   │   │   └── Login.jsx           # Glassmorphic login/registration view
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global authentication state context
│   │   ├── styles/
│   │   │   └── App.css             # Main styling stylesheet
│   │   ├── App.jsx                 # View controller/navigator based on active token state
│   │   └── main.jsx                # Application root mounting file
│   ├── index.html            # Entrypoint template
│   ├── package.json          # Frontend Vite React dependencies
│   └── vite.config.js        # Vite compiler settings
├── .env.example              # Root environment configuration template
├── .gitignore                # Root git ignore patterns
└── README.md                 # Project documentation (this file)
```

---

## ⚙️ Environment Variables

Copy the `.env.example` file to `.env` inside the `backend` folder:

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Port number the backend server runs on | `5000` |
| `MONGODB_URI` | MongoDB connection string (leave empty/commented to fallback to JSON file storage) | `mongodb://localhost:27017/ApexCRM` |
| `JWT_SECRET` | Secret key used for signing JWT authentication tokens | `your_jwt_signing_secret_key` |
| `JWT_EXPIRE` | Expiry duration for JWT tokens | `7d` |

---

## 🚀 Installation & Setup

Make sure you have [Node.js](https://nodejs.org/) (v16.0.0 or higher) installed.

### Step 1: Clone the Repository
```bash
git clone https://github.com/Jinit84/ApexCRM.git
cd ApexCRM
```

### Step 2: Environment Configuration
Create a `.env` file inside the `backend/` folder:
```bash
cp backend/.env.example backend/.env
```
Fill in the variables inside `backend/.env`.

### Step 3: Backend Setup
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Run the development server (runs on `http://localhost:5000` via `nodemon`):
   ```bash
   npm run dev
   ```

### Step 4: Frontend Setup
1. Open another terminal window and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Run the development server (runs on `http://localhost:5173`):
   ```bash
   npm run dev
   ```

---

## 📡 Core API Endpoints

All backend endpoints are prefixed with `/api`.

### Authentication Endpoints (Public)
* `POST /api/auth/register` - Register a new user
* `POST /api/auth/login` - Login to obtain a JWT
* `POST /api/auth/logout` - Logout user

### Authentication Endpoints (Protected)
* `GET /api/auth/me` - Get current user profile details

### Lead Endpoints (Protected - Requires Bearer Token)
* `POST /api/leads` - Create a new lead
* `GET /api/leads` - Get all leads (supports sorting, pagination, status & search queries)
* `GET /api/leads/stats` - Fetch lead distribution metrics and conversion stats for dashboard analytics
* `GET /api/leads/:id` - Fetch a single lead by ID
* `PUT /api/leads/:id` - Update a lead's details
* `DELETE /api/leads/:id` - Delete a lead

---

## 🧪 Automated Testing

To run the automated E2E test suite verifying security, multi-tenant boundaries, and legacy lead migrations:
1. Start the backend server.
2. Open a terminal in the `backend/` directory and run:
   ```bash
   node test-auth-api.js
   ```

---

## 🌐 Live Demo
*Live Demo link will be available here once the project is deployed to a hosting platform (e.g. Render, Vercel).*
