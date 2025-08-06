#!/bin/bash

echo "🧶 Setting up project with Yarn..."

# Check if Yarn is installed
if ! command -v yarn &> /dev/null; then
    echo "❌ Yarn is not installed. Installing Yarn..."
    npm install -g yarn
fi

echo "📦 Installing dependencies with Yarn..."
yarn install

echo "🗄️ Setting up database..."
if command -v psql &> /dev/null; then
    if pg_isready &> /dev/null; then
        echo "📋 Creating database 'auth_db'..."
        createdb auth_db 2>/dev/null || echo "ℹ️ Database 'auth_db' already exists"
        
        echo "🔧 Initializing database tables..."
        yarn db:init
        
        echo "✅ Setup complete!"
        echo ""
        echo "🚀 Available commands:"
        echo "  yarn frontend  - Start frontend only (http://localhost:3000)"
        echo "  yarn backend   - Start backend only (http://localhost:3001)"
        echo "  yarn dev       - Start both servers"
        echo ""
        echo "📝 Don't forget to update your .env.local file with your database URL!"
    else
        echo "❌ PostgreSQL is not running. Please start it first:"
        echo "   macOS: brew services start postgresql"
        echo "   Ubuntu: sudo systemctl start postgresql"
    fi
else
    echo "⚠️ PostgreSQL not found. Please install it first:"
    echo "   macOS: brew install postgresql"
    echo "   Ubuntu: sudo apt-get install postgresql postgresql-contrib"
fi
