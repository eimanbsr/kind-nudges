# Gentle Nudge 🌿

Gentle Nudge is a curated gallery of short videos and images depicting awkward public behaviors. It allows users to anonymously share a "nudge" (a selected clip and a polite message) with someone via email, promoting respectful public behavior without revealing the sender's identity.

## Setup Instructions

### Environment Variables

To enable email sending, you need to configure SMTP settings in your environment (or `.env` file):

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="Gentle Nudge <nudge@gentlenudge.app>"
```

*Note: For Gmail, you typically need to generate an **App Password**.*

### Development

The project uses a full-stack architecture with Express serving as the backend and Vite handling the frontend.

1.  **Install dependencies**: `npm install`
2.  **Start development server**: `npm run dev`
    *   This starts the Express server which proxies Vite middleware.
3.  **Build for production**: `npm run build`

## Tech Stack

-   **Frontend**: React, Tailwind CSS, Lucide icons, Framer Motion
-   **Backend**: Express.js
-   **Email Service**: Nodemailer
-   **Form Handling**: React Hook Form + Zod

## Features

-   **Responsive Gallery**: Grid layout that adapts to mobile, tablet, and desktop viewports.
-   **Interactive Cards**: Videos play inline; images can be highlighted.
-   **Anonymous Sharing**: Send nudges via a backend API that hides the sender's metadata.
-   **Polished UI**: Neutral palette with smooth transitions and animations.
-   **Form Validation**: Error handling and character counters in the share modal.

## Design Philosophy

The app is designed to be **approachable and neutral**, not punitive. The goal is to solve public friction through gentle reminders rather than confrontation.
