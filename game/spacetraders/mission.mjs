import {normalize} from './observations.mjs';
import {resolveLoad, loadingDecision} from './rules.mjs';

export function start(mission, document, sample) {
  return normalize(mission, resolveLoad(mission, document), sample);
}

function inspect(state, ship) {
  const {load, burn, cost, credits, origin, destination, carrier, phase, reward} = state;
  const {id, name, capacity, ore, fuel, tank} = ship;
  const free = capacity === null ? null : capacity - ore;
  const ready = (kind, label, reason) => ({kind, label, status: 'Ready', reason});
  const blocked = reason => ({status: 'Blocked', reason});
  const here = carrier === id ? phase : 'depot';
  const location = {
    depot: 'Docked at ' + origin, flying: 'Flying to ' + destination,
    arrived: 'In orbit at ' + destination, docked: 'Docked at ' + destination,
    complete: 'Docked at ' + destination
  }[here];
  const short = fuel === null ? null : Math.max(0, burn - fuel);

  function proposal() {
    if (phase === 'complete') return {status: 'Complete', reason: 'All ore delivered.'};
    if (carrier && carrier !== id)
      return blocked('Shipment aboard ' + state.ships.find(s => s.id === carrier).name + '. Switch back to continue.');
    if (here === 'flying') return ready('arrive', 'Arrive', 'Finish the practice flight and enter orbit.');
    if (here === 'arrived') return ready('dock', 'Dock', 'Dock before unloading.');
    if (here === 'docked') return ore === load.units && !state.delivered
      ? ready('deliver', `Deliver ${ore} ore`, `Receive ${reward} credits at ${destination}.`)
      : blocked('Shipment incomplete.');

    const check = loadingDecision(load, free);
    if (!carrier && check.status !== 'Ready') return check;
    if (short === null || tank === null)
      return {status: 'Unknown', reason: 'Fuel reading unavailable. Try another ship.'};
    if (tank < burn) return blocked('Tank too small for this route.');
    if (short && credits < cost) return blocked('Insufficient credits to refuel.');
    if (!carrier) return {...check, kind: 'load', label: `Load ${load.units} ore`};
    if (short) return ready('refuel', `Refuel · ${cost} credits`, `Refuel to fill the tank to ${tank}.`);
    return ready('fly', 'Fly to ' + destination, `Spend ${burn} fuel on departure.`);
  }

  return {
    id, name, free, ore, fuel, tank, location, action: proposal(),
    flight: here !== 'depot' ? null : short === null || tank === null ? 'Flight readiness unknown.'
      : short ? `Flight blocked · ${short} fuel short. Route needs ${burn}.`
        : `Enough fuel for flight · route needs ${burn}.`
  };
}

export function describe(state) {
  const remaining = state.load.units - state.delivered;
  return {
    objective: `Deliver ${state.load.units} ore to ${state.destination}`,
    supply: `Load the entire shipment at ${state.origin} in one trip.`,
    remaining, credits: state.credits, ships: state.ships.map(ship => inspect(state, ship)),
    complete: remaining === 0, history: [...state.history]
  };
}

// Only accept the currently offered action for that ship. No quantities from the UI.
export function act(state, intent) {
  const ship = state.ships.find(s => s.id === intent?.ship);
  const offer = ship && inspect(state, ship).action;
  if (offer?.status !== 'Ready' || intent.kind !== offer.kind)
    return {ok: false, state, reason: 'Action unavailable'};

  const next = structuredClone(state);
  const selected = next.ships.find(s => s.id === ship.id);
  let outcome;
  switch (offer.kind) {
    case 'load':
      next.carrier = ship.id;
      selected.ore = state.load.units;
      outcome = `Loaded ${selected.ore} ore`;
      break;
    case 'refuel':
      selected.fuel = ship.tank;
      next.credits -= state.cost;
      outcome = `Refueled to ${selected.fuel} · −${state.cost} credits`;
      break;
    case 'fly':
      selected.fuel -= state.burn;
      next.phase = 'flying';
      outcome = `Departed · −${state.burn} fuel`;
      break;
    case 'arrive':
      next.phase = 'arrived';
      outcome = 'Reached orbit at ' + state.destination;
      break;
    case 'dock':
      next.phase = 'docked';
      outcome = 'Docked at ' + state.destination;
      break;
    case 'deliver':
      next.delivered += ship.ore;
      selected.ore = 0;
      next.credits += state.reward;
      next.phase = 'complete';
      outcome = `Delivered ${ship.ore} ore · +${state.reward} credits`;
      break;
    default: return {ok: false, state, reason: 'Unknown action'};
  }
  next.history.push(`${ship.name} · ${outcome}`);
  return {ok: true, state: next, outcome};
}
