// Repeatable synthetic geometry. Keep a quiet patch around the fleet to make
// the nearest-neighbor, gate and unknown-connection assertions independent.
export function syntheticIndex(reset, at, total = 7048) {
  const stars = [['X1-ARC',-125,60,'RED_STAR'],['X1-NEAR',-123,61,'BLUE_STAR'],
    ['X1-AWAY',900,-1100,'NEUTRON_STAR']];
  let seed=242;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/2**32;};
  while (stars.length<total) {
    const x=Math.floor(random()*4000)-2000, y=Math.floor(random()*4000)-2000;
    if (Math.hypot(x+125,y-60)>30) stars.push(['X1-S'+stars.length,x,y,'ORANGE_STAR']);
  }
  return {format:1,reset,at,total,stars};
}
export function addNeighbor(routes) {
  const system='X1-NEAR', waypoint=system+'-A';
  const point={symbol:waypoint,systemSymbol:system,type:'JUMP_GATE',x:1,y:2,traits:[],isUnderConstruction:true};
  routes.set('systems/'+system,{data:{symbol:system,type:'BLUE_STAR',x:-123,y:61,waypoints:[point]}});
  routes.set('systems/'+system+'/waypoints?page=1&limit=20',{data:[point],meta:{page:1,limit:20,total:1}});
  routes.set('systems/'+system+'/waypoints/'+waypoint+'/jump-gate',{data:{symbol:waypoint,connections:['X1-AWAY-G']}});
}
