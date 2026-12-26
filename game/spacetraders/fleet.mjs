import {observe, systemId, waypointId, systemReference} from './universe.mjs';

export const limit = 2;
export const pageCap = 10;
const check = ok => { if (!ok) throw new Error('Invalid fleet observation'); };
function code(value) {
  check(typeof value === 'string' && /^[A-Z][A-Z0-9_]{0,31}$/.test(value));
  return value;
}
function units(value, maximum = 1_000_000) {
  check(Number.isSafeInteger(value) && value >= 0 && value <= maximum);
  return value;
}
function time(value) {
  check(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value.slice(0, 10)).toISOString().startsWith(value.slice(0, 10)));
  return Date.parse(value);
}
function point(value) {
  check(typeof value === 'string' && systemReference(value) && waypointId(value, systemReference(value)));
  return value;
}
function unique(values, project, key = x => x) {
  check(Array.isArray(values) && values.length <= 64);
  const rows = values.map(project);
  check(new Set(rows.map(key)).size === rows.length);
  return rows;
}

function installed(values) {
  if (values == null) return null;
  check(Array.isArray(values) && values.length <= 64);
  return values.map(v => code(v.symbol));
}
function ship(data, source) {
  const {symbol, nav, cargo, fuel, cooldown} = data;
  check(typeof symbol === 'string' && /^[A-Z0-9][A-Z0-9_-]{0,31}-[A-Z0-9]{1,8}$/.test(symbol)
    && symbol.slice(0, symbol.lastIndexOf('-')) === source.agent && (!source.ship || source.ship === symbol));
  check(['IN_TRANSIT', 'DOCKED', 'IN_ORBIT'].includes(nav.status) && systemId(nav.systemSymbol)
    && waypointId(nav.waypointSymbol, nav.systemSymbol));
  const route = nav.status === 'IN_TRANSIT' ? {
    from: point(nav.route.origin.symbol), to: point(nav.route.destination.symbol),
    arrival: time(nav.route.arrival)
  } : null;
  if (route) check(route.to === nav.waypointSymbol);
  const capacity = units(cargo.capacity);
  const used = cargo.units == null ? null : units(cargo.units, capacity);
  const inventory = cargo.inventory == null ? null : unique(cargo.inventory,
    v => ({good: code(v.symbol), count: units(v.units)}), i => i.good);
  if (inventory) check(inventory.reduce((n, i) => n + i.count, 0) === used);
  const tank = units(fuel.capacity);
  return {id: symbol, source, place: nav.waypointSymbol, status: nav.status, route,
    capacity, used, inventory, tank, fuel: fuel.current == null ? null : units(fuel.current, tank),
    mounts: installed(data.mounts), modules: installed(data.modules),
    frame: code(data.frame.symbol), engine: code(data.engine.symbol),
    cooldown: cooldown == null ? null : units(cooldown.remainingSeconds)};
}

function contract(data, source) {
  const {accepted, fulfilled, terms} = data;
  check(typeof accepted === 'boolean' && typeof fulfilled === 'boolean');
  // Opaque provider identifiers are never paths. Bound the display alphabet.
  const id = data.id;
  check(typeof id === 'string' && /^[a-zA-Z0-9_-]{1,96}$/.test(id));
  const lines = unique(terms.deliver === undefined ? [] : terms.deliver, (v, index) => {
    const good = code(v.tradeSymbol), destination = point(v.destinationSymbol);
    const required = units(v.unitsRequired), delivered = units(v.unitsFulfilled, required);
    check(required > 0 && (!fulfilled || delivered === required));
    const identity = [id, good, destination].join('/');
    const repeated = terms.deliver.slice(0, index).some(prior =>
      prior.tradeSymbol === good && prior.destinationSymbol === destination);
    return {id: repeated ? identity + '/' + index : identity, good, destination, required, delivered,
      remaining: required - delivered};
  }, line => line.id);

  return {id, source, faction: code(data.factionSymbol), accepted, fulfilled, deadline: time(terms.deadline), lines};
}

