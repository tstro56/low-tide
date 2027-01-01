// Joins dev/src into the game. Two copies come out:
//   the repository root      -> https://tstro56.github.io/low-tide/ (bundled fonts, works offline)
//   dev/out/claude           -> the artifact on claude.ai (saves to the player's account)
// Pictures are not built here: img/ at the root is the original, both copies use it.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const DEV = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.join(DEV, '..');
const OUT = path.join(DEV, 'out/claude');
const URL_ = 'https://tstro56.github.io/low-tide/';
const ABOUT = 'A deckbuilding dive for sunken gold. Four divers, three acts, and something with a lot of arms.';
const read = f => fs.readFileSync(path.join(DEV, f), 'utf8');
export const join = dir =>
  fs
    .readdirSync(path.join(DEV, dir))
    .sort()
    .map(f => read(`${dir}/${f}`).trimEnd())
    .join('\n');
const swap = (s, a, b) => {
  if (s.split(a).length !== 2) throw Error(`build: expected exactly one ${a.slice(0, 60)}`);
  return s.replace(a, () => b);
};

// The order matters: each file uses names from the ones before it. ui sits in one block so its names stay private.
export const bundles = () => ({
  'data.js': join('src/data') + '\n',
  'art.js': read('src/art.js'),
  'engine.js': join('src/rules') + '\n',
  'fx.js': read('src/fx.js'),
  'audio.js': join('src/music') + '\n' + read('src/audio.js'),
  'ui.js': `{\n${join('src/ui')}\n}\n`,
});

const FONTS = { Grenze: ['grenze', [500, 700, 800]], 'Alegreya Sans': ['alegreya-sans', [400, 500, 700, 800]] };
const faces = Object.entries(FONTS)
  .flatMap(([n, [f, ws]]) =>
    ws.map(
      w =>
        `@font-face{font-family:'${n}';font-weight:${w};font-display:swap;src:url(fonts/${f}-${w}.woff2) format('woff2')}`,
    ),
  )
  .join('\n');

const put = (dir, name, body) => {
  const f = path.join(dir, name);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, body);
};

export function build() {
  const js = bundles();
  const page = swap(read('src/page.html'), '/*CSS*/', join('src/css') + '\n');

  // claude.ai
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(DEV, 'out'), { recursive: true });
  for (const [n, s] of Object.entries(js)) put(OUT, n, s);
  put(OUT, 'index.html', page);

  // GitHub Pages
  const head = `<meta name="description" content="${ABOUT}">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Low Tide"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:title" content="Low Tide"><meta property="og:description" content="${ABOUT}"><meta property="og:type" content="website"><meta property="og:url" content="${URL_}"><meta property="og:image" content="${URL_}share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">`;
  let site = page
    .replace(/<meta name="claude:search"[^>]*>/, () => head)
    .replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n/, '');
  site = swap(site, '<style>\n', `<style>\n${faces}\n`);
  for (const n of Object.keys(js)) site = swap(site, `src="${n}"`, `src="js/${n}"`);
  fs.writeFileSync(path.join(DEV, 'out/.site.html'), site);
  site = swap(
    site,
    '</body>',
    "<script>if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>\n</body>",
  );
  fs.rmSync(path.join(ROOT, 'js'), { recursive: true, force: true });
  for (const [n, s] of Object.entries(js)) put(ROOT, `js/${n}`, s);
  put(ROOT, 'index.html', site);
  put(
    ROOT,
    'manifest.webmanifest',
    JSON.stringify(
      {
        name: 'Low Tide',
        short_name: 'Low Tide',
        description: ABOUT,
        id: '/low-tide/',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#081317',
        theme_color: '#081317',
        categories: ['games'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-mask.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      null,
      1,
    ),
  );
  const files = ['img', 'fonts', 'js', 'snd']
    .flatMap(d => fs.readdirSync(path.join(ROOT, d)).map(f => `${d}/${f}`))
    .filter(f => !f.endsWith('.txt'))
    .sort()
    .concat(['manifest.webmanifest', 'icon-192.png', 'apple-touch-icon.png']);
  const h = createHash('sha1');
  for (const f of [...files, 'index.html']) h.update(fs.readFileSync(path.join(ROOT, f)));
  const version = h.digest('hex').slice(0, 10);
  put(
    ROOT,
    'sw.js',
    read('src/sw.js')
      .replace('VERSION', version)
      .replace("['FILES']", () => JSON.stringify(['./', ...files])),
  );
  return { version, files: files.length };
}

// The store apps: the website copy without the offline worker, marked as the app. Capacitor serves it from app/www.
export function buildApp() {
  build();
  const www = path.join(ROOT, 'app/www');
  fs.rmSync(www, { recursive: true, force: true });
  for (const d of ['img', 'fonts', 'js', 'snd']) fs.cpSync(path.join(ROOT, d), path.join(www, d), { recursive: true });
  put(
    www,
    'index.html',
    swap(
      fs.readFileSync(path.join(DEV, 'out/.site.html'), 'utf8'),
      '<script src="js/data.js">',
      '<script>window.LT_APP=1</script><script src="js/data.js">',
    ),
  );
  return { www };
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log(JSON.stringify(process.argv[2] === 'app' ? buildApp() : build()));
