import {playRound} from '../game/war/round.mjs';

const $ = id => document.getElementById(id);
const policyInputs = [...document.querySelectorAll('input[name=policy]')];
const predictionInputs = [...document.querySelectorAll('input[name=prediction]')];
const chosen = inputs => inputs.find(input => input.checked)?.value;
const label = policy => policy === 'ace-high' ? 'Aces high' : policy === 'ace-low' ? 'Aces low' : String(policy);
const read = async path => {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error('Could not load ' + path + ' (' + response.status + ').');
  return response;
};
let bytes, scenario, busy = false, latest = null, attempted = false, ready = false;
function controls() {
  $('rules').disabled = !ready || busy;
  $('predictions').disabled = !ready || busy;
  $('reveal').disabled = !ready || busy || !chosen(predictionInputs);
  $('reset').disabled = !ready || busy;
  $('reveal').textContent = attempted ? 'Replay' : 'Reveal';
}
function clear() {
  latest = null;
  $('result').hidden = true;
  $('cards').replaceChildren();
  for (const id of ['rule','winner','reason','prediction-result','previous','facts']) $(id).textContent = '';
  $('previous').hidden = true;
}
function failure(message) {
  clear();
  $('status').textContent = 'Cannot reveal: ' + message;
}
function cardView({owner, card, comparisonRank}) {
  // Phase 2C's rank_label, suit_symbol, color and name projection, adapted
  // to text nodes and owned reveals rather than the single drawn slot.
  const element = document.createElement('article');
  element.className = 'playing-card ' + card.color;
  element.dataset.owner = owner;
  element.dataset.ref = card.source_ref;
  const fields = [
    ['span', 'Player ' + owner],
    ['strong', card.rank_label + card.suit_symbol],
    ['span', card.name],
    ['span', 'Comparison rank: ' + comparisonRank],
    ['span', 'Catalog rank: ' + card.rank_order],
  ];
  for (const [tag,text] of fields) {
    const child = document.createElement(tag);
    child.textContent = text;
    element.append(child);
  }
  return element;
}
function render({resolved, result}, prediction) {
  if (!resolved.ok || !result.ok) {
    failure(result.diagnostic || resolved.diagnostic || 'Round unavailable.');
    return;
  }
  const previous = latest;
  latest = {policy: resolved.policy.id, winner: result.winner,
    ranks: resolved.reveals.map(reveal => reveal.comparisonRank)};
  $('cards').replaceChildren(...resolved.reveals.map(cardView));
  $('rule').textContent = label(resolved.policy.id);
  $('winner').textContent = 'Player ' + result.winner + ' wins.';
  // Explain the returned winner and ranks; do not recompute the comparison.
  const winning = resolved.reveals.find(reveal => reveal.owner === result.winner);
  const other = resolved.reveals.find(reveal => reveal.owner !== result.winner);
  $('reason').textContent = winning.card.name + ' has comparison rank ' + winning.comparisonRank +
    '; ' + other.card.name + ' has comparison rank ' + other.comparisonRank + '.';
  $('prediction-result').textContent = 'You predicted Player ' + prediction + '. ' +
    (prediction === result.winner ? 'Correct!' : 'Try the other rule.');
  $('previous').hidden = !previous;
  $('previous').textContent = previous ? 'Previous reveal: ' + label(previous.policy) +
    ' — A ' + previous.ranks[0] + ', B ' + previous.ranks[1] + '; Player ' + previous.winner + ' won.' : '';
  $('facts').textContent = JSON.stringify({release: resolved.release, payloadSha256: resolved.payloadSha256,
    identity: resolved.identity, provenance: resolved.provenance, policy: resolved.policy,
    reveals: resolved.reveals, result}, null, 2);
  $('result').hidden = false;
  $('status').textContent = 'Reveal complete. Change the rule and predict again, or reset.';
}
async function trial() {
  if (!ready || busy || !chosen(predictionInputs)) return;
  busy = true;
  const prediction = chosen(predictionInputs);
  controls();
  $('status').textContent = 'Checking the pinned deck and rule…';
  try {
    const input = structuredClone(scenario);
    // Preserve the canonical scenario and change only the selected policy.
    input.ranking_policy = chosen(policyInputs);
    const trace = await playRound(bytes, input);
    render(trace, prediction);
  } catch (error) {
    failure(error.message || 'Round unavailable.');
  } finally {
    attempted = true;
    busy = false;
    controls();
  }
}
function reset() {
  clear();
  attempted = false;
  policyInputs.forEach(input => { input.checked = input.value === scenario.ranking_policy; });
  predictionInputs.forEach(input => { input.checked = false; });
  $('status').textContent = 'Predict a winner before revealing.';
  controls();
}
for (const input of policyInputs) input.addEventListener('change', () => {
  predictionInputs.forEach(item => { item.checked = false; });
  $('status').textContent = 'Rule selected: ' + label(chosen(policyInputs)) + '. Make a new prediction.';
  controls();
});
for (const input of predictionInputs) input.addEventListener('change', controls);
$('reveal').addEventListener('click', trial);
$('reset').addEventListener('click', reset);
try {
  if (!globalThis.crypto?.subtle) throw new Error('Secure Web Crypto is unavailable. Use HTTPS or localhost.');
  const [deckResponse, scenarioResponse] = await Promise.all([
    read('../game/war/source/web.json'), read('../game/war/scenarios/scenario-01/scenario.json')
  ]);
  bytes = new Uint8Array(await deckResponse.arrayBuffer());
  scenario = await scenarioResponse.json();
  $('deal').textContent = 'Fixed deal: ' + (Array.isArray(scenario.reveals) ? scenario.reveals.map(reveal =>
    'Player ' + reveal.owner + ' — ' + String(reveal.source_ref).replace(/^cards:/,'').replaceAll('-',' ')).join('; ') : 'unavailable') + '.';
  ready = true;
  reset();
} catch (error) {
  failure(error.message || 'Input unavailable.');
  controls();
}
