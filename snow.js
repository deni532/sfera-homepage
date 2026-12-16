/* ══════════════════════════════════════════════════════════════
   SFERA Smart Systems — Ultra-Lightweight Christmas Snowfall
   Pure CSS GPU-composited snowfall (0% JS runtime CPU, no canvas).
   Initializes only after window load + idle so page load stays instant.
   To disable after the holidays, set SFERA_SNOW_ENABLED = false.
   ══════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    var SFERA_SNOW_ENABLED = true;
    if (!SFERA_SNOW_ENABLED) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function mountSnow() {
        if (document.getElementById('sfera-snow-layer')) return;

        var style = document.createElement('style');
        style.id = 'sfera-snow-style';
        style.textContent =
            '#sfera-snow-layer{' +
                'position:fixed;inset:0;width:100vw;height:100vh;' +
                'pointer-events:none;overflow:hidden;z-index:9100;' +
                'contain:strict;opacity:0;transition:opacity 1.2s ease;' +
            '}' +
            '#sfera-snow-layer.sfera-snow-ready{opacity:1;}' +
            '#sfera-snow-layer.sfera-snow-paused .sfera-flake{animation-play-state:paused;}' +
            '.sfera-flake{' +
                'position:absolute;top:-12px;border-radius:50%;pointer-events:none;' +
                'background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(215,240,255,.55) 55%,rgba(215,240,255,0) 100%);' +
                'animation:sfera-snow-fall var(--dur,12s) linear var(--del,0s) infinite;' +
            '}' +
            'html[data-theme="light"] .sfera-flake{' +
                'background:radial-gradient(circle,rgba(165,95,25,.75) 0%,rgba(165,95,25,.3) 55%,rgba(165,95,25,0) 100%);' +
            '}' +
            '@keyframes sfera-snow-fall{' +
                '0%{transform:translate3d(0,-5vh,0);}' +
                '25%{transform:translate3d(var(--sway,18px),24vh,0);}' +
                '50%{transform:translate3d(calc(var(--sway,18px) * -0.7),52vh,0);}' +
                '75%{transform:translate3d(calc(var(--sway,18px) * 0.8),80vh,0);}' +
                '100%{transform:translate3d(0,108vh,0);}' +
            '}';
        document.head.appendChild(style);

        var layer = document.createElement('div');
        layer.id = 'sfera-snow-layer';
        layer.setAttribute('aria-hidden', 'true');

        var w = window.innerWidth || 1280;
        var count = w < 640 ? 18 : (w < 1024 ? 26 : 34);
        var frag = document.createDocumentFragment();

        for (var i = 0; i < count; i++) {
            var flake = document.createElement('i');
            flake.className = 'sfera-flake';

            var layerRoll = i % 3; // 0 = far, 1 = mid, 2 = near
            var size = layerRoll === 0
                ? (3 + Math.random() * 2.5)
                : (layerRoll === 1 ? (5 + Math.random() * 3) : (7.5 + Math.random() * 3.5));
            var duration = layerRoll === 0
                ? (15 + Math.random() * 7)
                : (layerRoll === 1 ? (11 + Math.random() * 5) : (8 + Math.random() * 4));
            var opacity = layerRoll === 0
                ? (0.30 + Math.random() * 0.25)
                : (layerRoll === 1 ? (0.48 + Math.random() * 0.28) : (0.62 + Math.random() * 0.28));
            var sway = (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 24);
            var left = ((i + Math.random() * 0.85) / count) * 100;
            var delay = -(Math.random() * duration);

            flake.style.cssText =
                'left:' + left.toFixed(2) + '%;' +
                'width:' + size.toFixed(1) + 'px;' +
                'height:' + size.toFixed(1) + 'px;' +
                'opacity:' + opacity.toFixed(2) + ';' +
                '--dur:' + duration.toFixed(2) + 's;' +
                '--del:' + delay.toFixed(2) + 's;' +
                '--sway:' + sway.toFixed(1) + 'px;';

            frag.appendChild(flake);
        }

        layer.appendChild(frag);
        document.body.appendChild(layer);

        // Smooth fade-in on next frame
        window.requestAnimationFrame(function () {
            layer.classList.add('sfera-snow-ready');
        });

        // Pause CSS animations when browser tab is hidden
        document.addEventListener('visibilitychange', function () {
            layer.classList.toggle('sfera-snow-paused', document.hidden);
        });
    }

    // Never compete with initial page load: wait for load + browser idle
    function scheduleMount() {
        setTimeout(function () {
            if (typeof window.requestIdleCallback === 'function') {
                window.requestIdleCallback(mountSnow, { timeout: 1500 });
            } else {
                mountSnow();
            }
        }, 600);
    }

    if (document.readyState === 'complete') {
        scheduleMount();
    } else {
        window.addEventListener('load', scheduleMount, { once: true });
    }
})();
