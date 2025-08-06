# Setting up Database with pgAdmin

This guide will help you create and configure a new database for the authentication project using pgAdmin.

## 📋 Step-by-Step Setup

### 1. Open pgAdmin
- Launch pgAdmin from your applications
- Connect to your PostgreSQL server (usually localhost)

### 2. Create New Database

**Right-click on "Databases" → "Create" → "Database..."**

**Database Settings:**
- **Database name**: `auth_app_db`
- **Owner**: `postgres` (or your preferred user)
- **Encoding**: `UTF8`
- **Template**: `template1`
- **Collation**: `en_US.UTF-8` (or your locale)

### 3. Run SQL Script

**Option A: Using pgAdmin Query Tool**
1. Right-click on `auth_app_db` → "Query Tool"
2. Copy and paste the SQL from `database/create-database.sql`
3. Click "Execute" (F5)

**Option B: Using SQL Shell**
1. Open SQL Shell (psql)
2. Connect to your database:
   \`\`\`sql
   \c auth_app_db
   \`\`\`
3. Run the SQL script

### 4. Configure Environment Variables

Update your `.env.local` file:
\`\`\`env
# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=auth_app_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# Full Database URL
DATABASE_URL=postgresql://postgres:your_postgres_password@localhost:5432/auth_app_db
\`\`\`

### 5. Test Connection

Run the test script:
\`\`\`bash
yarn db:test
\`\`\`

You should see:
\`\`\`
✅ Connection successful!
📊 PostgreSQL Version: PostgreSQL 15.x...
✅ Users table exists
👥 Current users in database: 0
\`\`\`

## 🔧 pgAdmin Configuration

### Connection Details
- **Host**: localhost
- **Port**: 5432 (default)
- **Database**: auth_app_db
- **Username**: postgres
- **Password**: [your postgres password]

### Viewing Tables
1. Expand `auth_app_db` → `Schemas` → `public` → `Tables`
2. You should see the `users` table
3. Right-click on `users` → "View/Edit Data" → "All Rows"

### Table Structure
The `users` table has these columns:
- `id` (UUID, Primary Key)
- `name` (VARCHAR(255))
- `email` (VARCHAR(255), Unique)
- `password` (VARCHAR(255))
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## 🚀 Quick Commands

\`\`\`bash
# Install dependencies
yarn install

# Test database connection
yarn db:test

# Initialize database (if needed)
yarn db:init

# Start frontend
yarn frontend

# Start backend
yarn backend
\`\`\`

## 🐛 Troubleshooting

### Connection Issues
1. **Check PostgreSQL is running**
   - Windows: Check Services
   - macOS: `brew services list | grep postgresql`
   - Linux: `sudo systemctl status postgresql`

2. **Verify credentials**
   - Username/password in `.env.local`
   - Database name exists in pgAdmin

3. **Port conflicts**
   - Default PostgreSQL port is 5432
   - Check if another service is using the port

### Common Errors

**"database does not exist"**
- Create the database in pgAdmin first
- Make sure DB_NAME matches the database name

**"password authentication failed"**
- Check DB_PASSWORD in `.env.local`
- Verify user has access to the database

**"connection refused"**
- PostgreSQL service is not running
- Check host and port settings

## 📊 Monitoring in pgAdmin

### View Database Activity
1. Right-click on `auth_app_db` → "Dashboard"
2. Monitor connections, queries, and performance

### Query History
1. Go to "Tools" → "Query History"
2. View all executed queries

### Backup Database
1. Right-click on `auth_app_db` → "Backup..."
2. Choose format and location
3. Click "Backup"

## 🔒 Security Notes

- Change default passwords in production
- Use environment variables for sensitive data
- Enable SSL for production databases
- Regularly backup your database
- Monitor database logs for suspicious activity
