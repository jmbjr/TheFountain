// IDs are lookup keys inside one composed snapshot. Entity declarations own types.
const relations = /* RELATIONS */;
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
