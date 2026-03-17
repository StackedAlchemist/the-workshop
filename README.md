# ⚙ The Workshop — Portfolio Site

A retrofuturistic portfolio website for a builder, artist, and maker.
Aesthetic: Victorian steampunk meets Fallout-era atomic-age.

---

## 📁 Project Structure

```
workshop-site/
│
├── index.html          ← Home page
├── about.html          ← About / biography page
├── gallery.html        ← Sketchbook / image gallery (with upload)
├── blog.html           ← Journal / blog with post editor
│
├── css/
│   ├── global.css      ← Shared styles: variables, nav, footer, cursor, utilities
│   ├── home.css        ← Home page specific styles
│   ├── about.css       ← About page specific styles
│   ├── gallery.css     ← Gallery page specific styles
│   └── blog.css        ← Blog page specific styles
│
├── js/
│   ├── global.js       ← Shared scripts: cursor, mobile nav, scroll animations
│   ├── home.js         ← Home page: parallax, particles, gear rotation
│   ├── gallery.js      ← Gallery: upload, filter, masonry, lightbox
│   └── blog.js         ← Blog: editor, publish, search, tag filter
│
└── assets/             ← Put images, icons, fonts here
    └── portrait.jpg    ← (replace with real photo on about page)
```

---

## ✏️ How to Customize

Search for `✏ EDIT` or `✏ PLACEHOLDER` comments throughout the HTML files.
These mark every spot that needs real content.

### index.html
- Change `The Workshop` to his actual name/brand
- Update hero tagline and subtitle
- Update stat numbers (builds, films, etc.)
- Replace skill bar percentages
- Update contact links (email, Instagram, YouTube)
- Update the Vault terminal text for his actual featured build
- Replace the manifesto quote

### about.html
- Add portrait photo: put file in `/assets/`, update the `<img>` tag
- Replace `[Your Name Here]` with real name everywhere
- Fill in bio paragraphs
- Fill in quick facts (city, current project, etc.)
- Write the 4 story chapters
- Update influences (films, music, books, makers)
- Update process steps to match his actual workflow
- Update current projects with real titles, descriptions, % complete

### gallery.html / blog.html
- No static content to edit — all content is added dynamically via the UI

---

## 🗄️ Data Storage

Currently uses **localStorage** (browser only).

This means:
- Data only exists on the device/browser where it was entered
- Clearing browser cache will erase gallery images and blog posts
- Visitors on other devices won't see uploaded content

### To go production-ready: Firebase

When ready to upgrade to real cloud storage:
1. Create a free Firebase project at console.firebase.google.com
2. Enable Firestore (database) and Storage (images)
3. Replace `localStorage` calls in `gallery.js` and `blog.js` with Firebase SDK calls
4. Add Firebase config to a new `js/firebase-config.js` file

This upgrade will make uploads and blog posts visible to all visitors from any device.

---

## 🚀 Deployment (GitHub Pages)

1. Create a new GitHub repository
2. Upload all files (maintaining the folder structure above)
3. Go to Settings → Pages
4. Set source to `main` branch, `/ (root)` folder
5. Site will be live at `https://yourusername.github.io/repository-name`

### Custom Domain
To use a custom domain (e.g. `theworkshop.art`):
1. Add a `CNAME` file to the root with just your domain name inside
2. Update DNS settings with your domain registrar
3. Set the custom domain in GitHub Pages settings

---

## 🎨 Theming / Colors

All colors are in `css/global.css` under `:root` variables:

```css
--amber:      #e8a020   /* Primary gold/amber color */
--amber-glow: #ffca60   /* Bright highlight amber */
--rust:       #c45c26   /* Warm rust accent */
--cream:      #f5e8c8   /* Main text color */
--dark:       #0d0a06   /* Darkest background */
--teal-glow:  #00e5c8   /* Terminal/CRT green-teal accent */
```

Change these to retheme the entire site instantly.

---

## 📱 Mobile

- Responsive breakpoint at 900px
- Mobile hamburger nav included
- Gallery grid collapses from 4 → 3 → 2 → 1 columns
- All layouts stack to single column

---

Built with pure HTML, CSS, and vanilla JavaScript. No frameworks, no dependencies.
