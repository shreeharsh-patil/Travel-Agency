/**
 * Blocks page zoom: pinch, double-tap, Ctrl/Cmd + wheel and Ctrl/Cmd + (+ - 0).
 * The browser's own menu zoom cannot be intercepted by a page.
 */
export function lockZoom() {
  const block = (event) => event.preventDefault();

  window.addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.metaKey) event.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && ['+', '-', '=', '_', '0'].includes(event.key)) event.preventDefault();
  });

  // Safari ignores user-scalable=no, so its gesture events are cancelled too.
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((type) => document.addEventListener(type, block, { passive: false }));
  document.addEventListener('touchmove', (event) => {
    if (event.touches.length > 1) event.preventDefault();
  }, { passive: false });
}
