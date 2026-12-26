# PLAN.md — Saif's Portfolio Website

> This file is the single source of truth. The AI agent builds ONLY what the current step says, nothing more.

## 1. Working agreement (agent must follow)

1. Work on **one step at a time**. Do not start the next step or add unrequested features.
2. Before coding, read this file and `content/content.json`.
3. Use a **git branch per step**: `step-<n>-<name>`. Never commit directly to `main`.
4. When a step's "Done when" checks pass, stop and report: what changed, how to test it, and any known issues. Wait for the owner to approve and merge.
5. Do not hardcode personal facts in components. Read them from `content/content.json`.
6. Do not install new libraries unless the step allows it. If one is needed, say why and wait.
7. Keep 3D assets light: GLB under 5 MB, lazy-load the 3D canvas, provide a static fallback image when WebGL is unavailable or the device is weak.
8. Everything must work on a mid-range phone (360–430 px wide) and on desktop.
9. If something fails twice, stop and explain instead of piling on fixes.

## 2. Stack (fixed)

- Next.js (App Router) + TypeScript
- Tailwind CSS
- React Three Fiber + @react-three/drei (3D)
- Framer Motion (animation)
- Python FastAPI serverless function in `/api` for the chatbot (added in step 7)
- Hosting: Vercel. Version control: Git + GitHub.

## 3. Folder structure

```
/app                 pages and layout
/components          UI sections (Hero, About, Projects, Timeline, Chat...)
/components/three    3D components (Avatar, TimelineScene)
/content/content.json   ALL personal facts (site + chatbot read this)
/public/models       avatar.glb
/public/docs         resume.pdf
/api/chat.py         Python chatbot endpoint (step 7)
/PLAN.md             this file
```

## 4. Design rules (fill in after reference sites are chosen)

- Theme: dark. One accent colour only: `TBD`
- Fonts: heading `TBD`, body `TBD`
- Signature idea: 3D avatar + subtle circuit-line motif (ties to IoT work)
- Spacing scale and radius: `TBD`, apply everywhere
- Motion: subtle and purposeful, no flashing, respect `prefers-reduced-motion`

## 5. content.json shape

```json
{
  "name": "Saif",
  "tagline": "",
  "about": "",
  "contact": { "email": "", "github": "", "linkedin": "" },
  "education": [{ "institution": "", "degree": "", "years": "" }],
  "experience": [{ "company": "", "role": "", "years": "", "summary": "" }],
  "projects": [{ "slug": "", "title": "", "summary": "", "tech": [], "links": {}, "status": "done|in-progress" }],
  "skills": { "software": [], "iot_embedded": [], "ai_ml": [] },
  "resume_url": "/docs/resume.pdf",
  "faq": [{ "intent": "where_study", "keywords": [], "answer": "" }]
}
```

## 6. Git workflow per step

```
git checkout main && git pull
git checkout -b step-N-name
# build, test
git add . && git commit -m "step N: what changed"
# owner approves, then:
git checkout main && git merge step-N-name && git tag vN
git push && git push --tags
```

Rollback: `git checkout main` (untouched) and delete the failed branch, or `git reset --hard vN`.

## 7. Steps

### Step 0 — Setup and first deploy
**Do:** create Next.js + TS + Tailwind project, add folders from section 3, push to GitHub, connect to Vercel.
**Done when:** a live Vercel URL shows a simple placeholder page.

### Step 1 — Content file
**Do:** create `content/content.json` using the shape in section 5 with the owner's real data (owner supplies). Add a small script or type that validates it.
**Done when:** file is valid and complete for education, experience, LUMOS, skills, links.

### Step 2 — Style foundation
**Do:** set up Tailwind theme tokens (colours, fonts, spacing, radius) from section 4. Build a `/style` preview page showing buttons, headings, cards.
**Done when:** the preview page looks consistent on phone and desktop.

### Step 3 — Static layout (no 3D yet)
**Do:** sections Hero, About, Projects, Timeline (2D list), Skills, Contact. All text from `content.json`. Sticky minimal nav, smooth anchor scrolling, Framer Motion fade-in on scroll.
**Done when:** full page scrolls well on phone and desktop, no layout breaks, Lighthouse performance 85+.

### Step 4 — LUMOS case study and resume
**Do:** project detail section/page for LUMOS (problem, approach, hardware, software, results, images). Add resume download button.
**Done when:** LUMOS reads like a mini case study; resume downloads correctly.

**>>> Deploy and share v1 here. <<<**

### Step 5 — 3D hero with avatar (HIGH RISK)
**Do:** add `Avatar.tsx` loading `/public/models/avatar.glb` in a lazy-loaded R3F canvas. Gentle idle animation and slight reaction to mouse or scroll. Static image fallback on weak devices.
**Done when:** smooth on a mid-range phone, page still loads fast without the canvas blocking content.

### Step 6 — 3D timeline (HIGH RISK)
**Do:** replace the 2D timeline with a 3D scene driven by `education` and `experience` from `content.json`. Scroll moves the camera along the timeline. Keep the 2D list as fallback.
**Done when:** readable, smooth, and works on touch screens.

### Step 7 — Chatbot backend (Python)
**Do:** `/api/chat.py` (FastAPI). Receives a question, matches it to an `intent` in `faq` and other content using keyword and similarity matching, returns the answer plus an optional action (`download_resume`, `show_project:<slug>`). Unknown questions return a polite "I can only answer about Saif's work and background" with suggested questions. No external paid APIs. No storing of messages.
**Done when:** at least 20 sample questions return correct answers; a test file covers them.

### Step 8 — Chatbot UI
**Do:** floating chat widget with quick-question buttons (education, projects, resume, contact). Handles actions from step 7. Max input length and basic rate limiting.
**Done when:** works end to end on phone and desktop.

### Step 9 — Living Avatar System (FUTURE — NOT ACTIVE)
**Approved direction:** evolve the 2D avatar poses into a rigged 2.5D **Living Avatar System**, developed incrementally in three phases once Step 8 is approved and Saif activates Step 9:
1. **Motion foundation** — lightweight state-driven motion primitives, subtle transitions, and `prefers-reduced-motion` parity.
2. **Character rigging** — rigged 2.5D layered avatar setup (preserving Saif's likeness and keeping assets light with static fallback).
3. **Context-aware portfolio guidance** — avatar reactions and subtle guidance tied to chatbot answers and active portfolio sections.

**Do (when activated):** avatar reacts naturally while the bot answers and provides context-aware guidance, idle otherwise. Do not start until Saif activates Step 9 in `TASKS.md`.
**Done when:** looks natural, respects `prefers-reduced-motion`, and does not slow the page.

### Step 10 — Polish and launch
**Do:** SEO metadata, Open Graph image, favicon, accessibility pass, performance pass on 4G, custom domain if available.
**Done when:** Lighthouse performance 80+ on mobile, all links work.

## 8. Status log (update after each merge)

| Step | Status | Tag | Notes |
|---|---|---|---|
| 0 | not started | | |
| 1 | not started | | |
