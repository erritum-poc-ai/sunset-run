// A mono sneaker step, embedded so the offline build needs no fetch.
import step from "./step.js";
let context,
  sample,
  muted = false;
try {
  muted = localStorage.sunsetMuted === "1";
} catch {}
function unlock() {
  if (muted || !window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    const bytes = Uint8Array.from(atob(step), (c) => c.charCodeAt(0));
    context.decodeAudioData(bytes.buffer).then((buffer) => (sample = buffer));
  }
  if (context.state === "suspended") context.resume();
}
for (const type of ["keydown", "pointerdown", "touchend", "click"])
  window.addEventListener(type, unlock, { capture: true, passive: true });

function tone(from, to, duration, delay = 0) {
  const start = context.currentTime + delay;
  const osc = context.createOscillator(),
    gain = context.createGain();
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(0.13, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(context.destination);
  osc.start(start);
  osc.stop(start + duration);
}
export function effect(name, who = 0) {
  if (!context || muted || document.hidden) return;
  if (name === "switch")
    return who ? tone(780, 220, 0.22) : tone(420, 1400, 0.23);
  if (name === "reward") {
    tone(950, 1260, 0.19);
    return tone(1540, 1600, 0.32, 0.09);
  }
  const door = name !== "step";
  if (door) tone(name === "enter" ? 185 : 118, 56, 0.21);
  if (!sample) return;
  const source = context.createBufferSource(),
    gain = context.createGain();
  source.buffer = sample;
  source.playbackRate.value = door
    ? 0.49
    : (who ? 0.86 : 1.12) + Math.random() * 0.06;
  gain.gain.value = door ? 0.85 : 0.43;
  source.connect(gain).connect(context.destination);
  source.start();
}

const player = new Audio();
player.volume = 0.55;
const picker = document.createElement("input");
picker.type = "file";
picker.accept = "audio/*";
picker.multiple = true;
picker.hidden = true;
document.body.append(picker, player);
let files = [],
  index = 0,
  url;
const status = document.createElement("p"),
  toggle = document.createElement("button");
status.style.overflowWrap = "anywhere";
status.setAttribute("aria-live", "polite");
function refresh() {
  toggle.textContent = player.paused ? "Play" : "Pause";
  status.textContent = files.length
    ? index + 1 + " / " + files.length + " · " + files[index].name
    : "Choose audio files from this device. They stay on your device.";
}
function play() {
  player.play().catch((error) => {
    if (error.name !== "AbortError")
      status.textContent = "Couldn’t play this file. Try an MP3 or WAV.";
  });
}
function select(i) {
  if (url) URL.revokeObjectURL(url);
  index = i;
  url = URL.createObjectURL(files[index]);
  player.src = url;
  refresh();
  play();
}
player.onended = () => select((index + 1) % files.length);
player.onplay = player.onpause = refresh;
toggle.onclick = () => (player.paused ? play() : player.pause());
picker.onchange = () => {
  if (!picker.files.length) return;
  files = Array.from(picker.files);
  picker.value = "";
  select(0);
  showTracks();
};
const tracks = document.createElement("div");
const seek = document.createElement("input");
seek.type = "range";
seek.setAttribute("aria-label", "Track position");
seek.step = "0.1";
seek.oninput = () => {
  if (Number.isFinite(player.duration)) player.currentTime = Number(seek.value);
};
player.ontimeupdate = player.ondurationchange = () => {
  seek.disabled = !Number.isFinite(player.duration);
  seek.max = player.duration || 1;
  seek.value = player.currentTime;
};
function showTracks() {
  tracks.replaceChildren(status);
  refresh();
  if (!files.length) return;
  const row = document.createElement("div");
  row.className = "row";
  row.append(toggle);
  if (files.length > 1) {
    const previous = document.createElement("button"),
      next = document.createElement("button");
    previous.textContent = "Previous";
    previous.onclick = () => select((index + files.length - 1) % files.length);
    next.textContent = "Next track";
    next.onclick = () => select((index + 1) % files.length);
    row.prepend(previous);
    row.append(next);
  }
  tracks.append(seek, row);
}
export function soundMenu(menu) {
  const effects = document.createElement("button"),
    choose = document.createElement("button");
  function label() {
    effects.textContent = "Sound effects · " + (muted ? "Off" : "On");
  }
  label();
  effects.onclick = () => {
    muted = !muted;
    try {
      localStorage.sunsetMuted = muted ? "1" : "0";
    } catch {}
    label();
    unlock();
    effect("switch");
  };
  choose.textContent = "Choose music";
  choose.onclick = () => picker.click();
  showTracks();
  const deck = document.createElement("div");
  deck.className = "deck";
  deck.innerHTML = `<div><small>ON THIS DEVICE</small></div>
    <div><a href="https://open.spotify.com/" target="_blank" rel="noopener noreferrer">Open Spotify ↗</a>
    <p class="note">Opens separately. Start playback in Spotify, then return to the game.</p></div>`;
  deck.querySelector("a").onclick = () => player.pause();
  effects.className = choose.className = "secondary";
  deck.firstElementChild.append(tracks, choose);
  deck.lastElementChild.append(effects);
  menu.querySelector("p").replaceWith(deck);
}
