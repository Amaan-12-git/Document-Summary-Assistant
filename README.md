# 📄 SummarizeX — Document Summary Assistant

SummarizeX is a full-stack web application that allows users to upload **documents, PDFs, or images** and instantly generate **clear, concise summaries**. It’s built with a **React + Tailwind frontend** and a **Node.js + Express + MongoDB backend**.

---

## 🔗 Live Demo

🚀 [SummarizeX is live here](https://document-summary-assistant-dia1.onrender.com)

---

## 🚀 Features

- 📂 **Upload documents, PDFs, or images** for quick processing
- ✂️ **Choose summary length** — short, medium, or long
- 🌐 **Supports multiple languages** (summaries are in English)
- 🔐 **User authentication** (Google OAuth & JWT-based sessions)
- 🖥️ **Responsive UI** with smooth animations
- 🛠️ **MERN-based architecture** for scalability and speed

---

## 🛠️ Tech Stack

- **Frontend:** React, Tailwind CSS, Framer Motion, React Router
- **Backend:** Node.js, Express.js, JWT authentication
- **Database:** MongoDB with Mongoose
- **AI Model:** Google Generative AI (Gemini)
- **Other Tools:** bcrypt, cookie-parser, cors, dotenv

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Amaan-12-git/Document-Summary-Assistant.git
cd Document-Summary-Assistant
```

### 2. Create a .env file

```bash
PORT=5000
ORIGIN=http://localhost:5173
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/summarizex
JWT_SECRET=your_jwt_secret
JWT_TIMEOUT=your_jwt_timeout
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google
```

### 3. Build the project

```bash
npm run build
```

### 4. Start the project

```bash
npm start
```

The app will run on the port you specified (e.g., **http://localhost:5000**).

## 📂 Project Structure

```bash
Document-Summary-Assistant/
├── client/               # React frontend
│   ├── public/           # Static files (favicon, etc.)
│   ├── src/              # React components & pages
│   └── dist/             # Production build output
├── server/               # Express backend
│   ├── routes/           # API routes
│   ├── controllers/      # Controller logic
│   └── models/           # Database models
├── .env                  # Environment variables
├── package.json          # Project scripts & dependencies
└── README.md
```
