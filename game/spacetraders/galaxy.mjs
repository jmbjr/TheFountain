import {systemId} from './universe.mjs';

// Only bounded reset geometry enters the map. Never retain an imported object.
export function parseIndex(data, status, now = Date.now()) {
  const invalid = () => { throw new Error('Invalid reset index'); };
  if (!data || data.format !== 1 || data.reset !== status.reset || now >= status.next ||
      !Number.isSafeInteger(data.at) || data.at < Date.parse(status.reset) || data.at > now ||
      !Array.isArray(data.stars) || !Number.isSafeInteger(data.total) || data.total < 1 ||
      data.total > 50000 || data.stars.length !== data.total ||
      (status.systems != null && status.systems !== data.total)) invalid();
  const stars = new Map();
  for (const row of data.stars) {
    if (!Array.isArray(row) || row.length !== 4) invalid();
    const [symbol,x,y,type] = row;
    if (!systemId(symbol) || stars.has(symbol) || ![x,y].every(v => Number.isSafeInteger(v) && Math.abs(v) <= 1e9) ||
        typeof type !== 'string' || !/^[A-Z0-9_]{1,64}$/.test(type)) invalid();
    stars.set(symbol,{symbol,x,y,type});
  }
  return stars;
}

export function separation(a,b) {
  const dx = b.x-a.x, dy = b.y-a.y;
  const directions = ['E','NE','N','NW','W','SW','S','SE'];
  return Math.hypot(dx,dy).toLocaleString('en-US',{maximumFractionDigits:1}) + ' gu ' +
    (dx || dy ? directions[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8] : '· same position');
}

export function extent(stars) {
  let x0=0, y0=0, x1=0, y1=0, rim=0;
  for (const {x,y} of stars.values()) {
    x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y);
    rim=Math.max(rim,Math.hypot(x,y));
  }
  return {x:(x0+x1)/2,y:(y0+y1)/2,width:Math.max(1,x1-x0),height:Math.max(1,y1-y0),rim};
}
