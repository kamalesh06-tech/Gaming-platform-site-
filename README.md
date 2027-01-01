

\# PORKALAM — Full-Stack Gaming Community Platform



<p align="center">

&#x20; <strong>A full-stack platform built to bring competitive gamers, teams, and gaming communities together.</strong>

</p>



<p align="center">

&#x20; <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react\&logoColor=black" />

&#x20; <img src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite\&logoColor=white" />

&#x20; <img src="https://img.shields.io/badge/Supabase-Backend-3FCF8E?logo=supabase\&logoColor=white" />

&#x20; <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql\&logoColor=white" />

&#x20; <img src="https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel" />

&#x20; <img src="https://img.shields.io/badge/License-MIT-green.svg" />

</p>



\---



\## Overview



\*\*PORKALAM\*\* is a full-stack gaming community and competitive gaming management platform designed to connect players, organize teams, coordinate scrims, and manage gaming activities through a unified application.



It is more than a static website or a collection of frontend pages. PORKALAM integrates an interactive React frontend with Supabase-powered backend services, authentication, a PostgreSQL database, database security policies, and server-side Edge Functions.



The platform provides dedicated experiences for players and administrators, with data-driven features that connect users and their activities through a structured backend.



\*\*Live Application:\*\* https://gaming-platform-site.vercel.app/



\*\*Source Code:\*\* https://github.com/kamalesh06-tech/Gaming-platform-site-



\---



\## Key Features



\### Player \& Account Management

\- Player registration and authentication.

\- Gamer ID-based account access.

\- Player profiles and editable account information.

\- Account role management.

\- Account deletion request workflow.



\### Teams \& Squads

\- Create and manage gaming teams.

\- Join teams using unique invitation codes.

\- Open and invite-only team visibility.

\- Team leader and member roles.

\- Member management and team participation.



\### Arena \& Scrim Management

\- Browse gaming events.

\- Create and publish scrim challenges.

\- Find and accept challenges from other teams.

\- Select teams for competitive matches.

\- Edit or remove eligible scrim requests.

\- Manage match room information.

\- Automatic data refresh for community listings.



\### Administration

\- Dedicated admin dashboard.

\- Administrative arena and team management.

\- Player and account management capabilities.

\- Role-based access and protected operations.



\### Additional Platform Features

\- Interactive gaming discovery section.

\- Issue tracking interface.

\- Contact interface.

\- User manual and platform guidelines.

\- Responsive interface and theme support.

\- Notifications and user feedback.



\---



\## Technology Stack



| Layer | Technologies |

|---|---|

| Frontend | React 18, JavaScript, JSX |

| Build Tool | Vite 6 |

| Styling | CSS3, responsive CSS |

| Backend Services | Supabase |

| Database | PostgreSQL |

| Authentication | Supabase Auth |

| Database Security | PostgreSQL Row Level Security (RLS) |

| Server-side Logic | Supabase Edge Functions, TypeScript |

| Client Integration | Supabase JavaScript SDK |

| Email Integration | EmailJS |

| Version Control | Git and GitHub |

| Deployment | Vercel |

| CI | GitHub Actions |



\---



\## Application Architecture



PORKALAM follows a frontend-to-backend architecture.



```text

&#x20;                PLAYER / ADMIN

&#x20;                      |

&#x20;                      v

&#x20;             React Frontend (Vite)

&#x20;                      |

&#x20;         +------------+------------+

&#x20;         |            |            |

&#x20;         v            v            v

&#x20;     Components    Context      UI State

&#x20;         |

&#x20;         v

&#x20;     Supabase Client

&#x20;         |

&#x20;    +----+----------------------+

&#x20;    |                           |

&#x20;    v                           v

&#x20;Supabase Auth              PostgreSQL

&#x20;    |                      Database

&#x20;    |                           |

&#x20;    |                           v

&#x20;    |                    Row Level Security

&#x20;    |                           |

&#x20;    v                           |

&#x20;Supabase Edge Functions <-------+

&#x20;    |

&#x20;    v

&#x20;Server-side Operations

```



