/**
 * Created by 11Hopem
 * Replays the 11Hopem logo the moment the footer comes into view.
 * Without this script the logo still shows, it has just finished moving by then.
 */
for (const logo of document.querySelectorAll('[data-signature]')) {
  const file = logo.getAttribute('src');
  const show = () => { logo.style.visibility = ''; };
  logo.style.visibility = 'hidden';
  new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    logo.addEventListener('load', show, { once: true });
    logo.addEventListener('error', () => { logo.src = file; show(); }, { once: true });
    logo.src = `${file}?play`;
  }, { threshold: 0.9 }).observe(logo);
}