// Only explicit fields cross this boundary. Source identity travels with each row.
export function project(query, body, at, reset, agent) {
  const {kind, page} = query;
  if (kind === 'status') return observe(query, body, at);
  const {data, meta} = body;
  const source = {kind, at, reset, agent, page, ship: query.ship};
  check(reset && agent);
  if (kind === 'agent') {
    check(typeof agent === 'string' && /^[A-Z0-9][A-Z0-9_-]{0,31}$/.test(agent) && data.symbol === agent);
    check(Number.isSafeInteger(data.credits));
    return {id: agent, source, headquarters: point(data.headquarters), faction: code(data.startingFaction),
      credits: data.credits, shipCount: units(data.shipCount, Number.MAX_SAFE_INTEGER)};
  }
  if (kind === 'ship') return ship(data, source);
  check(['ships', 'contracts'].includes(kind) && meta.page === page && meta.limit === limit);
  const total = units(meta.total, limit * pageCap);
  const map = kind === 'ships' ? ship : contract;
  const rows = unique(data, v => map(v, source), v => v.id);
  check(rows.length === Math.min(limit, Math.max(0, total - (page - 1) * limit)));
  return {rows, total, source};
}

const pretty = value => value.replaceAll('_', ' ').toLowerCase();
const utc = value => new Date(value).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
const qty = value => value ?? 'Unknown';
const list = values => values ? values.map(pretty).join(', ') || 'None' : 'Unknown';
const objective = line => line.remaining + ' ' + pretty(line.good) + ' → ' + line.destination;
const location = s => s.route ? 'In transit · ' + s.route.from + ' → ' + s.route.to + ' · ETA ' + utc(s.route.arrival)
  : pretty(s.status) + ' at ' + s.place;

// Question: can this ship present the entire outstanding line here, right now?
// A candidate is never authority to issue a command or proof of fulfillment.
export function assess(job, line, s, now) {
  check(job.lines.includes(line) && s.source.agent === job.source.agent && s.source.reset === job.source.reset);
  const evidence = [job.source, s.source];
  const blockers = [], unknowns = [], facts = [], leads = [];
  if (job.fulfilled || !line.remaining) return {status: 'Covered', reason: 'No units remaining.', evidence};
  if (!job.accepted) blockers.push('Contract needs acceptance.');
  if (now >= job.deadline) blockers.push('Deadline passed. Check contract status.');
  const aboard = s.inventory ? s.inventory.find(i => i.good === line.good)?.count ?? 0 : null;
  const free = s.used == null ? null : s.capacity - s.used;
  if (line.remaining > s.capacity)
    blockers.push('Hold capacity ' + s.capacity + ' cannot fit ' + line.remaining + ' units. Choose a larger ship.');
  if (aboard == null) unknowns.push('Cargo unknown. Refresh this ship.');
  else {
    const missing = Math.max(0, line.remaining - aboard);
    facts.push(aboard + ' aboard · ' + line.remaining + ' needed.');
    if (missing) {
      blockers.push('Need ' + missing + ' more ' + pretty(line.good) + '.');
      if (missing > free && line.remaining <= s.capacity) blockers.push('Only ' + free + ' free. Free ' + (missing - free) + ' slots or split the load.');
      if (line.good === 'IRON_ORE' && s.mounts?.includes('MOUNT_MINING_LASER_I'))
        leads.push('Possible source · mining laser fitted. Check cooldown, site and yield.');
    }
  }
  if (s.route) blockers.unshift('In transit. Check arrival and docking again.');
  else if (s.place !== line.destination) {
    blockers.push('Reach ' + line.destination + ' and dock.');
    if (s.fuel === 0) blockers.push('Tank empty. Check refueling.');
    unknowns.push('Route cost and arrival time unknown.');
  } else if (s.status !== 'DOCKED') blockers.push('Dock at the destination.');
  else facts.push('Docked at destination.');
  const status = blockers.length ? 'Blocked' : unknowns.length ? 'Unknown' : 'Ready';
  return {status, reason: [...blockers, ...unknowns, ...facts, ...leads].join(' '),
    evidence, blockers, unknowns, facts, leads};
}

