# Connectify 🚀

> A modern, responsive, full-stack social media application built with Node.js, Express.js, MongoDB, EJS, and an Instagram-inspired Midnight Dark UI.

![Connectify Preview](public/images/hero.jpg)

---

## ✨ Features

- **🔒 Authentication & Security**:
  - Secure JWT (JSON Web Token) authentication stored in HTTP-only cookies.
  - Password hashing with `bcrypt`.
  - Registration, Sign-in, and Logout management.
  - Protected routes via custom `isloggedin` authentication guard middleware.

- **📸 Photo & Media Uploads**:
  - Image uploading for posts and user profile pictures powered by `multer`.
  - File validation (JPEG, PNG, GIF, WebP) with size limit checks.
  - Static media serving via Express.

- **❤️ Dynamic Reactions & Interactions**:
  - Interactive AJAX heart like toggling without full-page reloads.
  - Real-time character counter for post creation (500-character limit).
  - Auto-dismissing flash alerts for instant user feedback.

- **👤 Profile Management**:
  - Custom profile pictures with Instagram-style gradient story rings.
  - Inline profile editor for updating name, age, bio, and avatar.
  - Personal post stream with user stats.

- **🔑 Secure Password Reset**:
  - Password reset token generation via crypto.
  - Integration with `nodemailer` for email dispatch.

- **🎨 Instagram Midnight Dark Theme**:
  - OLED dark background with ambient network graphics wallpaper.
  - Google's *Grand Hotel* script font for the brand logo.
  - Fully responsive across Desktop, Laptop, Tablet, and Mobile screens.

---

## 🛠 Stack

- **Backend**: Node.js, Express.js (v5), MongoDB, Mongoose ORM, JWT, bcrypt, Multer, Nodemailer
- **Frontend**: EJS (Embedded JavaScript templates), Custom Vanilla CSS (Design Tokens, Glassmorphism), Client-Side JS (Fetch API)

---

## 📂 Project Structure

```
Connectify/
├── config/
│   ├── db.js              # MongoDB connection setup
│   └── mail.js            # Nodemailer transport & reset email template
├── models/
│   ├── user.js            # User Mongoose schema (name, email, age, bio, profilePicture, posts)
│   └── post.js            # Post Mongoose schema (content, postImage, users, likes, timestamps)
├── public/
│   ├── images/            # Static image assets & upload storage
│   ├── javascripts/
│   │   └── main.js        # Client-side JS (AJAX likes, alerts, char counter)
│   └── stylesheets/
│       └── style.css      # Custom CSS design system (Instagram theme, responsive grid)
├── views/
│   ├── partials/
│   │   ├── header.ejs     # HTML head, fonts, icon library
│   │   ├── navbar.ejs     # Instagram-style sticky navigation bar
│   │   ├── footer.ejs     # Footer & script loaders
│   │   ├── flash.ejs      # Notification banner alerts
│   │   └── post-card.ejs  # Reusable post component
│   ├── index.ejs          # Landing & Registration page
│   ├── login.ejs          # Sign-in page
│   ├── feed.ejs           # Global community feed
│   ├── profile.ejs        # User profile & post creator
│   ├── edit.ejs           # Edit post view
│   ├── forgotpassword.ejs # Request password reset email
│   └── resetpassword.ejs  # Password reset form
├── .env                   # Environment variables
├── index.js               # Express application server entry point
├── package.json           # Node.js dependencies & project scripts
└── README.md              # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16+ recommended)
- [MongoDB](https://www.mongodb.com/) running locally or a MongoDB Atlas URI

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/Connectify.git
   cd Connectify
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URL=mongodb://127.0.0.1:27017/socialmedialike
   JWT_SECRET=your_jwt_secret_key
   EMAIL=your_email@gmail.com
   PASSWORD=your_app_password
   ```

4. **Start the application**:
   ```bash
   node index.js
   ```

5. **Open in Browser**:
   Navigate to `http://localhost:3000`

---

## 📡 API & App Routes Summary

| Endpoint | Method | Protected | Description |
| :--- | :--- | :--- | :--- |
| `/` | `GET` | No | Landing & Registration page |
| `/signup` | `POST` | No | Create a new user account |
| `/login` | `GET` / `POST` | No | Login view & authentication handler |
| `/logout` | `GET` | No | Clear auth token cookie & logout |
| `/feed` | `GET` | Yes | Global community posts feed |
| `/profile` | `GET` / `POST` | Yes | View user profile & publish new post (with photo) |
| `/profile/edit` | `POST` | Yes | Update user info & profile picture |
| `/like/:id` | `POST` | Yes | Toggle like/unlike on a post (AJAX supported) |
| `/edit/:id` | `GET` | Yes | View edit post form |
| `/update/:id` | `POST` | Yes | Update post content & photo |
| `/delete/:id` | `GET` | Yes | Delete owned post |
| `/forgot-password` | `GET` / `POST` | No | Password reset email request |
| `/reset-password/:token` | `GET` / `POST` | No | Password reset handler |

---

## 📝 License

This project is open source and available under the [ISC License](LICENSE).
