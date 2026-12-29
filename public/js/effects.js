/* ==========================================================================
   Forever With You ❤️ – Visual Effects Engine
   Includes:
   - Three.js 3D Twinkling Starfield & Rose-Gold Heart Nebula
   - Continuous Falling Rose Petals Canvas
   - Floating Glowing Hearts (Hero Layer)
   - Global Confetti & Heart Burst Canvas
   - Interactive Fireworks Stage (with Heart-Shaped Bursts & Grand Finale)
   ========================================================================== */

(function (global) {
  'use strict';

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gentleMode = prefersReducedMotion || localStorage.getItem('fw2027_gentle_mode') === 'true';

  function drawHeartPath(ctx, x, y, size) {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(x, y + topCurveHeight);
    ctx.bezierCurveTo(x, y, x - size / 2, y, x - size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x - size / 2, y + (size + topCurveHeight) / 2, x, y + (size + topCurveHeight) * 0.78, x, y + size);
    ctx.bezierCurveTo(x, y + (size + topCurveHeight) * 0.78, x + size / 2, y + (size + topCurveHeight) / 2, x + size / 2, y + topCurveHeight);
    ctx.bezierCurveTo(x + size / 2, y, x, y, x, y + topCurveHeight);
    ctx.closePath();
  }

  /* ------------------------------------------------------------------------
     1. Three.js 3D Starfield & Soft Rose-Gold Nebula
  ------------------------------------------------------------------------ */
  const ThreeStarfield = {
    renderer: null,
    scene: null,
    camera: null,
    stars: null,
    heartPoints: null,
    rafId: null,
    mouseX: 0,
    mouseY: 0,
    running: false,

    init() {
      const canvas = document.getElementById('three-bg');
      if (!canvas || typeof THREE === 'undefined' || gentleMode) return;
      try {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 1000);
        this.camera.position.z = 260;

        this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

        // Twinkling 3D stars
        const starCount = window.innerWidth < 768 ? 420 : 880;
        const starGeo = new THREE.BufferGeometry();
        const starPos = new Float32Array(starCount * 3);
        const starCol = new Float32Array(starCount * 3);
        const palette = [
          new THREE.Color('#ffffff'),
          new THREE.Color('#ffd8c4'),
          new THREE.Color('#ffacc7'),
          new THREE.Color('#c8d4ff')
        ];
        for (let i = 0; i < starCount; i++) {
          starPos[i * 3] = (Math.random() - 0.5) * 900;
          starPos[i * 3 + 1] = (Math.random() - 0.5) * 600;
          starPos[i * 3 + 2] = (Math.random() - 0.5) * 600;
          const c = palette[Math.floor(Math.random() * palette.length)];
          starCol[i * 3] = c.r;
          starCol[i * 3 + 1] = c.g;
          starCol[i * 3 + 2] = c.b;
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
        const starMat = new THREE.PointsMaterial({
          size: 2.1,
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          depthWrite: false
        });
        this.stars = new THREE.Points(starGeo, starMat);
        this.scene.add(this.stars);

        // Subtle 3D floating rose-gold particle heart
        const hCount = window.innerWidth < 768 ? 160 : 320;
        const hGeo = new THREE.BufferGeometry();
        const hPos = new Float32Array(hCount * 3);
        for (let i = 0; i < hCount; i++) {
          const t = (i / hCount) * Math.PI * 2;
          const scale = 6.2 + (Math.random() - 0.5) * 0.65;
          const hx = 16 * Math.pow(Math.sin(t), 3) * scale;
          const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
          hPos[i * 3] = hx + (Math.random() - 0.5) * 14;
          hPos[i * 3 + 1] = hy + (Math.random() - 0.5) * 14;
          hPos[i * 3 + 2] = -40 + (Math.random() - 0.5) * 28;
        }
        hGeo.setAttribute('position', new THREE.BufferAttribute(hPos, 3));
        const hMat = new THREE.PointsMaterial({
          color: 0xffa6c4,
          size: 2.5,
          transparent: true,
          opacity: 0.34,
          depthWrite: false
        });
        this.heartPoints = new THREE.Points(hGeo, hMat);
        this.scene.add(this.heartPoints);

        window.addEventListener('resize', () => this.resize(), { passive: true });
        window.addEventListener('mousemove', (e) => {
          this.mouseX = (e.clientX / window.innerWidth - 0.5) * 0.45;
          this.mouseY = (e.clientY / window.innerHeight - 0.5) * 0.35;
        }, { passive: true });

        this.running = true;
        this.animate();
      } catch (err) {
        console.warn('Three.js disabled:', err.message);
      }
    },

    resize() {
      if (!this.renderer || !this.camera) return;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    },

    animate() {
      if (!this.running || gentleMode) return;
      this.rafId = requestAnimationFrame(() => this.animate());
      const now = Date.now() * 0.00025;
      if (this.stars) {
        this.stars.rotation.y = now * 0.25 + this.mouseX * 0.2;
        this.stars.rotation.x = this.mouseY * 0.16;
      }
      if (this.heartPoints) {
        this.heartPoints.rotation.y = Math.sin(now * 1.4) * 0.28 + this.mouseX * 0.35;
        const pulse = 1 + Math.sin(now * 5.2) * 0.04;
        this.heartPoints.scale.set(pulse, pulse, pulse);
      }
      this.renderer.render(this.scene, this.camera);
    },

    stop() {
      this.running = false;
      if (this.rafId) cancelAnimationFrame(this.rafId);
      if (this.renderer) {
        this.renderer.clear();
      }
    },

    restart() {
      if (gentleMode) {
        this.stop();
        return;
      }
      if (!this.renderer) {
        this.init();
      } else if (!this.running) {
        this.running = true;
        this.animate();
      }
    }
  };

  /* ------------------------------------------------------------------------
     2. Continuous Falling Rose Petals
  ------------------------------------------------------------------------ */
  const PetalsLayer = {
    canvas: null,
    ctx: null,
    petals: [],
    rafId: null,

    init() {
      this.canvas = document.getElementById('petals-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
      this.populate();
      this.loop();
    },

    resize() {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },

    populate() {
      const target = gentleMode ? 12 : (window.innerWidth < 768 ? 18 : 34);
      this.petals = [];
      for (let i = 0; i < target; i++) {
        this.petals.push(this.createPetal(true));
      }
    },

    createPetal(randomY = false) {
      const colors = [
        ['rgba(255, 168, 198, 0.85)', 'rgba(182, 48, 92, 0.78)'],
        ['rgba(244, 128, 162, 0.8)', 'rgba(128, 22, 58, 0.72)'],
        ['rgba(255, 206, 188, 0.72)', 'rgba(196, 110, 118, 0.65)']
      ];
      const pair = colors[Math.floor(Math.random() * colors.length)];
      return {
        x: Math.random() * this.canvas.width,
        y: randomY ? Math.random() * this.canvas.height : -30 - Math.random() * 80,
        size: 7 + Math.random() * 10,
        speedY: 0.45 + Math.random() * 0.95,
        speedX: -0.3 + Math.random() * 0.6,
        swayAmp: 0.4 + Math.random() * 0.9,
        swayFreq: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.032,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 0.018 + Math.random() * 0.024,
        c1: pair[0],
        c2: pair[1]
      };
    },

    loop() {
      this.rafId = requestAnimationFrame(() => this.loop());
      if (!this.ctx) return;
      const w = this.canvas.width;
      const h = this.canvas.height;
      this.ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < this.petals.length; i++) {
        const p = this.petals[i];
        p.y += p.speedY;
        p.phase += p.swayFreq;
        p.x += p.speedX + Math.sin(p.phase) * p.swayAmp;
        p.rot += p.rotSpeed;
        p.flip += p.flipSpeed;

        if (p.y > h + 30 || p.x < -50 || p.x > w + 50) {
          this.petals[i] = this.createPetal(false);
          continue;
        }

        const scaleX = Math.max(0.28, Math.abs(Math.cos(p.flip)));
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rot);
        this.ctx.scale(scaleX, 1);

        const grad = this.ctx.createLinearGradient(0, -p.size, 0, p.size);
        grad.addColorStop(0, p.c1);
        grad.addColorStop(1, p.c2);
        this.ctx.fillStyle = grad;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -p.size);
        this.ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.65, p.size * 0.9, p.size * 0.65, 0, p.size);
        this.ctx.bezierCurveTo(-p.size * 0.9, p.size * 0.65, -p.size * 0.85, -p.size * 0.65, 0, -p.size);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
      }
    }
  };

  /* ------------------------------------------------------------------------
     3. Floating Glowing Hearts (Hero Layer)
  ------------------------------------------------------------------------ */
  const HeroHearts = {
    canvas: null,
    ctx: null,
    items: [],

    init() {
      this.canvas = document.getElementById('hero-hearts-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
      const count = gentleMode ? 12 : 28;
      this.items = [];
      for (let i = 0; i < count; i++) {
        this.items.push(this.spawn(true));
      }
      this.loop();
    },

    resize() {
      const parent = this.canvas.parentElement;
      this.canvas.width = parent ? parent.offsetWidth : window.innerWidth;
      this.canvas.height = parent ? parent.offsetHeight : window.innerHeight;
    },

    spawn(randomY = false) {
      return {
        x: Math.random() * this.canvas.width,
        y: randomY ? Math.random() * this.canvas.height : this.canvas.height + 24,
        size: 8 + Math.random() * 14,
        speedY: 0.35 + Math.random() * 0.65,
        drift: (Math.random() - 0.5) * 0.4,
        alpha: 0.16 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        isSparkle: Math.random() > 0.55
      };
    },

    loop() {
      requestAnimationFrame(() => this.loop());
      if (!this.ctx) return;
      const w = this.canvas.width;
      const h = this.canvas.height;
      this.ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < this.items.length; i++) {
        const it = this.items[i];
        it.y -= it.speedY;
        it.phase += 0.02;
        it.x += it.drift + Math.sin(it.phase) * 0.3;

        if (it.y < -30) {
          this.items[i] = this.spawn(false);
          continue;
        }

        const pulseAlpha = it.alpha * (0.72 + 0.28 * Math.sin(it.phase * 1.6));
        this.ctx.save();
        if (it.isSparkle) {
          this.ctx.fillStyle = `rgba(255, 226, 178, ${pulseAlpha})`;
          this.ctx.shadowColor = 'rgba(255, 214, 150, 0.85)';
          this.ctx.shadowBlur = 10;
          this.ctx.beginPath();
          this.ctx.arc(it.x, it.y, it.size * 0.18, 0, Math.PI * 2);
          this.ctx.fill();
        } else {
          this.ctx.fillStyle = `rgba(255, 148, 186, ${pulseAlpha})`;
          this.ctx.shadowColor = 'rgba(244, 120, 162, 0.75)';
          this.ctx.shadowBlur = 14;
          drawHeartPath(this.ctx, it.x, it.y, it.size);
          this.ctx.fill();
        }
        this.ctx.restore();
      }
    }
  };

  /* ------------------------------------------------------------------------
     4. Global Confetti & Heart Burst Canvas
  ------------------------------------------------------------------------ */
  const GlobalBurst = {
    canvas: null,
    ctx: null,
    particles: [],
    rafId: null,

    init() {
      this.canvas = document.getElementById('global-burst-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
    },

    resize() {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    },

    burst(x, y, count = 48, type = 'mixed') {
      if (!this.ctx) return;
      const colors = ['#ff8db3', '#ffd2b2', '#ffe6a8', '#f45c8a', '#ffffff', '#e6b88a'];
      const n = gentleMode ? Math.ceil(count * 0.5) : count;

      for (let i = 0; i < n; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.6 + Math.random() * 8.4;
        const isHeart = type === 'hearts' ? true : (type === 'confetti' ? false : Math.random() > 0.42);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.4,
          gravity: isHeart ? 0.11 : 0.17,
          drag: 0.982,
          size: isHeart ? 10 + Math.random() * 14 : 5 + Math.random() * 7,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          decay: 0.008 + Math.random() * 0.011,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.16,
          isHeart
        });
      }

      if (!this.rafId) this.loop();
    },

    shower() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.burst(w * 0.5, h * 0.35, 85, 'mixed');
      setTimeout(() => this.burst(w * 0.25, h * 0.42, 60, 'hearts'), 240);
      setTimeout(() => this.burst(w * 0.75, h * 0.42, 60, 'hearts'), 460);
      setTimeout(() => this.burst(w * 0.5, h * 0.25, 70, 'mixed'), 780);
    },

    loop() {
      if (!this.ctx || this.particles.length === 0) {
        if (this.ctx) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(() => this.loop());
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.alpha);
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate(p.rot);
        this.ctx.fillStyle = p.color;
        if (p.isHeart) {
          drawHeartPath(this.ctx, 0, -p.size * 0.5, p.size);
          this.ctx.fill();
        } else {
          this.ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.55);
        }
        this.ctx.restore();
      }
    }
  };

  /* ------------------------------------------------------------------------
     5. Interactive Fireworks Canvas (Section 7)
  ------------------------------------------------------------------------ */
  const FireworksShow = {
    canvas: null,
    ctx: null,
    rockets: [],
    sparks: [],
    autoEnabled: true,
    autoTimer: null,
    inView: false,
    palette: [
      ['#ffe5ad', '#f0bfa2', '#ffb870'], // Champagne Gold
      ['#ff99c2', '#ff4d88', '#ffd8e8'], // Rose Pink
      ['#ffffff', '#ffdba8', '#ffaac7'], // Starlight Rose Gold
      ['#c9d6ff', '#e8c4ff', '#ffa6cb']  // Midnight Aurora
    ],

    init() {
      this.canvas = document.getElementById('fireworks-canvas');
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });

      const section = document.getElementById('fireworks');
      if (section) {
        section.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          const rect = this.canvas.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          this.explode(x, y, Math.random() > 0.65);
        });

        // Only auto-fire when section is near viewport to save CPU/battery
        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
              this.inView = en.isIntersecting;
            });
          }, { threshold: 0.15 });
          io.observe(section);
        } else {
          this.inView = true;
        }
      }

      this.startAutoTimer();
      this.loop();
    },

    resize() {
      if (!this.canvas || !this.canvas.parentElement) return;
      this.canvas.width = this.canvas.parentElement.offsetWidth;
      this.canvas.height = this.canvas.parentElement.offsetHeight;
    },

    startAutoTimer() {
      if (this.autoTimer) clearInterval(this.autoTimer);
      this.autoTimer = setInterval(() => {
        if (!this.autoEnabled || gentleMode) return;
        const spread = this.canvas && this.canvas.closest('.book-spread');
        const spreadActive = spread ? spread.classList.contains('active') : this.inView;
        if (!spreadActive) return;
        this.launchRandom(Math.random() > 0.72);
      }, 1550);
    },

    setAuto(enabled) {
      this.autoEnabled = enabled;
    },

    launchRandom(isHeart = false) {
      if (!this.canvas) return;
      const x = this.canvas.width * (0.14 + Math.random() * 0.72);
      const targetY = this.canvas.height * (0.14 + Math.random() * 0.38);
      const colors = this.palette[Math.floor(Math.random() * this.palette.length)];
      this.rockets.push({
        x,
        y: this.canvas.height + 10,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(8.5 + Math.random() * 3.8),
        targetY,
        color: colors[0],
        colors,
        isHeart,
        trail: []
      });
    },

    explode(x, y, isHeart = false) {
      const colors = this.palette[Math.floor(Math.random() * this.palette.length)];
      const count = isHeart ? (gentleMode ? 48 : 76) : (gentleMode ? 44 : 84);

      if (isHeart) {
        // Parametric heart burst
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const speed = 0.24 + Math.random() * 0.06;
          this.sparks.push({
            x,
            y,
            vx: hx * speed,
            vy: hy * speed,
            color: i % 2 === 0 ? '#ff7aa8' : '#ffe2b8',
            alpha: 1,
            decay: 0.011 + Math.random() * 0.008,
            size: 2.3 + Math.random() * 1.4,
            gravity: 0.045,
            drag: 0.978,
            trail: []
          });
        }
      } else {
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = 1.6 + Math.random() * 5.2;
          this.sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: colors[i % colors.length],
            alpha: 1,
            decay: 0.012 + Math.random() * 0.011,
            size: 1.8 + Math.random() * 1.8,
            gravity: 0.065,
            drag: 0.968,
            trail: []
          });
        }
      }

      // Soft bright core flash
      for (let i = 0; i < 8; i++) {
        this.sparks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 2.2,
          vy: (Math.random() - 0.5) * 2.2,
          color: '#ffffff',
          alpha: 0.95,
          decay: 0.05,
          size: 3.2,
          gravity: 0.01,
          drag: 0.92,
          trail: []
        });
      }
    },

    launchGrandFinale() {
      const delays = [0, 180, 380, 620, 860, 1120, 1420, 1750, 2100];
      delays.forEach((d, idx) => {
        setTimeout(() => {
          this.launchRandom(idx % 3 === 0);
          if (idx % 2 === 1 && this.canvas) {
            this.explode(
              this.canvas.width * (0.2 + Math.random() * 0.6),
              this.canvas.height * (0.18 + Math.random() * 0.34),
              idx === 3 || idx === 7
            );
          }
        }, d);
      });
    },

    clear() {
      this.rockets = [];
      this.sparks = [];
      if (this.ctx && this.canvas) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      }
    },

    loop() {
      requestAnimationFrame(() => this.loop());
      if (!this.ctx || !this.canvas) return;

      // Translucent trail fade
      this.ctx.globalCompositeOperation = 'destination-out';
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.globalCompositeOperation = 'lighter';

      // Update rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 8) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        this.ctx.beginPath();
        for (let j = 0; j < r.trail.length; j++) {
          const pt = r.trail[j];
          if (j === 0) this.ctx.moveTo(pt.x, pt.y);
          else this.ctx.lineTo(pt.x, pt.y);
        }
        this.ctx.strokeStyle = 'rgba(255, 224, 180, 0.72)';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        if (r.y <= r.targetY || r.vy >= 0) {
          this.explode(r.x, r.y, r.isHeart);
          this.rockets.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 4) s.trail.shift();

        s.vx *= s.drag;
        s.vy = s.vy * s.drag + s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, s.alpha);
        if (s.trail.length > 1) {
          this.ctx.beginPath();
          this.ctx.moveTo(s.trail[0].x, s.trail[0].y);
          this.ctx.lineTo(s.x, s.y);
          this.ctx.strokeStyle = s.color;
          this.ctx.lineWidth = s.size * 0.75;
          this.ctx.stroke();
        }
        this.ctx.fillStyle = s.color;
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.size * 0.65, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }

      this.ctx.globalCompositeOperation = 'source-over';
    }
  };

  /* ------------------------------------------------------------------------
     Public API
  ------------------------------------------------------------------------ */
  global.EffectsEngine = {
    init() {
      document.body.classList.toggle('gentle-mode', gentleMode);
      ThreeStarfield.init();
      PetalsLayer.init();
      HeroHearts.init();
      GlobalBurst.init();
      FireworksShow.init();
    },

    isGentleMode() {
      return gentleMode;
    },

    setGentleMode(val) {
      gentleMode = Boolean(val);
      localStorage.setItem('fw2027_gentle_mode', String(gentleMode));
      document.body.classList.toggle('gentle-mode', gentleMode);
      ThreeStarfield.restart();
      PetalsLayer.populate();
    },

    burst(x, y, count, type) {
      GlobalBurst.burst(x, y, count, type);
    },

    shower() {
      GlobalBurst.shower();
    },

    fireworks: FireworksShow
  };
})(window);
