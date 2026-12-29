const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const IS_VERCEL = Boolean(process.env.VERCEL);

const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const CONFIG_PATH = path.join(DATA_DIR, 'config.json');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'images', 'uploads');
const MUSIC_DIR = path.join(PUBLIC_DIR, 'music');

let bundledConfig = null;
try {
  bundledConfig = require('./data/config.json');
} catch (_err) {
  bundledConfig = null;
}

// Ensure required directories exist (skip on read-only serverless filesystems)
if (!IS_VERCEL) {
  [DATA_DIR, UPLOADS_DIR, MUSIC_DIR].forEach((dir) => {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch (err) {
      console.warn('Could not create directory:', dir, err.message);
    }
  });
}

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(PUBLIC_DIR));

// Helper: load & save config
function loadConfig() {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (bundledConfig) return JSON.parse(JSON.stringify(bundledConfig));
    console.error('Failed to read config.json:', err.message);
    return {
      projectTitle: 'Forever With You ❤️ – A New Beginning 2027',
      recipientName: 'My Future Wife',
      senderName: 'Forever Yours',
      targetDate: '2027-01-01T00:00:00',
      heroTitle: 'Happy New Year 2027, My Love ❤️',
      heroSubtitle: 'Another year, another chapter, and another million reasons to love you.',
      loveLetter: 'Happy New Year, My Love! ❤️\n\nForever Yours.',
      promises: [],
      gallery: []
    };
  }
}

function saveConfig(cfg) {
  if (IS_VERCEL) {
    throw new Error('Saving changes requires running locally (Vercel storage is read-only).');
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), 'utf8');
}

function sanitizeText(val, maxLen = 4000) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

// Multer storage for photo uploads
const photoStorage = IS_VERCEL
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
        const id = `${Date.now()}-${crypto.randomBytes(5).toString('hex')}`;
        cb(null, `memory-${id}${safeExt}`);
      }
    });

const photoUpload = multer({
  storage: photoStorage,
  limits: { fileSize: 12 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) return cb(null, true);
    cb(new Error('Only JPG, PNG, WEBP, and GIF images are allowed.'));
  }
});

// Multer storage for optional custom romantic background music
const musicStorage = IS_VERCEL
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, MUSIC_DIR),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        const safeExt = ['.mp3', '.wav', '.ogg', '.m4a'].includes(ext) ? ext : '.mp3';
        const base = path.basename(file.originalname || 'track', ext)
          .toLowerCase()
          .replace(/[^a-z0-9-_]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 40) || 'romantic-track';
        cb(null, `${base}-${Date.now()}${safeExt}`);
      }
    });

const musicUpload = multer({
  storage: musicStorage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (['.mp3', '.wav', '.ogg', '.m4a'].includes(ext) || file.mimetype.startsWith('audio/')) {
      return cb(null, true);
    }
    cb(new Error('Only MP3, WAV, OGG, or M4A audio files are allowed.'));
  }
});

// API: Get site configuration + discovered audio tracks
app.get('/api/config', (_req, res) => {
  const cfg = loadConfig();
  res.json(cfg);
});

// API: Update personalization (recipient name, sender, love letter, date, hero text, promises)
app.put('/api/config', (req, res) => {
  if (IS_VERCEL) {
    return res.status(501).json({ ok: false, error: 'Personalization saves are only supported when running locally.' });
  }
  const cfg = loadConfig();
  const body = req.body || {};

  if (typeof body.recipientName === 'string') {
    const name = sanitizeText(body.recipientName, 80) || 'My Future Wife';
    cfg.recipientName = name;
  }
  if (typeof body.senderName === 'string') {
    cfg.senderName = sanitizeText(body.senderName, 80) || 'Forever Yours';
  }
  if (typeof body.introText === 'string') {
    cfg.introText = sanitizeText(body.introText, 160) || cfg.introText;
  }
  if (typeof body.heroTitle === 'string') {
    cfg.heroTitle = sanitizeText(body.heroTitle, 160) || cfg.heroTitle;
  }
  if (typeof body.heroSubtitle === 'string') {
    cfg.heroSubtitle = sanitizeText(body.heroSubtitle, 300) || cfg.heroSubtitle;
  }
  if (typeof body.loveLetter === 'string') {
    cfg.loveLetter = sanitizeText(body.loveLetter, 5000) || cfg.loveLetter;
  }
  if (typeof body.fireworksQuote === 'string') {
    cfg.fireworksQuote = sanitizeText(body.fireworksQuote, 240) || cfg.fireworksQuote;
  }
  if (typeof body.finalLine1 === 'string') {
    cfg.finalLine1 = sanitizeText(body.finalLine1, 240) || cfg.finalLine1;
  }
  if (typeof body.finalLine2 === 'string') {
    cfg.finalLine2 = sanitizeText(body.finalLine2, 160) || cfg.finalLine2;
  }
  if (typeof body.finalSignature === 'string') {
    cfg.finalSignature = sanitizeText(body.finalSignature, 120) || cfg.finalSignature;
  }
  if (typeof body.targetDate === 'string' && !Number.isNaN(Date.parse(body.targetDate))) {
    cfg.targetDate = sanitizeText(body.targetDate, 64);
  }
  if (Array.isArray(body.promises) && body.promises.length === 5) {
    cfg.promises = body.promises.map((p, idx) => ({
      id: sanitizeText(p.id, 30) || `p${idx + 1}`,
      icon: sanitizeText(p.icon, 60) || (cfg.promises[idx] && cfg.promises[idx].icon) || 'fa-solid fa-heart',
      title: sanitizeText(p.title, 160) || (cfg.promises[idx] && cfg.promises[idx].title) || '',
      detail: sanitizeText(p.detail, 260) || (cfg.promises[idx] && cfg.promises[idx].detail) || ''
    }));
  }

  saveConfig(cfg);
  res.json({ ok: true, config: cfg });
});

