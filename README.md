# Full-Stack Authentication App with PostgreSQL

A complete authentication system built with Next.js (frontend) and Node.js/Express (backend) using PostgreSQL database.

## 🚀 Features

- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Backend**: Node.js with Express, JWT authentication, bcrypt password hashing
- **Database**: PostgreSQL with connection pooling
- **Security**: Rate limiting, CORS, input validation, secure headers
- **UI**: Modern design with shadcn/ui components
- **Authentication**: Sign up, sign in, protected routes, user dashboard, profile management

## 📁 Project Structure

\`\`\`
fullstack-auth-app/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Home page
│   ├── signin/            # Sign in page
│   ├── signup/            # Sign up page
│   └── dashboard/         # Protected dashboard
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── signin-form.tsx   # Sign in form
│   ├── signup-form.tsx   # Sign up form
│   ├── dashboard-content.tsx
│   └── profile-settings.tsx
├── server/               # Backend API
│   ├── index.js         # Express server
│   ├── database.js      # PostgreSQL connection and queries
│   ├── init-db.js       # Database initialization
│   └── reset-db.js      # Database reset utility
├── package.json         # Dependencies and scripts
└── README.md           # This file
\`\`\`

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- Yarn package manager
- PostgreSQL (v12 or higher)

### 1. Database Setup

**Option A: Local PostgreSQL**
\`\`\`bash
# Install PostgreSQL (macOS)
brew install postgresql
brew services start postgresql

# Create database
createdb auth_db

# Create user (optional)
psql -d auth_db -c "CREATE USER auth_user WITH PASSWORD 'your_password';"
psql -d auth_db -c "GRANT ALL PRIVILEGES ON DATABASE auth_db TO auth_user;"
\`\`\`

**Option B: Cloud Database (Recommended)**
- **Supabase**: Create a new project at supabase.com
- **Railway**: Deploy PostgreSQL at railway.app
- **Neon**: Create database at neon.tech

### 2. Project Setup

1. **Download and extract the project**

2. **Install dependencies:**
   \`\`\`bash
   yarn install
   \`\`\`

3. **Set up environment variables:**
   \`\`\`bash
   cp .env.local.example .env.local
   \`\`\`
   
   Update `.env.local` with your database URL:
   \`\`\`env
   DATABASE_URL=postgresql://username:password@localhost:5432/auth_db
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   \`\`\`

4. **Initialize the database:**
   \`\`\`bash
   yarn db:init
   \`\`\`

5. **Start the development servers:**

   **Both servers together:**
   \`\`\`bash
   yarn dev
   \`\`\`

   **Frontend only:**
   \`\`\`bash
   yarn frontend
   \`\`\`

   **Backend only:**
   \`\`\`bash
   yarn backend
   \`\`\`

## 🔧 Available Scripts

- `yarn install` - Install all dependencies
- `yarn dev` - Start both frontend and backend in development mode
- `yarn frontend` - Start only the Next.js frontend (http://localhost:3000)
- `yarn backend` - Start only the Node.js backend (http://localhost:3001)
- `yarn dev:frontend` - Alternative command for frontend
- `yarn dev:backend` - Alternative command for backend
- `yarn build` - Build the Next.js app for production
- `yarn start` - Start both frontend and backend in production mode
- `yarn db:init` - Initialize database tables and indexes
- `yarn db:reset` - Reset database (drops and recreates tables)

## 🗄️ Database Schema

\`\`\`sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
\`\`\`

## 🔐 API Endpoints

- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/signin` - Sign in user
- `GET /api/auth/me` - Get current user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)
- `PUT /api/auth/password` - Change user password (protected)
- `DELETE /api/auth/account` - Delete user account (protected)
- `GET /api/users` - Get all users (protected)
- `GET /api/health` - Health check endpoint with database status

## 🎯 Usage

1. **Home Page**: Navigate to http://localhost:3000
2. **Sign Up**: Create a new account with name, email, and password
3. **Sign In**: Log in with your credentials
4. **Dashboard**: View your profile and account information (protected route)
5. **Profile Settings**: Update your name, email, or password
6. **Sign Out**: Log out and return to home page

## 🔒 Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Tokens**: Secure token-based authentication (7-day expiration)
- **Rate Limiting**: Prevents brute force attacks (5 attempts per 15 minutes)
- **Input Validation**: Server-side validation for all inputs
- **CORS**: Configured for frontend-backend communication
- **Security Headers**: Helmet.js for additional security
- **SQL Injection Protection**: Parameterized queries with pg library
- **UUID Primary Keys**: More secure than auto-incrementing integers

## 🚀 Production Deployment

### Environment Variables
\`\`\`env
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
JWT_SECRET=your-super-long-random-secret-key
NODE_ENV=production
FRONTEND_URL=https://your-frontend-domain.com
\`\`\`

### Deployment Options

**Backend:**
- Railway (recommended for PostgreSQL + Node.js)
- Heroku
- DigitalOcean App Platform
- AWS Elastic Beanstalk

**Frontend:**
- Vercel (recommended for Next.js)
- Netlify
- Railway

**Database:**
- Supabase (recommended)
- Railway PostgreSQL
- Neon
- AWS RDS

## 🔧 Customization

- **Styling**: Modify Tailwind classes in components
- **Database**: Extend schema in `server/database.js`
- **Authentication**: Add features like email verification, OAuth
- **UI**: Customize components in the `components/` directory

## 🐛 Troubleshooting

- **Database connection errors**: Check DATABASE_URL and ensure PostgreSQL is running
- **Port conflicts**: Change ports in package.json scripts
- **CORS errors**: Check FRONTEND_URL in environment variables
- **Token issues**: Clear localStorage and sign in again
- **Migration errors**: Run `npm run db:reset` to reset database

## 📚 Tech Stack

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Express, JWT, bcrypt
- **Database**: PostgreSQL with pg driver
- **Security**: Helmet, CORS, express-rate-limit, express-validator
- **Development**: Concurrently, Nodemon, dotenv
