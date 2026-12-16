/* ══════════════════════════════════════════════════════════════
   SFERA Smart Systems — Christmas Snowfall Effect (snow.js)
   Lightweight, HiDPI canvas snowfall with multi-layer depth,
   cached sprites, tab-visibility pause, and reduced-motion support.
   To disable after the holidays, simply remove <script src="snow.js">
   or set SFERA_SNOW_ENABLED = false below.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    var SFERA_SNOW_ENABLED = true;
    if (!SFERA_SNOW_ENABLED) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    // Respect OS accessibility preference for reduced motion
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    // Prevent duplicate initialization
    if (document.getElementById('sfera-snow-canvas')) return;

    function initSnow() {
        if (document.getElementById('sfera-snow-canvas')) return;

        var canvas = document.createElement('canvas');
        canvas.id = 'sfera-snow-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = [
            'position:fixed',
            'inset:0',
            'top:0',
            'left:0',
            'width:100vw',
            'height:100vh',
            'pointer-events:none',
            'z-index:9100',
            'display:block'
        ].join(';');
        document.body.appendChild(canvas);

        var ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Pre-render soft glowing snowflake sprites for 60fps performance
        function createGlowSprite(size, coreRgb, haloRgb) {
            var c = document.createElement('canvas');
            c.width = size;
            c.height = size;
            var g = c.getContext('2d');
            var half = size / 2;
            var grad = g.createRadialGradient(half, half, 0, half, half, half);
            grad.addColorStop(0, 'rgba(' + coreRgb + ', 1)');
            grad.addColorStop(0.38, 'rgba(' + coreRgb + ', 0.85)');
            grad.addColorStop(0.7, 'rgba(' + haloRgb + ', 0.28)');
            grad.addColorStop(1, 'rgba(' + haloRgb + ', 0)');
            g.fillStyle = grad;
            g.fillRect(0, 0, size, size);
            return c;
        }

        // Pre-render a delicate 6-point crystal sprite for select foreground flakes
        function createCrystalSprite(size, colorRgb) {
            var c = document.createElement('canvas');
            c.width = size;
            c.height = size;
            var g = c.getContext('2d');
            var half = size / 2;
            var r = half * 0.72;

            // Soft glow backdrop
            var grad = g.createRadialGradient(half, half, 0, half, half, half);
            grad.addColorStop(0, 'rgba(' + colorRgb + ', 0.45)');
            grad.addColorStop(0.6, 'rgba(' + colorRgb + ', 0.12)');
            grad.addColorStop(1, 'rgba(' + colorRgb + ', 0)');
            g.fillStyle = grad;
            g.fillRect(0, 0, size, size);

            // 6 crystalline arms
            g.save();
            g.translate(half, half);
            g.strokeStyle = 'rgba(' + colorRgb + ', 0.92)';
            g.lineCap = 'round';
            g.lineWidth = Math.max(1.2, size * 0.045);

            for (var i = 0; i < 6; i++) {
                g.save();
                g.rotate((Math.PI / 3) * i);
                g.beginPath();
                g.moveTo(0, 0);
                g.lineTo(0, -r);
                // Tiny chevron branches
                g.moveTo(0, -r * 0.55);
                g.lineTo(-r * 0.24, -r * 0.74);
                g.moveTo(0, -r * 0.55);
                g.lineTo(r * 0.24, -r * 0.74);
                g.stroke();
                g.restore();
            }
            g.restore();
            return c;
        }

        var spritesDark = [
            createGlowSprite(24, '255,255,255', '210,238,255'),
            createGlowSprite(24, '232,246,255', '120,205,255'),
            createCrystalSprite(32, '255,255,255')
        ];
        var spritesLight = [
            createGlowSprite(24, '125,195,245', '58,174,255'),
            createGlowSprite(24, '150,210,255', '90,180,255'),
            createCrystalSprite(32, '110,185,240')
        ];

        var width = 0;
        var height = 0;
        var dpr = 1;
        var flakes = [];
        var windTarget = 0;
        var windCurrent = 0;
        var rafId = null;
        var lastTs = 0;
        var elapsed = 0;

        function getFlakeCount() {
            var w = window.innerWidth || 1280;
            if (w < 640) return 38;
            if (w < 1024) return 56;
            return 78;
        }

        function spawnFlake(randomY) {
            // Depth layer: 0 = distant, 1 = mid, 2 = near
            var roll = Math.random();
            var layer = roll < 0.48 ? 0 : (roll < 0.84 ? 1 : 2);
            var isCrystal = layer === 2 && Math.random() < 0.35;

            var radius;
            var speedY;
            var opacity;
            var swayAmp;
            var swaySpeed;

            if (layer === 0) {
                radius = 1.6 + Math.random() * 1.8;
                speedY = 18 + Math.random() * 18;
                opacity = 0.28 + Math.random() * 0.28;
                swayAmp = 8 + Math.random() * 10;
                swaySpeed = 0.45 + Math.random() * 0.45;
            } else if (layer === 1) {
                radius = 3.0 + Math.random() * 2.4;
                speedY = 32 + Math.random() * 24;
                opacity = 0.45 + Math.random() * 0.32;
                swayAmp = 14 + Math.random() * 16;
                swaySpeed = 0.6 + Math.random() * 0.5;
            } else {
                radius = isCrystal ? (6.5 + Math.random() * 4.0) : (4.8 + Math.random() * 3.0);
                speedY = 48 + Math.random() * 30;
                opacity = 0.58 + Math.random() * 0.30;
                swayAmp = 20 + Math.random() * 22;
                swaySpeed = 0.7 + Math.random() * 0.55;
            }

            return {
                x: Math.random() * (width + 80) - 40,
                y: randomY ? Math.random() * height : -radius * 3 - Math.random() * 40,
                r: radius,
                vy: speedY,
                vx: (Math.random() - 0.5) * 10,
                opacity: opacity,
                phase: Math.random() * Math.PI * 2,
                swayAmp: swayAmp,
                swaySpeed: swaySpeed,
                rot: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.7,
                spriteIdx: isCrystal ? 2 : (Math.random() < 0.7 ? 0 : 1),
                layer: layer
            };
        }

        function resize() {
            width = window.innerWidth || document.documentElement.clientWidth;
            height = window.innerHeight || document.documentElement.clientHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            var targetCount = getFlakeCount();
            while (flakes.length < targetCount) {
                flakes.push(spawnFlake(true));
            }
            if (flakes.length > targetCount) {
                flakes.length = targetCount;
            }
        }

        // Subtle breeze reaction to mouse position on desktop
        window.addEventListener('mousemove', function (e) {
            if (width > 0) {
                windTarget = ((e.clientX / width) - 0.5) * 28;
            }
        }, { passive: true });

        window.addEventListener('resize', resize, { passive: true });

        function render(ts) {
            if (document.hidden) {
                rafId = null;
                return;
            }

            if (!lastTs) lastTs = ts;
            var dt = Math.min((ts - lastTs) / 1000, 0.05);
            lastTs = ts;
            elapsed += dt;

            // Gentle organic breeze + mouse influence
            var ambientWind = Math.sin(elapsed * 0.28) * 14 + Math.cos(elapsed * 0.13) * 8;
            windCurrent += ((ambientWind + windTarget) - windCurrent) * Math.min(1, dt * 1.4);

            ctx.clearRect(0, 0, width, height);

            var isLight = document.documentElement.getAttribute('data-theme') === 'light';
            var sprites = isLight ? spritesLight : spritesDark;

            for (var i = 0; i < flakes.length; i++) {
                var f = flakes[i];
                var layerFactor = f.layer === 0 ? 0.55 : (f.layer === 1 ? 0.85 : 1.2);

                f.y += f.vy * dt;
                f.x += (f.vx + windCurrent * layerFactor + Math.cos(elapsed * f.swaySpeed + f.phase) * f.swayAmp * 0.65) * dt;

                if (f.spriteIdx === 2) {
                    f.rot += f.rotSpeed * dt;
                }

                // Wrap horizontally and respawn at top when falling off bottom
                if (f.y > height + f.r * 3) {
                    flakes[i] = spawnFlake(false);
                    continue;
                }
                if (f.x > width + 40) f.x = -30;
                else if (f.x < -40) f.x = width + 30;

                var sprite = sprites[f.spriteIdx];
                var drawSize = f.r * 2.4;

                ctx.globalAlpha = f.opacity;
                if (f.spriteIdx === 2) {
                    ctx.save();
                    ctx.translate(f.x, f.y);
                    ctx.rotate(f.rot);
                    ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
                    ctx.restore();
                } else {
                    ctx.drawImage(sprite, f.x - drawSize / 2, f.y - drawSize / 2, drawSize, drawSize);
                }
            }

            ctx.globalAlpha = 1;
            rafId = window.requestAnimationFrame(render);
        }

        function start() {
            if (!rafId && !document.hidden) {
                lastTs = 0;
                rafId = window.requestAnimationFrame(render);
            }
        }

        document.addEventListener('visibilitychange', function () {
            if (!document.hidden) {
                start();
            }
        });

        resize();
        start();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSnow);
    } else {
        initSnow();
    }
})();
