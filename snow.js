/* ══════════════════════════════════════════════════════════════
   SFERA Smart Systems — Pure GPU-Composited Christmas Snowfall
   Uses static CSS keyframes (no CSS vars inside @keyframes) so
   Blink/WebKit run 100% on the GPU compositor thread (0% JS CPU).
   Starts after window load + idle so initial page load is instant.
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
                'contain:strict;opacity:0;transition:opacity 1s ease;' +
            '}' +
            '#sfera-snow-layer.sfera-snow-ready{opacity:1;}' +
            '#sfera-snow-layer.sfera-snow-paused .sfera-flake{animation-play-state:paused;}' +
            '.sfera-flake{' +
                'position:absolute;top:-10px;border-radius:50%;pointer-events:none;' +
                'background:#eaf6ff;' +
                'animation-timing-function:linear;' +
                'animation-iteration-count:infinite;' +
            '}' +
            'html[data-theme="light"] .sfera-flake{background:#a56520;}' +
            '@keyframes sfera-snow-a{' +
                '0%{transform:translate3d(0,-4vh,0);}' +
                '25%{transform:translate3d(16px,25vh,0);}' +
                '50%{transform:translate3d(-12px,53vh,0);}' +
                '75%{transform:translate3d(14px,81vh,0);}' +
                '100%{transform:translate3d(0,108vh,0);}' +
            '}' +
            '@keyframes sfera-snow-b{' +
                '0%{transform:translate3d(0,-4vh,0);}' +
                '25%{transform:translate3d(-18px,25vh,0);}' +
                '50%{transform:translate3d(14px,53vh,0);}' +
                '75%{transform:translate3d(-14px,81vh,0);}' +
                '100%{transform:translate3d(0,108vh,0);}' +
            '}' +
            '@keyframes sfera-snow-c{' +
                '0%{transform:translate3d(0,-4vh,0);}' +
                '33%{transform:translate3d(10px,34vh,0);}' +
                '66%{transform:translate3d(-10px,70vh,0);}' +
                '100%{transform:translate3d(0,108vh,0);}' +
            '}';
        document.head.appendChild(style);

        var layer = document.createElement('div');
        layer.id = 'sfera-snow-layer';
        layer.setAttribute('aria-hidden', 'true');

        var w = window.innerWidth || 1280;
        var count = w < 640 ? 12 : (w < 1024 ? 18 : 24);
        var anims = ['sfera-snow-a', 'sfera-snow-b', 'sfera-snow-c'];
        var frag = document.createDocumentFragment();

        for (var i = 0; i < count; i++) {
            var flake = document.createElement('i');
            flake.className = 'sfera-flake';

            var depth = i % 3; // 0 = far, 1 = mid, 2 = near
            var size = depth === 0 ? (2.5 + Math.random() * 1.5) : (depth === 1 ? (4 + Math.random() * 2) : (5.5 + Math.random() * 2.5));
            var duration = depth === 0 ? (15 + Math.random() * 6) : (depth === 1 ? (11 + Math.random() * 4) : (8.5 + Math.random() * 3.5));
            var opacity = depth === 0 ? (0.30 + Math.random() * 0.20) : (depth === 1 ? (0.48 + Math.random() * 0.24) : (0.65 + Math.random() * 0.25));
            var left = ((i + Math.random() * 0.8) / count) * 100;
            var delay = -(Math.random() * duration);

            flake.style.cssText =
                'left:' + left.toFixed(1) + '%;' +
                'width:' + size.toFixed(1) + 'px;' +
                'height:' + size.toFixed(1) + 'px;' +
                'opacity:' + opacity.toFixed(2) + ';' +
                'animation-name:' + anims[i % 3] + ';' +
                'animation-duration:' + duration.toFixed(2) + 's;' +
                'animation-delay:' + delay.toFixed(2) + 's;';

            frag.appendChild(flake);
        }

        layer.appendChild(frag);
        document.body.appendChild(layer);

        window.requestAnimationFrame(function () {
            layer.classList.add('sfera-snow-ready');
        });

        document.addEventListener('visibilitychange', function () {
            layer.classList.toggle('sfera-snow-paused', document.hidden);
        });
    }

    function scheduleMount() {
        setTimeout(function () {
            if (typeof window.requestIdleCallback === 'function') {
                window.requestIdleCallback(mountSnow, { timeout: 1500 });
            } else {
                mountSnow();
            }
        }, 700);
    }

    if (document.readyState === 'complete') {
        scheduleMount();
    } else {
        window.addEventListener('load', scheduleMount, { once: true });
    }
})();
