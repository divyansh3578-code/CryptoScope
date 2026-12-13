# 🚀 CryptoScope — Real-Time Crypto Analytics & Learning Platform

**Live demo:** https://CryptoScope-data.onrender.com

CryptoScope is a web app for tracking cryptocurrency prices and markets in real time. It includes a Bitcoin chart, price alerts, a simple portfolio tracker, and a beginner learning path. Market data comes from the public CoinGecko API, so no API key is needed.

> The free hosting plan sleeps after inactivity. If the page takes a moment to load, wait about a minute and refresh.

## ✨ Features

- **Live prices:** top 24 coins, refreshed every 60 seconds, with 7-day sparklines
- **Coin details:** click any coin for 24h change, market cap, volume, high/low, and supply
- **Price alerts:** get notified when a coin goes above or below a target price
- **Bitcoin chart:** switch between 1D, 1W, 1M, 3M, and 1Y
- **Market overview:** total market cap, 24h volume, BTC dominance, and Fear & Greed index
- **Portfolio tracker:** record holdings and see profit and loss
- **Learning path:** six beginner modules on blockchain and crypto
- **Accounts:** sign up and log in with hashed passwords and secure session cookies

## 🛠️ Tech Stack

- **Frontend:** HTML, CSS, JavaScript, Chart.js, Vanta.js
- **Backend:** Node.js, Express
- **Database:** MongoDB (Mongoose)
- **Auth:** bcrypt password hashing, JWT in httpOnly cookies
- **Hosting:** Render (app), MongoDB Atlas (database)
- **Data:** CoinGecko API, alternative.me (Fear & Greed)

## 📂 Project Structure

```
CryptoScope/
├── package.json
├── .env.example                  # Copy to .env and fill in
├── server/
│   ├── index.js                  # Express server, page access control, static files
│   ├── models/User.js            # MongoDB user model
│   └── routes/auth.js            # /api/auth: signup, login, logout
└── frontend/
    ├── Login.html / Login.css    # Login page (opens first)
    ├── Signup.html / Signup.css  # Signup page
    ├── index.html                # Dashboard (requires login)
    ├── scope.js                  # Live data, chart, alerts, email signup
    ├── style.css
    ├── crypto_portfolio_tracker.html
    └── learning-section (1).html
```

## ⚙️ Running Locally

You need [Node.js 18+](https://nodejs.org) and a MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster works well).

1. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com/divyansh3578-code/CryptoScope.git
   cd CryptoScope
   npm install
   ```
2. Create your environment file:
   ```bash
   cp .env.example .env
   ```
   Then edit `.env`:
   - `MONGODB_URI`: your MongoDB connection string
   - `JWT_SECRET`: a long random string. Generate one with:
     ```bash
     node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
     ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open http://localhost:3000. You'll see the login page first.

## ☁️ Deployment

The app runs as a Node web service on [Render](https://render.com), with the database on MongoDB Atlas.

1. In MongoDB Atlas, create a cluster, add a database user, and allow network access (`0.0.0.0/0` for Render).
2. On Render, create a **Web Service** from this repo with:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
3. Add these environment variables in Render:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `NODE_ENV` = `production`

## 🔌 API

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/signup` | Create an account |
| POST | `/api/auth/login` | Log in and set a session cookie |
| POST | `/api/auth/logout` | Clear the session cookie |

## 🔒 Security

- Passwords are hashed with bcrypt and never stored in plain text.
- Session tokens are signed JWTs stored in httpOnly cookies, so page scripts can't read them.
- Login is limited to 20 attempts per 15 minutes per IP address.
- Dashboard pages redirect to login unless a valid session exists.

## 🚧 Future Enhancements

- Sync portfolio and alerts to the user's account
- Connect email signups to a mailing list
- Forgot-password flow
- More learning modules

## 👨‍💻 Author

**Divyansh Gupta**
Java Backend Engineer and GenAI developer, CS student at IIIT Nagpur.
- Portfolio: https://divyansh-exe.vercel.app
- LinkedIn: https://linkedin.com/in/divyansh-gupta-269334373

## 📜 License

This project is licensed under the MIT License.
