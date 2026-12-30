// The two text fields for joining an online game. The game draws them itself, so this
// takes the key presses. The name is remembered in this browser when it allows that.

const KEY = 'boss-fight-name';
const LIMITS = { name: 12, code: 4 };
const ALLOWED = { name: /^[a-z0-9 .!?'-]$/i, code: /^[a-z]$/i };

export function createLobbyForm() {
  const invited = new URLSearchParams(location.search).get('game')?.replace(/[^a-z]/gi, '').slice(0, 4).toUpperCase() ?? '';
  let name = '';
  try { name = localStorage.getItem(KEY) ?? ''; } catch { /* storage is blocked */ }

  const link = (code) => {
    const url = new URL(location.href);
    url.search = '';
    if (code) url.searchParams.set('game', code);
    return url.href;
  };

  return {
    invited: Boolean(invited),
    name: name.slice(0, LIMITS.name),
    code: invited,
    focus: 'name',
    message: '',
    copied: false,

    // Takes a key press meant for the fields. Returns whether it was one.
    type(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      const { focus } = this;
      if (e.key === 'Backspace') this[focus] = this[focus].slice(0, -1);
      else if (e.key === 'Tab') this.focus = focus === 'name' ? 'code' : 'name';
      else if (ALLOWED[focus].test(e.key)) {
        if (this[focus].length < LIMITS[focus]) this[focus] += focus === 'code' ? e.key.toUpperCase() : e.key;
      } else return false;
      e.preventDefault();
      return true;
    },

    // A whole invite link works too
    paste(text) {
      const code = /[?&]game=([a-z]{4})/i.exec(text)?.[1] ?? /^\s*([a-z]{4})\s*$/i.exec(text)?.[1];
      if (code) Object.assign(this, { code: code.toUpperCase(), focus: 'code' });
    },

    remember() {
      try { localStorage.setItem(KEY, this.name); } catch { /* it just won't be remembered */ }
    },

    // Reloading the page or copying its address leads back to this game.
    showInAddress(code) {
      try { history.replaceState(null, '', link(code)); } catch { /* not possible inside a preview */ }
    },

    async copyLink(code) {
      try {
        await navigator.clipboard.writeText(link(code));
        this.copied = true;
        setTimeout(() => { this.copied = false; }, 2000);
      } catch { /* the code is on the screen in large letters */ }
    },
  };
}
