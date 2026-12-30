// Shared by every page: remembers the EN/SV choice and adds a menu on small screens.
(function () {
  const KEY = 'portfolio-lang';
  const store = {
    get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* storage blocked */ } }
  };
  const langBtn = (l) => document.getElementById('lang-' + l) || document.getElementById('btn-' + l);
  const en = langBtn('en');
  const sv = langBtn('sv');

  if (en && sv) {
    [['en', en], ['sv', sv]].forEach(([lang, btn]) => {
      btn.addEventListener('click', () => {
        store.set(lang);
        document.documentElement.lang = lang;
      });
    });
    if (store.get() === 'sv') sv.click();
  }

  // Small-screen menu, built from the desktop navigation links
  const brand = document.querySelector('body > header a, body > nav a');
  if (!brand) return;
  const bar = brand.parentElement;
  const links = [...bar.querySelectorAll('a')].filter((a) => a !== brand);
  if (!links.length) return;

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'site-menu-toggle';
  toggle.setAttribute('aria-label', 'Menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'site-menu');
  toggle.innerHTML = '<span class="material-symbols-outlined" aria-hidden="true">menu</span>';

  const menu = document.createElement('nav');
  menu.id = 'site-menu';
  menu.className = 'site-menu';
  menu.hidden = true;
  menu.setAttribute('aria-label', 'Mobile');

  function fill() {
    menu.replaceChildren(...links.map((link) => {
      const a = document.createElement('a');
      a.href = link.href;
      a.innerHTML = link.innerHTML;
      return a;
    }));
    // Pages whose language switch lives inside the desktop-only navigation
    if (en && sv && en.offsetParent === null) {
      const row = document.createElement('div');
      row.className = 'site-menu-lang';
      [['EN', en], ['SV', sv]].forEach(([label, target]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.addEventListener('click', () => { target.click(); setOpen(false); });
        row.appendChild(b);
      });
      menu.appendChild(row);
    }
  }

  function setOpen(open) {
    if (open) fill();
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.firstElementChild.textContent = open ? 'close' : 'menu';
  }

  toggle.addEventListener('click', () => setOpen(menu.hidden));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) { setOpen(false); toggle.focus(); }
  });

  bar.appendChild(toggle);
  bar.parentElement.appendChild(menu);
})();

// Touch screens have no hover, so the card in the middle of the screen gets the hover effect instead.
(function () {
  if (!window.matchMedia('(hover: none)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = [...document.querySelectorAll('.project-card, .case-card')].filter((c) => c.querySelector('.card-link'));
  if (!cards.length) return;

  // Layout position, unaffected by the lift itself (which would otherwise cause flicker)
  const topOf = (el) => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };
  let queued = false;
  function update() {
    queued = false;
    const middle = window.scrollY + window.innerHeight / 2;
    cards.forEach((card) => {
      const top = topOf(card);
      card.classList.toggle('is-active', card.offsetHeight > 0 && top <= middle && middle < top + card.offsetHeight);
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  document.addEventListener('click', queue); // category filters move cards
  update();
})();

// Email and phone are kept out of the HTML so scrapers can't collect them.
// They are stored scrambled here and only shown after a real click.
(function () {
  const decode = (codes) => codes.map((n, i) => String.fromCharCode(n ^ (37 + (i % 7)))).join('');
  const contact = {
    email: { codes: [86, 71, 74, 76, 64, 71, 70, 74, 84, 83, 73, 69, 106, 76, 72, 71, 78, 68, 7, 73, 68, 72], href: (v) => 'mailto:' + v, en: 'Show email', sv: 'Visa e-post' },
    phone: { codes: [14, 18, 17, 8, 30, 28, 27, 5, 16, 16, 28, 9, 19, 25, 16], href: (v) => 'tel:' + v.replace(/ /g, ''), en: 'Show phone', sv: 'Visa telefon' }
  };

  const buttons = [...document.querySelectorAll('[data-reveal]')];
  function label() {
    const lang = document.documentElement.lang === 'sv' ? 'sv' : 'en';
    buttons.forEach((b) => {
      const text = b.querySelector('[data-reveal-text]');
      if (text) text.textContent = contact[b.dataset.reveal][lang];
    });
  }
  label();
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  buttons.forEach((button) => button.addEventListener('click', (e) => {
    if (!e.isTrusted) return; // ignore clicks made by scripts
    const item = contact[button.dataset.reveal];
    const value = decode(item.codes);
    const link = document.createElement('a');
    link.className = button.className;
    link.href = item.href(value);
    link.append(...button.childNodes);
    link.querySelector('[data-reveal-text]').textContent = value;
    button.replaceWith(link);
    link.focus();
  }));

  // GitHub Pages has no backend, so the form hands the message to the visitor's email app.
  const form = document.getElementById('contact-form');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!e.isTrusted) return;
    const v = (id) => document.getElementById(id).value.trim();
    const subject = `Portfolio inquiry from ${v('name')}`;
    const body = `${v('message')}\n\n${v('name')}\n${v('email')}`;
    window.location.href = `mailto:${decode(contact.email.codes)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.getElementById('form-status').classList.remove('hidden');
  });
})();
