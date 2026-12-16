# Mega Parody Spin Offer — No-Backend Prank Webpage

A playful, static HTML/CSS/JS parody offer page with dummy promo text, customizable image holders, an interactive **Spin-the-Wheel** game (Step 1), and a **Name + Nickname** claim form (Step 2) that emails your friend's submission to you via **FormSubmit.co** without any backend.

---

## Included Files

- `index.html` — Offer header, hero banner slot, 3 dummy prize showcase cards, Spin-the-Wheel stage, Name & Nickname form, and confirmation screen
- `customize.html` — **Visual Image & Email Customizer** (upload/drag-and-drop your own images and export an updated `config.js` with zero code editing!)
- `styles.css` & `customize.css` — Responsive offer and customizer styling
- `config.js` — Email setup, promo copy, image paths/embedded images, wheel slices, and optional `forcePrizeIndex`
- `app.js` & `customize.js` — Wheel physics, confetti, image compression/export, validation, and FormSubmit AJAX delivery
- `assets/` — Built-in dummy SVG artwork (`hero-banner.svg`, `prize-cash.svg`, `prize-tv.svg`, `prize-fridge.svg`)

---

## How to Add Your Own Images (2 Easy Ways)

### Method 1: Visual Uploader (`customize.html` — No Code Editing!)
1. Open `customize.html` in your browser (works directly by double-clicking the file or on `localhost`).
2. Drag and drop or click **Upload Image from Device** (or paste an image URL) on the **Hero Banner** and **3 Prize Card** slots.
3. Enter your email address and customize any titles/captions.
4. Click **Preview Offer Page** to test it live, then click **Download config.js**.
5. Replace the existing `config.js` in this folder with the downloaded `config.js`!

### Method 2: Drop Files into `assets/`
1. Place your `.png`, `.jpg`, `.webp`, or `.gif` files in the `assets/` folder.
2. Open `config.js` and change `src` paths (e.g., `"assets/my-banner.jpg"`).

*(Note: You can also append `?edit=1` to `index.html` for a quick inline file-picker preview bar.)*

---

## Hosting & FormSubmit Setup (Zero Backend)

1. **Host over HTTPS:**
   Upload the `spin-wheel-prank` folder (with your updated `config.js`) to **Netlify Drop** (`https://app.netlify.com/drop`), **GitHub Pages**, or **Vercel** (FormSubmit AJAX does not work over `file://`).
2. **One-time FormSubmit activation:**
   Open your live link, spin the wheel, and submit the form **once yourself**. Open the FormSubmit email in your inbox and click **"Activate Form"**. *(Tip: swap your real email in `config.js` with the anonymous random token FormSubmit gives you in that email so your friend cannot see your email in page source.)*
3. **Share the regular link** (`index.html`, without `?edit=1` or `?preview=1`) with your friend!

---

## Local Preview (Optional)

```powershell
npx --yes serve .
```
