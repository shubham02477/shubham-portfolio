# Shubham Parmar — Personal Portfolio

**Live Site:** [shubham02477.github.io/shubham-portfolio](https://shubham02477.github.io/shubham-portfolio/)

A responsive personal portfolio website presenting my background as a Diploma Computer Engineering student, technical skills, projects, resume, and contact form.

## Features

- Responsive layout built with semantic HTML, custom CSS, and vanilla JavaScript.
- Downloadable resume (`resume.pdf`) and profile showcase.
- Built-in zero-dependency Node.js HTTP server (`server.js`) that serves static files and handles `POST /api/contact` form submissions locally.
- Stores local contact messages in `data/messages.json` (excluded from Git via `.gitignore`) with basic validation and payload limits.

## Project Structure

```text
index.html     Main portfolio page
styles.css     Responsive styling
script.js      Frontend interactions and contact form submission
server.js      Lightweight Node.js server and /api/contact endpoint
profile.jpg    Profile photo
resume.pdf     Latest resume PDF
.gitignore     Ignores local runtime data (data/)
```

## Run Locally

### Option 1: Full site with contact API (Node.js required)

```bash
node server.js
```

Then open [http://localhost:8000](http://localhost:8000).

To run on a different port:

```bash
PORT=3000 node server.js
```

### Option 2: Static preview only

Open `index.html` directly in a browser or serve with VS Code Live Server *(note: the live GitHub Pages deployment and static preview do not run the Node.js `/api/contact` endpoint)*.

## Contact

- Email: [shubham151207@gmail.com](mailto:shubham151207@gmail.com)
- LinkedIn: [linkedin.com/in/shubham-parmar-423a24423](https://www.linkedin.com/in/shubham-parmar-423a24423)
