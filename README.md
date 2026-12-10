# Engineering Portfolio

A simple, fast portfolio site built with plain HTML, CSS, and JavaScript. It has no build step and no dependencies, and it is ready to host free on GitHub Pages.

## Folder structure

```
your-repo/
├── index.html              ← home page (hero, projects, skills, about, contact)
├── styles.css              ← all styling (change colors in :root at the top)
├── script.js               ← mobile menu + footer year
├── projects/
│   └── project-template.html  ← copy this for each case study
└── assets/
    ├── resume.pdf
    └── images/
        ├── headshot.jpg
        ├── project1.jpg
        └── ...
```

> **Note:** Put `project-template.html` inside a folder called `projects/`. Its links use `../` to reach the main files.

## Publish on GitHub Pages

1. Create a GitHub account if you don't have one.
2. Create a new **public** repository named exactly `yourusername.github.io`.
3. Upload these files, keeping the folder structure above. Use **Add file → Upload files**, or run:
   ```bash
   git clone https://github.com/yourusername/yourusername.github.io
   cd yourusername.github.io
   # copy the files in, then:
   git add .
   git commit -m "Initial portfolio"
   git push
   ```
4. Go to **Settings → Pages** and set the source to **Deploy from a branch**, with branch `main` and folder `/ (root)`.
5. Wait a minute or two, then visit `https://yourusername.github.io`.

## Customize

- **Text:** Search for `Your Name`, `you@example.com`, and `yourusername`, and replace them.
- **Colors:** Edit the variables in `:root` at the top of `styles.css`. `--accent` is the main highlight color.
- **Projects:** Copy an `<article class="project-card">` block in `index.html` for each project. Then copy `project-template.html` (for example, to `projects/drone-frame.html`) and update the card's link to point to it.
- **Images:** Use roughly 1600px-wide JPGs and compress them (e.g., with squoosh.app) so pages load fast.

## Optional: custom domain

Buy a domain, add it under **Settings → Pages → Custom domain**, and follow GitHub's DNS instructions.

## Preview locally

Open `index.html` in your browser, or run a quick local server:
```bash
python3 -m http.server
```
Then visit http://localhost:8000.
