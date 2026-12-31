// Scene profile. Only the application knows which visible facts are public.
import {requireValue, canonical, links, adjacent} from './graph.js';
import {validate, xml, reopen, pendingRevision, byteLimit, measured, digestRevision, prepareRevision} from './report.js';

function drawing(scene, marks, profile, first) {
  const [w,h]=scene.frame;
  let svg=profile.draw(scene);
  for (const [i,m] of marks.entries()) {
    let points=m.path.map(([x,y])=>[x*w,y*h]);
    const [x,y]=points[0], [a,b]=points.at(-1);
    if (m.shape==='box') points=[[x,y],[x,b],[a,b],[a,y],[x,y]];
    if (m.shape==='arrow') {
      const angle=Math.atan2(b-y,a-x);
      points=[[x,y],[a,b],[a-14*Math.cos(angle-.5),b-14*Math.sin(angle-.5)],[a,b],
        [a-14*Math.cos(angle+.5),b-14*Math.sin(angle+.5)]];
    }
    const [u,v]=m.shape==='arrow'?[a,b]:[x,y];
    const cx=Math.max(17,Math.min(w-17,u+26)),cy=Math.max(17,Math.min(h-17,v-25));
    svg+='<g stroke="#ff9966" stroke-width="3" fill="none"><polyline points="'+points.join(' ')+'"/>'+
      '<circle cx="'+u+'" cy="'+v+'" r="6"/><path d="M'+u+' '+v+' L'+cx+' '+cy+'"/></g>'+
      '<circle cx="'+cx+'" cy="'+cy+'" r="15" fill="#ff9966"/><text x="'+cx+'" y="'+(cy+5)+
      '" fill="#101923" text-anchor="middle" font-size="14">'+(first+i)+'</text>';
  }
  return svg;
}

