
# Gamified Employee Induction LMS (SCORM 1.2 Compliant)
# Challenge Levels Overview

The application consists of multiple challenge levels, each designed to engage and educate employees in a unique way:

- **Level 1: Company Overview**
  - Simple introduction to the company, its values, and history.
  - Includes interactive elements such as a timeline or drag-and-drop mini-game.

- **Level 2: Technology Solutions**
  - Focuses on the company's technology and solutions.
  - Features a matching game to reinforce learning.

- **Level 3: Learning & Development Solutions**
  - Covers learning and development opportunities within the company.
  - Users first watch a video, then answer quiz battle questions based on the content.

- **Final Challenge: Video Gamified Quiz**
  - Presents a comprehensive, timed quiz based on video content.
  - Gamified with points, badges, and a certificate upon completion.

Each level is designed to build knowledge progressively, with increasing interactivity and gamification. The final challenge combines video learning and advanced quiz mechanics for maximum engagement.

## 1. About This Application

This web application provides a gamified employee induction experience. It is designed for deployment in Learning Management Systems (LMS) with full SCORM 1.2 compliance. The app guides new employees through interactive challenges, quizzes, and learning modules, tracking progress and completion.

## 2. Core Functionality

- Interactive welcome and mission briefing
- Level-based learning with mini-games and quizzes
- Real-time points and badge system
- Timed final challenge
- Completion screen with score and certificate
- Progress persistence and resume capability (SCORM or localStorage)

## 3. Project Architecture

- Modular React components for UI and logic
- Context API for global state management
- Custom hooks for business logic and persistence
- SCORM service abstraction for LMS integration
- External CSS for styling and animations

## 4. Project Structure

```
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── QUICKSTART.md
├── README.md
├── dist/
├── node_modules/
├── public/
│   ├── imsmanifest.xml
│   └── video/
│       ├── final.mp4
│       └── l3.mp4
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── components/
│   │   ├── ErrorBoundary.jsx
│   │   └── Layout.jsx
│   ├── contexts/
│   │   └── LearningContext.jsx
│   ├── data/
│   │   └── content.json
│   ├── pages/
│   │   ├── Challenges.jsx
│   │   ├── Completion.jsx
│   │   ├── FinalChallenge.jsx
│   │   ├── Level1.jsx
│   │   ├── Level2.jsx
│   │   ├── Level3.jsx
│   │   └── Welcome.jsx
│   ├── services/
│   │   └── scormService.js
│   ├── styles/
│   │   ├── animations.css
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── FinalChallenge.css
│   │   ├── layout.css
│   │   ├── levels.css
│   │   └── welcome.css
```

## 5. Technologies Used

- React.js (UI and logic)
- Vite (build tool)
- Context API (state management)
- SCORM 1.2 API (LMS integration)
- localStorage (fallback persistence)
- CSS (styling and animations)

## 6. About LMS and SCORM

Learning Management Systems (LMS) are platforms for delivering, tracking, and managing training. SCORM (Sharable Content Object Reference Model) is a standard for e-learning content interoperability. This app uses SCORM 1.2 to report progress, scores, and completion status to the LMS, and stores progress in suspend data.

## 7. Usage Commands

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## 8. SCORM Commands and Integration

The app uses a SCORM service to interact with the LMS. Key SCORM operations include:

- `initialize`: Start SCORM session
- `saveProgress`: Store progress in suspend_data
- `getProgress`: Retrieve progress from suspend_data
- `setCompletionStatus`: Update lesson status
- `setScore`: Report score
- `setTime`: Track session time
- `finish`: End SCORM session

When SCORM is unavailable, the app falls back to localStorage for persistence.

## 9. Git Pull Instructions

To update your local repository with the latest changes:

```bash
git pull
```

This command fetches and merges updates from the remote repository.


## Project Structure (overview)

- `src/`
  - `components/` — UI components
  - `contexts/` — React Context providers (global state)
  - `pages/` — Route pages (Welcome, Level1..FinalChallenge, Completion)
  - `services/` — Business logic (includes `scormService.js`)
  - `data/` — Content JSON (`content.json`)
  - `styles/` — CSS files
  - `App.jsx`, `main.jsx`

- `imsmanifest.xml` — SCORM manifest
- `package.json`, `vite.config.js`

## SCORM Integration

The app supports common SCORM elements and reports:
- `cmi.core.lesson_status` for completion
- `cmi.core.score` for scoring
- `cmi.core.session_time` for time tracking
- `cmi.suspend_data` for state persistence

The `scormService` abstracts SCORM API calls and falls back to `localStorage` when the LMS API is not available.

## Customization

- Content: edit `src/data/content.json` to change text, questions, points, and badges.
- Styles: modify CSS variables in `src/styles/base.css`.
- Add levels: create page components in `src/pages/` and update content JSON.

## Notes for Developers

- Global state is managed in `LearningContext`.
- Persistent progress is stored in `suspend_data` (SCORM) or `localStorage`.
- Keep challenge, scoring, and timer logic unchanged when making fixes — only adjust post-completion persistence behavior when needed.

## Testing

- Run locally with `npm run dev` to test without an LMS (uses `localStorage`).
- Package and test in an LMS to verify SCORM reporting and suspend/resume behavior.

## Contributing

If you make changes:

1. Update `src/data/content.json` for content changes.
2. Add or update components in `src/components/` or `src/pages/`.
3. Test both local and LMS deployments.

## License

This project is provided as-is. See project owners for licensing details.
