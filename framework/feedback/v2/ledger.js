import {fields, requireValue, reportIndex, declare, safeWords, relations, checkEdge} from './graph.js';
// The ledger's external report and manifest nodes resolve only in the named revision.
function validateLedger(ledger,report,builds) {
  fields(ledger,'version report revision build nodes records');
  requireValue(ledger.version===2 && ledger.report===report.id && ledger.revision===report.revision &&
    ledger.build===report.manifest.build,'Ledger belongs to a different report revision');
  const index=reportIndex(report);
  for(const build of builds) if(build.build!==report.manifest.build) declare(index,build.build,'build');
  const allowed=new Set(['role','triage','issue','change','verification','verdict','semantic']);
  for(const node of ledger.nodes){
    fields(node,'id type');
    requireValue(allowed.has(node.type),'Unsupported ledger entity');
    declare(index,node.id,node.type);
  }
  for(const entry of ledger.records){
    fields(entry,'id from kind to owner reason state');
    declare(index,entry.id,'entry');
    safeWords(entry.reason);
    requireValue(index.get(entry.owner)==='role' &&
      ['declared','demonstrated','missing','unresolved','inapplicable','unsupported'].includes(entry.state),
      'Invalid engineering attribution');
    if(entry.to===null) {
      requireValue(['missing','unresolved','inapplicable','unsupported'].includes(entry.state) &&
        Object.hasOwn(relations.ledger,entry.kind) && index.get(entry.from)===relations.ledger[entry.kind][0],
        'Invalid unresolved relationship');
    } else checkEdge(index,relations.ledger,entry.from,entry.kind,entry.to);
  }
  return ledger;
}
function exampleLedger(report, builds) {
  const records=[];
  const nodes=[['role','synthetic-reviewer'],['triage','layout'],['issue','example'],
    ['change','reorder'],['verification','reopen'],['verdict','pending']]
    .map(([type,key])=>({type,id:type+'/'+key}));
  function record(from,kind,to,state,reason){
    records.push({id:'entry/'+(records.length+1),from,kind,to,state,reason,owner:'role/synthetic-reviewer'});
  }
  record(report.observations[0].id,'interpreted-as','triage/layout','declared','Illustrative interpretation');
  record('triage/layout','tracked-by','issue/example','declared','Synthetic work item');
  record('control/advance','dodge-semantic',null,'inapplicable','Presentation-only fixture');
  if(report.manifest.build===builds[0].build){
    record('issue/example','addressed-by','change/reorder','declared','Rename and reverse slots');
    record('change/reorder','delivered-in',builds[1].build,'declared','Second fixture build');
    record('change/reorder','verified-by','verification/reopen','declared','Synthetic test case');
    record('verification/reopen','human-verdict','verdict/pending','unresolved','Awaiting human review');
  }
  return validateLedger({version:2,report:report.id,revision:report.revision,build:report.manifest.build,nodes,records},report,builds);
}

export {validateLedger};
