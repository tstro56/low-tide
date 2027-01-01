// The store apps (window.LT_APP, set by the app build): the Diver is free and one purchase opens the rest.
// The website and the claude.ai copy have everything. Purchases go through cordova-plugin-purchase, no server.
// ?app on the website previews the free app, with no store behind it
const APP = !!window.LT_APP || /[?&]app\b/.test(location.search),
  FULL_ID = 'low_tide_full';
const full = {
  price: '$6.99',
  has: () => !APP || !!store.get('lowtide.full'),
  open: k => k === 'diver' || full.has(),
  got() {
    if (full.has()) return;
    store.set('lowtide.full', 1);
    UI.note('The full game is open. Thank you.');
    if (typeof show === 'function') show();
  },
  S: () => window.CdvPurchase?.store,
  init() {
    const S = full.S();
    if (!APP || !S) return;
    const P = window.CdvPurchase.Platform,
      plat = window.Capacitor?.getPlatform?.() === 'ios' ? P.APPLE_APPSTORE : P.GOOGLE_PLAY;
    S.register([{ id: FULL_ID, type: window.CdvPurchase.ProductType.NON_CONSUMABLE, platform: plat }]);
    S.when()
      .productUpdated(p => {
        if (p.id !== FULL_ID) return;
        if (p.pricing?.price) full.price = p.pricing.price;
        if (S.owned(FULL_ID)) full.got();
      })
      .approved(t => t.verify())
      .verified(r => r.finish())
      .finished(() => S.owned(FULL_ID) && full.got());
    // shortcut: a refunded purchase stays open on that phone; checking refunds needs a server
    S.initialize([plat]).then(() => S.owned(FULL_ID) && full.got());
  },
  async buy(say) {
    const o = full.S()?.get(FULL_ID)?.getOffer();
    if (!o) return say('The store is not reachable right now. Try again in a moment.');
    const err = await o.order();
    if (err && err.code !== window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED)
      say('The purchase did not go through. You were not charged.');
  },
  async restore(say) {
    const S = full.S();
    if (!S) return say('The store is not reachable right now. Try again in a moment.');
    await S.restorePurchases();
    say(S.owned(FULL_ID) ? 'Restored.' : 'No earlier purchase was found for this store account.');
    if (S.owned(FULL_ID)) full.got();
  },
  pitch: () =>
    `<p>The free game is the Diver. One payment of ${full.price} opens the full game: the Saltwife, the Drowned Captain, the Debtor and the daily dive, with every card and relic they bring. No ads, nothing else to buy.</p><p class="lead" id="fsay" role="status"></p>`,
  foot: () =>
    `<button class="btn low" data-o="restore">Restore purchase</button><button class="btn go" data-o="buy">Unlock for ${full.price}</button>`,
  // handles the two buttons above; true if it did
  act(o) {
    const say = t => {
      const e = $('#fsay');
      if (e) e.textContent = t;
    };
    if (o === 'buy') full.buy(say);
    else if (o === 'restore') full.restore(say);
    else return false;
    return true;
  },
};
if (APP) document.addEventListener('deviceready', full.init, false);
