# Together Culture — Full-Stack Web Application

A community membership platform built with Node.js, Express, MySQL, and vanilla HTML/CSS/JS.

---

## Project Structure

```
together-culture/
├── public/                  # All frontend files (served statically)
│   ├── css/
│   │   └── global.css       # Unified design system
│   ├── images/              # together.jpg, admin2.JPG, etc.
│   ├── index.html           # Landing page
│   ├── login.html           # Login  (wired to /api/login)
│   ├── register.html        # Registration (wired to /api/register)
│   ├── dashboard.html       # Admin dashboard (dynamic + charts)
│   ├── userdashboard.html   # Member dashboard (dynamic)
│   └── adminpage.html       # Register new admin
├── routes/
│   ├── auth.js              # /api/register, /api/login, /api/logout, /api/me, /admin_register
│   ├── admin.js             # /api/admin/* (admin only)
│   └── member.js            # /api/profile, /api/benefits, /api/content, /api/book, /api/bookings
├── middleware/
│   └── auth.js              # authenticateToken, adminOnly
├── db/
│   ├── connection.js        # mysql2 connection pool (query / run helpers)
│   └── schema.sql           # Full MySQL schema + seed data
├── app.js                   # Express entry point
├── package.json
├── .env.example
└── README.md
```

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:
```
PORT=3000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=together_culture

JWT_SECRET=some_very_long_random_secret_string_here

NODE_ENV=development
```

### 3. Create the MySQL database & tables

Log into MySQL and run the schema:

```bash
mysql -u root -p < db/schema.sql
```

Or paste the contents of `db/schema.sql` into MySQL Workbench / phpMyAdmin.

This creates the `together_culture` database with four tables (`users`, `content_modules`, `bookings`, `benefits`) and seeds a default admin account plus 5 sample content modules.

### 4. Add images

Place your images inside `public/images/`:
- `together.jpg` — landing page hero
- `admin2.JPG` — admin dashboard graphic

### 5. Run the server

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

Visit: [http://localhost:3000](http://localhost:3000)

---

## API Reference

### Auth (Public)
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/register` | Register a new user |
| POST | `/api/login` | Log in — sets JWT cookie |
| POST | `/api/logout` | Clear session cookie |
| GET  | `/api/me` | Return current user from token |
| POST | `/admin_register` | Register new admin (requires admin token) |

### Member (Login required)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/profile` | Get own profile |
| PUT | `/api/profile` | Update username, gender, interests |
| GET | `/api/benefits` | Get used / unused benefits |
| GET | `/api/content` | List all content modules |
| POST | `/api/book` | Book a content module |
| GET | `/api/bookings` | List own bookings |

### Admin (Admin role required)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/members` | All users |
| GET | `/api/admin/pending` | Pending users |
| POST | `/api/admin/approve` | Approve a user |
| POST | `/api/admin/reject` | Reject a user |
| DELETE | `/api/admin/delete/:id` | Delete a user |
| GET | `/api/admin/content` | List content modules |
| POST | `/api/admin/content` | Create content module |

---

## Default Admin Login

| Field | Value |
|-------|-------|
| Email | `admin@togetherculture.org` |
| Password | `secret` |

> ⚠️ Change this password immediately after first login.

---

## Security

- Passwords hashed with bcrypt (cost 10)
- JWT stored in `httpOnly` cookie (XSS-resistant)
- All SQL queries use `?` prepared statements (SQLi-resistant)
- Rate limiting: 20 requests / 15 min on auth endpoints
- Credentials in `.env` — never committed to git

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Server | Node.js + Express |
| Database | MySQL 8 (via `mysql2`) |
| Auth | JWT + bcryptjs |
| Frontend | HTML5, CSS3, Vanilla JS |
| Charts | Chart.js 4 |
| Security | express-rate-limit, httpOnly cookies |
