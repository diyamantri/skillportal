# Credentials to Traces - Decentralised Skill Validation Portal


A work-based skill validation platform designed to help users **build credible skill profiles through real proof of work** rather than relying only on self-written descriptions or generic endorsements.

The portal allows users to add skills, post work tied to those skills, track activity and visualize progress through a structured dashboard.

---

## Overview

Traditional professional platforms often show what a person *claims* they can do.  
This product is designed to show **how a skill has actually been used**.

The portal connects:
- **skills**
- **work evidence**
- **progress tracking**
- **structured validation flow**

Instead of treating skills as static profile tags, the system treats them as something that develops through repeated practice, projects, collaborations and demonstrated output.

---

## Core Idea

The product is built around a simple question:

**How can skill credibility be shown more meaningfully than through self-description alone?**

This portal answers that by letting users:
- maintain a skillset
- attach work to specific skills
- track how those skills are being used over time
- build a dashboard that reflects actual engagement and development

---

## Key Features

- User login and dashboard access
- Skill-based profile structure
- Add new skills to a personal skillset
- Post work under each skill
- Track work activity linked to skills
- View skill progress through visual graphs
- Structured work categories for better organization
- Lightweight local data persistence for prototyping and demos

---

## How the Product Works

### 1. Login
Users enter the portal through a login page and launch into the dashboard.

### 2. Skill Dashboard
Once inside, users can view their skillset in a dedicated skills section.

### 3. Add Skills
Users can add new skills to their profile.  
Each new skill becomes part of their working skillset and can be used immediately.

### 4. Track Skill Development
Each skill contains its own workspace for:
- work tracking
- progress visualization
- posting new work

### 5. Post Work
Users can submit work under a given skill and classify it by work type.

### 6. Build a More Credible Skill Profile
Over time, the portal becomes a structured record of how the user has actually applied their skills.

---

## Work Types

The product supports organizing work submissions under the following categories:

- Practise Session
- Project
- Collaboration
- Competition

These categories help distinguish between different forms of skill use and development.

---

## Tech Stack

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express

### Data Storage
- Local JSON-based persistence

This makes the product easy to run locally and useful for prototyping, demos, and concept development.

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/diyamantri/Decentralised-Skill-Validation-Portal.git
cd Decentralised-Skill-Validation-Portal

### 2. Install dependencies

```bash
npm install

### 3. Start the server

```bash
npm start

### 4. Open the application

http://localhost:3000

---

## Demo Access

Use the following demo credentials:

- **Username:** `Diya Mantri`, `Akshay Singh`
- **Password:** `demo123`

---

## Project Structure

```bash
.
├── data/
│   ├── db.json
│   ├── db.backup.json
│   └── db.prechange.json
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── package.json
├── package-lock.json
├── server.js
└── README.md

---

## API routes

- `POST /api/login`
- `GET /api/users/:username`
- `POST /api/users/:username/advance-week`
- `POST /api/users/:username/skills/:skillId/works`
- `POST /api/users/:username/skills/:skillId/review-signal`
- `POST /api/reset`

---

## License

This repository is currently intended for demonstration and prototype purposes.
