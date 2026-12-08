/* Single Cut Jewelry — shared script */
{
  /* ===== Edit these each year ===== */
  const SEASON = { year: 2026, total: 5, taken: 1 };
  /* Paste a form endpoint here when the site goes live (Formspree, Web3Forms, or a Cloudflare Pages Function).
     Left empty, the form shows a preview confirmation and sends nothing. */
  const FORM_ENDPOINT = '';
  /* ================================= */

  const left = Math.max(0, SEASON.total - SEASON.taken);
  const full = left === 0;
  const line = full
    ? `${SEASON.year} commissions are complete · Now accepting inquiries for ${SEASON.year + 1}`
    : `${SEASON.year} commissions · ${left} of ${SEASON.total} remaining`;

  for (const el of document.querySelectorAll('[data-alloc-line]')) el.textContent = line;
  for (const el of document.querySelectorAll('[data-alloc-big]')) el.textContent = full ? `${SEASON.year} is complete` : `${left} of ${SEASON.total} commissions remain`;
  for (const el of document.querySelectorAll('[data-alloc-small]')) el.textContent = full ? `Inquiries are now held for ${SEASON.year + 1}` : `for ${SEASON.year}`;
  const mark = '<path d="M9 1.2 16.8 9 9 16.8 1.2 9Z"/>';
  for (const el of document.querySelectorAll('[data-marks]'))
    el.innerHTML = Array.from({ length: SEASON.total }, (_, i) => `<svg class="${i < SEASON.taken ? 't' : ''}" viewBox="0 0 18 18" aria-hidden="true">${mark}</svg>`).join('');
  for (const el of document.querySelectorAll('[data-year]')) el.textContent = new Date().getFullYear();

  /* menu */
  const burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  if (burger && menu) {
    const set = open => { burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  }

  /* CAD render placeholder */
  for (const img of document.querySelectorAll('img[data-fallback]')) {
    const fail = () => img.closest('.frame').classList.add('empty');
    if (img.complete && !img.naturalWidth) fail();
    img.addEventListener('error', fail);
  }

  /* inquiry form */
  const form = document.getElementById('form');
  if (form) {
    if (full) {
      const n = document.getElementById('closedNote'); if (n) n.hidden = false;
      document.getElementById('send').textContent = `Inquire for ${SEASON.year + 1}`;
    }
    const setErr = (el, msg) => {
      el.classList.toggle('bad', !!msg);
      const e = el.closest('.f').querySelector('.err'); if (e) e.textContent = msg || '';
    };
    for (const el of form.querySelectorAll('input,textarea')) el.addEventListener('input', () => { if (el.classList.contains('bad')) setErr(el, ''); });

    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const checks = [
        ['name', v => v.trim() ? '' : 'Please tell us your name.'],
        ['email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.'],
        ['msg', v => v.trim().length >= 10 ? '' : 'A sentence or two helps us begin.']
      ];
      let first = null;
      for (const [id, test] of checks) {
        const el = document.getElementById(id), m = test(el.value);
        setErr(el, m); if (m && !first) first = el;
      }
      if (first) { first.focus(); return; }
      if (form.company.value) return; /* spam trap */

      const btn = document.getElementById('send'), note = document.getElementById('formNote');
      btn.disabled = true; btn.textContent = 'Sending…';
      if (FORM_ENDPOINT) {
        let ok = false;
        try {
          const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
          ok = r.ok;
        } catch (e) {}
        if (!ok) {
          btn.disabled = false; btn.textContent = 'Send inquiry';
          note.textContent = 'Something went wrong sending your inquiry. Please try again in a moment.'; note.classList.add('errtext');
          return;
        }
      } else {
        document.getElementById('doneText').textContent = 'Preview mode: nothing was sent. Once the form is connected on the live site, inquiries arrive in your inbox.';
      }
      document.getElementById('fields').hidden = true;
      const done = document.getElementById('done'); done.hidden = false; done.focus();
    });
  }
}
