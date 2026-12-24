![Homepage in the dark theme, under a night sky with a full moon, stars and nebulae](assets/images/readme/sky.png)

<div align="Left">

---

## 📖 Overview

A modern, responsive academic portfolio website showcasing the research, publications, and professional journey of Saddiq Ur Rehman, a researcher specializing in Building Information Modeling (BIM) and Artificial Intelligence in the construction industry.

## ✨ Features

- **📱 Responsive Layout & Modern UI**: A "model space" design: white-print light theme and night-sky dark theme, one self-hosted variable typeface (Archivo, using its width axis for titles, text and metadata), CSS custom properties, and fluid grids. A sticky top bar carries the section tabs (a menu button on small screens) and the profile links float on the right edge.
- **🏢 Interactive Research Simulations**: Beside the list of research interests, one WebGL viewer (Three.js) plays a small isometric 3D simulation of the interest in focus: a tower assembling with its IFC classes, a construction site reporting live data, a robot arm placing blocks, a robot replanning its route, and so on. The canvas is transparent, so the models stand on a fading floor grid over the page itself, in daylight in the light theme and at night with lit windows in the dark one. Selecting an interest shows its details and opens the publications filtered to that topic.
- **🌙 Persistent Dark/Light Mode**: Smooth theme toggler with persistent states stored via browser `localStorage`.
- **📊 Decoupled Data Store**: Fully dynamic content populated via client-side JSON feeds, separating page markup from portfolio data.
- **🚀 Single Page Application (SPA)**: Custom hash-based router (`#home`, `#education`, `#publications`, etc.) with browser history integration (`history.replaceState`) and page metadata/SEO updates.
- **🔍 Advanced Modal System**: Dynamic modals for research projects and award certificates, featuring layout grids, error-resilient image loading, and click-to-zoom overlays.
- **🖼️ Image Zoom Overlay**: Interactive image viewing layer allowing scale transformations and smooth transitions.
- **📩 Contact**: Email links, copy buttons, and a Leaflet.js map of the university, loaded only when it is shown.
- **🔎 Paper and Tool Pages**: Plain, crawlable pages with abstracts, BibTeX and Google Scholar tags, generated from the same JSON files.

## 🏗️ Structure

### 📂 File Organization

```
|-- index.html              # Main HTML structure and static sections
|-- data/                   # Dynamic JSON data repository
|   |-- certificates.json   # Academic awards, scholarships, and reviewer certificates
|   |-- experience.json     # Chronological academic and industry experience lists
|   |-- news.json           # News; the first 4 are the Home highlights
|   |-- projects.json       # Research projects
|   |-- publications.json   # Journals, conferences, and reports
|   |-- scholar.json        # Google Scholar metrics (refreshed automatically)
|   |-- pages.json          # Which papers and tools have a page (written by build-pages.mjs)
|   `-- skills.json         # Technical competencies and icon paths
|-- papers/, tools/         # Generated pages; do not edit by hand
|-- scripts/
|   |-- build-pages.mjs     # Writes papers/, tools/, pages.json and sitemap.xml from data/
|   `-- update-scholar.mjs  # Reads the live Scholar profile, rewrites scholar.json
|-- .github/
|   `-- workflows/
|       `-- update-scholar.yml  # Runs that script every hour
|-- assets/
|   |-- cv/                 # The CV offered on Home; replace the PDF to update it
|   |-- fonts/              # Archivo variable webfont (self-hosted)
|   |-- css/
|   |   `-- styles.css      # CSS variables, layouts, and animations
|   |-- js/
|   |   |-- citation.js         # BibTeX, shared by the page and build-pages.mjs
|   |   |-- script.js           # JSON fetching, tab routing, modals, and theme toggles
|   |   |-- research-viewer.js  # 3D viewer of the research interests (ES module, loaded on demand)
|   |   |-- research-post.js    # The viewer's finishing passes: contact shadows, glow, tone mapping
|   |   |-- research-look.js    # The viewer's sky, rooms behind windows, and trees
|   |   |-- research-scenes.js  # The list of the nine simulations the viewer plays
|   |   `-- scenes/             # One file per simulation, plus what they share (props.js, overlays.js)
|   |-- vendor/
|   |   `-- three.module.min.js # Three.js r170 (MIT), self-hosted
|   |-- images/
|   |   |-- certificates/   # Certificate and award image scans
|   |   |-- covers/         # Former section cover backgrounds (no longer used by the page)
|   |   |-- meta/           # SEO/Open Graph preview images
|   |   |-- profile/        # Profile photos and favicon source
|   |   |-- projects/       # Research project thumbnails
|   |   `-- software/       # Tools tab screenshots/previews
|   |-- icons/
|   |   |-- skills/         # Skill and software logo assets
|   |   `-- social/         # Social/research profile logo assets
|   `-- logos/
|       |-- organizations/  # University, lab, and employer logos
|       `-- software/       # Tool wordmarks (light/dark)
`-- Readme.md              # Documentation
```

