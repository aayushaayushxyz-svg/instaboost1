# InstaBoost - Full-Stack Social Presence Boosting Platform

InstaBoost is a full-stack, responsive web application for managing and ordering high-quality social media engagement services (followers, likes, views, comments, shares, saves). The application comprises a modern, high-contrast **React (Vite) + Tailwind CSS** frontend and a robust **Node.js (Express) + MongoDB Atlas (Mongoose)** backend.

---

## 🚀 Key Features

- **Responsive Single-Page User Dashboard**: View account statistics, order tracking, place orders, add funds, open support tickets, view notifications, and manage affiliate commissions.
- **Advanced Admin Control Panel**: Live revenue and user growth analytics, database CRUD controls for services, categories, and coupons, manage/update order statuses, process payment approvals for wallet deposits, answer support tickets, update website settings, and broadcast global system notifications.
- **Asynchronous MongoDB Persistence**: Fully migrated from a local JSON database to a high-performance MongoDB Atlas backend with Mongoose models.
- **Multer-Based File Upload**: Complete upload system for UPI QR codes, website logos, profile pictures, and payment screenshot verification.
- **Affiliate & Referral System**: Built-in 10% commission model on referred users' successful orders, with custom referral links and masked user lists.
- **Automatic Database Seeding**: When the app boots, if the database is empty, it automatically seeds initial categories, active services, demonstration discount coupons, articles, and a default administrative account.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, Tailwind CSS, Vite, Lucide React (Icons), Motion (Animations)
- **Backend**: Node.js, Express, Multer, Mongoose (MongoDB ODM)
- **Auth & Security**: JSON Web Token (JWT), bcryptjs (password hashing)
- **Build System**: Vite (client), esbuild (server-side compilation to `dist/server.cjs`)

---

## ⚙️ Environment Variables

Copy the `.env.example` file to `.env` and fill in your details:

```env
# MongoDB Atlas or Local connection URI
MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.mongodb.net/instaboost?retryWrites=true&w=majority"

# JWT Token Signing Secret
JWT_SECRET="instaboost-super-secret-jwt-key-2026"

# Host address of the app
APP_URL="http://localhost:3000"

# Gemini AI API Key (Server-side proxy)
GEMINI_API_KEY=""
```

---

## 📁 Project Structure

```bash
├── public/                  # Static assets
│   └── uploads/             # Multer uploaded images (UPI QRs, receipts)
├── server.ts                # Express server entry point (Vite dev server + Production fallback)
├── server/
│   ├── db/
│   │   └── mongodb.ts       # MongoDB connection & Mongoose models (User, Service, Order, etc.)
│   ├── middleware/
│   │   └── auth.ts          # JWT authentication guard & Admin authorization middleware
│   └── routes/
│       └── api.ts           # 100% complete REST API endpoints (Auth, Wallet, Services, Tickets, Admin)
├── src/                     # React App frontend
│   ├── components/          # Reusable UI components
│   ├── pages/               # Views (Dashboard, Admin Panel, Auth Pages, Blog, Services)
│   ├── App.tsx              # Routing and primary layout
│   └── main.tsx             # Client entry point
├── package.json             # NPM package scripts & dependencies
└── .env                     # Environment secret configurations
```

---

## 🧑‍💻 Seeped Admin Credentials

By default, the database seeds an admin user for initial access:
- **Email**: `admin@instaboost.com`
- **Password**: `adminpassword`

---

## 🛠️ Running the Project

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
The server will start on port `3000`, serving both the API routes (`/api/*`) and launching Vite's SPA preview.

### 3. Build for Production
```bash
npm run build
```
This compiles the React assets into `/dist` and bundles the Express server into a self-contained CommonJS file `/dist/server.cjs` using `esbuild`.

### 4. Start Production Server
```bash
npm run start
```
Runs the server directly in a fast, standalone production container environment.
