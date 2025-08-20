# NVIDIA‑Inspired Marketing Site

This project is a lightweight marketing page inspired by the look and feel of NVIDIA’s product pages. It uses **Node.js** with **Express** to serve static files, **Tailwind CSS** for utility‑first styling, and **GSAP** for simple scroll‑triggered animations. The design leans on a dark theme with green accents, gradient overlays, and smooth transitions, but it doesn’t reuse any NVIDIA content or assets.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher) and npm installed on your machine.

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server and Tailwind watcher:

   ```bash
   npm run dev
   ```

   This runs two processes concurrently: the Express server (via `nodemon`) and the Tailwind CLI in watch mode. As you edit your CSS or HTML, the compiled `output.css` file in `public/css/` will update automatically.

3. Open your browser at <http://localhost:3000> to see the site.

4. When you’re ready to build for production, compile a minified CSS file:

   ```bash
   npm run build:css
   ```

5. Start the server without watching or recompiling:

   ```bash
   npm start
   ```

## Project Structure

```
nvidia-clone/
├─ public/
│  ├─ css/
│  │  ├─ styles.css      # Tailwind source directives
│  │  └─ output.css      # Compiled Tailwind output (generated)
│  ├─ js/
│  │  └─ main.js         # Front‑end animations and interactions
│  └─ img/               # Place any images or assets here
├─ views/
│  └─ index.html         # Main HTML template
├─ app.js                # Express server configuration
├─ package.json          # Project metadata and scripts
├─ postcss.config.js     # PostCSS and autoprefixer configuration
├─ tailwind.config.js    # Tailwind theme configuration
└─ README.md             # This file
```

## Customization Tips

- **Styling:** Tailwind’s config (`tailwind.config.js`) defines a custom `nvidia‑green` color and uses the Inter font by default. Modify this file to extend or override the design tokens.
- **Animations:** GSAP and its ScrollTrigger plugin are linked via CDN in `index.html`. Edit `public/js/main.js` to add more animations or adjust triggers.
- **Content:** The page is divided into logical sections (hero, features, media, news, footer). Feel free to add or remove sections in `views/index.html` as your project requires.
- **Images & Media:** Replace the placeholder YouTube embed and any dummy text with your own media and copy. Add assets into `public/img/` and reference them in the HTML.

## Offline Notice

This environment cannot download packages from the internet, so the compiled CSS file (`public/css/output.css`) is not provided by default. To generate it on your own machine, run:

```bash
npm run build:css
```

The HTML template currently references Tailwind via the official CDN for convenience. Once you have generated `output.css`, replace the CDN script tag in `views/index.html` with:

```html
<link rel="stylesheet" href="/css/output.css">
```

This will give you a self‑contained build without relying on the CDN.