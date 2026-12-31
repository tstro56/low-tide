// Runs code inside the game's rules, with no screen. Everything in src/data and src/rules is in scope.
import vm from 'node:vm';
import { bundles } from '../build.mjs';

export function inGame(code, extra = {}) {
  const b = bundles();
  return vm.runInNewContext(`${b['data.js']}\n${b['engine.js']}\n;(async()=>{${code}\n})()`, {
    console,
    setTimeout,
    process,
    Date,
    ...extra,
  });
}
