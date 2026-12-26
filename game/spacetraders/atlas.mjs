// Map coordinates always belong to a single system. A route endpoint is not a ship position.
export function distance(ship, points, target) {
  const origin = !ship?.route && points.find(p => p.symbol === ship?.place);
  return origin ? Math.hypot(origin.x - target.x, origin.y - target.y) : null;
}

export function groups(points) {
  const buckets = new Map();
  for (const p of points) {
    const key = p.x + ',' + p.y;
    if (!buckets.has(key)) buckets.set(key, {x: p.x, y: p.y, members: []});
    buckets.get(key).members.push(p);
  }
  return [...buckets.values()];
}

// Join a page atomically. A changed membership or changed coordinate needs a new system read.
export function joinPage(system, details, page) {
  if (page.system !== system.symbol || page.reset !== system.reset ||
      page.total !== system.waypoints.length) throw new Error('System changed');
  const byId = new Map(system.waypoints.map(w => [w.symbol, w]));
  for (const w of page.rows) {
    const known = byId.get(w.symbol);
    if (!known || details.has(w.symbol) || ['x', 'y', 'type'].some(k => w[k] !== known[k]))
      throw new Error('System changed');
  }
  for (const row of page.rows) details.set(row.symbol, {...row, at: page.at});
}

export function roles(site, market, good) {
  const labels = [];
  if (market?.exports?.includes(good)) labels.push('Possible source · export');
  if (market?.exchange?.includes(good)) labels.push('Possible source · exchange');
  if (market?.imports?.includes(good)) labels.push('Importer · demand');
  if (good === 'IRON_ORE' && site.traits?.includes('COMMON_METAL_DEPOSITS'))
    labels.push(site.traits.includes('STRIPPED')
      ? 'Depleted site · stripped common metals' : 'Possible mining site · common metals');
  return labels;
}

export function markers(symbol, context) {
  const labels = [];
  for (const s of context.ships ?? []) {
    if (s.route || s.place !== symbol) continue;
    labels.push((s.id === context.ship?.id ? 'Selected ship ' : 'Ship ') + s.id);
  }
  if (symbol === context.home) labels.push('Personal HQ');
  if (symbol === context.factionHQ) labels.push('Faction HQ');
  if (context.targets?.includes(symbol)) labels.push('Delivery target');
  return labels;
}
