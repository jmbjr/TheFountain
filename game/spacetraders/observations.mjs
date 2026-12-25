// Map the bounded sample into a fresh session. Never infer a waypoint from order.
const symbol = value => typeof value === 'string' && /^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(value);
const named = item => symbol(item?.symbol) && typeof item.name === 'string' && item.name.trim();
const count = value => Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000;

export function headquarters({faction, system} = {}) {
  const ref = faction?.headquarters;
  const result = {ref: ref ?? null, waypoint: null, evidence: 'unknown'};
  if (!symbol(ref) || !symbol(system?.symbol)) return result;
  const matches = Array.isArray(system.waypoints)
    ? system.waypoints.filter(w => w?.symbol === ref) : [];
  if (matches.length > 1 || (matches.length && ref === system.symbol))
    return {...result, evidence: 'conflict'};
  if (ref === system.symbol) return {...result, evidence: 'system-only'};
  if (matches.length && ref.startsWith(system.symbol + '-'))
    return {...result, waypoint: ref, evidence: 'waypoint'};
  return result;
}

function reading(value) {
  if (value == null) return null;
  if (!count(value)) throw new Error('Invalid ship reading');
  return value;
}

function shipAtDepot(ship, origin, system, agent) {
  if (!named(ship) || !ship.symbol.startsWith(agent + '-') ||
      ship.nav?.status !== 'DOCKED' || ship.nav.systemSymbol !== system ||
      ship.nav.waypointSymbol !== origin) throw new Error('Invalid ship reference');

  const capacity = reading(ship.cargo?.capacity);
  const used = reading(ship.cargo?.units);
  const inventory = ship.cargo?.inventory;
  const fuel = reading(ship.fuel?.current);
  const tank = reading(ship.fuel?.capacity);
  // This fixture accepts empty initial holds only.
  if ((used !== null && used !== 0) ||
      (inventory != null && (!Array.isArray(inventory) || inventory.length)) ||
      (fuel !== null && tank !== null && fuel > tank)) throw new Error('Conflicting ship facts');

  return {id: ship.symbol, name: ship.name, fuel, tank, ore: 0,
    capacity: used === null || inventory == null ? null : capacity};
}

export function normalize(mission, load, sample) {
  const {demo, discovery} = sample ?? {};
  const {agent, faction, system, ships, contract} = demo ?? {};
  const route = system?.waypoints;
  const terms = contract?.terms?.deliver;
  const term = terms?.[0];
  if (!symbol(system?.symbol) || !symbol(mission.depot) || !symbol(agent?.symbol) || !count(agent.credits) ||
      !symbol(faction?.symbol) || faction.symbol !== contract?.factionSymbol ||
      contract.id !== mission.id || !Array.isArray(terms) || terms.length !== 1 ||
      term?.unitsRequiredRef !== load.requirement || term.unitsFulfilled !== 0 ||
      (Object.hasOwn(term, 'unitsRequired') && term.unitsRequired !== load.units) ||
      term.tradeSymbol !== 'IRON_ORE' || !Array.isArray(route) || route.length !== 2 ||
      !route.every(w => named(w) && w.symbol.startsWith(system.symbol + '-')) ||
      headquarters(demo).waypoint !== mission.depot ||
      !count(mission.reward) || !count(mission.refillCost) ||
      !count(mission.fuelPerFlight) || !mission.fuelPerFlight)
    throw new Error('Invalid delivery facts');

  const origin = route.find(w => w.symbol === mission.depot);
  const destination = route.find(w => w.symbol === term.destinationSymbol);
  if (!origin || !destination || origin === destination) throw new Error('Invalid route');
  if (!Array.isArray(ships) || ships.length !== 2 || ships[0]?.symbol === ships[1]?.symbol)
    throw new Error('Invalid fleet');

  return {
    load, origin: origin.name, destination: destination.name,
    cost: mission.refillCost, burn: mission.fuelPerFlight, reward: mission.reward,
    agent: agent.symbol, credits: agent.credits, delivered: term.unitsFulfilled,
    ships: ships.map(s => shipAtDepot(s, mission.depot, system.symbol, agent.symbol)),
    discovery: headquarters(discovery ?? {}), history: [], carrier: null, phase: 'depot'
  };
}
