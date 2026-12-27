import {headquarters} from './observations.mjs';

// The five reviewed operations share these constraints with the observation adapter.
export const systemId = value => typeof value === 'string' && /^[A-Z0-9]{1,12}-[A-Z0-9]{1,16}$/.test(value);
export const waypointId = (value, system) => typeof value === 'string' &&
  value.startsWith(system + '-') && /^[A-Z0-9]{1,16}$/.test(value.slice(system.length + 1));
export const pageSize = {factions: 10, waypoints: 20, systems: 20};
export const maxPage = 10;
const code = v => typeof v === 'string' && /^[A-Z0-9_]{1,64}$/.test(v);
const valid = condition => {
  if (!condition) throw new Error('Invalid public observation');
};
function unique(items, map, cap = 500) {
  valid(Array.isArray(items) && items.length <= cap);
  const rows = items.map(map);
  valid(new Set(rows.map(row => row.symbol)).size === rows.length);
  return rows;
}
function identifier(item) {
  valid(code(item?.symbol));
  return {symbol: item.symbol};
}
function faction(item) {
  const {symbol} = identifier(item);
  const name = typeof item.name === 'string' && /^[A-Za-z0-9 .'&-]{1,80}$/.test(item.name)
    ? item.name : symbol;
  const ref = item.headquarters;
  // Keep unresolved, safe identifiers. Never echo arbitrary malformed fields.
  return {symbol, name, headquarters: typeof ref === 'string' && /^[A-Z0-9_-]{1,64}$/.test(ref) ? ref : null};
}
function point(item, system, detailed) {
  valid(waypointId(item?.symbol, system) && code(item.type) &&
    Number.isSafeInteger(item.x) && Number.isSafeInteger(item.y));
  const {symbol, type, x, y} = item;
  const related = ref => {
    valid(waypointId(ref, system));
    return ref;
  };
  const orbitals = item.orbitals == null ? null :
    unique(item.orbitals, o => ({symbol: related(o.symbol)})).map(o => o.symbol);
  const position = {symbol, type, x, y, orbitals,
    orbits: item.orbits == null ? null : related(item.orbits)};
  if (!detailed) return position;
  valid(item.systemSymbol === system);
  const traits = item.traits == null ? null : unique(item.traits, identifier).map(t => t.symbol);
  return {...position, traits, construction: typeof item.isUnderConstruction === 'boolean' ? item.isUnderConstruction : null, faction: item.faction == null ? null : identifier(item.faction).symbol};
}
export const marketplace = w => w.traits?.includes('MARKETPLACE') === true;

export function observe(query, body, at, reset) {
  const {kind, system, waypoint, page} = query;
  const source = {kind, at, reset};
  if (kind === 'status') {
    const {version, resetDate, serverResets} = body;
    const next = Date.parse(serverResets?.next);
    valid(version === 'v2.3.0' && typeof resetDate === 'string' && /^\d{4}-\d\d-\d\d$/.test(resetDate)
      && new Date(resetDate).toISOString().slice(0, 10) === resetDate &&
      Date.parse(resetDate) <= at && next > at);
    const count = n => Number.isSafeInteger(n) && n >= 0 ? n : null;
    return {kind, at, reset: resetDate, version, next,
      systems: count(body.stats?.systems), waypoints: count(body.stats?.waypoints)};
  }
  valid(reset);
  const {data, meta} = body;
  if (kind === 'gate') {
    valid(data?.symbol === waypoint && waypointId(waypoint, system));
    const connections = unique(data.connections, symbol => {
      const parent = systemReference(symbol);
      valid(parent && waypointId(symbol, parent));
      return {symbol};
    }).map(row => row.symbol);
    return {...source, symbol:waypoint, connections};
  }
  if (['factions', 'waypoints', 'systems'].includes(kind)) {
    const limit = pageSize[kind];
    valid(meta?.page === page && meta.limit === limit && Number.isSafeInteger(meta.total) && meta.total >= 0);
    const project = {factions:faction, waypoints:item => point(item, system, true), systems:item => {
      valid(systemId(item?.symbol) && code(item.type) && Number.isSafeInteger(item.x) && Number.isSafeInteger(item.y));
      const {symbol, x, y, type} = item;
      return {symbol, x, y, type};
    }};
    const rows = unique(data, project[kind], limit);
    valid(rows.length === Math.min(limit, Math.max(0, meta.total - (page - 1) * limit)));
    return {...source, system, rows, page, total: meta.total, pages: Math.ceil(meta.total / limit)};
  }
  if (kind === 'system') {
    valid(data?.symbol === system && code(data.type));
    const label = value => typeof value === 'string' && /^[\p{L}\p{N} .'’()-]{1,100}$/u.test(value) ? value : null;
    return {...source, symbol: system, type: data.type,
      name: label(data.name), constellation: label(data.constellation),
      sector: code(data.sectorSymbol) ? data.sectorSymbol : null,
      factions: data.factions == null ? null : unique(data.factions, identifier).map(f => f.symbol),
      waypointsKnown: Array.isArray(data.waypoints),
      x: Number.isSafeInteger(data.x) ? data.x : null, y: Number.isSafeInteger(data.y) ? data.y : null,
      waypoints: unique(data.waypoints ?? [], w => point(w, system, false))};
  }
  valid(kind === 'market' && data?.symbol === waypoint);
  const goods = key => data[key] == null ? null : unique(data[key], identifier).map(g => g.symbol);
  return {...source, system, symbol: waypoint,
    imports: goods('imports'), exports: goods('exports'), exchange: goods('exchange')};
}

export function systemReference(ref) {
  if (systemId(ref)) return ref;
  const parent = ref?.split('-').slice(0, 2).join('-');
  return systemId(parent) && waypointId(ref, parent) ? parent : null;
}

const pretty = text => text.toLowerCase().replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
const action = (label, target, hint = '') => ({label, target, hint});
const local = (kind, item, source) => ({kind, item, source});
const inspect = symbol => ({kind: 'system', system: symbol});
const sites = (system, page = 1) => ({kind: 'waypoints', system, page});
const find = (trail, kind) => trail.findLast(n => n.kind === kind);

// Each edge carries a local selection or a read intent, never a URL.
export function describePlace(trail, markets, trace) {
  const node = trail.at(-1);
  const {kind, item, rows, page, pages} = node;
  const system = find(trail, 'system');
  const selected = find(trail, 'faction')?.item;
  const facts = [], edges = [];
  let title, label;
  // A trace depends on a specific listing, not just the product symbol.
  if (trace && kind === 'market' && node.reset === trace.source.reset &&
      node.system === trace.source.system && node.symbol === trace.source.symbol) {
    const {good, key} = trace.item;
    if (node[key]?.includes(good)) trace = {...trace, source: node};
    else {
      facts.push('Trace ended · ' + node.symbol + ' no longer confirms ' + pretty(good) +
        ' under ' + pretty(key) + '.');
      trace = null;
    }
  }
  if (trace && trace.source.reset === system?.reset && trace.source.system === system.symbol &&
      ['waypoints', 'waypoint', 'market'].includes(kind)) {
    const {good} = trace.item;
    facts.push('Tracing ' + pretty(good) + ' from ' + trace.source.symbol + '.');
    if (kind === 'market' && node.symbol !== trace.source.symbol)
      facts.push(node.exports?.includes(good)
        ? 'Possible supplier · This market lists ' + pretty(good) + ' for export. Stock is Unknown.'
        : node.exports ? 'No matching export listed here.' : 'Matching export · Unknown.');
  }
  if (kind === 'factions') {
    title = 'Whose stars will you follow?';
    label = 'Factions';
    for (const f of rows) edges.push(action(f.name, local('faction', f, node), f.symbol));
    if (!rows.length) facts.push('No factions reported. Try refreshing later.');
  } else if (kind === 'faction') {
    title = item.name;
    label = item.symbol;
    const ref = systemReference(item.headquarters);
    facts.push('Headquarters reference · ' + (item.headquarters ?? 'Unknown'));
    if (ref) {
      facts.push(ref === item.headquarters ? 'This looks like a system. The headquarters waypoint is Unknown.'
        : 'Check the parent system for a matching waypoint.');
      edges.push(action('Investigate ' + ref, inspect(ref), 'Check the reference'));
    } else facts.push('No clear system link. Choose another known system to explore independently.');
    const others = [...new Set(node.source.rows.map(f => systemReference(f.headquarters)))].filter(s => s && s !== ref);
    if (others.length) edges.push(action('Other systems', local('alternatives', others, node.source),
      'From this page of factions'));
    else if (!ref) facts.push('Return to Factions and try a different page.');
  } else if (kind === 'alternatives') {
    title = label = 'Other systems';
    facts.push('Independent leads. No relationship to ' + selected.symbol + ' established.');
    for (const id of item) edges.push(action(id, inspect(id)));
  } else if (kind === 'system') {
    title = label = system.symbol;
    const hq = headquarters({faction: selected, system});
    facts.push(pretty(node.type) + ' · ' + node.waypoints.length + ' mapped waypoints');
    facts.push(hq.waypoint ? selected.symbol + ' headquarters matches ' + hq.waypoint + '.'
      : hq.evidence === 'system-only' ? selected.symbol + ' names this system. Headquarters waypoint · Unknown.'
      : 'Headquarters · Unknown. No confirmed match for ' + selected.symbol + '.');
    edges.push(action('Explore waypoints', sites(system.symbol), 'Look for marketplaces'));
  } else if (kind === 'waypoints') {
    title = 'Around ' + system.symbol;
    label = 'Waypoints';
    const known = system.waypoints;
    for (const w of [...rows].sort((a, b) => Number(marketplace(b)) - Number(marketplace(a)))) {
      const match = known.find(p => p.symbol === w.symbol);
      valid(match && ['type', 'x', 'y'].every(k => w[k] === match[k]));
      edges.push(action(w.symbol, local('waypoint', w, node),
        pretty(w.type) + (marketplace(w) ? ' · Marketplace' : '')));
    }
    if (!rows.some(marketplace)) facts.push('No confirmed marketplace on this page.');
  } else if (kind === 'waypoint') {
    title = label = item.symbol;
    facts.push(pretty(item.type) + ' · (' + item.x + ', ' + item.y + ') in ' + system.symbol,
      'Faction · ' + (item.faction ?? 'Unknown'),
      'Traits · ' + (item.traits ? item.traits.map(pretty).join(' · ') || 'None listed' : 'Unknown'));
    if (marketplace(item)) edges.push(action('Inspect marketplace',
      {kind: 'market', system: system.symbol, waypoint: item.symbol}, 'Follow a product'));
    else facts.push('No marketplace confirmed here.');
  } else if (kind === 'market') {
    title = 'Market · ' + node.symbol;
    label = 'Market';
    facts.push('Prices, quantities and transactions · Unknown. A ship must be present for quotes and recent trades. Listings alone cannot tell us stock.');
    for (const [key, role] of [['imports', 'Imports'], ['exports', 'Exports'], ['exchange', 'Exchange']]) {
      if (!node[key]?.length) facts.push(role + ' · ' + (node[key] ? 'None listed' : 'Unknown'));
      for (const good of node[key] ?? []) edges.push(action(pretty(good), local('product', {good, key}, node), role));
    }
  } else {
    valid(kind === 'product');
    const {good, key} = item;
    title = label = pretty(good);
    facts.push(node.source.symbol + (key === 'imports' ? ' seeks this product. Look for an exporter.'
      : key === 'exports' ? ' lists this export and could supply it.' : ' lists this for exchange between traders.'),
      'Stock, price and profit · Unknown.');
    const suppliers = markets.filter(m => m.reset === node.source.reset && m.system === system.symbol &&
      m.symbol !== node.source.symbol && m.exports?.includes(good));
    for (const m of suppliers) edges.push(action('Possible supplier · ' + m.symbol,
      {supplier: m, trace: node}, 'Hypothesis from an observed export · ' +
      new Date(m.at).toISOString().slice(11, 19) + ' UTC'));
    if (!suppliers.length) facts.push('Other suppliers · Unknown. No matching export seen at another visited market in this system.');
    edges.push(action('Compare another market', {back: trail.findLastIndex(n => n.kind === 'waypoints'), trace: node},
      'Keep tracing ' + pretty(good) + ' through this system.'));
  }
  if (page) {
    if (page < Math.min(pages, maxPage)) edges.push(action('Next page',
      kind === 'factions' ? {kind, page: page + 1} : sites(system.symbol, page + 1)));
    if (page === maxPage && pages > maxPage) facts.push('Exploration limit reached for this list.');
  }
  return {label, title, facts, edges, trace};
}
