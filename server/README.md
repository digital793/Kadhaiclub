# Kadhai Club — Backend + Admin + Chatroom

## Stack
- **Express** + TypeScript API (`server/`)
- **MySQL** via Prisma
- **Socket.IO** for live chat
- React admin at `/admin`
- Auth-gated forms + chatroom

## Setup MySQL
1. Install MySQL locally (or XAMPP / MySQL Installer).
2. Create database:
   ```sql
   CREATE DATABASE kadhai_club CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Edit `server/.env` `DATABASE_URL`:
   ```
   DATABASE_URL="mysql://ROOT_USER:ROOT_PASSWORD@localhost:3306/kadhai_club"
   ```

## Install & seed
```bash
cd server
npm install
npm run db:setup
npm run dev
```

Default admin:
- Email: `admin@kadhaiclub.com`
- Password: `Admin@123`

## Frontend
```bash
# repo root
npm install
npm run dev
```

Vite proxies `/api`, `/uploads`, and `/socket.io` to `http://localhost:4000`.

## Key URLs
| URL | Purpose |
|-----|---------|
| `/register` | Full profile registration |
| `/login` | User login |
| `/profile` | Logged-in profile + submissions |
| `/chatroom` | Chat lobby (login required) |
| `/chatroom/:id` | Live room |
| `/admin/login` | Admin login |
| `/admin` | Manage casting, events, internships, submissions, apps, chat, users |

## Auth rules
- Submit work, casting apply, internship apply, chat → **must be logged in**
- Registration collects: name, email, password, phone, role, location, bio, portfolio, resume, optional avatar
