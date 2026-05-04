# Pharmacy ERP Web 💊 (Next.js Edition)

A premium, high-performance web-based ERP system for modern pharmacies.

## 🚀 Getting Started
1.  **Dependencies**: Wait for `npm install` to complete.
2.  **Database**: 
    - Configure your PostgreSQL connection in `.env`.
    - Run `npx prisma db push` to sync the schema.
3.  **Run**: Execute `npm run dev` to start the development server.
4.  **Login**:
    - **URL**: `http://localhost:3000/login`
    - **Username**: `admin`
    - **Password**: `admin123`

## 🌟 Features
- **Smart POS**: Fast checkout with fuzzy search (Arabic/English support).
- **Inventory Pro**: FEFO-based batch tracking and expiry alerts.
- **Analytics**: Beautiful dashboard and financial reports.
- **Security**: JWT-based authentication and Audit Logs.
- **Modern UI**: Dark mode, Glassmorphism, and smooth animations.

## 📂 Structure
- `src/app`: Next.js App Router (Pages & APIs).
- `src/components`: Premium UI components.
- `src/lib`: Logic, DB Client, and Auth utilities.
- `prisma`: Database schema.
