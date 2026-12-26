// Synthetic. No live requests or recorded player data.
export const epoch = Date.parse('2030-01-01T12:00:00Z');
export const status = {version: 'v2.3.0', resetDate: '2030-01-01',
  serverResets: {next: '2030-01-08T12:00:00Z'}};
export const factions = {
  data: [
    {symbol: 'LIGHT', name: 'Light Keepers', headquarters: 'Q1-LAMP'},
    {symbol: 'DARK', name: 'Dark Sky', headquarters: 'Q1-LAMP-B'},
    {symbol: 'MIST', name: 'Mist Walkers'}
  ], meta: {page: 1, total: 3, limit: 10}
};
const site = (id, market) => ({
  symbol: 'Q1-LAMP-' + id, type: 'PLANET', systemSymbol: 'Q1-LAMP', x: -4, y: 7,
  traits: [{symbol: market ? 'MARKETPLACE' : 'UNCHARTED'}]
});
export const waypoints = {
  data: [site('A', true), site('B', true), site('C', false)],
  meta: {page: 1, total: 3, limit: 20}
};
export const system = {data: {symbol: 'Q1-LAMP', type: 'RED_STAR',
  waypoints: waypoints.data.map(({symbol, type, x, y}) => ({symbol, type, x, y}))}};
export const buyer = {data: {symbol: 'Q1-LAMP-A', imports: [{symbol: 'FOOD'}], exchange: [{symbol: 'FUEL'}]}};
export const seller = {data: {symbol: 'Q1-LAMP-B', exports: [{symbol: 'FOOD'}], imports: [], exchange: []}};
export const routes = new Map([
  ['', status], ['factions?page=1&limit=10', factions], ['systems/Q1-LAMP', system],
  ['systems/Q1-LAMP/waypoints?page=1&limit=20', waypoints],
  ['systems/Q1-LAMP/waypoints/Q1-LAMP-A/market', buyer],
  ['systems/Q1-LAMP/waypoints/Q1-LAMP-B/market', seller]
]);

// One full page separates the buyer on page one from the supplier on page two.
export function splitMarkets() {
  const pages = new Map(routes);
  const first = [site('A', true), site('C', false),
    ...Array.from({length: 18}, (_, i) => site('N' + i, false))];
  const second = [site('B', true)];
  const summary = [...first, ...second].map(({symbol, type, x, y}) => ({symbol, type, x, y}));
  pages.set('systems/Q1-LAMP', {data: {...system.data, waypoints: summary}});
  for (const [i, data] of [first, second].entries()) {
    const page = i + 1;
    pages.set('systems/Q1-LAMP/waypoints?page=' + page + '&limit=20',
      {data, meta: {page, total: summary.length, limit: 20}});
  }
  return pages;
}

// Fictional home and faction HQ deliberately occupy different systems.
export function orientationRoutes() {
  const system = 'X1-ARC';
  const site = (suffix, type, x, y, traits, extra = {}) => ({
    systemSymbol:system, symbol:system+'-'+suffix, type, x, y, traits:traits.map(symbol=>({symbol})), ...extra
  });
  const data = [
    site('A','PLANET',3,4,['MARKETPLACE'],{orbitals:[{symbol:'X1-ARC-M'}]}),
    site('M','MOON',3,4,['SHIPYARD'],{orbits:'X1-ARC-A'}),
    site('B','ORBITAL_STATION',6,8,['MARKETPLACE']),
    site('E','ASTEROID',-3,-4,['MARKETPLACE','COMMON_METAL_DEPOSITS'])
  ];
  const result = new Map([
    ['systems/'+system,{data:{symbol:system,type:'RED_STAR',x:-125,y:60,waypoints:data}}],
    ['systems/'+system+'/waypoints?page=1&limit=20',{data, meta:{total:data.length,page:1,limit:20}}],
    ['factions?page=1&limit=10',{data:[{symbol:'COSMIC',headquarters:'X1-AWAY'}],meta:{page:1,total:1,limit:10}}]
  ]);
  for (const [i,key] of [[0,'imports'],[2,'exports'],[3,'exchange']]) {
    result.set('systems/'+system+'/waypoints/'+data[i].symbol+'/market',
      {data:{symbol:data[i].symbol,imports:[],exports:[],exchange:[],[key]:[{symbol:'IRON_ORE'}]}});
  }
  return result;
}
