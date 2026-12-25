<div align="center">

<img src="./src/assets/logo.png" alt="Karishma Hegde logo" width="96" />

# Karishma Hegde · Portfolio

**I build user-centric applications powered by AI systems that are secure by design.**

[![CI](https://img.shields.io/github/actions/workflow/status/karishmahegde/portfolio/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/karishmahegde/portfolio/actions/workflows/ci.yml)
[![Netlify Status](https://api.netlify.com/api/v1/badges/46f07366-e36a-4088-bbcf-7f987d6fa237/deploy-status)](https://app.netlify.com/projects/karishmahegde/deploys)
[![License: All rights reserved](https://img.shields.io/badge/license-all_rights_reserved-lightgrey?style=flat-square)](./LICENSE)

[![Live site](https://img.shields.io/badge/🌐_Live_site-karishmahegde.netlify.app-0E1320?style=flat-square&logo=netlify&logoColor=white)](https://karishmahegde.netlify.app)

</div>

## About the Project

This is my personal portfolio: a single page that walks through my professional experience and achievements in depth.

## Tech Stack

### Framework

![Astro](https://img.shields.io/badge/Astro-BC52EE?style=flat-square&logo=astro&logoColor=white) ![React](https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)

### Styling and motion

![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) ![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white)

### Content and icons

![Markdown](https://img.shields.io/badge/Markdown-000000?style=flat-square&logo=markdown&logoColor=white) ![YAML](https://img.shields.io/badge/YAML-CB171E?style=flat-square&logo=yaml&logoColor=white) ![Simple Icons](https://img.shields.io/badge/Simple_Icons-111111?style=flat-square&logo=simpleicons&logoColor=white)

### Quality

![ESLint](https://img.shields.io/badge/ESLint_9-4B32C3?style=flat-square&logo=eslint&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

### Hosting

![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)

## Project Structure

```text
portfolio/
├── src/
│   ├── pages/             # index.astro (the whole site) and projects.astro
│   ├── layouts/           # BaseLayout: <head>, navbar, footer, background, preview tags
│   ├── components/
│   │   ├── home/          # One component per section: Hero, AboutMe, Work, Skills, Research, Recognition…
│   │   ├── projects/      # Project card and list, shared by both pages
│   │   ├── Navbar.tsx     # React island: scroll-aware navbar and mobile menu
│   │   ├── CustomCursor.tsx  # React island: custom cursor, mouse devices only
│   │   └── Footer.astro   # Logo, name, contact icons and copyright line
│   ├── content/           # The site's words: one YAML file per section, one Markdown file per project
│   ├── content.config.ts  # The schema each content file is checked against
│   ├── assets/            # Photos, illustrations and logos, one folder per section
│   ├── config/site.ts     # Navbar links, contact links and the résumé link
│   ├── lib/               # Small helpers: dates, project order, skill logos
│   ├── scripts/           # Smooth scrolling for in-page links
│   └── styles/global.css  # Tailwind theme: colours, type scale, spacing, shared classes
├── public/                # Favicons and the link-preview image, served as they are
├── .github/workflows/     # CI: check, lint and build on every pull request
├── astro.config.mjs       # Site address, React, MDX and Tailwind
├── LICENSE
└── README.md              # You are here
```

## License

Copyright © 2026 Karishma Hegde. All rights reserved. The code, text, photos and illustrations in this repository may not be copied, reused or redistributed without permission. See [`LICENSE`](./LICENSE).

---

<div align="center">
Made with ✦ by <a href="https://github.com/karishmahegde">Karishma</a>
</div>
