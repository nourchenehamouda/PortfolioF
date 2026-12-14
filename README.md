# Portfolio — Nourchene Hamouda

## Subject
Static, responsive personal showcase portfolio presenting the profile, academic and professional journey, technical skills, featured software engineering projects, and complete contact form of **Nourchene Hamouda** (Software Engineering student — ING-3 at TEK-UP University, graduate in Information Systems Development at ISET Radès).

## Member (Individual Work)
- **Nourchene Hamouda**

## Pages Implemented
The website consists of **5 HTML5 pages** connected by a consistent common navigation menu:
1. **`index.html`** *(Custom CSS3 only)*: Pastel neo-brutalist home page (Hero section, personal introduction, interactive timeline and Leaflet map of internships in Tunisia, skills grid, featured projects, education, spoken languages, and contact links).
2. **`pages/journey.html`** *(Custom CSS3 only)*: Detailed academic and professional background featuring a structured HTML5 data table (`caption`, `thead`, `tbody`, `th`), an audio welcome introduction (`<audio controls>`) with its description, and an engineering methodology section.
3. **`pages/projects.html`** *(Only page using Bootstrap 5)*: Project showcase (**TelcoTrack**, **GESTION DES PROJECTS**, **LUXE WEAR**, **MediBot**) built with the Bootstrap grid and 4 Bootstrap components (`Navbar`, `Carousel`, `Cards`, `Modal`) while preserving the exact same visual identity, plus the embedded TelcoTrack demo video (`<video controls>`).
4. **`pages/contact.html`** *(Custom CSS3 only)*: Complete HTML5 contact form with an associated `<label>` for every field, appropriate input types (`text`, `email`, `tel`, `date`, `time`, `url`, `select`, radio buttons, `textarea`, checkbox), validation attributes (`required`, `pattern`, `minlength`, `min`), custom interactive date/time pickers, and interactive feedback.
5. **`terminal.html`** *(Custom CSS3 only — kept intact)*: Interactive command-line resume featuring themes, command history, `Tab` autocompletion, and mini-games.

## Project Structure
- `index.html`, `terminal.html`, `README.md`, `favicon.svg`
- `pages/`: `journey.html`, `projects.html`, `contact.html`
- `neo-styles.css` & `styles.css`: External CSS3 stylesheets (CSS variables, Flexbox, Grid, responsive media queries, animations and transitions, light/dark theme)
- `js/`: `portfolio.js`, `home.js`, `projects-modal.js`, plus `script.js` (terminal)
- `image/`: Images and SVG project previews with descriptive alternative text (`alt`)
- `email/contact-email-template.html`: HTML email notification template used in the project to format contact form inquiries
- `media/`: Audio and video assets (listed below)

## Media
- `media/portfolio-intro.wav`: Synthesized welcome audio intro embedded on `pages/journey.html`
- `media/DEMO (1) (1).mp4`: Demonstration video presenting the **TelcoTrack** project, embedded on `pages/projects.html`

## Tools & Technologies Used
- **Semantic HTML5** (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`)
- **CSS3** (CSS Variables, Flexbox, CSS Grid, mobile/tablet/desktop responsive Media Queries, transitions and animations)
- **Bootstrap 5.3** (used exclusively on `pages/projects.html`)
- **JavaScript (ES6)** & **Leaflet.js** (interactive map)
- **Font Awesome** & **Google Fonts** (`Space Grotesk`, `Space Mono`, `Caveat`)
- **Testing & Validation**: Google Chrome, Microsoft Edge, W3C HTML5/CSS3 validation
