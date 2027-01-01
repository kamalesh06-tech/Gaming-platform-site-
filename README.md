# 🎮 PORKALAM — Gaming Community Platform

<p align="center">
  <strong>One Platform. Every Gamer. Endless Possibilities.</strong>
</p>

<p align="center">
  A full-stack gaming community platform built to connect players, manage teams, organize scrims, and bring competitive gaming communities together.
</p>

<p align="center">
  <a href="https://gaming-platform-site.vercel.app/"><img src="https://img.shields.io/badge/Live%20Demo-Visit%20PORKALAM-00C853?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo"></a>
  <a href="https://github.com/kamalesh06-tech/Gaming-platform-site-"><img src="https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github" alt="GitHub"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black">
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat&logo=vite&logoColor=white">
  <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=flat&logo=supabase&logoColor=white">
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat&logo=postgresql&logoColor=white">
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg?style=flat">
</p>

---

## 🌟 About the Project

**PORKALAM** is a full-stack gaming community and competitive gaming management platform designed to make gaming communities more connected and organized.

Instead of being just a collection of static pages, PORKALAM combines a React-based frontend with Supabase backend services, authentication, PostgreSQL database management, Row Level Security, and server-side Edge Functions.

The platform provides separate experiences for players and administrators, supporting team collaboration, competitive challenges, player management, and community interaction.

## ✨ Features

### 👤 Player Management
- User registration and authentication.
- Gamer Tag-based account access.
- Player profiles and account information.
- Role-based user access.
- Account deletion request workflow.

### 🛡️ Teams & Squads
- Create and manage gaming teams.
- Join teams using invitation codes.
- Public and invite-only team visibility.
- Team leader and member roles.
- Team member management.

### ⚔️ Arena & Scrims
- Explore gaming events.
- Create and publish scrim challenges.
- Discover and accept challenges from other teams.
- Edit and remove eligible scrim requests.
- Manage match room information.
- Refresh community listings with updated data.

### 🛠️ Administration
- Dedicated admin dashboard.
- Arena and team administration.
- Player and account management.
- Protected administrative operations.

### 🎯 More Platform Features
- Gaming discovery section.
- Issue reporting interface.
- Contact section.
- User manual and platform guidelines.
- Notifications and theme support.
- Responsive user interface.

---

## 💻 Tech Stack

| Category | Technology |
|---|---|
| Frontend | React 18, JavaScript, JSX |
| Build Tool | Vite 6 |
| Styling | CSS3 |
| Backend Services | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Database Security | Row Level Security (RLS) |
| Server-side Logic | Supabase Edge Functions, TypeScript |
| Client Integration | Supabase JavaScript SDK |
| Email Integration | EmailJS |
| Deployment | Vercel |
| Version Control | Git & GitHub |
| CI | GitHub Actions |

---

## 🏗️ Application Architecture

PORKALAM uses a frontend-to-backend architecture where the React application communicates with Supabase services.

```mermaid
flowchart TD
    A[Player / Admin] --> B[React Frontend - Vite]
    B --> C[Application Components]
    B --> D[Authentication Context]
    B --> E[Supabase Client]

    E --> F[Supabase Auth]
    E --> G[PostgreSQL Database]

    G --> H[Row Level Security]
    E --> I[Supabase Edge Functions]

    I --> J[Server-side Operations]
    H --> G
```

**How it works:**
- **Frontend:** Handles the interface, navigation, and user interactions.
- **Authentication:** Manages account access and user sessions.
- **Database:** Stores player profiles, teams, events, and scrim information.
- **Security:** Uses database policies and role-based access.
- **Edge Functions:** Handle selected server-side workflows.

---

## 📁 Project Structure

```text
Gaming-platform-site/
│
├── .github/
│   └── workflows/
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── components/
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminArena.jsx
│   │   ├── AdminTeams.jsx
│   │   ├── Arena.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Explore.jsx
│   │   ├── Teams.jsx
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   └── ...
│   │
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   │
│   ├── lib/
│   │   ├── notifications.js
│   │   └── supabase.js
│   │
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
├── supabase/
│   ├── functions/
│   │   ├── admin-delete-account/
│   │   ├── admin-remove-deletion-request/
│   │   └── gamer-tag-login/
│   │
│   └── SQL scripts and database policies
│
├── package.json
├── package-lock.json
├── index.html
├── LICENSE
└── README.md
```

The repository also retains legacy static HTML, CSS, and JavaScript files from earlier development.

---

## 🗄️ Database & Backend

PORKALAM uses **Supabase and PostgreSQL** as its backend infrastructure.

The database supports:

- Player profiles and account information.
- Team records and team memberships.
- Arena events and scrim requests.
- Match room information.
- Database functions and controlled operations.
- Row Level Security policies.
- Administrative workflows.

Selected backend operations are handled through Supabase Edge Functions.

### 🔐 Security

- Supabase authentication.
- PostgreSQL Row Level Security.
- Role-based administrative access.
- Protected server-side operations.
- Environment-based application configuration.

---

## 🚀 Getting Started

Follow these steps to run PORKALAM locally.

### Prerequisites

- Node.js
- npm
- A Supabase project

### 1. Clone the Repository

```bash
git clone https://github.com/kamalesh06-tech/Gaming-platform-site-.git

cd Gaming-platform-site-
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Use your own Supabase project credentials.

**Important:** Never expose service-role keys, private credentials, or secrets in frontend environment variables.

### 4. Configure Supabase

- Set up the database using the SQL scripts in `supabase/`.
- Configure authentication.
- Apply the required database policies.
- Deploy and configure the required Edge Functions.

### 5. Start the Development Server

```bash
npm run dev
```

### 6. Build for Production

```bash
npm run build
```

### 7. Preview Production Build

```bash
npm run preview
```

---

## ☁️ Deployment

PORKALAM is deployed using **Vercel** and connected to its GitHub repository.

<p align="center">
  <a href="https://gaming-platform-site.vercel.app/">
    <strong>🌐 Visit the Live Application</strong>
  </a>
</p>

The application uses Vite's production build output (`dist`) for deployment.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome!

1. Fork this repository.
2. Create a new feature branch.
3. Make your changes.
4. Test your implementation.
5. Submit a pull request.

Please do not commit environment files, credentials, or private keys.

---

## 📜 License

This project is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for more information.

---

<p align="center">
  <strong>Built with React, Supabase, PostgreSQL, and a passion for gaming. ❤️</strong>
</p>

<p align="center">
  🎮 <strong>PORKALAM — Bringing Gaming Communities Together.</strong>
</p>
