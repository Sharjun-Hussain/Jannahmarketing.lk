/**
 * The opening: a bottle fills (drawn by index.html, so it moves before any script has loaded),
 * the cap pops, and a wave of soda sweeps up over the screen. The page appears behind the wave.
 */
const wait = (ms: number) => new Promise<void>((done) => { window.setTimeout(done, ms); });

/** Long enough to see the bottle fill, counted from when the address was opened */
const FILL = 1000;
const POP = 260;
const RISE = 520;
const LEAVE = 800;

let opening: Promise<void> | null = null;

/** Resolves when the screen is covered and the page can be put in place. Runs once per visit to the site. */
export const playIntro = (pageReady: Promise<unknown>) => {
  opening ??= (async () => {
    const el = document.getElementById('pour');
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // A missing page or slow fonts must never trap anyone behind the loader
    await Promise.all([pageReady.catch(() => {}), Promise.race([document.fonts?.ready, wait(1500)]), wait(calm ? 0 : FILL - performance.now())]);
    if (calm) {
      el.remove();
      return;
    }
    el.classList.add('pop');
    await wait(POP);
    el.classList.add('rise');
    await wait(RISE);
    el.classList.add('leave');
    window.setTimeout(() => el.remove(), LEAVE);
  })();
  return opening;
};
