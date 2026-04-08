# OCMS Frontend — Online Conference Management System

## 🚀 Cài đặt & Chạy

```bash
cd ocms-frontend
npm install
npm run dev          # Dev server tại http://localhost:3000
npm run build        # Production build
npm run preview      # Preview build
```

## 📁 Cấu trúc dự án

```
ocms-frontend/
├── index.html
├── vite.config.js           # Vite config + API proxy
├── tailwind.config.js       # Tailwind với design system OCMS
├── src/
│   ├── main.jsx             # Entry point
│   ├── App.jsx              # Router tổng
│   ├── styles/
│   │   └── globals.css      # Global CSS + Tailwind layers
│   ├── features/
│   │   ├── store.js         # Redux store
│   │   ├── auth/authSlice.js
│   │   └── notifications/notificationSlice.js
│   ├── services/
│   │   └── api.js           # Axios instance + tất cả API calls
│   ├── hooks/
│   │   ├── useAuth.js       # Auth state hook
│   │   ├── useSocket.js     # Socket.IO hooks
│   │   └── useDebounce.js
│   ├── utils/index.js       # Helpers: format, truncate...
│   ├── contexts/
│   │   └── SocketContext.jsx
│   ├── components/
│   │   ├── common/          # Badge, Avatar, Modal, Pagination...
│   │   └── layout/          # Navbar, Footer, Layouts
│   └── pages/
│       ├── HomePage.jsx
│       ├── auth/            # Login, Register, ForgotPw, Reset, Verify
│       ├── conferences/     # ConferenceList, ConferenceDetail
│       ├── organizer/       # Dashboard, Conferences, Form, Detail, Sessions, Registrations
│       ├── attendee/        # MyRegistrations, MyCertificates, Profile
│       ├── admin/           # AdminDashboard, AdminUsers, AdminConferences
│       ├── live/            # LiveSession (Q&A + Poll + Chat real-time)
│       └── NotFound.jsx
```

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#1F4E79` (Navy) |
| Accent | `#2E75B6` (Blue) |
| Success | `#27AE60` |
| Warning | `#F39C12` |
| Danger | `#E74C3C` |
| Font | Be Vietnam Pro |
| Border radius | `rounded-xl` (12px), `rounded-2xl` (16px) |

### Utility classes chính
```html
<div class="card">          <!-- card với shadow nhẹ -->
<div class="card-hover">    <!-- card với hover effect -->
<button class="btn-primary"> <!-- nút chính -->
<button class="btn-secondary"> <!-- nút phụ -->
<span class="badge-published"> <!-- badge status -->
<div class="skeleton">      <!-- loading skeleton -->
<input class="input">       <!-- form input chuẩn -->
```

## 🔌 API Config

Proxy được cấu hình tự động trong `vite.config.js`:
- `/api` → `http://localhost:5000`
- `/socket.io` → `ws://localhost:5000`

**Biến môi trường** (`.env`):
```
VITE_API_URL=http://localhost:5000
```

## 🌐 Các route chính

| Route | Component | Auth |
|-------|-----------|------|
| `/` | HomePage | Public |
| `/conferences` | ConferenceList | Public |
| `/conferences/:slug` | ConferenceDetail | Public |
| `/login` | LoginPage | Public |
| `/register` | RegisterPage | Public |
| `/my-registrations` | MyRegistrations | Auth |
| `/my-certificates` | MyCertificates | Auth |
| `/profile` | ProfilePage | Auth |
| `/live/:sessionId` | LiveSession | Auth |
| `/organizer/dashboard` | OrgDashboard | Organizer |
| `/organizer/conferences` | OrgConferences | Organizer |
| `/organizer/conferences/:id` | OrgConferenceDetail | Organizer |
| `/admin/dashboard` | AdminDashboard | Admin |
| `/admin/users` | AdminUsers | Admin |
| `/admin/conferences` | AdminConferences | Admin |

## ⚡ Tính năng chính

- **JWT Auth** với auto-refresh token
- **Role-based routing** (Admin / Organizer / Attendee / Public)
- **Real-time Q&A, Poll, Chat** qua Socket.IO
- **Responsive** Mobile + Tablet + Desktop
- **Dark sidebar** cho Admin layout
- **Stepper form** tạo hội thảo nhiều bước
- **QR Code** hiển thị vé tham dự
- **Export Excel** danh sách đăng ký
- **Skeleton loading** thay vì spinner
- **React Query** cache thông minh
