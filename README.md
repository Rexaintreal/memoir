<h1 align="center">Memoir</h1> <p align="center"> <img src="https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white" alt="Python"/> <img src="https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white" alt="FastAPI"/> <img src="https://img.shields.io/badge/Jinja2-B41717?style=flat&logo=jinja&logoColor=white" alt="Jinja2"/> <img src="https://img.shields.io/badge/HTML-E34F26?style=flat&logo=html5&logoColor=white" alt="HTML"/> <img src="https://img.shields.io/badge/CSS-1572B6?style=flat&logo=css3&logoColor=white" alt="CSS"/> <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black" alt="JavaScript"/> <img src="https://img.shields.io/badge/License-MIT-green?style=flat" alt="MIT License"/> </p>

Memoir is a minimal jorunaling app where you can write about your day without being constantly monitored. Everything you write stays right inside your own browser with no accounts no tracking and no database watching over your data. This is the first ship for Battletown YSWS by HC more features to be added soon.

<p align="center"> <img src="app/static/assets/page.png" alt="Memoir Preview" width="800"/> </p>


## Live Link

- **Vercel:** https://memoir-two-delta.vercel.app/


## Features (not much but cool stuff :3)

- **Stats for nerds (`N` key)** that toggles a bottom-left panel showing your total entries, word count, `localStorage` size in bytes, and page load time (ignored while typing in the journal editor)
* **Animated landing page (`/`)** animation copied from a website credits below :p
* **Daily writing page (`/write`)** with today's formatted date, a clean Newsreader serif editor, and three mood options (Good, Okay, Bad)
* **Voice typing** records from your mic and turns speech into text in the browser with Whisper (`whisper-tiny.en`, English only). The model downloads on first use with a progress bar. Accuracy is limited, so check the text before saving
* **Journal card carousel (`/journals`)** that lets you glide through your past entries with a centered active card, tilted preview cards on each side, and side arrow navigation (used claude for this)
* **Full entry view (`/entry?date=...`)** with Previous and Next entry stepping, a custom delete confirmation dialog, and a toast notification that auto-dismisses after 3 seconds (or when you click the close icon)
* **Dark and light mode** saved in `localStorage` and applied in `<head>` before the page paints so switching pages doesn't flash
* **Local-only storage** using `localStorage`, so your entries stay on your device



## Tech Stack (nerdy stuff :D)

* **Backend:** Python, FastAPI, Jinja2
* **Frontend:** HTML, CSS, JavaScript
- **Fonts & Icons:** [Newsreader](https://fonts.google.com/specimen/Newsreader) and [Nunito](https://fonts.google.com/specimen/Nunito) (via Google Fonts), [Font Awesome](https://cdnjs.com/libraries/font-awesome) (via cdnjs)


## Running it locally (try this its cool!)

1. Clone the repo:

```bash
git clone https://github.com/Rexaintreal/memoir.git
cd memoir
```

2. Install the dependencies:

```bash
pip install -r requirements.txt
```

3. Start the app:

```bash
uvicorn app.main:app --reload
```

Then open http://127.0.0.1:8000 in your browser.

## how it works (only if you wanna know)

Fast api is cool so it serves 4 html pages and static files the jorunaling happens in the browser using js and is stored as entries logs in local storage with the date and mood in it.


## AI use & Credits
* **Journal carousel animation:** Created with help from Claude
* **Animated wave lines background (`index.html`):** Adapted from [AI CSS Animations](https://www.aicssanimations.com/directory/Animated-Backgrounds/wave-lines) and restyled to match Memoir's light/dark theme variables
* **Voice typing:** using [Transformers.js](https://github.com/huggingface/transformers.js) and OpenAI's Whisper model

## Project structure (made using tree /f)

```text
app/
    main.py                   FastAPI routes and static mounting
    static/
        assets/
            page.png          Front page preview screenshot
        css/
            styles.css        Theme variables, layout, wave lines, carousel, dialog, and toast styles
        fonts/                (ready for local fonts)
        js/
            script.js         Theme toggle, write/save, carousel, entry view, delete dialog, and toast
    templates/
        index.html            Landing page with animated wave lines
        write.html            Daily journal editor and mood picker
        journals.html         Centered-card carousel and toast notification
        entry.html            Full entry reader with pager and delete dialog
.gitignore
LICENSE
README.md
requirements.txt
```

## Privacy

Your entries are stored in your browser via `localStorage`, and voice recordings are processed on your device. Neither is uploaded. The app does download fonts, icons, the speech library and the voice model from Google Fonts, cdnjs, jsDelivr and Hugging Face.

## License

MIT

## Author

Built by **Saurabh Tiwari**

* GitHub: [Rexaintreal](https://github.com/Rexaintreal)
* Portfolio: [Link](https://saurabhcodesawfully.pythonanywhere.com/)
* LinkedIn: [saurabhcodesawfully](https://linkedin.com/in/saurabhcodesawfully)