export function sceneProfile(adapter) {
  function render(report) {
    const parts=[];
    let y=34, number=1;
    function line(value,size=16,color='#173248') {
      const width=Math.floor(780/(size*.69));
      for (const row of value.split(/\r?\n/)) {
        const chars=Array.from(row);
        for (let i=0;i<Math.max(1,chars.length);i+=width) {
          const run=chars.slice(i,i+width);
          parts.push('<text x="30" y="'+y+'" font-size="'+size+'" fill="'+color+'" textLength="'+
            (run.length*size*.61)+'" lengthAdjust="spacingAndGlyphs">'+xml(run.join(''))+'</text>');
          y+=size+8;
        }
      }
    }
    line(adapter.title,24);
    line('Reconstruction · visible registered elements only · no screenshots',15);
    line(adapter.disclosure,14);
    for (const [i,note] of report.observations.entries()) {
      y+=18;
      line('Observation '+(i+1),16,'#006658');
      line(note.words,21);
      const [w,h]=note.scene.frame, scale=Math.min(780/w,680/h);
      line(w+' × '+h+' CSS px · '+adapter.caption(note.scene),14);
      parts.push('<svg x="30" y="'+y+'" width="'+w*scale+'" height="'+h*scale+'" viewBox="0 0 '+w+' '+h+'">'+
        drawing(note.scene,note.marks,adapter,number)+'</svg>');
      y+=h*scale+22;
      if (!note.marks.length) line('General observation · no target',14);
      for (const mark of note.marks) line('#'+(number++)+'  '+adapter.describe(mark,note.scene)+' · '+mark.shape,15);
    }
    y+=18;
    line('Engineering references · declared bindings',20);
    line(report.manifest.product+' · '+report.manifest.repository);
    line('Source '+report.manifest.source);
    line(report.manifest.build);
    line(report.id);
    line(report.revision,15);
    if (report.predecessor) line('Previous '+report.predecessor,14);
    line(adapter.mapping,14);
    // Include readable paths for selected bindings, and the full typed graph in metadata.
    for (const path of adapter.paths) line(path,14);
    for (const [i,note] of report.observations.entries()) {
      line('Observation '+(i+1)+' · '+note.id,14);
      for (const control of new Set(note.marks.map(m=>m.control).filter(Boolean))) {
        for (const edge of adjacent(report.manifest.edges,control)) line(edge.join(' → '),13);
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="840" height="'+Math.ceil(y)+'" viewBox="0 0 840 '+Math.ceil(y)+'">'+
      '<title>Feedback document</title><metadata>'+xml(JSON.stringify(canonical(report)))+
      '</metadata><rect width="100%" height="100%" fill="#f8fafc"/><g font-family="monospace">'+parts.join('\n')+'</g></svg>\n';
  }
  function validateMark(m,scene) {
    const hit=adapter.hit(scene,m.shape==='arrow'?m.path.at(-1):m.point);
    requireValue(hit.target===m.target && hit.control===m.control && hit.reason===m.reason,'Unregistered selection');
  }
  return {...adapter,validateMark,render};
}

export function investigation(profile) {
  const {manifest,render}=profile;
  let previous=null, draft=null;
  // Sealing a download does not edit the draft. Expire all outstanding
  // previews together only on a successful edit or replacement.
  let previews=new WeakSet();
  function check(data) {
    validate(data,[manifest],[],profile);
    requireValue(data.role===null,'Unsupported role');
    for (const note of data.observations) {
      requireValue(!/\b(?:authorization|password|bearer|api[_ -]?key)\b|[\w-]{24,}|eyJ[\w-]{5,}|(?:%[\da-f]{2}){4}|(?:\\u[\da-f]{4}){3}|[\uD800-\uDFFF\uFFFE\uFFFF]/iu.test(note.words),
        'Remove possible private data or long codes.');
    }
    return measured(data,render);
  }
  function change(notes) {
    const next=prepareRevision({...draft,observations:notes},previous);
    const bytes=check(next);
    draft=next;
    previews=new WeakSet();
    return bytes;
  }
  return {
    notes:()=>draft?.observations ?? [],
    start(frame) {
      draft ??= {version:3,revision:pendingRevision,predecessor:null,id:'report/'+crypto.randomUUID(),
        viewport:frame,role:null,manifest,evidence:profile.evidence,attachments:[],observations:[]};
    },
    keep(note) {
      const notes=draft.observations.slice(), i=notes.findIndex(n=>n.id===note.id);
      notes[i<0?notes.length:i]=note;
      return change(notes);
    },
    remove(id) {return change(draft.observations.filter(n=>n.id!==id));},
    usage:()=>draft?.observations.length ? measured(draft,render) : 0,
    async preview() {
      const data=draft, generation=previews;
      check(data);
      const sealed={...data,revision:await digestRevision(data,render)};
      const result=Object.freeze({sealed,text:render(sealed),data});
      generation.add(result);
      return result;
    },
    commit(result,dispatch=()=>{}) {
      requireValue(previews.has(result),'Preview expired');
      dispatch();
      previous=draft=result.sealed;
    },
    async read(text, active=()=>true) {
      const data=await reopen(text,[manifest],[],profile);
      check(data);
      if (active()) {
        previous=draft=data;
        previews=new WeakSet();
      }
    }
  };
}

function node(tag,text,cls) {
  const n=document.createElement(tag);
  if (text) n.textContent=text;
  if (cls) n.className=cls;
  return n;
}
function button(label,action) {
  const b=node('button',label);
  b.type='button'; b.onclick=action;
  return b;
}
function vector(text) {
  // Only canonical, locally rendered SVG reaches the DOM. Imported markup never does.
  const svg=new DOMParser().parseFromString(text,'image/svg+xml').documentElement;
  requireValue(svg.localName==='svg','Unable to render feedback');
  return document.importNode(svg,true);
}

export function feedbackSession(profile) {
  let book=investigation(profile), dialog, epoch=0, entry;
  function close() {
    epoch++;
    dialog?.close(); dialog?.remove(); dialog=null;
    if (entry) entry.textContent=label();
  }
  function clear() {book=investigation(profile);close();}
  // A mount may close over a private model. Only detached projections may
  // outlive it, including during suspension with a modal or picker open.
  function unmount() {
    if (!entry) return;
    entry.onclick=null;
    entry.remove();
    entry=null;
  }
  function label() {return 'Feedback'+(book.notes().length?' · '+book.notes().length:'');}
  function open(scene) {
    book.start(scene.frame);
    dialog=node('dialog',null,'fb');
    dialog.setAttribute('aria-label','Feedback');
    dialog.oncancel=e=>{e.preventDefault();close();};
    document.body.append(dialog);
    dialog.showModal();
    const status=node('div','','fb-status');
    status.setAttribute('role','status');
    const warn=message=>{status.textContent=message;};
    function usage() {
      const bytes=book.usage();
      warn((bytes>=byteLimit*.8?'Nearly full · ':'')+bytes.toLocaleString()+' / 1,000,000 bytes · RAM only. Export before exit or disconnect.');
    }
    function edit(original) {
      epoch++;
      const captured=original?.scene ?? scene, [w,h]=captured.frame;
      const marks=original?.marks.slice() ?? [];
      const bar=node('div','','fb-bar'), bottom=node('div','','fb-bar');
      const tools=node('select'); tools.setAttribute('aria-label','Mark tool');
      for (const [key,title] of [['pin','Pin'],['arrow','Arrow'],['box','Box'],['freehand','Draw']]) tools.add(new Option(title,key));
      const board=node('div','','fb-board');
      board.tabIndex=0;
      board.setAttribute('role','application');
      board.setAttribute('aria-label','Frozen view. Arrow keys move, Shift for fine steps, Enter to pin.');
      const words=node('textarea');
      words.setAttribute('aria-label','Observation');
      words.placeholder='What would you change? No private details.';
      words.autocomplete='off'; words.spellcheck=false;
      words.value=original?.words ?? '';
      const offset=original?book.notes().slice(0,book.notes().indexOf(original)):book.notes();
      const first=1+offset.reduce((n,v)=>n+v.marks.length,0);
      let stroke=null, pointer, cursor;
      const background=profile.draw(captured);
      const overlay={draw:()=>''};
      board.append(vector('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+background+'<g/></svg>'));
      function paint() {
        const extra=cursor?'<circle cx="'+cursor[0]*w+'" cy="'+cursor[1]*h+'" r="9" stroke="white" fill="none"/>':'';
        board.firstChild.lastElementChild.replaceWith(vector('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+
          drawing(captured,stroke?[...marks,stroke]:marks,overlay,first)+extra+'</svg>'));
      }
      const bound=n=>Math.max(0,Math.min(1,n));
      function point(e) {
        const r=board.firstChild.getBoundingClientRect();
        const scale=Math.min(r.width/w,r.height/h);
        return [bound(.5+(e.clientX-r.left-r.width/2)/(w*scale)),bound(.5+(e.clientY-r.top-r.height/2)/(h*scale))];
      }
      function finish(shape,path) {
        stroke=null;
        const hit=profile.hit(captured,shape==='arrow'?path.at(-1):path[0]);
        marks.push({...hit,id:'mark/'+crypto.randomUUID(),shape,path,point:path[0],frame:captured.frame,attachment:null,context:null});
        warn('#'+(first+marks.length-1)+' · '+profile.describe(marks.at(-1),captured));
        paint();
      }
      board.onpointerdown=e=>{
        if (!e.isPrimary || e.button!==0) return;
        const r=board.firstChild.getBoundingClientRect(), k=Math.min(r.width/w,r.height/h);
        if (Math.abs(e.clientX-r.left-r.width/2)>k*w/2 || Math.abs(e.clientY-r.top-r.height/2)>k*h/2) return;
        pointer=e.pointerId; board.setPointerCapture(pointer);
        cursor=null;
        stroke={shape:tools.value,path:[point(e)]}; paint();
      };
      board.onpointermove=e=>{
        if (!stroke || pointer!==e.pointerId || stroke.shape==='pin') return;
        const next=stroke.shape==='freehand'?Math.min(255,stroke.path.length):1;
        stroke.path[next]=point(e);
        paint();
      };
      board.onpointercancel=()=>{stroke=null;paint();};
      board.onpointerup=e=>{
        if (!stroke || pointer!==e.pointerId) return;
        if (stroke.shape!=='pin') stroke.path[Math.min(255,stroke.shape==='freehand'?stroke.path.length:1)]=point(e);
        finish(stroke.shape,stroke.path);
      };
      board.onkeydown=e=>{
        cursor??=[.5,.5];
        if (e.key==='Enter') {e.preventDefault();finish('pin',[cursor]);return;}
        const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
        if (delta) {
          e.preventDefault();
          cursor=cursor.map((n,i)=>bound(n+delta[i]*(e.shiftKey?1:12)/captured.frame[i]));
          paint();
        }
      };
      function keep() {
        try {
          book.keep({id:original?.id ?? 'observation/'+crypto.randomUUID(),words:words.value,marks,scene:profile.compact(captured,marks)});
          if (original) review(); else close();
        } catch(e) {warn(e.message);}
      }
      const undo=button('Undo',()=>{marks.pop();paint();usage();});
      bar.append(tools,undo,
        button('Cancel',original?review:close));
      const reviewButton=button('Review ('+book.notes().length+')',review);
      if (!original) bar.append(reviewButton);
      words.oninput=()=>{reviewButton.disabled=!!words.value || !!marks.length;};
      board.addEventListener('pointerup',words.oninput);
      board.addEventListener('keydown',words.oninput);
      undo.addEventListener('click',words.oninput);
      bottom.append(words,button('Keep note',keep));
      dialog.replaceChildren(bar,board,bottom,status);
      paint();usage();board.focus({preventScroll:true});
    }
    function review() {
      epoch++;
      const list=node('div','','fb-list');
      const bar=node('div','','fb-bar');
      bar.append(button('Resume',close),button('New note',()=>edit()));
      const notes=book.notes();
      if (notes.length) {
        bar.append(button('Preview export',preview));
        for (const [i,n] of notes.entries()) {
          const row=node('section');
          row.append(node('p',(i+1)+'. '+n.words),button('Edit',()=>edit(n)));
          if (notes.length>1) row.append(button('Remove',()=>{try {book.remove(n.id);review();} catch(e){warn(e.message);}}));
          list.append(row);
        }
        list.append(button('Clear investigation…',()=>{if (confirm('Discard all notes in this tab?')) clear();}));
      } else {
        const input=node('input'); input.type='file'; input.accept='.svg,image/svg+xml';
        const label=node('label','Reopen feedback from this build ');
        label.append(input); list.append(label);
        input.onchange=async()=>{
          const file=input.files[0], version=epoch, current=book;
          if (!file) return;
          try {
            requireValue(file.size<=byteLimit,'Too large');
            const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
            if (version!==epoch) return;
            await current.read(text,()=>version===epoch);
            if (version===epoch) review();
          } catch {if (version===epoch) warn('Cannot verify this file and build. Original unchanged.');}
        };
      }
      list.append(node('p',profile.disclosure+' Review every note for private details. No upload. Reload or closing this page loses unsaved work.'));
      dialog.replaceChildren(bar,list,status);
      usage();
    }
    async function preview() {
      const version=++epoch;
      try {
        const result=await book.preview();
        if (version!==epoch) return;
        const bar=node('div','','fb-bar'), list=node('div','','fb-list');
        const raw=node('details');
        raw.append(node('summary','Exact file contents'),node('pre',result.text));
        const graph=links(result.sealed), select=node('select'), edges=node('pre');
        select.setAttribute('aria-label','Engineering reference');
        for (const key of new Set(graph.flatMap(([a,,b])=>[a,b]))) select.add(new Option(key,key));
        select.onchange=()=>{edges.textContent=[...adjacent(graph,select.value,true),...adjacent(graph,select.value)].map(e=>e.join(' → ')).join('\n');};
        select.onchange();
        list.append(vector(result.text),select,edges,raw);
        bar.append(button('Back to notes',review),button('Download SVG',()=>{
          try {
            book.commit(result,()=>{
              const a=node('a');
              a.download='feedback-'+result.sealed.revision.slice(9,21)+'.svg';
              a.href=URL.createObjectURL(new Blob([result.text],{type:'image/svg+xml'}));
              try {a.click();} finally {setTimeout(()=>URL.revokeObjectURL(a.href),30000);}
            });
            warn('Download requested. Check Downloads before closing. Further edits create a successor.');
          } catch {
            warn('Download could not start. Return to notes and preview again.');
          }
        }),button('Resume',close));
        dialog.replaceChildren(bar,list,status);
        usage();
      } catch {if (version===epoch) warn('Cannot prepare preview. Check your notes.');}
    }
    edit();
  }
  return {clear, unmount, active:()=>!!dialog, mount(host,capture) {
    unmount();
    entry=button(label(),()=>{
      try {
        const scene=capture();
        profile.validateScene(profile.compact(scene,[]));
        open(scene);
      } catch {close();if (entry) entry.textContent='Feedback unavailable here';}
    });
    entry.className='fb-entry';
    host.append(entry);
  }};
}
