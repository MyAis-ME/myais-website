'use strict';
// Expose only downloads that actually exist.
(async () => {
  const links = [...document.querySelectorAll('[data-check-asset]')];
  await Promise.all(links.map(async link => {
    try { const response = await fetch(link.href, {method:'HEAD', cache:'no-cache'}); if (response.ok) link.hidden=false; } catch (_) { /* keep unavailable link hidden */ }
  }));
  if (links.length && links.every(link => !link.hidden)) document.getElementById('card-pending').hidden=true;
})();
