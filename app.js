import './crowd.js';
import { SmartSpectraSDK, breathingMetrics } from '@smartspectra/node-sdk/renderer';
import { decodeMetrics } from '@smartspectra/node-sdk/messages';

const $ = (id) => document.getElementById(id);
const status = (text) => { $('status').textContent = text; };
let sdk = null;
let stream = null;
let failed = false;

// Shows how many camera frames arrive each second
const fps = document.createElement('p');
$('status').after(fps);
let frames = 0;
let since = performance.now();
function countFrame() {
  frames++;
  const now = performance.now();
  if (now - since >= 2000) {
    fps.textContent = 'Camera speed: ' + Math.round(frames * 1000 / (now - since)) + ' fps (aim for 30)';
    frames = 0;
    since = now;
  }
  $('video').requestVideoFrameCallback(countFrame);
}
$('video').requestVideoFrameCallback(countFrame);

$('find').onclick = async () => {
  if (!$('consent').checked) return status('Please tick the consent box first.');
  try {
    const temp = await navigator.mediaDevices.getUserMedia({ video: true });
    temp.getTracks().forEach((t) => t.stop());
    const all = await navigator.mediaDevices.enumerateDevices();
    $('camera').replaceChildren(...all
      .filter((d) => d.kind === 'videoinput')
      .map((d) => new Option(d.label || 'Camera', d.deviceId)));
    $('start').disabled = false;
    status('Choose your camera (for a phone, pick Iriun), then press Start.');
  } catch (e) {
    status('Camera problem: ' + e.message);
  }
};

function show(sample, bar, label) {
  if (!sample) return;
  if (bar === 'bm') {
    history.push({ time: Date.now(), value: sample.confidence });
    if (history.length > 2000) history.shift();
  }
  $(bar).value = sample.confidence;
  $(label).textContent = Math.round(sample.confidence) + '% confidence' +
    (sample.stable ? ' (stable)' : ' (not stable yet)');
}

async function stop() {
  $('stop').disabled = true;
  try {
    if (sdk) { await sdk.stop(); sdk.destroy(); }
  } catch (e) {
    console.error(e);
  }
  sdk = null;
  if (stream) stream.getTracks().forEach((t) => t.stop());
  $('video').srcObject = null;
  $('start').disabled = false;
}

$('start').onclick = async () => {
  const apiKey = $('key').value.trim();
  if (!$('consent').checked) return status('Please tick the consent box first.');
  if (!apiKey) return status('Paste your API key first.');
  $('start').disabled = true;
  failed = false;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        deviceId: { exact: $('camera').value },
        width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }
      }
    });
    $('video').srcObject = stream;

    sdk = new SmartSpectraSDK({
      apiKey,
      requestedMetrics: [...breathingMetrics],
      enableTelemetry: false
    });
    sdk.on('validationStatus', (code, ts, hint) => { if (hint && !failed) status(hint); });
    sdk.on('error', async (code, message) => {
      failed = true;
      status('SDK error ' + code + ': ' + message);
      await stop();
    });
    sdk.on('metrics', (buffer) => {
      const m = decodeMetrics(buffer);
      show(m.cardio?.pulseRate?.at(-1), 'pm', 'pt');
      show(m.breathing?.rate?.at(-1), 'bm', 'bt');
      show(m.cardio?.hrv?.at(-1), 'hm', 'ht');
    });

    sdk.useMediaStream(stream);
    status('Starting...');
    await sdk.start();
    if (!failed) $('stop').disabled = false;
  } catch (e) {
    await stop();
    if (!failed) status('Could not start: ' + e.message);
  }
};

$('stop').onclick = async () => { await stop(); status('Stopped.'); };

// Game: does a dare lower breathing confidence?
const dares = ['Do nothing (control round)', 'Talk out loud', 'Hug a big cushion',
  'Lean far back', 'Turn your body sideways'];
const history = [];
let next = 0, played = 0, score = 0;

function average(from) {
  const v = history.filter((h) => h.time >= from).map((h) => h.value);
  return v.length ? v.reduce((x, y) => x + y, 0) / v.length : null;
}

function bets(on) { $('drops').disabled = !on; $('holds').disabled = !on; }

$('new').onclick = () => {
  $('dare').textContent = 'Dare: ' + dares[next % dares.length] + '. Sit normally and place your bet.';
  bets(true);
};

function play(betDrop) {
  const before = average(Date.now() - 10000);
  if (!sdk || before === null) {
    $('dare').textContent = 'No breathing reading yet. Press Start, wait, then bet again.';
    return;
  }
  const dare = dares[next % dares.length];
  const session = sdk;
  const began = Date.now();
  let left = 30;
  bets(false);
  $('new').disabled = true;
  const timer = setInterval(() => {
    if (sdk !== session) {
      clearInterval(timer);
      $('new').disabled = false;
      $('dare').textContent = 'Camera session stopped, so this round does not count.';
      return;
    }
    $('dare').textContent = dare + ': ' + left + ' seconds left';
    if (left-- > 0) return;
    clearInterval(timer);
    $('new').disabled = false;
    const after = average(began + 20000);
    if (after === null) {
      $('dare').textContent = 'No new readings, so this round does not count.';
      return;
    }
    const dropped = before - after >= 10;
    played++;
    if (dropped === betDrop) score++;
    next++;
    $('dare').textContent = (dropped === betDrop ? 'You won! ' : 'You lost. ') +
      'Confidence ' + (dropped ? 'dropped.' : 'held.');
    $('score').textContent = 'Score: ' + score + ' / ' + played;
    const item = document.createElement('li');
    item.textContent = dare + ': ' + Math.round(before) + '% to ' + Math.round(after) + '%';
    $('map').append(item);
  }, 1000);
}

$('drops').onclick = () => play(true);
$('holds').onclick = () => play(false);
