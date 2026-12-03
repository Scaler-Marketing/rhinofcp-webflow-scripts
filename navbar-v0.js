/*!
 * Rhino FCP - Navbar V0 behaviour (Webflow)
 * Desktop: hover-intent dropdowns (.nv0-*), click/tap, keyboard, current-page highlight.
 * Tablet/mobile: menu open/close animation, accordions, viewport-capped scrolling.
 * Load once, deferred:
 *   <script src="https://cdn.jsdelivr.net/gh/Scaler-Marketing/rhinofcp-webflow-scripts@vX.Y.Z/navbar-v0.js" defer></script>
 * The closed panel state lives in the Webflow class .nv0-panel, so menus stay closed if this file fails to load.
 */
(function () {
  var NV0_CSS = ".nv0-caret{display:block;width:.625rem;height:.625rem;transition:transform .2s ease}\n.nv0-trigger{transition:background-color .15s}\n.nv0-trigger:hover{box-shadow:inset 0 0 0 1px rgba(240,243,247,.18)}\n.nv0-item.nv0-open .nv0-trigger{background-color:rgba(240,243,247,.1)}\n.nv0-item.nv0-open .nv0-caret{transform:rotate(180deg)}\n.nv0-trigger:focus-visible,.nv0-link:focus-visible,.nv0-social:focus-visible{outline:1px solid #00d1b9;outline-offset:4px}\n.nv0-link-ul{transition:width .35s cubic-bezier(.77,0,.18,1)}\n.nv0-link:hover .nv0-link-ul,.nv0-link:focus-visible .nv0-link-ul{width:100%}\n.nv0-social{transition:color .25s}\n.nv0-social:hover{color:#f0f3f7}\n.nv0-social .w-embed,.nv0-social svg{display:block;width:100%;height:100%}\n.nv0-panel{transition:opacity .12s ease,transform .15s cubic-bezier(.2,.7,.3,1),visibility 0s linear .15s}\n.nv0-item.nv0-open .nv0-panel{opacity:1;visibility:visible;transform:none;transition-delay:0s}\n/* Current page: its link keeps the underline; tablet/mobile link turns teal */\n.nv0-link.nv0-current .nv0-link-ul{width:100%}\n.nv0-root .dd-navlink.nv0-current{color:#00d1b9}\n/* Tablet/mobile: replaces the old navbar's Webflow interactions (lost on duplication) */\nhtml.nv0-js .nv0-root .n-nav{background-color:#0b2f50;transition:background-color .4s,transform .6s cubic-bezier(.77,0,.18,1)}\nhtml.nv0-js .nv0-root .n-nav.nv0-menu-open{background-color:rgba(9,34,56,.7);z-index:901;transform:translate(1rem,-1rem)}\nhtml.nv0-js .nv0-root .menu-txt{transition:transform .4s cubic-bezier(.77,0,.18,1)}\nhtml.nv0-js .nv0-root .n-nav.nv0-menu-open .menu-txt{transform:translateY(-100%)}\nhtml.nv0-js .nv0-root .dd-list{height:0;opacity:0;transform:translateY(-1rem);overflow:hidden}\n.nv0-root .dd-icon,.nv0-root .dd-icon-2{transition:transform .3s ease}\n.nv0-root .dd.nv0-acc-open .dd-icon,.nv0-root .dd.nv0-acc-open .dd-icon-2{transform:rotate(180deg)}\n/* Fixed nav: cap the open menu to the viewport and scroll inside it */\n@media (max-width:991px){.nv0-root .nav-scroll-wrap{max-height:calc(100vh - 2rem);max-height:calc(100dvh - 2rem);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}}\n@media (prefers-reduced-motion:reduce){.nv0-root *{transition-duration:0s!important}}\n";
  // Loaded from a URL, so find the navbar by its V0 menu rather than by script position.
  var menu = document.querySelector('.nv0-menu');
  var root = menu && menu.closest('nav');
  if (!root || root.classList.contains('nv0-root')) return; // missing, or already initialised
  document.documentElement.classList.add('nv0-js');
  root.classList.add('nv0-root');

  var style = document.createElement('style');
  style.id = 'nv0-style';
  style.textContent = NV0_CSS;
  document.head.appendChild(style);

  var OPEN_DELAY = 100, CLOSE_DELAY = 200; // hover-intent delays, ms
  var EASE = 'cubic-bezier(.77,0,.18,1)';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init() {
    // Current page, or a sub-page of a listing (/blog/post -> Blog)
    var here = location.pathname.replace(/\/+$/, '') || '/';
    [].forEach.call(root.querySelectorAll('.nv0-link, .dd-navlink'), function (a) {
      if (!a.href || a.host !== location.host) return;
      var p = a.pathname.replace(/\/+$/, '') || '/';
      if (p !== '/' && (here === p || here.indexOf(p + '/') === 0)) {
        a.classList.add('nv0-current');
        a.setAttribute('aria-current', 'page');
      }
    });

    // ---- Desktop dropdowns
    var openItem = null, openT, closeT, openedAt = 0;
    function aria(it, v) {
      var t = it.querySelector('.nv0-trigger');
      if (t) t.setAttribute('aria-expanded', v ? 'true' : 'false');
    }
    function setOpen(it) {
      if (openItem === it) return;
      if (openItem) { openItem.classList.remove('nv0-open'); aria(openItem, false); }
      openItem = it;
      if (it) { it.classList.add('nv0-open'); aria(it, true); openedAt = Date.now(); }
    }
    [].forEach.call(root.querySelectorAll('.nv0-item'), function (it, i) {
      var t = it.querySelector('.nv0-trigger'), p = it.querySelector('.nv0-panel');
      if (!t || !p) return;
      if (!p.id) p.id = 'nv0-panel-' + i;
      t.setAttribute('role', 'button');
      t.setAttribute('tabindex', '0');
      t.setAttribute('aria-haspopup', 'true');
      t.setAttribute('aria-controls', p.id);
      aria(it, false);
      it.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(closeT); clearTimeout(openT);
        if (openItem === it) return;
        openT = setTimeout(function () { setOpen(it); }, OPEN_DELAY);
      });
      it.addEventListener('pointerleave', function (e) {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(openT); clearTimeout(closeT);
        closeT = setTimeout(function () { setOpen(null); }, CLOSE_DELAY);
      });
      t.addEventListener('click', function () {
        clearTimeout(openT); clearTimeout(closeT);
        if (openItem === it) {
          if (Date.now() - openedAt < 300) return; // just opened by hover
          setOpen(null);
        } else setOpen(it);
      });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(openItem === it ? null : it); }
        else if (e.key === 'ArrowDown') {
          e.preventDefault(); setOpen(it);
          var first = p.querySelector('a');
          if (first) setTimeout(function () { first.focus(); }, 20);
        }
      });
      it.addEventListener('focusout', function (e) {
        if (openItem === it && !it.contains(e.relatedTarget)) setOpen(null);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !openItem) return;
      var t = openItem.querySelector('.nv0-trigger');
      setOpen(null);
      if (t) t.focus();
    });
    document.addEventListener('click', function (e) {
      if (openItem && !openItem.contains(e.target)) setOpen(null);
    });

    // ---- Tablet/mobile menu
    // aria-expanded flips at once; Webflow hides the list 700 ms later (close delay). Animate
    // from aria-expanded so the close shows immediately (else users re-tap and re-open it).
    var nn = root.querySelector('.n-nav'), list = root.querySelector('.menu-list');
    var tog = nn && nn.querySelector('.w-dropdown-toggle');
    if (nn && list && tog) {
      var btn = nn.querySelector('.menu-button') || tog, closing = [];
      var stopClosing = function () {
        closing.forEach(function (a) { a.cancel(); });
        closing = [];
        nn.style.overflow = '';
      };
      new MutationObserver(function () {
        var open = tog.getAttribute('aria-expanded') === 'true';
        if (open === nn.classList.contains('nv0-menu-open')) return;
        stopClosing();
        var b = btn.getBoundingClientRect(), r = nn.getBoundingClientRect();
        nn.classList.toggle('nv0-menu-open', open);
        if (reduced || !nn.animate) return;
        nn.style.overflow = 'hidden';
        if (open) {
          nn.animate([{ width: b.width + 'px', height: b.height + 'px' },
                      { width: r.width + 'px', height: r.height + 'px' }],
                     { duration: 600, easing: EASE })
            .onfinish = function () { nn.style.overflow = ''; };
          list.animate([{ opacity: 0, transform: 'translateY(3rem)' }, { opacity: 1, transform: 'none' }],
                       { duration: 600, delay: 250, easing: EASE, fill: 'backwards' });
        } else {
          closing = [
            list.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(1rem)' }],
                         { duration: 250, easing: 'ease', fill: 'forwards' }),
            nn.animate([{ width: r.width + 'px', height: r.height + 'px' },
                        { width: b.width + 'px', height: b.height + 'px' }],
                       { duration: 550, delay: 100, easing: EASE, fill: 'forwards' })
          ];
        }
      }).observe(tog, { attributes: true, attributeFilter: ['aria-expanded'] });
      new MutationObserver(function () {
        if (!list.classList.contains('w--open') && closing.length) stopClosing();
      }).observe(list, { attributes: true, attributeFilter: ['class'] });
    }

    // Accordions inside the mobile menu
    [].forEach.call(root.querySelectorAll('.dd'), function (dd) {
      var head = dd.querySelector(':scope > .navlink'), body = dd.querySelector(':scope > .dd-list');
      if (!head || !body) return;
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      head.setAttribute('aria-expanded', 'false');
      function toggle() {
        var open = !dd.classList.contains('nv0-acc-open');
        dd.classList.toggle('nv0-acc-open', open);
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
        var from = body.getBoundingClientRect().height;
        body.style.transition = 'none';
        body.style.height = 'auto';
        var to = open ? body.scrollHeight : 0;
        body.style.height = from + 'px';
        void body.offsetHeight;
        body.style.transition = reduced ? 'none' :
          'height .45s ' + EASE + ', opacity .35s ease, transform .45s ' + EASE;
        body.style.height = to + 'px';
        body.style.opacity = open ? '1' : '0';
        body.style.transform = open ? 'none' : 'translateY(-1rem)';
        clearTimeout(body._nv0t);
        if (open) body._nv0t = setTimeout(function () {
          if (dd.classList.contains('nv0-acc-open')) body.style.height = 'auto';
        }, reduced ? 0 : 460);
      }
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
