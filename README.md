# INKBLOOM – Blogging Platform

INKBLOOM is a full-stack blogging platform built with React, Node.js, Express, and MongoDB. It provides a space for users to create, publish, explore, and share stories through a clean and user-friendly interface. Users can express their thoughts, interact with other writers, and manage their personal blogging experience.

## Features

- **User Authentication:** Register and log in to access personalized blogging features.
- **Blog Management:** Create, publish, edit, and manage blog posts.
- **Draft Management:** Save unpublished blogs as drafts.
- **Blog Exploration:** Browse and read published stories from the platform.
- **Like System:** Like blog posts and view updated like counts.
- **Comment System:** Add comments to blog posts and delete your own comments.
- **Bookmark System:** Save interesting blogs for later reading.
- **User Profiles:** Access personal profiles and published content.
- **Image Uploads:** Upload blog cover images using Cloudinary.
- **Admin Dashboard:** Access administrative features and platform management.
- **Feedback System:** Submit feedback through the application.
- **Progressive Web App (PWA):** Install INKBLOOM on supported devices for an app-like experience.
- **Responsive Design:** Access the platform across desktop and mobile devices.

## Live Application

- **Frontend:** https://inkbloom-six.vercel.app/
- **Backend API:** https://inkbloom-t9op.onrender.com
- **GitHub Repository:** https://github.com/Wajeehairam-11/INKBLOOM

## Technologies Used

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Lucide React
- Framer Motion
- Axios
- Node.js
- Express.js
- MongoDB
- Mongoose
- REST API
- JSON Web Token (JWT)
- Cloudinary
- Git & GitHub
- MongoDB Atlas
- Vercel
- Render

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Wajeehairam-11/INKBLOOM.git
```

### 2. Open the Project Folder

```bash
cd INKBLOOM
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Backend Environment Variables

Create a `.env` file inside the backend folder and configure the required environment variables.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Configure other environment variables required by your backend configuration, including Cloudinary and email settings if applicable.

### 5. Start the Backend Server

```bash
npm run dev
```

### 6. Install Frontend Dependencies

Open another terminal:

```bash
cd INKBLOOM/frontend
npm install
```

### 7. Configure Frontend Environment Variables

Create a `.env` file inside the frontend folder.

```env
VITE_API_URL=http://localhost:5000/api
```

### 8. Start the Frontend

```bash
npm run dev
```

Open the local URL displayed in your terminal to access INKBLOOM.

## Database

INKBLOOM uses MongoDB Atlas for storing application data, including user accounts, blog posts, comments, likes, bookmarks, and other blogging-related information.

Mongoose is used for database connectivity, schema definition, and data management.

Cloudinary is integrated for blog cover image uploads and media storage.

## Deployment

- **Frontend:** Deployed on Vercel.
- **Backend:** Deployed on Render.
- **Database:** Hosted on MongoDB Atlas.
- **Image Storage:** Cloudinary.

## Project Purpose

This project was developed as part of the Syntecxhub internship program to demonstrate practical knowledge of React.js, Node.js, Express.js, MongoDB, REST API development, authentication, image uploads, and full-stack web application development.

## Author

**Shaik Wajeeha Iram**

B.Tech Computer Science and Engineering | 2025

GitHub: [Wajeehairam-11](https://github.com/Wajeehairam-11)

---

**INKBLOOM – Write. Share. Inspire.**