// Pure report operations. The adapter supplies only explicitly registered targets.
const signature = 'TheFountain feedback v2';

const idPattern = /^[a-z0-9/-]{1,100}$/;
function requireValue(ok, message) {
  if (!ok) throw new Error(message);
}
function fields(value, keys) {
  requireValue(value && typeof value === 'object' &&
    Object.keys(value).sort().join('|') === keys.split(' ').sort().join('|'), 'Unexpected fields');
}
function safeWords(value) {
  requireValue(typeof value === 'string' && value.trim() && value.length <= 2000 &&
    !/[\u0000-\u0008\u000b-\u001f]|authorization\s*:|bearer\s+\S|gh[pousr]_|github_pat_|eyJ[\w-]+\.[\w-]+\.|password\s*[:=]/i.test(value) &&
    !/[\u202a-\u202e\u2066-\u2069]/.test(value), 'Remove sensitive or invalid text before saving');
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  return value;
}
function startReport(surface, manifest, viewport) {
  requireValue(surface === 'synthetic', 'Capture blocked on this surface');
  return {version:2,predecessor:null,revision:pendingRevision,id:'report/' + crypto.randomUUID(),manifest,viewport,role:null,attachments:[],observations:[]};
}
function validate(report, catalog, approvedAssets = []) {
  fields(report, 'version id manifest viewport observations role attachments revision predecessor');
  requireValue(report.version === 2 && /^report\/[a-f0-9-]{36}$/.test(report.id), 'Unsupported report');
  requireValue(revisionPattern.test(report.revision) &&
    (report.predecessor === null || revisionPattern.test(report.predecessor)), 'Invalid report revision');
  if(report.role !== null) {
    safeWords(report.role);
    requireValue(report.role.length <= 80,'Use a shorter role');
  }
  const matches = catalog.filter(item => item.build === report.manifest?.build);
  requireValue(matches.length === 1, 'Unavailable or ambiguous build');
  const known = matches[0];
  requireValue(known && JSON.stringify(canonical(known)) === JSON.stringify(canonical(report.manifest)), 'Unavailable or altered build');
  requireValue(Array.isArray(report.viewport) && report.viewport.length === 2 &&
    report.viewport.every(x => Number.isInteger(x) && x > 0 && x < 20000), 'Invalid viewport');
  requireValue(Array.isArray(report.attachments) && report.attachments.length <= 32,'Invalid attachments');
  const included = new Set();
  for (const asset of report.attachments) {
    const approved = approvedAssets.find(a => a.id === asset?.id);
    requireValue(approved && !included.has(asset.id) &&
      JSON.stringify(canonical(approved)) === JSON.stringify(canonical(asset)), 'Unapproved attachment');
    included.add(asset.id);
  }
  const referenced = new Set();
  const ids = new Set([report.id]);
  const claim = id => {
    requireValue(typeof id === 'string' && idPattern.test(id) && !ids.has(id), 'Ambiguous identity');
    ids.add(id);
  };
  requireValue(Array.isArray(report.observations) && report.observations.length > 0 &&
    report.observations.length <= 100, 'Add an observation');
  for (const observation of report.observations) {
    fields(observation, 'id words marks');
    claim(observation.id);
    safeWords(observation.words);
    requireValue(Array.isArray(observation.marks) && observation.marks.length > 0 &&
      observation.marks.length <= 100, 'Select a target');
    for (const mark of observation.marks) {
      fields(mark, 'id target reason point path shape frame attachment context');
      claim(mark.id);
      requireValue(Array.isArray(mark.point) && mark.point.length === 2 &&
        mark.point.every(x => Number.isFinite(x) && x >= 0 && x <= 1), 'Invalid region');
      requireValue(['pin','arrow','box','freehand'].includes(mark.shape) &&
        Array.isArray(mark.path) && mark.path.length >= 1 && mark.path.length <= 256 &&
        mark.path.every(p => Array.isArray(p) && p.length === 2 &&
          p.every(v => Number.isFinite(v) && v >= 0 && v <= 1)) &&
        JSON.stringify(mark.point) === JSON.stringify(mark.path[0]), 'Invalid annotation');
      requireValue(Array.isArray(mark.frame) && mark.frame.length === 2 &&
        mark.frame.every(x => Number.isFinite(x) && x > 0 && x < 20000), 'Invalid capture frame');
      requireValue(mark.attachment === null || included.has(mark.attachment),
        'Unapproved attachment');
      validateContext(mark,known);
      if (mark.attachment !== null) referenced.add(mark.attachment);
      if (mark.target === null) safeWords(mark.reason);
      else requireValue(mark.reason === null &&
        known.edges.filter(([from, type]) => from === mark.target && type === 'instance-of').length === 1,
        'Missing or ambiguous instance');
    }
  }
  requireValue(referenced.size === included.size, 'Unreferenced attachment');
  reportIndex(report);
  return report;
}
function reportEdges(report) {
  const result = [[report.id,'has-revision',report.revision], [report.revision,'observed-in',report.manifest.build],
    [report.manifest.build,'built-from','source/'+report.manifest.source]];
  if(report.predecessor) result.push([report.revision,'supersedes',report.predecessor]);
  for (const note of report.observations) {
    result.push([report.revision, 'contains', note.id]);
    for (const mark of note.marks) {
      result.push([note.id, 'annotates', mark.id]);
      if (mark.attachment) result.push([mark.id,'illustrated-by',mark.attachment]);
      if (mark.target) result.push([mark.id, 'selects', mark.target]);
    }
  }
  return result;
}
function links(report) { return [...report.manifest.edges,...reportEdges(report)]; }
function adjacent(edges, id, reverse = false) {
  return edges.filter(edge => edge[reverse ? 2 : 0] === id);
}
function xml(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function validateContext(mark, manifest) {
  if(mark.context === null) return;
  requireValue(Array.isArray(mark.context) && mark.context.length === manifest.presentation.length,
    'Invalid synthetic reconstruction');
  for (const [i,control] of mark.context.entries()) {
    fields(control,'target box');
    requireValue(control.target === manifest.presentation[i].target && Array.isArray(control.box) &&
      control.box.length===4 && control.box.every(n=>Number.isFinite(n) && n>=0 && n<=1),
      'Unapproved reconstruction geometry');
    const [x,y,w,h]=control.box;
    if(control.target===mark.target) {
      const [px,py]=mark.point;
      requireValue(px>=x-1e-6 && px<=x+w+1e-6 && py>=y-1e-6 && py<=y+h+1e-6,
        'Selected point outside registered control');
    }
    requireValue(w>0 && h>0 && x+w<=1.000001 && y+h<=1.000001,'Control outside frame');
  }
}
function documentText(report) {
  const panels = [];
  let y = 36, number = 0;
  function line(value, size = 17) {
    // Fixed columns and explicit advances keep rendering independent of the viewer font.
    const advance=size*.65, columns=Math.floor(796/advance);
    for(const paragraph of String(value).split(/\r?\n/)){
      const characters=Array.from(paragraph);
      for(let i=0;i<Math.max(1,characters.length);i+=columns){
        const row=characters.slice(i,i+columns).join('');
        panels.push(`<text x="20" y="${y}" font-size="${size}" textLength="${Array.from(row).length*advance}" lengthAdjust="spacingAndGlyphs">${xml(row)}</text>`);
        y+=size+8;
      }
    }
  }
  line(signature, 25);
  line(report.id);
  line(report.revision,14);
  if(report.predecessor)line('Previous '+report.predecessor,14);
  if (report.role) line('Reported by ' + report.role);
  line(report.manifest.build, 15);
  line('Source ' + report.manifest.source);
  line('Definition ' + report.manifest.definition.path + ' @ ' + report.manifest.definition.blob, 12);
  line('Renderer ' + report.manifest.renderer.path + ' @ ' + report.manifest.renderer.blob, 12);
  line('Synthetic reconstruction · original board coordinates');
  for (const [i,note] of report.observations.entries()) {
    line('Observation '+(i+1),21);
    for (const row of note.words.split(/\r?\n/))
      for (const part of Array.from(row).join('').match(/.{1,64}/gu) || ['']) line(part);
    for (const mark of note.marks) {
      // Each exhibit retains its own captured frame even if the phone rotated.
      line('#' + (++number) + ' · ' + (mark.target || mark.reason) + ' · ' + mark.shape +
        ' · ' + mark.frame.join(' × ') + ' CSS px');
      line(mark.context ? 'Synthetic reconstruction · registered controls' : 'Geometry only · original controls and labels unavailable',14);
      const [w,h] = mark.frame, scale = Math.min(780/w,330/h);
      const points = mark.path.map(([x,v]) => [18+x*w*scale,y+v*h*scale]);
      const [x,v] = points[0], [a,b] = points.at(-1);
      panels.push(`<rect x="18" y="${y}" width="${w*scale}" height="${h*scale}" fill="#cfe4de"/>`);
      for(const [i,control] of (mark.context || []).entries()){
        const [left,top,width,height]=control.box;
        const cx=18+left*w*scale, cy=y+top*h*scale, cw=width*w*scale, ch=height*h*scale;
        const label=report.manifest.presentation[i].label;
        panels.push(`<rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="5" fill="white" stroke="#476862"/>`,
          `<text x="${cx+cw/2}" y="${cy+ch/2}" dominant-baseline="middle" text-anchor="middle" font-size="${Math.min(16*scale,ch*.5)}" textLength="${cw*.77}" lengthAdjust="spacingAndGlyphs">${xml(label)}</text>`);
      }
      let path = points;
      if (mark.shape === 'box') path = [[x,v],[a,v],[a,b],[x,b],[x,v]];
      if (mark.shape === 'arrow') {
        const angle = Math.atan2(b-v,a-x);
        path = [[x,v],[a,b],[a-12*Math.cos(angle-.5),b-12*Math.sin(angle-.5)],[a,b],
          [a-12*Math.cos(angle+.5),b-12*Math.sin(angle+.5)]];
      }
      panels.push(`<polyline points="${path.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#98380c" stroke-width="3"/>`,
        `<circle cx="${x}" cy="${v}" r="5" fill="#98380c"/>`);
      const badgeX=Math.max(34,Math.min(18+w*scale-18,x+25));
      const badgeY=Math.max(y+15,Math.min(y+h*scale-15,v-25));
      panels.push(`<path d="M${x} ${v} L${badgeX} ${badgeY}" stroke="#98380c" fill="none"/>`,
        `<rect x="${badgeX-15}" y="${badgeY-11}" width="30" height="22" rx="7" fill="#873408"/>`,
        `<text x="${badgeX}" y="${badgeY+5}" fill="white" font-size="14" text-anchor="middle">${number}</text>`);
      y += h*scale+26;
      if (mark.attachment) line('Approved visual · ' + mark.attachment, 13);
    }
  }
  line('Declared engineering links',22);
  for (const edge of links(report)) line(edge.join(' → '),13);
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:block;max-width:840px;width:100%;height:auto" width="840" height="${Math.ceil(y)}" viewBox="0 0 840 ${Math.ceil(y)}">` +
    '<title>Feedback document</title><metadata>' + xml(JSON.stringify(canonical(report),null,2)) +
    '</metadata><rect width="100%" height="100%" fill="white"/><g font-family="sans-serif">' +
    panels.join('\n') + '</g></svg>\n';
}
async function reopen(text, catalog, approvedAssets = []) {
  requireValue(new TextEncoder().encode(text).length <= 1000000, 'File exceeds size limit');
  // Extract only the canonical inert metadata field; never mount or load imported SVG.
  const match = /^<svg [^>]+><title>Feedback document<\/title><metadata>([^<]*)<\/metadata>/.exec(text);
  requireValue(match, 'Invalid document');
  const json = match[1].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
  const data=JSON.parse(json);
  requireValue(data.version === 2,'Earlier candidate or unknown version. Keep the original standalone SVG.');
  const report = validate(data, catalog, approvedAssets);
  requireValue(report.revision === await digestRevision(report),'Revision digest mismatch');
  requireValue(documentText(report) === text, 'Preview differs from data');
  return report;
}

const revisionPattern=/^revision\/[a-f0-9]{64}$/;
const pendingRevision='revision/'+'0'.repeat(64);
const byteLimit=1000000;
const utf8 = new TextEncoder();
function measured(report) {
  const bytes=utf8.encode(documentText(report)).length;
  requireValue(bytes<=byteLimit, 'Draft would use '+bytes+' of '+byteLimit+' bytes. Shorten the note, undo a mark or discard pending edits.');
  return bytes;
}
async function digestRevision(report) {
  const bytes=utf8.encode(documentText({...report,revision:pendingRevision}));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return 'revision/'+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
function prepareRevision(content, previous) {
  const result={...content,revision:pendingRevision,predecessor:previous?.predecessor ?? null};
  if(previous) {
    const unchanged=JSON.stringify(canonical({...result,revision:previous.revision}))===JSON.stringify(canonical(previous));
    if(unchanged) return previous;
    result.predecessor=previous.revision;
  }
  return result;
}

async function resolvePredecessor(child, archives){
  if(child.predecessor===null) return {state:'root'};
  const matches=archives.filter(r=>r.revision===child.predecessor);
  if(!matches.length)return {state:'unavailable',revision:child.predecessor};
  requireValue(matches.length===1 && matches[0].id===child.id &&
    await digestRevision(matches[0])===child.predecessor,'Incompatible or ambiguous predecessor');
  return {state:'resolved',report:matches[0]};
}
