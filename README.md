# 🚀 AI Resume Screening & Skill Matching System

<p align="center">

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge\&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge\&logo=typescript)
![Express](https://img.shields.io/badge/Express-Node.js-000000?style=for-the-badge\&logo=express)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-38BDF8?style=for-the-badge\&logo=tailwindcss)
![Gemini](https://img.shields.io/badge/Gemini-3.5-4285F4?style=for-the-badge\&logo=google)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

</p>

<p align="center">
<b>An AI-powered recruitment assistant that automatically parses resumes, matches candidates against Job Descriptions, calculates ATS compatibility scores, and generates recruiter-level insights using Gemini AI.</b>
</p>

---

# ✨ Live Dashboard Preview

<p align="center">

<img width="100%" alt="AI Resume Screening Dashboard" src="https://github.com/user-attachments/assets/940d89a8-efa5-4dec-91df-dd26ef2e1378"/>

</p>

---

# 🎥 Demo

> Replace these with your own GIFs or demo video.

<p align="center">

<img src="https://media.giphy.com/media/ICOgUNjpvO0PC/giphy.gif" width="800">

</p>

---

# 🌟 Features

## 📄 Intelligent Resume Parsing

Supports

* PDF
* DOCX
* TXT

Extracts

* 👤 Candidate Name
* 📧 Email
* 📱 Phone Number
* 🌐 LinkedIn
* 💻 GitHub
* 🌍 Portfolio
* 🧠 Technical Skills
* 🤝 Soft Skills
* 🎓 Education
* 💼 Experience
* 🏆 Achievements
* 🌎 Languages

---

## 🎯 Smart Job Description Analysis

Paste any Job Description and Gemini automatically extracts

* Required Skills
* Preferred Skills
* Experience Level
* Important Keywords
* Education Requirements
* Role Summary

---

## 📊 ATS Compatibility Score

Your resume is evaluated across five weighted parameters.

| Category             | Weight  |
| -------------------- | ------- |
| 🧠 Skills Match      | **35%** |
| 💼 Experience        | **25%** |
| 🎓 Education         | **15%** |
| 🔍 Keyword Match     | **15%** |
| 📄 Resume Formatting | **10%** |

---

## 🤖 AI Resume Improvement

Receive personalized suggestions like

✅ Missing Skills

✅ Missing Keywords

✅ Better Resume Formatting

✅ Recommended Certifications

✅ Suggested Projects

✅ Interview Preparation Questions

---

## 👥 Compare Multiple Candidates

Compare up to **4 candidates** side-by-side.

Includes

* ATS Score
* Skills
* Experience
* Education
* Missing Keywords
* Recommendation
* Recruiter Ranking

---

## 📈 Analytics Dashboard

Beautiful recruiter dashboard featuring

* 📊 Average ATS Score
* 🥇 Highest Match
* 📉 Lowest Match
* 📁 Total Resumes
* 📈 Interactive Charts
* 📄 Export PDF
* 📦 Export JSON

---

# 🏗 Architecture

```text
                               Recruiter / Student
                                       │
                                       ▼
                     React 19 + TypeScript (Vite + Tailwind v4)
                                       │
                     Upload Resume + Job Description
                                       │
                                       ▼
                       Full-Stack Express Server (Node.js)
                                       │
       ┌───────────────────────────────┼────────────────────────────────┐
       │                               │                                │
       ▼                               ▼                                ▼
 File Parser                     Local Database                  Gemini 3.5 API
(pdf-parse/mammoth)            SQLite / JSON Storage          Structured JSON Output
```

---

# 📂 Project Structure

```text
src/
│
├── components/
│   ├── DashboardStats.tsx
│   ├── CandidateDetailsModal.tsx
│   ├── SideBySideCompare.tsx
│   ├── SettingsPanel.tsx
│
├── App.tsx
├── types.ts
│
server.ts
```

---

# ⚙ Tech Stack

| Frontend        | Backend  | AI                | Database      |
| --------------- | -------- | ----------------- | ------------- |
| React 19        | Express  | Gemini 3.5        | SQLite / JSON |
| TypeScript      | Node.js  | Google AI         | Local Storage |
| Tailwind CSS v4 | REST API | Structured Output |               |

---

# 🚀 Installation

```bash
npm install
```

Add your Gemini API Key.

```env
GEMINI_API_KEY=YOUR_API_KEY
```

Run development server

```bash
npm run dev
```

Production

```bash
npm run build
npm run start
```

---

# 📖 ATS Evaluation Logic

Instead of simple keyword matching, the system performs semantic evaluation.

### ✔ Semantic Matching

```
React.js
ReactJS
React

↓

Recognized as the same technology
```

### ✔ Weighted ATS Score

```
Skills            35%
Experience        25%
Education         15%
Keywords          15%
Formatting        10%
```

### ✔ AI Suggestions

* Resume Improvements
* Missing Skills
* Missing Keywords
* Certification Recommendations
* Interview Questions
* Project Suggestions

---

# ⭐ Why This Project?

✅ Production Ready

✅ Recruiter Friendly

✅ AI Powered

✅ Semantic ATS Matching

✅ Beautiful Dashboard

✅ Export Reports

✅ Candidate Comparison

✅ Responsive UI

---

# ❤️ If you like this project

Give it a ⭐ on GitHub and support future AI projects.

<p align="center">

**Built with ❤️ using React, TypeScript, Express, Tailwind CSS v4 & Gemini AI**

</p>
