# Moody Growth Studio

AI content planning, multi-agent social & Google Trends research, storyboarding, and cost-optimized **VO (Google Veo) / Omni / FFmpeg** video studio built specifically for **Michał Jarosz** (**Moody Teleprompter** · `@mjarosz.img`).

- **Live GitHub Pages Interactive Demo:** `https://g-sury-a.github.io/moody-growth-studio/`
- **Full-Stack Local Mode (FastAPI + FFmpeg + live Veo/Gemini/Google Trends):** `./start.sh`

## What It Does
1. **Brand & Creator Taste Intelligence (`Stage 01`)**:
   - Pre-seeded with Moody Teleprompter's product lineup (`Moody for Mac`, `Moody for iPhone`, `Moody Remote & Cue`), color palette (`#060913`, `#0B1226`, `#2F5BFF`, `#F59E0B`, `#F8FAFC`), target audience, and `@mjarosz.img` performance benchmarks (comparing 100K–1.2M winners vs. 1.4K talking-head and 8-like carousel misses).
2. **Conversational Planning Agent (`Stage 02`)**:
   - Starts from a default taste-seeded plan and lets the developer converse to adjust **target duration** (e.g., `10s`, `15s`, `30s`, `60s`), product focus, hook pillar, or audio direction—with **Approve**, **Revise**, and **Disapprove** controls.
3. **Multi-Agent Research & Google Trends Panel (`Stage 03`)**:
   - Runs 4 parallel specialist agents (*Hook & Keyword Miner*, *Competitor & Creator Scout*, *Comment & Objection Miner*, and *Google Trends Agent* via `pytrends` with curated fallback), followed by a **Multi-Agent Panel Discussion** maximizing trending words in captions and removing declining keywords.
4. **Storyboard Architect & Revision Agents (`Stage 04`)**:
   - Splits the approved duration into multi-clip beats (2–8s chunks matching VO constraints) with shot framing, white pill-box on-screen captions, voiceover lines, UI cues, and Comment-to-DM funnel copy—supporting iterative revisions before creation.
5. **Cost-Optimized VO Studio, Prompting Agent & Final Approval (`Stage 05`)**:
   - A 3-agent panel (*VO Constraint Engineer*, *Cost & Model Router*, *Paka Prompting Agent*) allocates clips across **Google Veo 3.1 Standard**, **Google Veo 3.1 Fast**, an **Omni Video Adapter**, and **Programmatic UI + FFmpeg ($0/s)** to cut generation spend while preventing AI text garbling.
   - Generates multi-clip segments, stitches them with ambient audio via **FFmpeg** (or Canvas/WebM in GitHub Pages demo mode), and delivers a playable/downloadable video + trending-keyword caption + ManyChat DM trigger kit for final developer sign-off.

## Running Locally (Full Stack)
1. *(Optional)* Copy `.env.example` to `.env` and add `GEMINI_API_KEY` (for live Gemini agents + Veo video generation) and/or `OMNI_API_URL` + `OMNI_API_KEY`.
2. Install Python & Node deps:
   ```bash
   cd backend && python3.12 -m venv .venv && .venv/bin/pip install -r requirements.txt
   cd ../frontend && npm install
   ```
3. Launch both backend and frontend:
   ```bash
   chmod +x start.sh
   ./start.sh
   ```
4. Open `http://localhost:3000`.
