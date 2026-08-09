# Connectify 🚀

> A modern, responsive full-stack social media web application where users can create profiles, share posts with images, discover posts from other users, and interact through likes.

Connectify is a full-stack social media platform built with Node.js, Express.js, MongoDB, and EJS. It allows users to create accounts, manage their profiles, upload photos, create and edit posts, explore a community feed, and interact with other users' posts.

---

## ✨ Features

### 🔐 Authentication & Security

- **User Registration & Login**
- **JWT-based authentication**
- Authentication stored in **HTTP-only cookies**
- Password hashing using **bcrypt**
- Protected routes using custom `isloggedin` middleware
- Secure logout functionality
- Forgot password functionality
- Secure password reset using crypto-generated tokens
- Password reset emails using **Nodemailer**

### 📸 Posts & Media

- Create posts with text and images
- Upload images using **Multer**
- Support for **JPEG, PNG, GIF, and WebP**
- File type and size validation
- Edit existing posts
- Delete owned posts
- View posts created by other users

### ❤️ Social Interactions

- View other users' posts
- Like / unlike posts
- Real-time character counter for post creation
- Comment on posts

### 👤 Profile Management

- Custom profile pictures
- Instagram-inspired profile design
- Edit profile information
- Update name, age, bio, and profile picture
- View personal posts

### 🔑 Password Recovery

- Forgot password functionality
- Secure password reset tokens
- Password reset through email
- Email delivery using **Nodemailer**

### 🎨 Midnight Dark UI

- Instagram-inspired dark interface
- Glassmorphism-inspired UI
- Responsive design across:
  - Desktop
  - Laptop
  - Tablet
  - Mobile

---

## 📸 Screenshots

### 🏠 Landing / Registration Page

![Landing Page](screenshots/register.png)

### 🔐 Login Page

![Login Page](screenshots/login.png)

### 📰 Community Feed

![Community Feed](screenshots/feed.png)

### 👤 User Profile

![User Profile](screenshots/profile.png)


> **Note:** Add your screenshots inside the `screenshots` folder in the project root.

---

## 🛠 Tech Stack

### Backend

- **Node.js**
- **Express.js v5**
- **MongoDB**
- **Mongoose**
- **JWT**
- **bcrypt**
- **Multer**
- **Nodemailer**

### Frontend

- **EJS**
- **HTML5**
- **CSS3**
- **Vanilla JavaScript**
- **Fetch API**
- Responsive CSS
- Glassmorphism-inspired UI

---


## Installation

Follow these steps to run Connectify locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Manasviii28/Connectify.git
```

### 2. Navigate to the Project Directory

```bash
cd Connectify
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Create Environment Variables

Create a `.env` file in the root directory of the project and add the following:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=3000
```

Replace the placeholder values with your actual MongoDB connection string and JWT secret.

### 5. Start the Application

For development:

```bash
npm run dev
```

Or, if your project uses the regular start script:

```bash
npm start
```

### 6. Open the Application

Once the server is running, open your browser and visit:

```text
http://localhost:3000
```

The Connectify application should now be running locally.

## 📂 Project Structure

```text
Connectify/
├── config/
│   ├── db.js
│   └── mail.js
│
├── models/
│   ├── user.js
│   └── post.js
│
├── public/
│   ├── images/
│   ├── javascripts/
│   │   └── main.js
│   └── stylesheets/
│       └── style.css
│
├── views/
│   ├── partials/
│   │   ├── header.ejs
│   │   ├── navbar.ejs
│   │   ├── footer.ejs
│   │   ├── flash.ejs
│   │   └── post-card.ejs
│   │
│   ├── index.ejs
│   ├── login.ejs
│   ├── feed.ejs
│   ├── profile.ejs
│   ├── edit.ejs
│   ├── forgotpassword.ejs
│   └── resetpassword.ejs
│
├── .env
├── index.js
├── package.json
└── README.md
