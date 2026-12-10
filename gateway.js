'use strict';

// Only the public production endpoint belongs here. No login, management, or preview routes.
const PUBLIC_APP = 'https://script.google.com/macros/s/AKfycbwVQ_0Rg9WJ0gJXF58PmLsMfSvb9g9wXz1WGv_qbaQQIa4ZX3J7AWviWcyprthv-f8GbQ/exec';
const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function signupDestination(search, hash) {
  if (hash) return null;
  const entries = [...new URLSearchParams(search)];
  if (entries.length !== 1) return null;
  const [kind, code] = entries[0];
  if (!['e', 'm'].includes(kind) || !/^[A-Za-z0-9_-]{27}$/.test(code)) return null;
  let id = '';
  for (let i = 0; i < 26; i += 2) {
    const n = CODE_ALPHABET.indexOf(code[i]) * 64 + CODE_ALPHABET.indexOf(code[i + 1]);
    id += n.toString(16).padStart(3, '0');
  }
  const last = CODE_ALPHABET.indexOf(code[26]);
  if (last < 0 || last > 15) return null;
  id += last.toString(16);
  const url = new URL(PUBLIC_APP);
  if (kind === 'm') {
    url.searchParams.set('module', 'meal-train');
    url.searchParams.set('train', id);
  } else url.searchParams.set('event', id);
  return url.href;
}

if (typeof document !== 'undefined') {
  const destination = signupDestination(location.search, location.hash);
  if (destination) {
    const meal = new URL(destination).searchParams.get('module') === 'meal-train';
    document.querySelector('main').classList.add('opening');
    document.getElementById('heading').textContent = meal ? 'Opening your Meal Train' : 'Opening your signup';
    document.getElementById('spinner').hidden = false;
    document.getElementById('message').textContent = 'Taking you to the signup page…';
    const next = document.getElementById('continue');
    next.href = destination;
    next.hidden = false;
    location.replace(destination);
  } else {
    document.getElementById('message').textContent = 'This signup link is incomplete. Ask your organizer for a fresh link.';
  }
}
