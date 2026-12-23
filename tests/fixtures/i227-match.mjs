// Phase 4A fixture only. No War imports, state, registration or public API.
import {createHash} from 'node:crypto';

// Independently pin the same released bytes, not a copy of the card catalog.
const digest = '8c0a97fb947520b586a030a5b5bc9a4602b38125baea9768425734964c441231';
const fail = (code, diagnostic) => ({ok: false, code, diagnostic});

export function matchPair(bytes, fixture) {
  if (!(bytes instanceof Uint8Array)) return fail('deck-input', 'Expected pinned Web deck bytes.');
  const raw = new Uint8Array(bytes);
  const input = structuredClone(fixture);
  const hash = createHash('sha256').update(raw).digest('hex');
  if (hash !== digest) return fail('deck-digest', 'Deck differs from pinned eight-card release.');
  const deck = JSON.parse(new TextDecoder().decode(raw));
  const attribute = input?.match_attribute;
  if (attribute !== 'rank' && attribute !== 'suit')
    return fail('match-attribute', 'Declare rank or suit.');
  const refs = input.source_refs;
  if (!Array.isArray(refs) || refs.length !== 2 || refs.some(r => typeof r !== 'string'))
    return fail('card-references', 'Declare exactly two card references.');
  if (refs[0] === refs[1]) return fail('duplicate-reference', 'References must be distinct.');
  const cards = refs.map(ref => deck.cards.find(card => card.source_ref === ref));
  if (cards.some(card => !card)) return fail('unknown-reference', 'Reference not in pinned study.');
  return {ok: true, payloadSha256: hash, identity: deck.identity, provenance: deck.provenance,
    attribute, cards, values: cards.map(card => card[attribute]),
    matched: cards[0][attribute] === cards[1][attribute]};
}
