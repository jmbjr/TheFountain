// Verify the downloaded graph against the producer's checkout bytes. Keep
// assertions opaque so even failing isolated probes never print report data.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {links,adjacent} from '../framework/feedback/v2/graph.js';

export function verifySelection(report,note,instance,control,producer) {
  const check=ok=>{if (!ok) throw Error('Incorrect feedback graph path');};
  const path='game/spacetraders/'+producer+'.mjs', bytes=readFileSync(path);
  const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  check(report.evidence.sources.some(s=>s.path===path && s.blob===blob));
  const graph=links(report), binding='binding/'+producer;
  const edge=(from,kind,to)=>{
    const matches=adjacent(graph,from).filter(e=>e[1]===kind);
    check(matches.length===1 && matches[0][2]===to);
    check(adjacent(graph,to,true).some(e=>e[0]===from && e[1]===kind));
  };
  // These single-mark observations select controls with one producer each.
  edge(note.id,'annotates',note.marks[0].id);
  edge(note.marks[0].id,'selects',instance);
  edge(instance,'instance-of',control);
  edge(control,'implemented-by',binding);
  edge(binding,'implemented-in','blob/'+blob);
  edge(binding,'built-from','source/'+report.manifest.source);
}
