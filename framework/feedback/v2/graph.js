import rules from './relations.json' with {type:'json'};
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
// The scene profile materializes repeated objects under trusted control declarations.
function occurrences(report) {
  if (report.version !== 3) return [];
  const owners=new Map();
  for (const note of report.observations) for (const {target, control} of note.marks) {
    if (!target) continue;
    requireValue(!owners.has(target) || owners.get(target)===control,'Conflicting instance');
    owners.set(target,control);
  }
  return [...owners].map(([id,control])=>[id,'instance-of',control]);
}
function links(report) { return [...report.manifest.edges,...occurrences(report),...reportEdges(report)]; }
function adjacent(edges, id, reverse = false) {
  return edges.filter(edge => edge[reverse ? 2 : 0] === id);
}
// IDs are lookup keys inside one composed snapshot. Entity declarations own types.
const relations = rules;
function declare(index, id, type) {
  requireValue(typeof id === 'string' && idPattern.test(id) &&
    id.startsWith(type + '/') && id.length>type.length+1 && !index.has(id), 'Duplicate or incompatible ' + type + ' identity');
  index.set(id,type);
}
function checkEdge(index, rules, from, kind, to) {
  const types = Object.hasOwn(rules,kind) && rules[kind];
  requireValue(types && index.get(from) === types[0] && index.get(to) === types[1],
    'Dangling or incompatible relationship: ' + kind);
}
function manifestIndex(manifest) {
  requireValue(manifest.version === 2, 'Unsupported manifest');
  const index = new Map(), edges = new Set(), owners = new Set();
  const types = new Set(Object.values(relations.manifest).flat());
  for (const node of manifest.nodes) {
    fields(node,'id type');
    requireValue(types.has(node.type),'Unknown manifest type');
    declare(index,node.id,node.type);
  }
  for (const edge of manifest.edges) {
    requireValue(Array.isArray(edge) && edge.length === 3,'Invalid binding');
    checkEdge(index,relations.manifest,...edge);
    const key=JSON.stringify(edge);
    requireValue(!edges.has(key),'Duplicate binding');
    edges.add(key);
    if(edge[1]==='instance-of'){
      requireValue(!owners.has(edge[0]),'Ambiguous instance binding');
      owners.add(edge[0]);
    }
  }
  const displayed=new Set();
  for(const {target,label} of manifest.presentation){
    requireValue(index.get(target)==='instance' && !displayed.has(target) &&
      typeof label==='string' && label.length>0 && label.length<=120,'Invalid presentation binding');
    displayed.add(target);
  }
  for(const [id,type] of index) if(type==='instance') requireValue(owners.has(id),'Missing instance binding');
  requireValue(index.get('source/'+manifest.source)==='source' &&
    [manifest.renderer,manifest.definition].every(ref=>index.get('blob/'+ref.blob)==='blob'),
    'Missing source declaration');
  declare(index,manifest.build,'build');
  return index;
}
function reportIndex(report) {
  const index=manifestIndex(report.manifest);
  for (const edge of occurrences(report)) {
    declare(index,edge[0],'instance');
    checkEdge(index,relations.manifest,...edge);
  }
  declare(index,report.id,'report');
  declare(index,report.revision,'revision');
  if(report.predecessor) declare(index,report.predecessor,'revision');
  for(const asset of report.attachments) declare(index,asset.id,'attachment');
  for(const note of report.observations) {
    declare(index,note.id,'observation');
    for(const mark of note.marks) declare(index,mark.id,'mark');
  }
  for(const edge of reportEdges(report)) checkEdge(index,relations.report,...edge);
  return index;
}

export {idPattern, requireValue, fields, safeWords, canonical, reportEdges, links, adjacent, reportIndex, manifestIndex, relations, declare, checkEdge};
