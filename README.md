<h1 align="center">NEXORA — Learn. Practice. Excel.</h1>

<p align="center">
  <strong>An AI-powered platform for smarter interview preparation and career growth.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-AI%20Powered-8B5CF6?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Status-In%20Development-0B102B?style=for-the-badge" />
</p>

---

DEMO:https://nexora-k0wki5yty-nextgen-developers.vercel.app/dashboard

## 🚀 About NEXORA

NEXORA is an AI-powered career preparation platform designed to help students and aspiring developers improve their technical skills, prepare for interviews, build better resumes, and plan their professional journeys.

The platform brings multiple career-focused tools together in one place, using AI-powered services and a modular backend architecture.

---

## ✨ Key Modules

- **AI Interview Preparation:** Interview-focused workflows to help users practice and improve.
- **Resume Builder:** Create and improve professional resumes.
- **Resume Services:** Backend APIs for resume-related operations.
- **Career Roadmap:** Career guidance and personalized learning pathways.
- **Authentication:** Secure user authentication and session management.
- **Billing Integration:** Payment-related functionality.

---

## 🛠️ Technology Stack

| Technology | Purpose |
| --- | --- |
| React | Frontend development |
| Node.js | Backend runtime |
| Express.js | API gateway and backend services |
| MongoDB | Database |
| Redis | Session management |
| Firebase | Authentication infrastructure |
| Groq API | AI integration |
| Razorpay | Payment integration |
| Vercel | Frontend deployment |
| Render | Backend deployment |

---

## 🏗️ Architecture

NEXORA follows a modular service-based architecture.

```text
NEXORA
  |
  +-- React Frontend (Vercel)
  |
  +-- API Gateway (Render)
        |
        +------------+------------+
        |            |            |
     Auth API   Resume API   Interview API
        |            |            |
        +------------+------------+
        |
        +-- Additional Services (Roadmap / Billing)
        |
        +------------+------------+
        |                         |
     MongoDB                    Redis
    (User Data)           (Session Storage)
```

The API gateway routes requests to dedicated backend services and handles shared authentication and session middleware.

---

## 📂 API Structure

The API gateway exposes the following main routes:

| Endpoint | Purpose |
| --- | --- |
| `/api/auth` | Authentication operations |
| `/api/resume` | Resume-related operations |
| `/api/interview` | Interview-related operations |
| `/api/roadmap` | Career roadmap operations |
| `/api/billing` | Billing operations |
| `/api/me` | Current authenticated user |

Protected endpoints use Redis-backed session authentication.

---

## ⚙️ Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/JohnWeslyKurasa/NEXORA.git
```

### 2. Navigate to the Project
```bash
cd NEXORA
```

### 3. Install Dependencies
Install dependencies in the frontend, gateway, and individual backend service directories according to their respective `package.json` files.
```bash
npm install
```

### 4. Configure Environment Variables
Create environment files for the relevant services. The project requires configuration for:
- MongoDB connection
- Redis connection
- Frontend URL
- Backend service URLs
- Groq API key
- Firebase service account credentials
- Razorpay credentials

Example:
```env
MONGODB_URL=your_mongodb_connection
REDIS_URL=your_redis_connection
GROQ_API_KEY=your_groq_api_key
FRONTEND_URL=your_frontend_url
```

Configure the remaining service URLs and authentication/payment credentials according to each service.

> **Important:** Never commit API keys, passwords, Firebase credentials, or `.env` files to GitHub.

### 5. Run the Application
Start the frontend, API gateway, and backend services using their respective development scripts. Check each service's `package.json` for its exact start command.

---

## ☁️ Deployment

NEXORA uses a distributed deployment architecture.

| Component | Platform |
| --- | --- |
| Frontend | Vercel |
| API Gateway | Render |
| Backend Services | Render |
| Database | MongoDB |
| Session Storage | Redis |

Production services communicate through configured environment variables and API endpoints.

---

## 🔐 Security

- Session-based authentication
- Redis-backed session management
- Protected API routes
- Environment-based configuration
- Separate backend services for modular development

---

## 🎯 Project Goals

NEXORA aims to make career preparation more accessible by bringing interview practice, resume development, and career guidance into one integrated platform.

---

## 👨‍💻 Developer

**John Wesly Kurasa**  
B.Tech Student | Full-Stack Developer | Aspiring Software Engineer  
GitHub: [@JohnWeslyKurasa](https://github.com/JohnWeslyKurasa)  
LinkedIn: [John Wesly Kurasa](https://www.linkedin.com/in/john-wesly-kurasa-87a5bb36a/)

---

<p align="center">
  <strong>Built with passion, powered by AI.</strong><br/>
  NEXORA — Learn. Practice. Excel.
</p>
