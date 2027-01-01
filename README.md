# 🎮 PORKALAM – Gaming Community Platform

PORKALAM is a full-stack gaming community platform designed to connect players, manage teams, organize scrims, and bring competitive gaming communities together. It provides dedicated experiences for players and administrators through a responsive interface and Supabase-powered backend.

## 🌐 Live Demo

[**Visit PORKALAM – Live on Vercel**](https://gaming-platform-site.vercel.app/)

## ✨ Key Features

- 🔐 **Authentication** – User registration, login, and account access.
- 👤 **Player Profiles** – Gamer Tag-based access and player information.
- 🛡️ **Teams & Squads** – Create teams, join using invitation codes, and manage members.
- ⚔️ **Arena & Scrims** – Explore events, publish challenges, and manage scrim requests.
- 🎯 **Match Management** – Accept challenges and manage match room information.
- 🛠️ **Admin Dashboard** – Dedicated administration for players, teams, and arena activities.
- 🔔 **Notifications** – Application notifications and updates.
- 🎨 **Theme Support** – Theme customization and responsive interface.
- 📖 **User Manual** – Platform guidance and instructions.
- 📱 **Responsive UI** – Designed for desktop, tablet, and mobile screens.

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Frontend | React 18, JavaScript, JSX |
| Build Tool | Vite 6 |
| Styling | CSS3 |
| Backend & Database | Supabase |
| Database Engine | PostgreSQL |
| Authentication | Supabase Auth |
| Database Security | Row Level Security (RLS) |
| Server-side Logic | Supabase Edge Functions, TypeScript |
| Client Integration | Supabase JavaScript SDK |
| Email Integration | EmailJS |
| Deployment | Vercel |
| Version Control | Git & GitHub |
| CI | GitHub Actions |

## 📂 Project Structure

```text
Gaming-platform-site/
├── .github/
│   └── workflows/              # GitHub Actions workflows
├── public/                     # Public assets and icons
├── src/
│   ├── components/             # Application UI components
│   ├── context/                # Authentication and theme contexts
│   ├── lib/                    # Supabase and notification utilities
│   ├── App.jsx                 # Main application
│   ├── App.css                 # Application styles
│   └── main.jsx                # Entry point
├── supabase/
│   └── functions/              # Supabase Edge Functions
├── package.json
├── package-lock.json
├── index.html
├── LICENSE
└── README.md
```

The repository also contains legacy HTML, CSS, and JavaScript files from earlier development.

## 🗄️ Backend & Database

PORKALAM uses **Supabase** for its backend infrastructure:

- PostgreSQL database for application data.
- Supabase Authentication for user accounts.
- Player profiles and team management.
- Team membership and invitation workflows.
- Arena events and scrim request management.
- Database functions and controlled operations.
- Row Level Security (RLS) policies.
- Supabase Edge Functions for selected server-side workflows.

## 🚀 Installation & Setup

### Prerequisites

- Node.js
- npm
- A Supabase project

### 1. Clone the Repository

```bash
git clone https://github.com/kamalesh06-tech/Gaming-platform-site-.git
```

### 2. Navigate to the Project Directory

```bash
cd Gaming-platform-site-
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Use your own Supabase project credentials.

### 5. Configure Supabase

- Set up the database using the SQL scripts in the `supabase/` directory.
- Configure Supabase Authentication.
- Apply the required database policies.
- Deploy and configure the required Edge Functions.

### 6. Start the Development Server

```bash
npm run dev
```

### 7. Create a Production Build

```bash
npm run build
```

### 8. Preview the Production Build

```bash
npm run preview
```

## ☁️ Deployment

PORKALAM is deployed on **Vercel** and connected to its GitHub repository.

- **Live Application:** https://gaming-platform-site.vercel.app/
- **Deployment Platform:** Vercel
- **Source Repository:** https://github.com/kamalesh06-tech/Gaming-platform-site-
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

When changes are pushed to the connected GitHub branch, Vercel can automatically create a new deployment.

## 🔒 Security

- Supabase Authentication.
- PostgreSQL Row Level Security (RLS).
- Role-based administrative access.
- Protected server-side operations.
- Environment-based application configuration.
- Private credentials kept out of source control.

Never commit `.env.local`, service-role keys, or other private credentials.

## 🎯 Project Objective

- Build a connected gaming community.
- Make team creation and collaboration easier.
- Simplify competitive scrim organization.
- Provide players with a shared gaming platform.
- Support organized community and administrative management.

## 👨‍💻 Developer

**Kamalesh N**

- [GitHub Profile](https://github.com/kamalesh06-tech)
- [Project Repository](https://github.com/kamalesh06-tech/Gaming-platform-site-)
- [Live Application](https://gaming-platform-site.vercel.app/)

---

*Built with React, Supabase, PostgreSQL, and a passion for gaming.*

**🎮 PORKALAM — Bringing Gaming Communities Together.**
