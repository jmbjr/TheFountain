import {retain} from './galaxy-notebook.mjs';
import {systemReference} from './universe.mjs';
import {systemMap} from './system-map.mjs';
import {galaxyView} from './galaxy-view.mjs';

// A single foreground mount owns reads. Navigation keeps the original chart
// checkpoint separate from the inspected chart and the galaxy camera.
export function explorationMap(host, options) {
  const {symbol, status, context = {}} = options;
  const prior = options.view?.reset === status.reset ? options.view : {};
  let mode = prior.mode ?? (options.startWide ? 'galaxy' : 'chart');
  let place = prior.place ?? symbol;
  let charts = new Map(prior.charts), wide = prior.wide ?? {};
  let child;
  function checkpoint() {
    if (!child) return;
    if (mode === 'galaxy') wide = child.snapshot();
    else charts.set(systemReference(place),child.snapshot());
  }
  function go(next, destination, locateShip = false) {
    checkpoint();
    child?.close();
    options.picker.discard();
    if (locateShip) {
      const id=systemReference(destination), saved=charts.get(id);
      const waypoint=saved?.chart?.waypoints.find(w=>w.symbol===destination);
      if (saved) charts.set(id,{...saved, selected:destination, cx:waypoint?.x, cy:waypoint?.y,
        zoom:Math.max(1,saved.zoom), local:false});
      if (wide.camera) wide={...wide,selected:id,trail:[...wide.trail.slice(-23),
        {camera:{...wide.camera},selected:wide.selected}],camera:undefined};
    }
    // Only a chart visit contributes its checkpoint to the galaxy. Foreground
    // remounts already have a galaxy snapshot, including any imported evidence.
    const visited=mode==='chart' && next==='galaxy' ? [[systemReference(place),charts.get(systemReference(place))]] : [];
    mode = next;
    if (destination) place = destination;
    mount(visited);
    host.querySelector('h2')?.focus({preventScroll:true});
    host.scrollIntoView({block:'start'});
  }
  function ship() {
    const target = context.ship?.place;
    if (!target) return;
    go('chart',target,true);
  }
  function mount(visited=[]) {
    if (mode === 'galaxy') {
      child = galaxyView(host,{...options,context,view:wide,place,charts:visited,enter:id=>go('chart',id),
        back:place ? ()=>go('chart',place) : null, ship:context.ship ? ship : null});
    } else {
      const id = systemReference(place);
      // Retain the origin and recent investigations only.
      if (!charts.has(id) && charts.size >= 8) {
        const oldest = [...charts.keys()].find(k=>k !== systemReference(symbol));
        charts.delete(oldest);
      }
      wide.records ??= new Map();
      const chartClient={...options.client,async read(query,reset) {
        const r=await options.client.read(query,reset);
        if (options.valid() && !document.hidden && ['waypoints','market','system'].includes(r.kind)) retain(wide.records,r);
        return r;
      }};
      child = systemMap(host,{...options,client:chartClient,context,symbol:place,view:charts.get(id),
        wider:()=>go('galaxy'),backToGalaxy:Boolean(wide.camera),
        returnShip:context.ship && id !== systemReference(context.ship.place) ? ship : null});
    }
    host.querySelector('h2')?.setAttribute('tabindex','-1');
  }
  mount();
  return {snapshot() { checkpoint(); return {reset:status.reset,mode,place,charts:new Map(charts),wide}; },
    compare(s) {
      context.ship = s;
      if (mode === 'chart' && systemReference(place) === systemReference(s.place)) child.compare(s);
      else go('chart',s.place,true);
    },
    close() { child.close(); }};
}
