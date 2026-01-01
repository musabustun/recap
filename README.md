# Recap

A beautiful, interactive year-in-review experience built with Next.js, featuring immersive animations and a storytelling interface.

## 🌟 Overview

**Recap** is a personal memory journey application designed to guide users through shared moments. It features a cinematic flow starting from an interactive "Envelope" opening, traveling through a "Time Machine" to a specific date, and culminating in a rich media experience.

## ✨ Features

- **Interactive Storytelling**: A phased user journey (Envelope → Time Machine → Experience).
- **Cinematic Animations**: Powered by **GSAP** and **Framer Motion** for smooth transitions and effects.
- **Mobile-First Design**: Optimized experience with `OrientationLock` to ensure the best viewing angle.
- **Data Persistence**: Uses **Better-SQLite3** for robust local data handling.
- **Modern Stack**: Built on React 19 and Next.js 15.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **UI Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Animations**: 
  - [GSAP](https://gsap.com/)
  - [Framer Motion](https://www.framer.com/motion/)
- **Database**: [Better-SQLite3](https://github.com/WiseLibs/better-sqlite3)

## 🚀 Getting Started

Follow these steps to set up the project locally:

### Prerequisites

- Node.js (v18 or higher)
- npm, yarn, or pnpm

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/recap.git
   cd recap
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open the app:**
   Visit [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure

```
recap/
├── public/          # Static assets
├── scripts/         # Utility scripts (e.g., media conversion)
├── src/
│   ├── app/         # Next.js App Router pages
│   ├── components/  # Reusable UI components (Envelope, TimeMachine, etc.)
│   └── lib/         # Utility functions and database helpers
├── data/            # SQLite database file
└── ...config files
```

## 📜 Scripts

- `npm run dev`: Starts the development server.
- `npm run build`: Builds the application for production.
- `npm run start`: Runs the built application.
- `npm run lint`: Runs ESLint to check for code quality issues.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Created with ❤️ by Musab.
