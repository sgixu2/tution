# MathSG — Singapore Secondary School Q&A Platform
## Complete Setup Guide

---

## FOLDER STRUCTURE

```
mathsg-final/
├── netlify.toml                    ← Netlify config (do not edit)
├── firestore.rules                 ← Paste into Firebase Console
├── README.md                       ← This file
├── netlify/
│   └── functions/
│       └── ai.js                   ← Serverless AI function (NVIDIA + OpenAI fallback)
└── public/
    └── index.html                  ← The entire website
```

---

## STEP 1 — Firebase Setup (free)

### 1a. Create project
1. Go to https://console.firebase.google.com
2. Click **Add project** → name it "mathsg" → click through
3. Your project ID is already set to: **mathsec1-9e9ed**

### 1b. Enable Authentication
1. Left sidebar → **Build → Authentication** → **Get started**
2. Click **Email/Password** → toggle **Enable** → **Save**

### 1c. Create Firestore Database
1. Left sidebar → **Build → Firestore Database** → **Create database**
2. Choose **Start in production mode**
3. Select region: **asia-southeast1 (Singapore)** → **Enable**

### 1d. Set Firestore Security Rules
1. In Firestore → click the **Rules** tab at the top
2. Select all existing text and DELETE it
3. Open `firestore.rules` from this folder
4. Copy everything and paste it into the Firebase Rules editor
5. Click **Publish**

---

## STEP 2 — Deploy to Netlify (free)

### 2a. Upload to GitHub
1. Go to https://github.com → create a **New repository** (name: mathsg)
2. Upload all files from this folder — keep the folder structure exactly as shown above
3. Commit the files

### 2b. Connect to Netlify
1. Go to https://netlify.com → **Add new site → Import from GitHub**
2. Select your mathsg repository
3. Netlify auto-reads `netlify.toml` — just click **Deploy site**
4. Your site goes live at something like: `https://mathsg-abc123.netlify.app`

---

## STEP 3 — Add API Keys to Netlify (IMPORTANT)

The AI that generates questions runs on NVIDIA (with OpenAI as backup).
Keys are stored securely in Netlify — never visible to users.

1. In Netlify → go to **Site configuration → Environment variables**
2. Click **Add a variable** for each key you have:

| Variable name    | Where to get it                          |
|-----------------|------------------------------------------|
| NVIDIA_API_KEY  | https://build.nvidia.com → Get API Key  |
| OPENAI_API_KEY  | https://platform.openai.com/api-keys    |

3. After adding keys → go to **Deploys → Trigger deploy → Deploy site**
   (Netlify only picks up env vars on redeploy)

---

## STEP 4 — First Login & Make Yourself Admin

1. Open your Netlify URL
2. Click **Create account** → register normally as a Student
3. Go to Firebase Console → **Firestore Database → Data**
4. Click the **users** collection → find your document
5. Click the pencil icon next to the `role` field
6. Change `"student"` to `"admin"` → Save
7. Refresh your website — you now see the **⚙ Admin CRM**

---

## HOW IT WORKS

### Roles
| Role    | What they can do |
|---------|-----------------|
| **admin**   | Full access: manage teachers, view all students, configure everything |
| **teacher** | Create subjects, link students, assign sections, view student progress |
| **student** | Take assigned quizzes, see own progress |

### Teacher workflow
1. Register as **Teacher** (auto-generates a teacher code)
2. Go to **🔗 Link students** tab → share your teacher code OR add students by email
3. Go to **📚 Subjects** tab → click **+ Add subject** → pick a subject (Maths, English, Science, etc.)
4. Add sections (choose topics, question types, number of questions)
5. Click **👥 Assign students** on the subject card → tick which students get it
6. Students log in and see their assigned sections on their home screen

### Student workflow
1. Register as **Student** → optionally enter teacher code
2. Home screen shows assigned sections (or all default sections if no teacher)
3. Click any section → AI generates questions → answer → get marked instantly

### Subjects available
Mathematics, English Language, Chinese Language, Science, Biology, Chemistry,
Physics, History, Geography, Literature in English, Social Studies,
Higher Chinese, Malay Language, Tamil Language

### AI providers
- **Primary:** NVIDIA (Llama 3.3 70B) — set NVIDIA_API_KEY in Netlify
- **Fallback:** OpenAI (GPT-4o mini) — set OPENAI_API_KEY in Netlify
- Questions generate automatically — students never see API keys

---

## TROUBLESHOOTING

**"Something went wrong" on registration**
→ Firestore rules not published. Redo Step 1d.

**Teachers not appearing in admin Teachers tab**
→ Your Firestore role field is not set to `admin`. Redo Step 4.

**"API key not set" error when loading questions**
→ Add NVIDIA_API_KEY in Netlify env vars, then trigger a redeploy (Step 3).

**Students see "no sections" after teacher assigns**
→ Student needs to refresh or log out and back in.

**Teacher registered but lands on student home**
→ Race condition — log out and back in. If still wrong, go to Firestore → users → find their doc → change role to `teacher`.
