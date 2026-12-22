// War-local teaching resolver; no DOM, draw, shuffle, or shared rule contract.
export const RELEASE = '07924bf61c7f1f642ba2996d27c5f80b7ff8c03a';
export const PAYLOAD_SHA256 = '8c0a97fb947520b586a030a5b5bc9a4602b38125baea9768425734964c441231';
const fail = (code, diagnostic) => ({ok: false, code, diagnostic});

export async function resolveRound(bytes, scenario) {
  if (!(bytes instanceof Uint8Array)) return fail('deck-input', 'Expected pinned Web deck bytes.');
  const raw = new Uint8Array(bytes);
  const input = structuredClone(scenario);
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', raw)),
    b => b.toString(16).padStart(2, '0')).join('');
  if (hash !== PAYLOAD_SHA256) return fail('deck-digest', 'Deck differs from pinned eight-card release.');
  const deck = JSON.parse(new TextDecoder().decode(raw));
  if (deck.format !== 'dodge-example-web-deck.v1' || deck.dodge_version !== '0.2.1' ||
      deck.identity.id !== 'eight-card-study' || deck.cards.length !== 8)
    return fail('deck-format', 'Incompatible eight-card deck.');
  const policy = input?.ranking_policy;
  if (policy !== 'ace-high' && policy !== 'ace-low')
    return fail('ranking-policy', 'Declare ace-high or ace-low.');
  const reveals = input.reveals;
  if (!Array.isArray(reveals) || reveals.length !== 2)
    return fail('insufficient-cards', 'Exactly two owned reveals are required.');
  if (reveals[0]?.owner !== 'A' || reveals[1]?.owner !== 'B')
    return fail('ownership', 'Declare one reveal each for A and B, in that order.');
  const cards = reveals.map(r => deck.cards.find(c => c.source_ref === r.source_ref));
  if (cards.some(c => !c) || cards[0] === cards[1])
    return fail('insufficient-cards', 'Two distinct cards from the pinned deck are required.');
  const resolvedPolicy = {id: policy, aceRank: policy === 'ace-high' ? 14 : 1};
  const rank = card => card.rank === 'ace' ? resolvedPolicy.aceRank : card.rank_order;
  const resolvedReveals = cards.map((card, i) => ({owner: reveals[i].owner, card, comparisonRank: rank(card)}));
  return {ok: true, release: RELEASE, payloadSha256: hash, identity: deck.identity,
    provenance: deck.provenance, policy: resolvedPolicy, reveals: resolvedReveals};
}

export function compareRound(resolved) {
  if (!resolved.ok) return resolved;
  const [a, b] = resolved.reveals;
  if (a.comparisonRank === b.comparisonRank)
    return fail('tie', 'Equal ranks: tie procedure is not defined.');
  return {ok: true, winner: a.comparisonRank > b.comparisonRank ? a.owner : b.owner};
}

export async function playRound(bytes, scenario) {
  const resolved = await resolveRound(bytes, scenario);
  return {resolved, result: compareRound(resolved)};
}