// API: List gallery photos
app.get('/api/photos', (_req, res) => {
  const cfg = loadConfig();
  res.json(cfg.gallery || []);
});

// API: Upload a new personal memory photo
app.post('/api/photos', photoUpload.single('photo'), (req, res) => {
  if (IS_VERCEL) {
    return res.status(501).json({ ok: false, error: 'Photo uploads are only supported when running locally.' });
  }
  if (!req.file) {
    return res.status(400).json({ ok: false, error: 'Please choose an image file to upload.' });
  }
  const cfg = loadConfig();
  const title = sanitizeText(req.body.title, 80) || 'A Cherished Memory';
  const caption = sanitizeText(req.body.caption, 260) || 'Another unforgettable moment together.';
  const date = sanitizeText(req.body.date, 40) || 'Forever';

  const newPhoto = {
    id: `mem-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    src: `/images/uploads/${req.file.filename}`,
    title,
    caption,
    date,
    isDefault: false
  };

  cfg.gallery = Array.isArray(cfg.gallery) ? cfg.gallery : [];
  cfg.gallery.push(newPhoto);
  saveConfig(cfg);

  res.status(201).json({ ok: true, photo: newPhoto, gallery: cfg.gallery });
});

// API: Update caption/title of a gallery photo
app.patch('/api/photos/:id', (req, res) => {
  if (IS_VERCEL) {
    return res.status(501).json({ ok: false, error: 'Photo edits are only supported when running locally.' });
  }
  const cfg = loadConfig();
  const photo = (cfg.gallery || []).find((item) => item.id === req.params.id);
  if (!photo) {
    return res.status(404).json({ ok: false, error: 'Photo not found.' });
  }
  if (typeof req.body.title === 'string') photo.title = sanitizeText(req.body.title, 80) || photo.title;
  if (typeof req.body.caption === 'string') photo.caption = sanitizeText(req.body.caption, 260) || photo.caption;
  if (typeof req.body.date === 'string') photo.date = sanitizeText(req.body.date, 40) || photo.date;
  saveConfig(cfg);
  res.json({ ok: true, photo, gallery: cfg.gallery });
});

// API: Delete a photo (removes uploaded file if non-default)
app.delete('/api/photos/:id', (req, res) => {
  if (IS_VERCEL) {
    return res.status(501).json({ ok: false, error: 'Deleting photos is only supported when running locally.' });
  }
  const cfg = loadConfig();
  const idx = (cfg.gallery || []).findIndex((item) => item.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ ok: false, error: 'Photo not found.' });
  }
  const [removed] = cfg.gallery.splice(idx, 1);
  if (removed && !removed.isDefault && removed.src.startsWith('/images/uploads/')) {
    const filePath = path.join(PUBLIC_DIR, removed.src.replace(/^\/+/, ''));
    if (filePath.startsWith(UPLOADS_DIR) && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.warn('Could not remove uploaded photo:', err.message);
      }
    }
  }
  saveConfig(cfg);
  res.json({ ok: true, gallery: cfg.gallery });
});

// API: Discover available background music tracks
app.get('/api/music', (_req, res) => {
  try {
    const files = fs.readdirSync(MUSIC_DIR)
      .filter((f) => ['.mp3', '.wav', '.ogg', '.m4a'].includes(path.extname(f).toLowerCase()))
      .sort((a, b) => {
        // Prefer user MP3/custom files ahead of default bundled WAV
        const aIsDefault = a === 'forever-with-you.wav' ? 1 : 0;
        const bIsDefault = b === 'forever-with-you.wav' ? 1 : 0;
        return aIsDefault - bIsDefault || a.localeCompare(b);
      })
      .map((f) => {
        const cleanName = path.basename(f, path.extname(f))
          .replace(/-\d{10,}$/, '')
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
        return {
          filename: f,
          title: cleanName,
          url: `/music/${encodeURIComponent(f)}`,
          isDefault: f === 'forever-with-you.wav'
        };
      });
    res.json(files);
  } catch (err) {
    res.json([]);
  }
});

// API: Upload custom romantic song
app.post('/api/music', musicUpload.single('audio'), (req, res) => {
  if (IS_VERCEL) {
    return res.status(501).json({ ok: false, error: 'Audio uploads are only supported when running locally.' });
  }
  if (!req.file) {
    return res.status(400).json({ ok: false, error: 'Please choose an audio file.' });
  }
  const cleanName = path.basename(req.file.filename, path.extname(req.file.filename))
    .replace(/-\d{10,}$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
  res.status(201).json({
    ok: true,
    track: {
      filename: req.file.filename,
      title: cleanName,
      url: `/music/${encodeURIComponent(req.file.filename)}`,
      isDefault: false
    }
  });
});

// API: Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Error handling middleware (handles multer errors cleanly)
app.use((err, _req, res, _next) => {
  console.error('Server error:', err.message);
  res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({
    ok: false,
    error: err.message || 'Request failed.'
  });
});

// Fallback to index.html for unknown non-API GET routes
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: 'API route not found.' });
  }
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

if (!IS_VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n  Forever With You - A New Beginning 2027`);
    console.log(`  Server running at: http://localhost:${PORT}\n`);
  });
}

module.exports = app;
