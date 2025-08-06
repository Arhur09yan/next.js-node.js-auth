#!/bin/bash

echo "🗄️ Setting up PostgreSQL database for authentication app..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install it first:"
    echo "   macOS: brew install postgresql"
    echo "   Ubuntu: sudo apt-get install postgresql postgresql-contrib"
    echo "   Windows: Download from https://www.postgresql.org/download/"
    exit 1
fi

# Check if PostgreSQL is running
if ! pg_isready &> /dev/null; then
    echo "❌ PostgreSQL is not running. Please start it:"
    echo "   macOS: brew services start postgresql"
    echo "   Ubuntu: sudo systemctl start postgresql"
    exit 1
fi

# Create database
echo "📋 Creating database 'auth_db'..."
createdb auth_db 2>/dev/null || echo "ℹ️ Database 'auth_db' already exists"

# Create user (optional)
echo "👤 Creating database user 'auth_user'..."
psql -d auth_db -c "CREATE USER auth_user WITH PASSWORD 'auth_password';" 2>/dev/null || echo "ℹ️ User 'auth_user' already exists"
psql -d auth_db -c "GRANT ALL PRIVILEGES ON DATABASE auth_db TO auth_user;" 2>/dev/null

# Test connection
echo "🔌 Testing database connection..."
if psql -d auth_db -c "SELECT version();" &> /dev/null; then
    echo "✅ Database connection successful!"
    echo ""
    echo "📝 Add this to your .env.local file:"
    echo "DATABASE_URL=postgresql://auth_user:auth_password@localhost:5432/auth_db"
    echo ""
    echo "🚀 Now run: npm run db:init"
else
    echo "❌ Database connection failed"
    exit 1
fi
