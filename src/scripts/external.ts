// Every link off the site opens in a new tab, including the ones scripts build at runtime (the reflowed
// about text, the rotating banner, chat and guestbook messages). Templates still spread extAttrs() so the
// rule holds without JavaScript; this catches whatever they miss.
document.addEventListener(
  'click',
  (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href]');
    if (!(a instanceof HTMLAnchorElement) || a.target || a.hasAttribute('download')) return;
    if (!/^https?:$/.test(a.protocol) || a.origin === location.origin) return;
    a.target = '_blank';
    if (!a.relList.contains('noopener')) a.relList.add('noopener');
  },
  true,
);
