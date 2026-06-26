# Firebase GitHub OAuth Test Project

React + Vite + TypeScript app để test GitHub OAuth popup login qua Firebase Authentication.

## 🚀 Cài đặt & Chạy

### 1. Cấu hình Firebase

1. Vào [Firebase Console](https://console.firebase.google.com/) → Tạo project mới (hoặc dùng project có sẵn)
2. **Authentication** → **Sign-in method** → Bật **GitHub**
3. Copy **Client ID** và **Client Secret** từ GitHub OAuth App (xem bước 2)
4. Copy **Callback URL** từ Firebase (dạng `https://your-project.firebaseapp.com/__/auth/handler`)

### 2. Tạo GitHub OAuth App

1. GitHub → **Settings** → **Developer settings** → **OAuth Apps** → **New OAuth App**
2. Điền:
   - **Application name**: Tên app của bạn
   - **Homepage URL**: `http://localhost:5173`
   - **Authorization callback URL**: URL lấy từ Firebase ở bước 1
3. Sau khi tạo, copy **Client ID** và **Client Secret** → Dán vào Firebase Console

### 3. Lấy Firebase Config

1. Firebase Console → **Project Settings** (biểu tượng bánh răng)
2. Kéo xuống **Your apps** → Chọn Web app (tạo mới nếu chưa có)
3. Copy `firebaseConfig` object

### 4. Tạo file `.env`

```bash
cp .env.example .env
```

Điền các giá trị vào `.env`:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 5. Chạy Project

```bash
npm run dev
```

Mở [http://localhost:5173](http://localhost:5173)

---

## 📖 Flow đăng nhập

```
Trang Login → Click "Sign in with GitHub"
    → Popup GitHub OAuth mở ra
    → User authorize app
    → Redirect về /home
    → Hiển thị thông tin user + ID Token
```

## 🔑 Sử dụng ID Token với Backend

Sau khi đăng nhập, vào trang Home → click **"Lấy ID Token"** → Copy token.

Gửi token trong header:

```http
Authorization: Bearer <id_token>
```

Backend xác thực bằng Firebase Admin SDK:

```typescript
import { getAuth } from "firebase-admin/auth";

const decodedToken = await getAuth().verifyIdToken(idToken);
console.log(decodedToken.uid); // Firebase UID
```

## 📁 Cấu trúc Project

```
src/
├── firebase.ts              # Firebase initialization
├── context/
│   └── AuthContext.tsx      # Auth state management
├── hooks/
│   └── useGithubLogin.ts    # Login/logout hook
├── components/
│   └── ProtectedRoute.tsx   # Route guard
├── pages/
│   ├── LoginPage.tsx        # Trang đăng nhập
│   └── HomePage.tsx         # Trang sau khi login
├── App.tsx                  # Router setup
└── index.css                # Global styles
```
