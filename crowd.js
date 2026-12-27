// Crowd vs Player: the audience bets too
const box = document.createElement('div');
box.innerHTML = '<h3>Crowd vs Player</h3><p>Audience, vote before the countdown: press D for drops or H for holds.</p>' +
  '<button id="cd">Crowd: drops (0)</button><button id="ch">Crowd: holds (0)</button><p id="cs">Crowd wins: 0</p>';
document.getElementById('score').before(box);
const $ = (id) => document.getElementById(id);
const votes = { cd: 0, ch: 0 };
let open = false;
let crowdWins = 0;

function draw() {
  $('cd').textContent = 'Crowd: drops (' + votes.cd + ')';
  $('ch').textContent = 'Crowd: holds (' + votes.ch + ')';
  $('cd').disabled = $('ch').disabled = !open;
}
function vote(id) { if (open) { votes[id]++; draw(); } }
$('cd').onclick = () => vote('cd');
$('ch').onclick = () => vote('ch');
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.repeat) return;
  if (e.key === 'd') vote('cd');
  if (e.key === 'h') vote('ch');
});
$('new').addEventListener('click', () => { votes.cd = votes.ch = 0; open = true; draw(); });

new MutationObserver(() => {
  const text = $('dare').textContent;
  if (text.includes('seconds left')) { open = false; draw(); return; }
  if (!text.startsWith('You ')) return;
  const dropped = text.includes('dropped');
  if (votes.cd !== votes.ch && (votes.cd > votes.ch) === dropped) crowdWins++;
  $('cs').textContent = 'Crowd wins: ' + crowdWins;
  if (text.startsWith('You won')) dispatchEvent(new Event('goldstar'));
}).observe($('dare'), { childList: true, characterData: true, subtree: true });
draw();

// Press B to hide or show the camera preview
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.repeat) return;
  if (e.key === 'b') $('video').classList.toggle('private');
});
