# 📁 FileShare-MERN-Application

A full-stack **MERN (MongoDB, Express, React, Node.js)** application that allows users to **upload, share, and manage files securely**.  
Users can register, log in, upload files, and share them through unique download links.


## 🚀 Features

### 👤 Authentication
- User Registration & Login using JWT
- Secure password hashing with bcrypt
- Protected routes with middleware

### 📦 File Management
- Upload files with progress bar
- Preview uploaded files
- Share files using unique links
- File size & type validation
- Delete or manage uploaded files

### 💾 Backend (Node.js + Express + MongoDB)
- RESTful API with error handling
- Multer for file uploads
- MongoDB for storing file metadata
- JWT-based authentication middleware

### 💻 Frontend (React + Vite)
- Clean and responsive UI
- Axios for API requests
- React Router for navigation
- Toast notifications for feedback
- Loading states and protected routes

---

## 🧩 Tech Stack

| Layer | Technology |
|-------|-------------|
| Frontend | React, Vite, Axios, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Authentication | JWT, bcrypt |
| File Upload | Multer |
| Hosting (optional) | Render / Vercel / MongoDB Atlas |

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/AbishekSathiyan/FileShare-MERN-Application.git
cd FileShare-MERN-Application
````

### 2️⃣ Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in `/backend` with:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm start
```

### 3️⃣ Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

---

## 🧠 API Endpoints

| Method | Endpoint             | Description              | Protected |
| ------ | -------------------- | ------------------------ | --------- |
| POST   | `/api/auth/register` | Register user            | ❌         |
| POST   | `/api/auth/login`    | Login user               | ❌         |
| POST   | `/api/files/upload`  | Upload a file            | ✅         |
| GET    | `/api/files/:id`     | Get file info / Download | ❌         |
| DELETE | `/api/files/:id`     | Delete file              | ✅         |

---



## 🧪 Future Enhancements

* Email file link sharing feature
* Drag-and-drop uploads
* File preview (PDF/Image)
* Expiry links for shared files
* Admin dashboard for monitoring uploads

---

## 🧑‍💻 Author

**Abishek Sathiyan**
💼 MERN Stack Developer
🔗 [LinkedIn](linkedin.com/in/abishek04/)
| [GitHub](github.com/AbishekSathiyan)

---

## 📄 License

This project is licensed under the **MIT License** – free to use and modify.

---
