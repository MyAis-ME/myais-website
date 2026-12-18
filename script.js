'use strict';
// WEBSITE CONFIGURATION: change only this address when Microsoft 365 mail for myais.ae is ready.
const WEBSITE_CONTACT_EMAIL = 'contact@myais.ae';

// Contact destinations derive from one configuration value. No backend or tracking required.
for (const el of document.querySelectorAll('.email-address')) {
  el.textContent = WEBSITE_CONTACT_EMAIL;
  el.href = `mailto:${WEBSITE_CONTACT_EMAIL}`;
}
for (const el of document.querySelectorAll('.email-link')) {
  const subject = el.dataset.subject || 'MyAiS enquiry';
  el.href = `mailto:${WEBSITE_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

const menu = document.querySelector('.menu-button');
const nav = document.querySelector('#primary-navigation');
if (menu && nav) {
  const setOpen = (open) => {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
  };
  menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 920) setOpen(false); });
}

/* R005 — accessible modal image viewer; ordinary image links remain as fallback. */
function installImageViewer(){
  const viewer = document.querySelector('#image-viewer');
  if (!viewer || typeof viewer.showModal !== 'function') return;
  const picture = viewer.querySelector('.image-viewer-picture');
  const close = viewer.querySelector('.image-viewer-close');
  let opener = null;
  for (const link of document.querySelectorAll('a.image-enlarge')) {
    const thumb = link.querySelector('img');
    if (!thumb) continue;
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-label','Enlarge image: ' + thumb.alt);
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || viewer.open) return;
      picture.alt = thumb.alt;
      picture.src = link.href;
      opener = link;
      try { viewer.showModal(); } catch (_) { opener = null; picture.removeAttribute('src'); return; }
      event.preventDefault();
      document.documentElement.classList.add('image-viewer-open');
      close.focus({preventScroll:true});
    });
  }
  close.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    document.documentElement.classList.remove('image-viewer-open');
    picture.removeAttribute('src');
    picture.alt = '';
    if (opener) opener.focus({preventScroll:true});
    opener = null;
  });
}
installImageViewer();

/* Site-wide suppression of the normal browser context menu. */
document.addEventListener('contextmenu', (event) => event.preventDefault(), {capture:true});

/* Optional website audience measurement. No Google request before consent. */
(() => {
  const id = 'G-JCCCDW9VR8';
  const key = 'myais.analytics.consent.v1';
  let choice = null;
  try { choice = localStorage.getItem(key); } catch (_) {}
  window['ga-disable-' + id] = choice !== 'yes';
  function start() {
    window['ga-disable-' + id] = false;
    if (document.getElementById('myais-google-analytics')) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? document.referrer.split(/[?#]/)[0] : ''
    });
    const tag = document.createElement('script');
    tag.id = 'myais-google-analytics';
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
  }
  const panel = document.createElement('section');
  panel.setAttribute('aria-label', 'Website analytics preferences');
  panel.style.cssText = 'position:fixed;bottom:12px;left:12px;right:12px;max-width:540px;z-index:9999;background:#10283b;color:#eef8ff;border:1px solid #52778b;border-radius:10px;padding:16px;box-shadow:0 4px 24px #0006;font:14px/1.5 system-ui,sans-serif';
  const message = document.createElement('p');
  message.style.margin = '0 0 12px';
  message.textContent = 'MyAiS uses optional Google Analytics cookies to understand visitor countries and page usage. Google processes analytics data. You can decline or change your choice at any time.';
  panel.appendChild(message);
  const link = document.createElement('a');
  link.href = 'https://policies.google.com/privacy';
  link.textContent = 'Google privacy policy';
  link.style.cssText = 'color:#b8e5ff;display:block;margin-bottom:12px';
  panel.appendChild(link);
  function button(label, action) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.style.cssText = 'padding:8px 12px;margin:0 8px 0 0;border:1px solid #9cb7c7;border-radius:5px;background:#173b50;color:white;cursor:pointer;font:inherit';
    b.addEventListener('click', action); return b;
  }
  function save(value) {
    choice = value;
    try { localStorage.setItem(key, value); } catch (_) {}
    window['ga-disable-' + id] = value !== 'yes';
    panel.hidden = true;
    if (value === 'yes') start();
    else {
      for (const entry of document.cookie.split(';')) {
        const name = entry.split('=')[0].trim();
        if (/^_ga(?:_|$)/.test(name)) {
          for (const domain of ['', '; domain=' + location.hostname, '; domain=.myais.ae']) {
            document.cookie = name + '=; Max-Age=0; path=/' + domain;
          }
        }
      }
    }
  }
  panel.append(button('Allow analytics', () => save('yes')), button('Decline', () => save('no')));
  panel.hidden = choice === 'yes' || choice === 'no';
  document.body.appendChild(panel);
  const settings = button('Analytics preferences', () => { panel.hidden = !panel.hidden; });
  settings.style.cssText = 'background:none;border:0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;padding:8px';
  (document.querySelector('footer') || document.body).appendChild(settings);
  if (choice === 'yes') start();
})();
