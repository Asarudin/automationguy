// Free guide: collect details, save them to the Google Sheet, then start the download
{
  // Paste the Apps Script web app URL here (see apps-script/Code.gs)
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyf8nVEVyzNRA4MLTEnHeFLQJ4XOYQRbWjLJg4N4n2Qg8rjPnOb0Js699rycYy0akJvZg/exec';

  const dialog = document.getElementById('guide-dialog');
  const form = document.getElementById('guide-form');
  const done = dialog.querySelector('[data-done]');
  const error = form.querySelector('.err');
  const [first, second] = form.querySelectorAll('[data-step]');
  const send = second.querySelector('.send');
  const local = ['localhost', '127.0.0.1', ''].includes(location.hostname);

  document.querySelector('[data-guide]').addEventListener('click', () => dialog.showModal());
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());

  function step(n) {
    first.hidden = n !== 1;
    second.hidden = n !== 2;
    form.dataset.at = n;
    form.querySelector('[data-step-name]').textContent = n === 1 ? 'Step 1 of 2: about you' : 'Step 2 of 2: a bit more';
    (n === 1 ? first : second).querySelector('input').focus();
  }
  // Shows the browser's message on the first box that is wrong
  const valid = (part) => [...part.querySelectorAll('input, select')].every((el) => el.reportValidity());
  form.querySelector('[data-back]').addEventListener('click', () => step(1));

  form.addEventListener('change', (e) => {
    if (e.target.name !== 'role') return;
    const names = { Student: 'College name', 'Working professional': 'Company name' };
    form.querySelector('[data-org]').textContent = names[e.target.value] || 'Company or college';
  });

  async function save(data) {
    if (data.get('website')) return; // hidden box: only spam bots fill it
    if (!ENDPOINT) {
      // Lets you try the form on your own computer. A live site must never skip saving.
      if (local) return console.warn('No ENDPOINT set in js/form.js: these details were NOT saved.');
      throw new Error('No endpoint');
    }
    const reply = await fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams(data), signal: AbortSignal.timeout(20000) });
    if (!(await reply.json()).ok) throw new Error('Not saved');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!first.hidden) { if (valid(first)) step(2); return; }
    if (!valid(second)) return;
    error.hidden = true;
    send.disabled = true;
    send.textContent = 'Saving…';
    try {
      await save(new FormData(form));
      form.hidden = true;
      done.hidden = false;
      done.querySelector('[data-file]').click();
    } catch {
      error.hidden = false;
    }
    send.disabled = false;
    send.textContent = 'Download the guide';
  });
}
