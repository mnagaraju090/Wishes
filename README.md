# Forever With You ❤️ – A New Beginning 2027

A premium, cinematic, interactive New Year 2027 romantic surprise website built with **Node.js + Express.js**, **HTML5/CSS3/JavaScript**, **GSAP**, **AOS**, **Font Awesome**, **Google Fonts**, and **Three.js**.

---

## Features Included

1. **Cinematic Introduction Screen** – Midnight aurora backdrop, 3D starfield, glowing pulsing heart, and *"Open Your Surprise ❤️"* reveal button that starts romantic background music with smooth fade-in.
2. **Romantic Hero Section** – Full-screen parallax cosmic heart artwork, floating glowing hearts, falling rose petals, and warm rose-gold typography.
3. **Live New Year 2027 Countdown** – Animated Days, Hours, Minutes, and Seconds targeting January 1, 2027 with a glowing seconds ring, automatic zero-state fireworks celebration, and a *"Preview Midnight Celebration"* button.
4. **Interactive Love Letter Envelope** – Click the wax-sealed 3D envelope to break the seal, open the flap, and reveal a handwritten-style letter (*Dancing Script*) with a smooth typewriter animation (*Show Full*, *Replay*, and *Fold* controls).
5. **Our Beautiful Memories Gallery** – Horizontal drag/swipe/auto-glide photo gallery pre-loaded with 6 romantic visuals, lightbox viewer, captions, and **real photo uploads** saved to the server.
6. **2027 Promises Section** – Five interactive glassmorphism cards with 3D mouse-tilt hover effects; tap each card to seal the promise with a burst of hearts.
7. **Interactive Fireworks Celebration** – Click or tap anywhere in the night sky to launch custom starbursts and heart-shaped fireworks beneath a shimmering golden *2027* centerpiece.
8. **Cinematic Final Surprise** – Heartfelt finale screen with a *"Send A Shower Of Love ❤️"* confetti/heart explosion and replay option.
9. **Personalize & Music Controls** – Floating dock with play/pause, mute, volume slider, and equalizer, plus a **Customize** modal to change the recipient's name, sign-off, countdown date, love letter, upload custom music (`.mp3`/`.wav`/`.ogg`/`.m4a`), or enable **Gentle Performance Mode**.

---

## Project Structure

```text
romantic-newyear/
  server.js                 # Express backend & upload/config APIs
  package.json              # Dependencies & npm scripts
  data/
    config.json             # Saved personalization, promises, letter & gallery metadata
  public/
    index.html              # Complete semantic experience
    css/
      style.css             # Midnight / burgundy / rose-gold glassmorphism design
      animations.css        # Keyframes, 3D envelope, shimmer, reduced-motion rules
    js/
      effects.js            # Three.js stars, rose petals, hero hearts & fireworks engine
      countdown.js          # Live January 1, 2027 countdown + celebration preview
      main.js               # App state, audio dock, gallery, modals & typewriter
    images/                 # Romantic artwork + uploads/ folder for personal photos
    music/                  # Bundled stereo romantic piano theme + custom uploads
  README.md
```

---

## Running Locally

1. Open a terminal inside the `romantic-newyear` directory:
   ```bash
   cd romantic-newyear
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Express server:
   ```bash
   npm start
   ```
4. Open your browser at:
   ```text
   http://localhost:3000
   ```

> Tip: To run with automatic restart while editing `server.js`, use `npm run dev`.

---

## Customizing Your Surprise

- **Via the website UI:** Click **Customize** in the top navigation bar to update the recipient's name, sign-off, countdown date, hero heading, love letter, or upload a custom romantic song.
- **Via configuration file:** Edit `data/config.json` directly to customize every message, promise card, and default gallery caption.
- **Adding personal photos:** Click **+ Add Our Photo** inside the *Our Beautiful Memories* section. Uploaded images are stored in `public/images/uploads/`.
- **Changing background music:** Drop any `.mp3`, `.wav`, `.ogg`, or `.m4a` file into `public/music/` (or upload it through **Customize → Music & Effects**). The bundled `forever-with-you.wav` plays automatically out of the box if no custom song is added.

---

## Backend API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/config` | Fetch site messages, recipient name, promises & gallery |
| `PUT` | `/api/config` | Save updated personalization settings |
| `GET` | `/api/photos` | List gallery photos |
| `POST` | `/api/photos` | Upload a personal photograph (`multipart/form-data`, field `photo`) |
| `PATCH` | `/api/photos/:id` | Update a photo's title, date, or caption |
| `DELETE` | `/api/photos/:id` | Remove a gallery photo |
| `GET` | `/api/music` | List discovered audio tracks in `public/music/` |
| `POST` | `/api/music` | Upload a custom romantic song (`multipart/form-data`, field `audio`) |
| `GET` | `/api/health` | Server health check |

---

## License

Made with love for a special New Year 2027 surprise.
