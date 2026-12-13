// Copy buttons for the AI-agent brief. They are hidden in the markup and shown here, so a page without JavaScript
// has no dead buttons (the brief is a link to /agent-prompt.txt and a visible block instead).
//   data-agent-copy="prompt"  data-url="/agent-prompt.txt"   fetches the file and copies its text
//   data-agent-copy="text"    data-target="#id"              copies the text of that element

async function copyFile(url: string): Promise<void> {
  // A ClipboardItem built from a promise keeps the user gesture alive across the fetch (Safari needs this).
  if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
    const blob = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      return new Blob([await r.text()], { type: 'text/plain' });
    });
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
    return;
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error(String(r.status));
  await navigator.clipboard.writeText(await r.text());
}

document.querySelectorAll<HTMLButtonElement>('[data-agent-copy]').forEach((button) => {
  button.hidden = false;
  button.parentElement?.querySelectorAll<HTMLElement>('[data-agent-fallback]').forEach((el) => (el.hidden = true)); // the plain link is only for no-JS
  const idle = button.innerHTML;
  let timer: number | undefined;
  const say = (html: string) => {
    button.innerHTML = html;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => (button.innerHTML = idle), 1800);
  };
  button.addEventListener('click', async () => {
    try {
      if (button.dataset.agentCopy === 'prompt') await copyFile(button.dataset.url ?? '/agent-prompt.txt');
      else await navigator.clipboard.writeText(document.querySelector<HTMLElement>(button.dataset.target ?? '')?.innerText.trim() ?? '');
      say('Copied');
    } catch {
      say('Open the file to copy');
    }
  });
});
