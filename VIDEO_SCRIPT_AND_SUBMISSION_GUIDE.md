# Foundlium — GitHub Classroom, 4-Minute Video Script & DLE Submission Guide

**Student:** Muhammad Abdullah Ajaz (`ajazabdullah15@gmail.com`)  
**Module:** LHPK6019 Full-Stack Development (Assessment 2 – 70%)

---

## Step 1: Push Your Code to GitHub Classroom (Deliverable D2)
The brief requires that your code is pushed to your **GitHub Classroom repository** using your real name on GitHub, and **without** `node_modules` (already excluded by `.gitignore`).

Run these commands inside the `foundlium` folder:
```bash
git init
git branch -M main
git add .
git commit -m "Initial commit: Foundlium full-stack application, tests, Docker and CI/CD"
git remote add origin https://github.com/<YOUR-GITHUB-CLASSROOM-ORG>/<YOUR-REPO-NAME>.git
git push -u origin main
```
Once pushed, open the **Actions** tab on GitHub and wait ~1–2 minutes to see the **Foundlium CI/CD Pipeline** turn green! You will show this green run in your video.

---

## Step 2: Record Your 4-Minute Unlisted YouTube Video (Deliverable D3)
**Brief rules:**
- Maximum **4 minutes** (strictly keep it between 3:20 and 3:55 — only the first 4 minutes are marked).
- Record your screen and narrate in **your own voice** (no AI/computer-generated voice).
- Upload to YouTube as **Unlisted** (keep accessible for at least 2 months).

### Suggested 4-Minute Narration Script & Timing

- **[0:00 – 0:25] Introduction & Architecture**
  > "Hello, my name is Muhammad Abdullah Ajaz, and this is Foundlium, my full-stack Lost and Found web application for LHPK6019. It uses a React frontend, a Node.js and Express backend with Socket.IO WebSockets, and MongoDB, all structured to run in separate Docker containers."
  *(Show `Home` page at `http://localhost:5173` and briefly show `docker-compose.yml`.)*

- **[0:25 – 1:15] Authentication, Explore & Reporting an Item (CRUD Entity 1)**
  > "On the Home page we see live statistics pulled from MongoDB and a quick search bar. Moving to Explore, users can filter items using the All, Lost, and Found toggle buttons, category dropdown, or search box. Let me log in with my account, which authenticates through bcrypt password hashing and JWT tokens. Now I will open Report an Item and create a new found item report."
  *(Log in -> Report an Item -> submit -> show it appearing immediately on Explore and the live WebSocket alert banner.)*

- **[1:15 – 2:00] Claims Verification Workflow (CRUD Entity 2) & How It Works**
  > "To keep handovers safe, Foundlium uses a Claims entity rather than exposing private details. I can submit an ownership claim on another user's item, then track, approve, or mark items as returned under My Claims, which automatically updates the item status in MongoDB. The How It Works page guides new users through these four steps and safety tips."
  *(Briefly show submitting a claim, opening `My Claims`, and visiting `How It Works`.)*

- **[2:00 – 2:45] Community Board (CRUD Entity 3) & Real-Time WebSockets**
  > "Next is the Community page. On the left is our persistent community noticeboard supporting full CRUD posts and replies. On the right is the real-time Socket.IO chat. I have two browser windows open side by side — when I send a message in one window, it appears immediately in the second window without refreshing, and the online user counter updates live."
  *(Open two browser tabs side by side on `/community`, send a message from Tab 1, point to it appearing instantly in Tab 2.)*

- **[2:45 – 3:45] Automated Testing, Linting & CI/CD Pipeline**
  > "Finally, here are the supporting engineering processes. In the terminal I will run `npm run lint` and `npm run test:coverage` in the server folder, showing our Jest unit tests, Supertest integration tests, Socket.IO real-time test, and end-to-end system test all passing with coverage metrics. Then in the client folder I run `npm test` for our React Testing Library component tests. On GitHub, every push triggers our `.github/workflows/ci.yml` pipeline, which runs linting, backend and frontend test suites, builds the React bundle, and validates our Docker images."
  *(Run commands in terminal + show the green GitHub Actions workflow run in browser.)*

---

## Step 3: Update Links on Page 1 & Export Final PDF (Deliverable D1)
1. Open `docs/Foundlium_Project_Report.docx` in Microsoft Word.
2. On **Page 1**, replace the two highlighted placeholder URLs with:
   - Your actual **GitHub Classroom repository link**
   - Your actual **Unlisted YouTube video link**
3. Press **File -> Save As -> PDF** (or Export -> Create PDF) to produce your final submission PDF.
4. Double-check both links are clickable in the exported PDF, upload to DLE before **Fri 11 Dec 2026 15:00 PKT**, and verify you receive the DLE confirmation email!
