// Bundle all audio so the game also works from file://.
import music from "./audio/sunset.mp3";
import pucca from "./audio/pucca.wav";
import garu from "./audio/garu.wav";
import giggle from "./audio/giggle.wav";
import grunt from "./audio/grunt.wav";
import step from "./step.js";
let voices,
  rewards,
  activeVoice,
  voiceRequest = 0,
  context,
  sample,
  effectsBus,
  allMuted = false,
  muted = false;
try {
  allMuted = localStorage.sunsetAllMuted === "1";
  muted = localStorage.sunsetMuted === "1";
} catch {}
const sound = document.getElementById("sound");
function unlock(event) {
  if (allMuted || (event && sound.contains(event.target))) return;
  const touchStart =
    event?.type === "pointerdown" && event.pointerType === "touch";
  if (autostart && !touchStart) {
    autostart = false;
    play();
  }
  if (muted || !window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    effectsBus = context.createGain();
    effectsBus.connect(context.destination);
    const decode = (bytes) =>
      context.decodeAudioData(bytes.slice().buffer).catch(() => null);
    voices = [giggle, grunt].map(decode);
    rewards = [pucca, garu].map(decode);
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
  osc.connect(gain).connect(effectsBus);
  osc.start(start);
  osc.stop(start + duration);
}
export function effect(name, who = 0) {
  if (!context || allMuted || muted || document.hidden) return;
  if (name === "voice" || name === "reward") {
    const voice = name === "voice";
    const request = voice ? ++voiceRequest : null;
    const cues = voice ? voices : rewards;
    cues[who].then((buffer) => {
      if (
        allMuted ||
        muted ||
        document.hidden ||
        (voice && request !== voiceRequest)
      )
        return;
      if (!buffer) return who ? tone(780, 220, 0.22) : tone(420, 1400, 0.23);
      const source = context.createBufferSource(),
        gain = context.createGain();
      source.buffer = buffer;
      source.playbackRate.value = name === "reward" ? 1.2 : 1;
      gain.gain.value = voice ? 0.95 : who ? 0.68 : 0.95;
      if (voice) {
        activeVoice?.stop();
        activeVoice = source;
      }
      source.connect(gain).connect(effectsBus);
      source.start();
    });
    if (voice) return;
  }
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
  source.connect(gain).connect(effectsBus);
  source.start();
}

const player = new Audio();
function syncSound() {
  sound.setAttribute("aria-pressed", String(allMuted));
  sound.title = allMuted ? "Unmute game audio" : "Mute game audio";
  player.muted = allMuted;
  if (effectsBus) effectsBus.gain.value = allMuted ? 0 : 1;
}
syncSound();
sound.onclick = () => {
  allMuted = !allMuted;
  syncSound();
  try {
    localStorage.sunsetAllMuted = allMuted ? "1" : "0";
  } catch {}
  if (allMuted) {
    voiceRequest++;
    activeVoice?.stop();
  } else unlock();
};
const theme = URL.createObjectURL(new Blob([music], { type: "audio/mpeg" }));
let autostart = true;
try {
  autostart = localStorage.sunsetMusicPaused !== "1";
} catch {}
function rememberPause(paused) {
  try {
    localStorage.sunsetMusicPaused = paused ? "1" : "0";
  } catch {}
}
player.src = theme;
player.loop = true;
player.volume = 0.32;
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
    : "Sunset Run · Sol Bay Chase";
}
function play() {
  autostart = false;
  player.play().catch((error) => {
    if (error.name !== "AbortError")
      status.textContent = "Couldn’t play this file. Try an MP3 or WAV.";
  });
}
function select(i) {
  if (url) URL.revokeObjectURL(url);
  index = i;
  player.loop = !files.length;
  player.volume = files.length ? 0.55 : 0.32;
  url = files.length ? URL.createObjectURL(files[index]) : null;
  player.src = url || theme;
  refresh();
  play();
}
player.onended = () => files.length && select((index + 1) % files.length);
player.onplay = player.onpause = refresh;
toggle.onclick = () => {
  if (!files.length) rememberPause(!player.paused);
  if (player.paused) play();
  else player.pause();
};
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
  if (files.length) {
    const restore = document.createElement("button");
    restore.textContent = "Play default music";
    restore.onclick = () => {
      files = [];
      rememberPause(false);
      select(0);
      showTracks();
    };
    tracks.append(restore);
  }
}
export function soundMenu(menu, who) {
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
    if (muted) {
      voiceRequest++;
      activeVoice?.stop();
    } else effect("voice", who);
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
