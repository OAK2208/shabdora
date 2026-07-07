# Shabdora

A modern AI-powered writing assistant that helps users rewrite, humanize, summarize, and improve text using Google Gemini AI.

---

### Links & Badges
* **Live Demo:** [https://shabdora.vercel.app](https://shabdora.vercel.app)
* **GitHub Repository:** [https://github.com/OAK2208/shabdora](https://github.com/OAK2208/shabdora)
* **License:** [MIT License](LICENSE)

<p align="left">
  <a href="https://nextjs.org">
    <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  </a>
  <a href="https://www.typescriptlang.org">
    <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  </a>
  <a href="https://tailwindcss.com">
    <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  </a>
  <a href="https://supabase.com">
    <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  </a>
  <a href="https://ai.google.dev">
    <img src="https://img.shields.io/badge/Gemini_AI-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white" alt="Gemini AI" />
  </a>
  <a href="https://vercel.com">
    <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
  </a>
</p>

---

## Introduction

**Shabdora** is a sleek, modern, AI-powered writing assistant designed to elevate how you draft and refine content. Whether you need to humanize AI-generated text to make it sound natural, rewrite copy for a different tone, correct complex grammar errors, or summarize long documents, Shabdora streamlines your creative and professional workflows.

### Who it is for:
* **Writers & Bloggers:** Rephrase and polish drafts, generate alternative headlines, and improve flow.
* **Students & Researchers:** Summarize dense papers, fix grammar, and elevate the academic tone of writing.
* **Marketers & Content Creators:** Humanize AI drafts to bypass robotic tones and adapt text for various platforms.
* **Professionals:** Clean up emails, reports, and proposals with speed and precision.

### Problems it solves:
* **Robotic AI Tone:** Restores human warmth, rhythm, and flow to machine-generated drafts.
* **Writer's Block:** Instantly generates multiple tone and phrasing alternatives.
* **Grammar & Clutter:** Eliminates spelling, punctuation, and structural errors in seconds.
* **Information Overload:** Condenses extensive articles into concise, actionable summaries.

### Why it was built:
Shabdora was conceived out of the need for an all-in-one, highly polished web editor that integrates advanced generative AI seamlessly into the document workflow. Instead of jumping between multiple detached AI tools, search engines, and document managers, Shabdora offers users a clean, centralized workspace that automatically saves edits, tracks versions, and provides side-by-side previews of AI changes.

---

## Features

| Feature | Description | Status |
| :--- | :--- | :---: |
| 🤖 **AI Humanizer** | Bypasses robotic AI detection by converting text into natural, human-like compositions. | ✅ |
| ✍️ **AI Rewrite** | Instantly rephrases and adjusts the style, length, or tone of your selected text. | ✅ |
| 📝 **Grammar Correction** | Spots and corrects spelling, punctuation, and grammatical mistakes instantly. | ✅ |
| 🔍 **Text Summarization** | Distills lengthy text and files down to their core arguments and highlights. | ✅ |
| 🔒 **Secure Authentication** | Secure client logins, signup procedures, and social auth workflows powered by Supabase. | ✅ |
| 📂 **Workspace Management** | Organize documents, rename folders, and manage independent workspaces. | ✅ |
| 💾 **Auto Save** | Never lose work with real-time automatic saving to the database. | ✅ |
| 📋 **AI Preview Panel** | Inspect and review generative adjustments in a side-by-side view before applying. | ✅ |
| ⏳ **Version History** | Trace document history step-by-step and restore earlier configurations. | ✅ |
| 📱 **Responsive Design** | Optimized layouts that work beautifully on desktop, tablet, and mobile screens. | ✅ |
| 🌙 **Dark Theme** | A clean, eye-friendly dark mode interface to match developer and creator preferences. | ✅ |

---

## Tech Stack

| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Frontend** | **Next.js** | Core framework providing robust Server-Side Rendering and fast routes. |
| | **React** | Modern UI rendering with state-of-the-art hook structures. |
| | **TypeScript** | Type-safe development for reliable and self-documenting code. |
| | **Tailwind CSS** | Sleek, high-performance styling using the latest CSS variables and utilities. |
| | **Framer Motion** | Fluent, polished transitions and interactive micro-animations. |
| **Backend** | **Next.js API Routes** | Scalable serverless API Route Handlers for prompt logic and auth bridges. |
| **Database** | **Supabase** | Persistent storage for user profiles, document content, and workspaces. |
| **Authentication**| **Supabase Auth** | Fully secure login flow, signup validations, and JWT management. |
| **AI** | **Google Gemini API** | Advanced LLM integrations for rewriting, summarizing, and structural changes. |
| **Deployment** | **Vercel** | High-speed global CDN hosting, automatic builds, and edge routing. |

---

## Project Structure

```
.
├── app/                  # Next.js App Router pages and API routes
│   ├── (auth)/           # Authentication layout and forms
│   │   ├── forgot-password/
│   │   ├── login/
│   │   └── signup/
│   ├── api/              # Backend serverless API routes
│   │   └── ai/           # Gemini AI generation endpoints
│   ├── globals.css       # Global styles and tailwind directives
│   ├── layout.tsx        # Base root layout
│   └── page.tsx          # Landing page
├── components/           # Reusable React components
│   ├── auth/             # Login, signup, and OAuth UI components
│   ├── layout/           # AppLayout, Header, and Sidebar layout wrappers
│   ├── navigation/       # Sidebar list items and navigation sections
│   ├── providers/        # Context providers (e.g. ThemeProvider)
│   ├── shared/           # Logo, ThemeToggle, and reusable utilities
│   ├── ui/               # Base UI elements (e.g. Buttons)
│   └── workspace/        # Editor UI components, empty states, quick actions
├── features/             # Feature-specific state, context, and hook logic
│   ├── ai/               # AI prompts, client wrappers, and generation services
│   ├── auth/             # Supabase auth hooks, clients, server utils, and context
│   └── workspace/        # Workspace management hooks, types, data, and context
├── lib/                  # Helper utilities and shared functions
├── public/               # Static assets (logos, icons, svg graphics)
├── supabase/             # Database migrations and schema definitions
│   └── migrations/
└── tsconfig.json         # TypeScript configuration
```

---

## Screenshots

### Landing Page
![Landing Page](docs/images/landing.png)

### Workspace
![Workspace](docs/images/workspace.png)

### AI Output
![AI Output](docs/images/ai-output.png)

### Authentication
![Authentication](docs/images/auth.png)

### Version History
![Version History](docs/images/version-history.png)

---

## Live Demo

Experience the live application hosted on Vercel:
🔗 **[https://shabdora.vercel.app](https://shabdora.vercel.app)**

---

## Installation

Get a local development environment running by following these steps:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org) (v18 or higher) and [npm](https://www.npmjs.com) installed.

### Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/OAK2208/shabdora.git
   ```

2. **Navigate into the project directory:**
   ```bash
   cd shabdora
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open the application:**
   Visit [http://localhost:3000](http://localhost:3000) in your web browser.

---

## Environment Variables

Create a file named `.env.local` in the root of the project and define the following environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
```

> [!IMPORTANT]
> Make sure to replace the placeholder text with your actual configuration values. Never commit `.env.local` files to your Git repository.

---

## How to Use

1. **Sign Up:** Register for a free account via the signup page using email and password, or use a quick OAuth provider.
2. **Create Workspace:** From your main dashboard, create a new workspace to organize your files.
3. **Enter Text:** Open a document in your workspace and type or paste your content.
4. **Select Tool:** Use the AI formatting tools on your dashboard (Humanize, Rewrite, Summarize, Correct Grammar).
5. **Apply AI Output:** View the generated results side-by-side in the preview panel and click "Apply" to merge the changes into your editor.
6. **Auto Save:** Don't worry about saving—every keystroke is automatically saved in real-time.

---

## Future Roadmap

- [ ] **Export PDF:** Export documents directly to high-quality PDF files.
- [ ] **Export DOCX:** Seamlessly download files in Microsoft Word format.
- [ ] **Team Collaboration:** Shared workspaces for real-time multiplayer editing.
- [ ] **Writing Analytics:** Track word count progression, readability metrics, and tone score changes.
- [ ] **Prompt Templates:** Save customized prompts and tones to reusable shortcut cards.

---

## Author

* **Om Kayande**
* **GitHub:** [@OAK2208](https://github.com/OAK2208)

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