### 📋 Website Sections

1. **🏠 Home**: Profile introduction, research interests, highlights (the 4 latest news items), and the rest of the news below them
2. **🎓 Education**: Academic background and credentials
3. **💼 Experience**: Professional and research history timeline
4. **📚 Publications**: Organized display of research papers with dynamic IF, quartile, and category badges
5. **🚀 Projects**: Technical research projects with details modal
6. **🛠️ Skills**: Categorized skills with interactive progress loading animations
7. **🧰 Tools**: Software, web apps, frameworks, and systems for AEC (RoboReady, BIM2Factory, BIM2SIM, Parametra, BIM2AR, BIM2Bot Lab, BIM2BEM, BIM2REUSE, BIM2KnowledgeGraph, ReUniXchange, IfcUSD, KHU Campus Twin, ...)
8. **🏆 Awards**: Academic awards and certs with zoom viewer
9. **👥 Activities**: Professional memberships, editorial/reviewer roles, and academic collaborations
10. **📞 Contact**: Email addresses and live Leaflet location map

## 🚀 Getting Started & Customization

### 1. Download

Download or clone the repository to your local machine:

```bash
git clone https://github.com/isaddiq/isaddiq.github.io.git
```

### 2. Configure Dynamic Content

Customize the JSON files under the `data/` directory to update your profile data:

- **`data/news.json`**: News, newest at the top. The first 4 entries are shown as the Home highlight cards and the rest are listed below them, so adding an item at the top pushes the oldest highlight into the list. Properties include `type` (e.g., Publication, PhD), `date`, `icon` (FontAwesome classes), `title`, `summary` (also the highlight card text), `details`, `link`/`linkLabel`, `images`, an optional `thumbnail`/`thumbnailAlt` for the highlight card, and `importance` ("high" or "medium").
- **`data/publications.json`**: Group papers under `journals`, `conferences`, `korean_conferences`, or `technical_reports`. Define key details like `impactFactor`, `quartile` (e.g., Q1), `category` (SCIE, KCI), `doi` URL, and custom `badges`. Optional: `abstract`, `openAccess`, `license`, `pdf` URL, and `citationKey` (only if two BibTeX keys clash).
- **`data/projects.json`**: List research projects with titles, durations, funding agencies, descriptions, and roles.
- **`data/experience.json`**: Add your academic and professional history under `academic_experience` or `industry_experience`.
- **`data/skills.json`**: Manage your skillset by category (e.g., programming, bim_software, game_engines). Define `level` (e.g., Expert), `percentage` (controls progress bar width), and `icon` (FontAwesome or path to logo).
- **`data/certificates.json`**: List academic awards under `awards` and certifications under `certifications` (with skills tag list, image paths, and credential IDs). `group` sets the heading a certificate appears under, and `thumb` and `preview` are light copies of `image`.
- **`data/collaborations.json`**: Co-authors, organizations and countries for the network on the Activities tab. Update the counts when a paper is added. The map and the 3D globe shade each country using its outline in `data/country-shapes.json` (Natural Earth, public domain), matched by `name`; a country without an outline still gets a dot, line and label. `data/world-land.json` is the land on the 3D globe and needs no editing.
- **`data/scholar.json`**: Citation count, h-index, and i10-index. **Do not edit by hand** - the `Update Google Scholar metrics` workflow rewrites this file (see below).

#### Google Scholar Metrics (automated)

