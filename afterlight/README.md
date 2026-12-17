# AFTERLIGHT — A Private Celestial Archive

A silent, mobile-first birthday dedication experience built with plain HTML, CSS, JavaScript and local SVG artwork.

## Features

- Dedication-ID entry screen with normalised key matching (spaces, hyphens and letter case are ignored).
- Cinematic reveal after the key is accepted.
- Layered animated starfields with slow drift, occasional shooting stars, wandering nebulae, pointer/scroll parallax, orbit details, and scroll-triggered reveals.
- Mirzam fact file and a schematic Canis Major map with selectable star details.
- A small constellation-connect puzzle.
- Expandable personal-note files, a keepsake moment inspired by the wrapping paper she saves, and 14 rotating compliments including “You're worth every headache.”
- Short pop-culture quotations and references.
- A private wish interaction and an unlisted sunflower easter egg.
- Final personal note revealed one word at a time.
- No audio, backend, database, paid API, remote image dependency or third-party JavaScript library.
- Reduced-motion support, lower-motion/mobile tuning, keyboard focus styling, and responsive layouts for mobile, tablet and desktop.

## Run locally

The site is static. You can open `index.html` directly, or use a local server for the most reliable asset paths.

With Python installed:

```bash
python -m http.server 4173
```

Then visit `http://localhost:4173`.

On Windows, this command also works in PowerShell:

```powershell
py -m http.server 4173
```

## Deploy to Vercel

1. Upload this folder to a GitHub repository and import that repository into Vercel.
2. Select **Other** as the framework preset.
3. Leave the build command empty (there is no build step).
4. Set the output directory to `.` / the project root.
5. Deploy.

The project is a static site. It does not need `package.json`, a dependency install, a build command, environment variables or server functions. The Vercel build documentation supports serving HTML/CSS/client-side JavaScript directly with the Other preset and no build step.

## Personalise the project

- **Access key:** edit `DEDICATION_KEY` near the top of `script.js`. It is stored normalised (letters and numbers only). The printed ID `MD-CMA-26-30324-7F2A9C` is accepted with or without spaces and hyphens.
- **Recipient name and visible copy:** edit the relevant text in `index.html`.
- **Final message:** edit `finalNote` in `script.js`.
- **Compliments and wishes:** edit the `compliments` and `wishes` arrays in `script.js`.
- **Personal files:** edit the `noteBodies` array in `script.js` and the matching titles in `index.html`.
- **Artwork:** replace the SVGs inside `art/` while keeping their filenames, or update the corresponding image paths in `index.html`.

## Important note about the ID gate

This is a frontend-only surprise-entry screen, not secure authentication. The access key and website content are delivered to the browser and can be inspected by a technically knowledgeable visitor. No key or personal data is sent to a server. Do not use this pattern to protect sensitive information.

## Astronomy and dedication disclaimer

The star facts reproduce the supplied dedication certificate's values for Mirzam (β Canis Majoris). The constellation map is explicitly schematic and not to scale. The personal dedication does not rename Mirzam in SIMBAD, an astronomical catalogue, or any official star registry.

## Project structure

```text
afterlight/
├── index.html
├── styles.css
├── script.js
├── README.md
└── art/
    ├── favicon.svg
    ├── mirzam-field.svg
    └── constellation.svg
```
