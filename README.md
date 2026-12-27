# ATS Resume Analyzer

Compare a PDF or DOCX resume with a job description. The dashboard shows which skills overlap, which keywords are missing and how much of the resume matches the job description. You can also scan a resume on its own, revisit past scans and save a report using the browser's **Print → Save as PDF** option.

**React · Vite · Python · Flask · pypdf · python-docx**

## Try a data analyst role

Run the app locally, choose either [sample resume](sample_resumes), and paste this short job description into the second box.

> Data analyst with Python, SQL, Power BI and communication skills.

| Sample | ATS score | Text similarity | Skills to review |
| --- | ---: | ---: | --- |
| [Jane Smith · PDF](sample_resumes/jane_smith_resume.pdf) | 66/100 | 30.48% | Power BI |
| [John Doe · DOCX](sample_resumes/john_doe_resume.docx) | 58/100 | 16.12% | Communication, Power BI |

Jane's resume mentions Python, SQL and communication. It also lists Tableau. The analyzer flags Power BI because it checks for the specific tool named in the job description. Only add a skill if you have used it and can describe your work with it.

## How scoring works

The [Python analyzer](backend/analyzer.py) extracts text, checks for section names and matches skills against a fixed vocabulary. It calculates cosine similarity between word-count vectors after removing common English words.

| Component | Maximum | Calculation |
| --- | ---: | --- |
| Sections | 30 | 7.5 points each for experience, education, projects and skills |
| Skills | 30 | 2 points per distinct skill, capped at 20 for technical skills and 10 for soft skills |
| Job match | 40 | Similarity percentage × 0.4 |

Without a job description, the last component awards 20 points plus one point per 50 words, capped at 40. The dashboard shows **N/A** for job similarity in that case.

The score is a practice estimate. Employers use different screening criteria. Scanned images, complex layouts and skills outside the vocabulary may produce incomplete results.

## Run locally

Use Python 3.13 and Node.js 22.14 or compatible versions. Open two terminals at the repository root.

**1. Start the Flask API**

```sh
cd backend
python -m venv .venv
```

Activate the environment with `.venv\Scripts\Activate.ps1` in Windows PowerShell or `source .venv/bin/activate` on macOS and Linux.

```sh
python -m pip install -r requirements.txt
python app.py
```

**2. Start the React app**

```sh
cd frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [localhost:5173](http://localhost:5173). The frontend calls the Flask API on port 5000.

## Checks

Run `python -m unittest -v` in `backend` with the virtual environment active. The tests cover both sample formats, skill boundaries, scans without a job description, missing uploads and history. Run `npm run lint` and `npm run build` in `frontend` to check the UI.

## Privacy

This is a single-user local app. The API saves analysis results, including extracted contact details and filenames, in `backend/data/history.json`. This directory is excluded from Git. Use **History** to remove individual scans. Keep the API local unless you add authentication and per-user storage.
