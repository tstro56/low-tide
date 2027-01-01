// outside Claude, on a phone, say how to keep it as an app
const HOME =
  !APP &&
  !window.claude &&
  !(navigator.standalone || matchMedia('(display-mode:standalone)').matches) &&
  matchMedia('(pointer:coarse)').matches
    ? 'To keep the game as an app: open the Share or dots menu and pick Add to Home Screen. Do that first, then load your save there.'
    : '';
const menu = () =>
  overlay(
    'Menu',
    `<div class="mid"><button class="opt" data-x="fast"><span><b>Fast fights: ${opt.fast ? 'on' : 'off'}</b>Quicker effects and shorter pauses.</span></button><button class="opt" data-x="sound"><span><b>Sound: ${opt.sound ? 'on' : 'off'}</b>Hits, cards and creatures.</span></button><button class="opt" data-x="music"><span><b>Music: ${opt.music ? 'on' : 'off'}</b>Quiet between fights, drums inside them.</span></button>${G ? '' : '<button class="opt" data-x="learn"><span><b>Guided first fight</b>A few minutes with someone talking you through it.</span></button>'}<button class="opt" data-x="builds"><span><b>Builds and fusions</b>Three ways to play each character, and which cards join together.</span></button><button class="opt" data-x="wear"><span><b>Wardrobe</b>Card sleeves and outfits you have won.</span></button><button class="opt" data-x="log"><span><b>Past dives</b>How each one ended, and the deck you had.</span></button><button class="opt" data-x="locker"><span><b>Salvage locker</b>What you have found, and the feats left to do.</span></button>${G ? '' : '<button class="opt" data-x="move"><span><b>Move your save</b>Carry your progress to another phone or copy of the game.</span></button>'}${APP ? '<button class="opt" data-x="restore"><span><b>Restore purchase</b>Opens the full game again if you bought it on this store account.</span></button>' : ''}<button class="opt" data-x="privacy"><span><b>Privacy</b>What the game keeps, and what it never collects.</span></button><button class="opt" data-x="test"><span><b>Test sound</b><span id="tst">Plays three bells and a thud.</span></span></button>${G ? '<button class="opt" data-x="codex"><span><b>All cards</b>Every card your character can find.</span></button><button class="opt" data-x="quit"><span><b>Give up run</b>Ends the dive. You keep its salvage.</span></button>' : ''}<p class="lead">${cloud.state === 'on' ? 'Your progress is saved to your Claude account.' : cloud.state === 'wait' ? 'Connecting to your Claude account to save progress.' : `Your progress is saved on this device only.${HOME ? ' ' + HOME : ''}`}</p><p class="lead">In a fight, drag a card up to play it, or tap it and then tap a target. On a keyboard: 1 to 0 pick a card, Enter plays it, arrows change target, E ends the turn, Z takes back a card. The Drowned Captain\'s cards may ask you to tap a ghost. The Debtor pays off debt with the Repay button, or R. Tap or hover over an enemy to read its next move and every effect on it. Your run saves itself between rooms.</p></div><dl>${[...Object.entries(KEYWORDS), ...Object.values({ ...AFFLICT, ...ENCHANTS }).map(x => [x.n, x.d])].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
  );
const privacy = () =>
  overlay(
    'Privacy',
    `<div class="mid"><p class="lead">Low Tide collects no personal information and never sends anything about you anywhere.</p><p class="lead">Your runs, unlocks and settings stay on this device and are deleted with the game. No accounts, ads, analytics or tracking, and the game does not go online while you play.</p><p class="lead">${APP ? 'The full game is sold through the App Store or Google Play, who handle the payment under their own privacy policies. The game only learns from the store whether it has been bought.' : window.claude ? 'On claude.ai, your progress can also be saved to your Claude account.' : ''}</p></div>`,
  );
// A save code carries everything from one copy of the game to another
const b64 = {
    e: b => {
      let s = '';
      for (const x of b) s += String.fromCharCode(x);
      return btoa(s);
    },
    d: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
  },
  squash = async (b, S) =>
    new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate'))).arrayBuffer());
const saveCode = async () => {
  const o = {};
  for (const k of SYNC) {
    const v = store.get(k);
    if (v != null) o[k.slice(8)] = v;
  }
  return 'LT1.' + b64.e(await squash(new TextEncoder().encode(JSON.stringify(o)), CompressionStream));
};
const loadCode = async s => {
  s = s.replace(/\s+/g, '');
  if (!s.startsWith('LT1.')) throw 0;
  const o = JSON.parse(new TextDecoder().decode(await squash(b64.d(s.slice(4)), DecompressionStream)), (k, v) =>
    typeof v === 'string' ? v.replace(/[<>&"`]/g, '') : v,
  );
  for (const k of SYNC) {
    const v = o[k.slice(8)];
    if (v != null) store.set(k, mergeSave(k.slice(8), store.get(k), v, 0, 1));
  }
};
let mvc = null;
const moveSave = async () => {
  mvc = null;
  overlay(
    'Move your save',
    `<div class="mid"><p class="lead">Copy a code here, then paste it into the other copy of the game. It brings your run, unlocks and past dives.</p><button class="btn" data-x="mvcopy">Copy my save code</button><p class="lead" id="mvs" role="status"></p><label class="mv"><b>Have a code?</b><textarea id="mvt" rows="3" placeholder="Paste it here" autocapitalize="none" autocorrect="off" spellcheck="false"></textarea></label><button class="btn low" data-x="mvload">Load it</button></div>`,
  );
  mvc = await saveCode().catch(() => null);
};
const mvDo = async x => {
  const o = $('#mvs'),
    q = $('#mvt');
  if (x === 'mvcopy') {
    if (!mvc) return (o.textContent = 'This browser is too old to make a code.');
    try {
      await navigator.clipboard.writeText(mvc);
      o.textContent = 'Copied. Now paste it into the other copy.';
    } catch {
      q.value = mvc;
      q.focus();
      q.select();
      o.textContent = 'Your code is in the box below. Select all of it and copy.';
    }
  } else
    try {
      await loadCode(q.value);
      closeOv();
      adopt();
      show();
      UI.note('Save loaded.');
    } catch {
      o.textContent = 'That code did not work. Copy the whole thing and try again.';
    }
};