`.github/workflows/update-scholar.yml` runs `scripts/update-scholar.mjs` every hour (at :41 UTC), on three runners at once. The script reads the public profile, and the workflow commits `data/scholar.json` only when a number actually changes - which republishes the Pages site, so every visitor gets the new figures on their next load. The commit is authored as the repository owner (their GitHub noreply address), so no bot account appears among the contributors.

- Point it at a different profile by editing `SCHOLAR_ID` in the script (and the `scholarId` in `data/scholar.json`).
- Run it on demand from **Actions → Update Google Scholar metrics → Run workflow**.
- Requires **Settings → Actions → General → Workflow permissions** to be set to *Read and write permissions* so the job can push.
- Google answers many GitHub runner IPs with a captcha. Each of the three runners has its own IP, so one blocked runner does not sink the run; a blocked runner logs a warning and leaves the existing numbers untouched.
- GitHub runs scheduled workflows on a best-effort basis and skips some hours under load, which is why the schedule is hourly rather than every few hours.
- GitHub pauses scheduled workflows in repos with no activity for 60 days - just re-enable it from the Actions tab if that ever happens.

### 3. Customize Static Content & Social Links

Open `index.html` to configure:

- **Personal Details**: Update your name, email addresses, and bio description in the Home tab.
- **Social Links**: Customize links in the navigation header, Google Scholar, ORCID, and ResearchGate in the profile block.
- **Tools**: Each entry in the Tools tab (`#tools`; the old `#software` link still works) comes from `data/software.json`. An entry sets its nav label, description, badges, action links, and content sections, plus an optional `logo` with `light` and `dark` wordmark files.

### 4. Rebuild the Paper and Tool Pages

After editing `data/publications.json` or `data/software.json`, run:

```bash
node scripts/build-pages.mjs
```

It rewrites `papers/`, `tools/`, `data/pages.json` and `sitemap.xml`; commit those together with the data. A publication gets its own page when it has an `abstract`. The Publications and Tools tabs read the JSON directly and are up to date without this step.

### 5. Deploy

Upload the repository files to your web hosting provider or activate **GitHub Pages** in your repository settings under the `main` branch.

## 🔧 Technical Details & Optimizations

- **Vanilla Stack**: Pure HTML5, CSS3, and ES6 JavaScript. No framework overhead.
- **Hash-based Routing**: A client-side router matches the URL hash (e.g., `#publications`) to render the correct view, enabling link sharing for specific sections.
- **Centralized Metadata Engine**: Synchronized page titles and meta description updates on tab switch to boost SEO rankings across different content sections.
- **Restrained Motion**: The research simulations loop only while they are on screen, and a short fade joins tabs; everything else responds to the visitor. `prefers-reduced-motion` is respected: each simulation is then shown as a single still frame.
- **Accessibility**: Skip link, one `<h1>`, focus moved to the tab heading on navigation, dialogs that trap and return focus, and text colours that meet WCAG AA in both themes.
- **Performance Tweaks**: One self-hosted, preloaded webfont; no cover images or background canvas; lazy-loaded images; DNS prefetching of the remaining third-party domains (Leaflet, FontAwesome).
- **Responsive Layout**: Designed with CSS Flexbox & Grid using container-fluid breakpoints for mobile (320px+), tablet (768px+), laptop (1024px+), and large desktop.
- **Mapbox/Leaflet Integration**: Renders a lightweight, interactive map for office location without standard Google Maps API overhead.

## 🌐 Browser Support

Compatible with all modern browsers:

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 📞 Contact

**Saddiq Ur Rehman**

- 📧 Email: [saddiqurrehman@khu.ac.kr](mailto:saddiqurrehman@khu.ac.kr)
- 🔗 LinkedIn: [saddiq-ur-rehman](https://www.linkedin.com/in/saddiq-ur-rehman-b79212138/)
- 💻 GitHub: [isaddiq](https://github.com/isaddiq)

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

The moon in the dark theme (`assets/images/sky/moon.svg`) is drawn from the Lunar Reconnaissance Orbiter color map in the [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720), NASA's Scientific Visualization Studio.

The two colliding Earths in the dark theme (`assets/images/sky/incursion.webp`) are rendered from NASA Earth Observatory's Blue Marble, Black Marble and Blue Marble cloud maps.

---

<div align="center">
