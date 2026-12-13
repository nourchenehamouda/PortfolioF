# Portfolio — Nourchene Hamouda

## Sujet
Site vitrine / portfolio personnel statique et responsive présentant le profil, le parcours académique et professionnel, les compétences techniques, les projets réalisés et un formulaire de contact complet de **Nourchene Hamouda** (élève ingénieure en génie logiciel — ING-3 à TEK-UP University, diplômée en Développement des Systèmes d'Information à l'ISET Radès).

## Membre (Travail individuel)
- **Nourchene Hamouda**

## Pages réalisées
Le site comporte **5 pages HTML5** reliées par une navigation commune cohérente :
1. **`index.html`** *(CSS3 uniquement)* : Page d'accueil néo-brutaliste pastel (Hero, présentation, frise chronologique et carte interactive Leaflet de mes stages en Tunisie, grille de compétences, projets phares, formation, langues et liens de contact).
2. **`pages/journey.html`** *(CSS3 uniquement)* : Parcours détaillé avec un tableau de données structuré (`caption`, `thead`, `tbody`, `th`), une présentation audio (`<audio controls>`) accompagnée de sa description, et une section méthodologie.
3. **`pages/projects.html`** *(Seule page utilisant Bootstrap 5)* : Vitrine des projets (**TelcoTrack**, **GESTION DES PROJECTS**, **LUXE WEAR**, **MediBot**) réalisée avec la grille Bootstrap et 4 composants Bootstrap (`Navbar`, `Carousel`, `Cards`, `Modal`) tout en conservant la même identité visuelle.
4. **`pages/contact.html`** *(CSS3 uniquement)* : Formulaire de contact HTML5 complet avec `<label>` associé à chaque champ, types adaptés (`text`, `email`, `tel`, `date`, `url`, `select`, boutons radio, `textarea`, case à cocher), attributs de validation (`required`, `pattern`, `minlength`, `min`) et retour interactif.
5. **`terminal.html`** *(CSS3 uniquement — conservé intact)* : CV interactif en ligne de commande avec thèmes, historique, complétion `Tab` et mini-jeux.

## Arborescence du projet
- `index.html`, `terminal.html`, `README.md`, `favicon.svg`
- `pages/` : `journey.html`, `projects.html`, `contact.html`
- `neo-styles.css` & `styles.css` : Feuilles de style CSS3 externes (variables CSS, Flexbox, Grid, media queries, animations/transitions, mode clair/sombre)
- `js/` : `portfolio.js`, `home.js`, `projects-modal.js` + `script.js` (terminal)
- `image/` : Images et aperçus SVG des projets avec textes alternatifs (`alt`)
- `media/` : Fichier audio `portfolio-intro.wav`

## Outils et technologies utilisés
- **HTML5 sémantique** (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`)
- **CSS3** (Variables CSS, Flexbox, CSS Grid, Media Queries responsive mobile/tablette/desktop, animations et transitions)
- **Bootstrap 5.3** (uniquement sur `pages/projects.html`)
- **JavaScript (ES6)** & **Leaflet.js** (carte interactive)
- **Font Awesome** & **Google Fonts** (`Space Grotesk`, `Space Mono`, `Caveat`)
- **Tests et validation** : Google Chrome, Microsoft Edge, vérification W3C HTML5/CSS3
