New behavior:

1. Expo Go (QR from Expo app):
npm start
or
npm run start:go

2. Development Build / Dev APK:
npm run start:dev

3. Android quick launch:
Expo Go path: npm run android or npm run android:go
Dev client path: npm run android:dev















# 🍛 LankaEats — Sri Lankan Food Ordering App

A complete full-stack mobile food ordering application built with **React Native (Expo)** + **Node.js/Express** + **MongoDB**.

---

## 📁 Project Structure

```
LankaEats_WMT/
  ├── frontend/          ← React Native Expo Frontend
  └── backend/   ← Node.js + Express + MongoDB Backend
```

---

## 🚀 Backend Setup (`backend`)

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
Edit `.env` with your real MongoDB URI:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/lankaeats
JWT_SECRET=lankaeats_super_secret_jwt_key_2024
NODE_ENV=development
```

### 3. Seed the Database
```bash
npm run seed
```
Creates:
- Admin: `admin@lankaeats.lk` / `admin123`
- User:  `user@lankaeats.lk`  / `user123`
- 8 authentic Sri Lankan menu items

### 4. Start the Server
```bash
npm run dev        # Development (nodemon)
npm start          # Production
```
Server runs at: `http://localhost:5000`

---

## 📱 Frontend Setup (`frontend`)

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Update API Base URL
Edit `app/services/api.js`:
```js
// For local development (use your machine's IP):
const API_BASE_URL = 'http://192.168.1.x:5000/api';

// For production (after deploying to Render):
const API_BASE_URL = 'https://lankaeats-backend.onrender.com/api';
```

### 3. Start the App
```bash
npx expo start
```
Scan QR code with **Expo Go** app on your phone.

---

## 🌐 API Endpoints

| Module   | Method | Endpoint                        | Access  |
|----------|--------|---------------------------------|---------|
| Auth     | POST   | `/api/auth/register`            | Public  |
| Auth     | POST   | `/api/auth/login`               | Public  |
| Auth     | GET    | `/api/auth/profile`             | Private |
| Auth     | PUT    | `/api/auth/profile`             | Private |
| Menu     | GET    | `/api/menu`                     | Public  |
| Menu     | GET    | `/api/menu/:id`                 | Public  |
| Menu     | POST   | `/api/menu`                     | Admin   |
| Menu     | PUT    | `/api/menu/:id`                 | Admin   |
| Menu     | DELETE | `/api/menu/:id`                 | Admin   |
| Orders   | POST   | `/api/orders`                   | Private |
| Orders   | GET    | `/api/orders/my`                | Private |
| Orders   | GET    | `/api/orders`                   | Admin   |
| Orders   | GET    | `/api/orders/:id`               | Private |
| Orders   | PUT    | `/api/orders/:id/status`        | Admin   |
| Cart     | GET    | `/api/cart`                     | Private |
| Cart     | POST   | `/api/cart/add`                 | Private |
| Cart     | PUT    | `/api/cart/update/:itemId`      | Private |
| Cart     | DELETE | `/api/cart/remove/:itemId`      | Private |
| Cart     | DELETE | `/api/cart/clear`               | Private |
| Reviews  | POST   | `/api/reviews`                  | Private |
| Reviews  | GET    | `/api/reviews/:menuItemId`      | Public  |
| Reviews  | PUT    | `/api/reviews/:id`              | Private |
| Reviews  | DELETE | `/api/reviews/:id`              | Private |
| Delivery | POST   | `/api/delivery`                 | Admin   |
| Delivery | GET    | `/api/delivery`                 | Admin   |
| Delivery | GET    | `/api/delivery/:orderId`        | Private |
| Delivery | PUT    | `/api/delivery/:id`             | Admin   |

---

## 🎨 Design System

| Token       | Value     | Usage                   |
|-------------|-----------|-------------------------|
| Primary     | `#E63946` | Sri Lankan Red          |
| Secondary   | `#F4A261` | Saffron Orange          |
| Accent      | `#2A9D8F` | Ceylon Teal             |
| Background  | `#FFF8F0` | Warm Cream              |
| Text        | `#1A1A2E` | Dark Navy               |
| Muted       | `#6B7280` | Gray                    |

---

## 👥 Team Responsibilities

| Feature     | Member    | Files                                    |
|-------------|-----------|------------------------------------------|
| Auth        | Minel     | `authController`, `authRoutes`, `User`   |
| Menu        | Dilshan   | `menuController`, `menuRoutes`, `MenuItem` |
| Orders      | Madaw     | `orderController`, `orderRoutes`, `Order` |
| Cart        | Dilupama  | `cartController`, `cartRoutes`, `Cart`   |
| Reviews     | Dharshana | `reviewController`, `reviewRoutes`, `Review` |
| Delivery    | Ashfak    | `deliveryController`, `deliveryRoutes`, `Delivery` |

---

## ☁️ Deployment (Render)

1. Push `backend/` to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `node server.js`
5. Add all `.env` variables in Render's Environment tab
6. Update `API_BASE_URL` in `app/services/api.js` with your Render URL
