// esbuild replaces bundled Math.random calls, including Three.js UUID creation.
// Keep the browser global untouched and preserve the half-open interval [0, 1).
const words = new Uint32Array(256);
let next = words.length;

function browserRandom() {
  if (next === words.length) {
    globalThis.crypto.getRandomValues(words);
    next = 0;
  }
  return words[next++] / 0x100000000;
}

export { browserRandom as "Math.random" };
