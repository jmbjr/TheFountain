// Synthetic observations only. Dates follow the start of this fictional shift.
export function sample(shift, empty = false) {
  const stamp = minutes => new Date(shift + minutes * 60_000).toISOString();
  const port = 'X1-ARC-A', mine = 'X1-ARC-B';
  const item = (symbol, units) => ({symbol, units});
  const ship = (symbol, status, waypointSymbol, fuel, capacity, inventory, mounts) => ({
    symbol, nav: {systemSymbol: 'X1-ARC', waypointSymbol, status,
      route: status === 'IN_TRANSIT' ? {origin: {symbol: port}, destination: {symbol: mine},
        arrival: stamp(7)} : null},
    fuel: {current: fuel, capacity: 60},
    cargo: {capacity, units: inventory?.reduce((n, i) => n + i.units, 0), inventory},
    cooldown: {remainingSeconds: mounts.length ? 90 : 0},
    mounts: mounts.map(symbol => ({symbol})),
    modules: [{symbol: 'MODULE_CARGO_HOLD_I'}],
    frame: {symbol: 'FRAME_LIGHT_FREIGHTER'}, engine: {symbol: 'ENGINE_ION_DRIVE_I'}
  });
  const contract = (id, tradeSymbol, destinationSymbol, unitsRequired, unitsFulfilled, minutes) => ({
    id, factionSymbol: 'COSMIC', accepted: true, fulfilled: false,
    terms: {deadline: stamp(minutes), deliver: [{tradeSymbol, destinationSymbol, unitsRequired, unitsFulfilled}]}
  });
  return {
    status: {version: 'v2.3.0', resetDate: stamp(0).slice(0, 10), serverResets: {next: stamp(1440)}},
    agent: {symbol: empty ? 'DUSK' : 'DAWN', startingFaction: 'COSMIC', headquarters: port, shipCount: empty ? 0 : 4, credits: empty ? 0 : 42500},
    ships: empty ? [] : [
      ship('DAWN-1', 'DOCKED', port, 23, 40, [item('IRON_ORE', 18), item('FOOD', 4)], []),
      ship('DAWN-2', 'DOCKED', mine, 0, 20, [item('IRON_ORE', 6), item('FOOD', 10)], ['MOUNT_MINING_LASER_I']),
      ship('DAWN-3', 'IN_TRANSIT', mine, 12, 30, [item('FOOD', 10)], []),
      ship('DAWN-4', 'DOCKED', port, 38, 50, null, [])
    ],
    contracts: empty ? [] : [
      contract('FORGE', 'IRON_ORE', port, 30, 12, 45),
      contract('RELIEF', 'FOOD', mine, 16, 6, 20),
      contract('RESERVE', 'IRON_ORE', mine, 8, 8, 10)
    ]
  };
}
