// Pure report operations. The adapter supplies only explicitly registered targets.
const signature = 'TheFountain feedback v1';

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
  return {version:1,id:'report/' + crypto.randomUUID(),manifest,viewport,role:null,attachments:[],observations:[]};
}
function validate(report, catalog, approvedAssets = []) {
  fields(report, 'version id manifest viewport observations role attachments');
  requireValue(report.version === 1 && /^report\/[a-f0-9-]{36}$/.test(report.id), 'Unsupported report');
  if(report.role !== null) {
    safeWords(report.role);
    requireValue(report.role.length <= 80,'Use a shorter role');
  }
  const known = catalog.find(item => item.build === report.manifest?.build);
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
      fields(mark, 'id target reason point path shape frame attachment');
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
      if (mark.attachment !== null) referenced.add(mark.attachment);
      if (mark.target === null) safeWords(mark.reason);
      else requireValue(mark.reason === null &&
        known.edges.filter(([from, type]) => from === mark.target && type === 'instance-of').length === 1,
        'Missing or ambiguous instance');
    }
  }
  requireValue(referenced.size === included.size, 'Unreferenced attachment');
  return report;
}
function links(report) {
  const result = [...report.manifest.edges, [report.id,'observed-in',report.manifest.build],
    [report.manifest.build,'built-from','source/'+report.manifest.source]];
  for (const note of report.observations) {
    result.push([report.id, 'contains', note.id]);
    for (const mark of note.marks) {
      result.push([note.id, 'annotates', mark.id]);
      if (mark.attachment) result.push([mark.id,'illustrated-by',mark.attachment]);
      if (mark.target) result.push([mark.id, 'selects', mark.target]);
    }
  }
  return result;
}
function adjacent(edges, id, reverse = false) {
  return edges.filter(edge => edge[reverse ? 2 : 0] === id);
}
function xml(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function documentText(report) {
  const panels = [];
  let y = 36, number = 0;
  function line(value, size = 17) {
    panels.push(`<text x="18" y="${y}" font-size="${size}">${xml(value)}</text>`);
    y += size + 10;
  }
  line(signature, 25);
  line(report.id);
  if (report.role) line('Reported by ' + report.role);
  line(report.manifest.build, 15);
  line('Source ' + report.manifest.source);
  line('Definition ' + report.manifest.definition.path + ' @ ' + report.manifest.definition.blob, 12);
  line('Renderer ' + report.manifest.renderer.path + ' @ ' + report.manifest.renderer.blob, 12);
  line('Synthetic reconstruction · original board coordinates');
  for (const note of report.observations) {
    for (const row of note.words.split(/\r?\n/))
      for (const part of Array.from(row).join('').match(/.{1,64}/gu) || ['']) line(part);
    for (const mark of note.marks) {
      // Each exhibit retains its own captured frame even if the phone rotated.
      line('#' + (++number) + ' · ' + (mark.target || mark.reason) + ' · ' + mark.shape +
        ' · ' + mark.frame.join(' × ') + ' CSS px');
      const [w,h] = mark.frame, scale = Math.min(720/w,220/h);
      const points = mark.path.map(([x,v]) => [18+x*w*scale,y+v*h*scale]);
      const [x,v] = points[0], [a,b] = points.at(-1);
      panels.push(`<rect x="18" y="${y}" width="${w*scale}" height="${h*scale}" fill="#cfe4de"/>`);
      let path = points;
      if (mark.shape === 'box') path = [[x,v],[a,v],[a,b],[x,b],[x,v]];
      if (mark.shape === 'arrow') {
        const angle = Math.atan2(b-v,a-x);
        path = [[x,v],[a,b],[a-12*Math.cos(angle-.5),b-12*Math.sin(angle-.5)],[a,b],
          [a-12*Math.cos(angle+.5),b-12*Math.sin(angle+.5)]];
      }
      panels.push(`<polyline points="${path.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#98380c" stroke-width="3"/>`,
        `<circle cx="${x}" cy="${v}" r="5" fill="#98380c"/>`);
      y += h*scale+26;
      if (mark.attachment) line('Approved visual · ' + mark.attachment, 13);
    }
  }
  line('Declared engineering links',22);
  for (const edge of links(report)) line(edge.join(' → '),13);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="${Math.ceil(y)}" viewBox="0 0 840 ${Math.ceil(y)}">` +
    '<title>Feedback document</title><metadata>' + xml(JSON.stringify(report,null,2)) +
    '</metadata><rect width="100%" height="100%" fill="white"/><g font-family="sans-serif">' +
    panels.join('\n') + '</g></svg>\n';
}
function reopen(text, catalog, approvedAssets = []) {
  requireValue(new TextEncoder().encode(text).length <= 1000000, 'File exceeds size limit');
  // Extract only the canonical inert metadata field; never mount or load imported SVG.
  const match = /^<svg [^>]+><title>Feedback document<\/title><metadata>([^<]*)<\/metadata>/.exec(text);
  requireValue(match, 'Invalid document');
  const json = match[1].replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
  const report = validate(JSON.parse(json), catalog, approvedAssets);
  requireValue(documentText(report) === text, 'Preview differs from data');
  return report;
}