export function describeFleet(model, selection, now) {
  const {agent, ships, contracts, collections} = model;
  const {shipId, contractId, lineId} = selection;
  const s = ships.find(v => v.id === shipId);
  const job = contracts.find(v => v.id === contractId);
  const line = job?.lines.find(v => v.id === lineId);
  const edges = [], facts = [];
  const edge = (label, hint, target, sources = [], state) => edges.push({label, hint, target, sources, state});
  function comparison(label, contract, requirement, ship) {
    const target = {contractId: contract.id, lineId: requirement.id, shipId: ship.id};
    const result = assess(contract, requirement, ship, now);
    const hint = [result.blockers?.[0], result.unknowns?.[0]].filter(Boolean).join(' ');
    edge(label, hint || result.reason, target, result.evidence, result.status);
  }
  const view = {title: agent.id, facts, edges, refresh: {kind: 'agent'}, sources: [agent.source]};
  if ((shipId && !s) || (contractId && !job) || (lineId && !line))
    return {...view, title: 'Observation changed', facts: ['Return to the fleet for current relationships.']};
  if (!job && !s) {
    view.sources.push(collections.contracts, collections.ships);
    facts.push(agent.faction + ' · HQ ' + agent.headquarters + ' · ' + agent.credits.toLocaleString('en-US') + ' credits');
    if (!contracts.length) facts.push('No contracts reported.');
    if (!ships.length) facts.push('No ships reported.');
    for (const j of contracts) edge(j.id, 'Contract · ' + j.lines.map(objective).join(' / '), {contractId: j.id}, [j.source]);
    for (const v of ships) edge(v.id, 'Ship · ' + location(v), {shipId: v.id}, [v.source]);
    return view;
  }
  view.sources = [];
  if (job) {
    view.title = job.id;
    view.refresh = {kind: 'contracts'};
    view.sources.push(job.source);
    facts.push(job.faction + ' · ' + (job.fulfilled ? 'Fulfilled' : job.accepted ? 'Accepted' : 'Offered') +
      ' · Due ' + utc(job.deadline) + (now >= job.deadline ? ' · Deadline passed' : ''));
    if (!line) {
      if (!job.lines.length) facts.push('No delivery goods reported.');
      for (const l of job.lines) edge(objective(l), l.delivered + ' of ' + l.required + ' delivered',
        {contractId, lineId: l.id});
      return view;
    }
    view.title = job.id + ' · ' + objective(line);
    facts.push(line.delivered + ' of ' + line.required + ' delivered · ' + line.remaining + ' remaining');
    if (!s) {
      if (!line.remaining) facts.push('Line covered. Fulfillment is a separate observation.');
      else {
        facts.push('Who can present the whole remainder now?');
        view.sources.push(collections.ships);
        if (!ships.length) facts.push('No ships reported.');
        for (const v of ships) comparison(v.id, job, line, v);
      }
      return view;
    }
    const result = assess(job, line, s, now);
    view.verdict = result.status;
    facts.push(result.status + ' · ' + result.reason);
    edge('Compare ships', objective(line), {contractId, lineId});
  }
  view.title = s.id + (job ? ' · ' + view.title : '');
  view.sources.push(s.source);
  if (!job) view.sources.push(collections.contracts);
  view.refresh = {kind: 'ship', ship: s.id};
  facts.push(location(s) + ' · Fuel ' + qty(s.fuel) + '/' + s.tank,
    'Hold ' + qty(s.used) + '/' + s.capacity + ' · ' +
      (s.inventory?.map(i => i.count + ' ' + pretty(i.good)).join(', ') ?? 'Unknown'),
    pretty(s.frame) + ' · ' + pretty(s.engine),
    'Mounts · ' + list(s.mounts) + ' · Modules · ' + list(s.modules),
    'Cooldown at observation · ' + (s.cooldown == null ? 'Unknown' : s.cooldown + 's'));
  if (!contracts.length) facts.push('No contracts reported.');
  for (const j of contracts) for (const l of j.lines) {
    if (!l.remaining || l === line) continue;
    comparison(j.id + ' · ' + objective(l), j, l, s);
  }
  return view;
}