The frontend handles the user interface and application interactions. Supabase provides authentication, database access, access policies, and server-side functions.



\---



\## Project Structure



```text

Gaming-platform-site/

│

├── .github/

│   └── workflows/

│       └── build.yml

│

├── public/

│   ├── favicon.svg

│   └── icons.svg

│

├── src/

│   ├── assets/

│   │

│   ├── components/

│   │   ├── About.jsx

│   │   ├── AdminArena.jsx

│   │   ├── AdminDashboard.jsx

│   │   ├── AdminTeams.jsx

│   │   ├── Arena.jsx

│   │   ├── AuthLanding.jsx

│   │   ├── Contact.jsx

│   │   ├── Dashboard.jsx

│   │   ├── Explore.jsx

│   │   ├── Hero.jsx

│   │   ├── Home.jsx

│   │   ├── IssueApp.jsx

│   │   ├── Login.jsx

│   │   ├── Navbar.jsx

│   │   ├── Signup.jsx

│   │   ├── Teams.jsx

│   │   ├── UserManual.jsx

│   │   └── component stylesheets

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

├── index.html

├── package.json

├── package-lock.json

├── LICENSE

└── README.md

```



The repository also retains some legacy static HTML, CSS, and JavaScript files from earlier development.



\---



\## Database \& Backend



The backend is powered by Supabase and PostgreSQL.



The application uses structured database tables and server-side operations to support platform functionality.



Key backend capabilities include:



\- Player profiles linked to authenticated accounts.

\- Gaming teams and team membership records.

\- Arena events and scrim requests.

\- Match room information.

\- Database functions for controlled operations.

\- Row Level Security policies for access control.

\- Edge Functions for selected server-side workflows.



Database definitions, policies, and supporting SQL scripts are maintained in the `supabase/` directory.



\### Security Approach



\- Supabase authentication for account access.

\- PostgreSQL Row Level Security (RLS).

\- Role-based administrative access.

\- Server-side validation for sensitive operations.

\- Environment variables for application configuration.



\---



\## Getting Started



\### Prerequisites



\- Node.js

\- npm

\- A Supabase project



\### 1. Clone the repository



```bash

git clone https://github.com/kamalesh06-tech/Gaming-platform-site-.git

cd Gaming-platform-site-

```



\### 2. Install dependencies



```bash

npm install

```



\### 3. Configure environment variables



Create a `.env.local` file in the project root.



```env

VITE\_SUPABASE\_URL=your\_supabase\_project\_url

VITE\_SUPABASE\_PUBLISHABLE\_KEY=your\_supabase\_publishable\_key

```



Use your own Supabase project credentials.



Never expose a Supabase service-role key or other private secrets in frontend environment variables.



\### 4. Configure Supabase



\- Set up the database using the SQL files in `supabase/`.

\- Configure authentication.

\- Apply the required database policies and functions.

\- Deploy and configure the required Supabase Edge Functions.



\### 5. Run locally



```bash

npm run dev

```



\### 6. Build for production



```bash

npm run build

```



\### 7. Preview the production build



```bash

npm run preview

```



\---



\## Deployment



The application is deployed using \*\*Vercel\*\* and connected to its GitHub repository.



Production URL:



https://gaming-platform-site.vercel.app/



The project uses Vite's production build output (`dist`) for deployment.



\---



\## Development \& Contribution



Contributions, suggestions, and improvements are welcome.



1\. Fork the repository.

2\. Create a feature branch.

3\. Implement and test your changes.

4\. Submit a pull request describing your improvements.



Please avoid committing environment files, credentials, or private keys.



\---



\## License



This project is licensed under the \*\*MIT License\*\*.



See the \[LICENSE](LICENSE) file for details.



\---



<p align="center">

&#x20; Built with React, Supabase, PostgreSQL, and a passion for gaming.

&#x20; <br />

&#x20; <strong>PORKALAM — Bringing Gaming Communities Together.</strong>

</p>



