import {register, layerKey} from './feedback.mjs';
import {fields,operators,palette,shapes} from './galaxy-notebook.mjs';

function select(label,values,current,change) {
  const input=document.createElement('select');
  input.setAttribute('aria-label',label);
  input.replaceChildren(...values.map(v=>new Option(v,v)));
  input.value=current;
  input.onchange=()=>change(input.value);
  return input;
}
export function layerControls(host,layers,changed) {
  let editing=null;
  const button=(label,fn)=>{
    const b=document.createElement('button'); b.type='button'; b.textContent=label; b.onclick=fn; return b;
  };
  function add(field='type',value='RED_STAR') {
    if (layers.length>=24) return;
    editing={name:(''+value).slice(0,100),field,value,op:'=',enabled:true,showUnknown:false,
      shape:shapes[layers.length%shapes.length],color:palette[layers.length%palette.length]};
    layers.push(editing); changed(); render();
  }
  function render() {
    host.replaceChildren();
    const title=document.createElement('h3'); title.textContent='Filter layers'; host.append(register(title,'filters'));
    const bar=document.createElement('div'); bar.className='layer-bar'; host.append(bar);
    for (const l of layers) {
      const group=document.createElement('span'); group.className='layer-chip';
      const toggle=button(['○','+','□'][shapes.indexOf(l.shape)]+' '+l.name,()=>{
        l.enabled=!l.enabled; changed(); render();
      });
      toggle.setAttribute('aria-pressed',String(l.enabled));
      group.append(toggle,button('Edit '+l.name,()=>{editing=l; render();})); bar.append(group);
      const key=layerKey(l);
      register(group,'layer',key);
      register(toggle,'visibility',key,()=>l.enabled);
      register(group.lastChild,'edit',key);
    }
    const plus=button('Add layer',()=>add()); plus.disabled=layers.length>=24; bar.append(register(plus,'add'));
    const l=editing;
    if (!l || !layers.includes(l)) return;
    const editor=document.createElement('div'); editor.className='layer-editor'; host.append(editor);
    const name=document.createElement('input'); name.setAttribute('aria-label','Layer name'); name.value=l.name; name.maxLength=100;
    const value=document.createElement('input'); value.setAttribute('aria-label','Filter value'); value.maxLength=100;
    const number=operators(l.field).includes('≥'); value.type=number?'number':'text'; value.value=l.value;
    const safe=t=>/^[\p{L}\p{N} .'’()_-]{1,100}$/u.test(t);
    name.onchange=()=>{if (safe(name.value.trim())) l.name=name.value.trim(); changed(); render();};
    value.oninput=()=>{
      if (number ? value.value!=='' && Number.isSafeInteger(value.valueAsNumber) : safe(value.value)) {
        l.value=number?value.valueAsNumber:value.value; changed();
      }
    };
    value.onblur=()=>{value.value=l.value;};
    const unknown=document.createElement('label'), mark=document.createElement('input');
    mark.type='checkbox'; mark.checked=l.showUnknown;
    mark.onchange=()=>{l.showUnknown=mark.checked; changed();};
    unknown.append(mark,document.createTextNode('Mark unknowns with a slash'));
    editor.append(name,select('Filter field',fields,l.field,v=>{
      l.field=v; l.op='='; l.value=operators(v).includes('≥')?0:'Unknown'; changed(); render();
    }),select('Comparison',operators(l.field),l.op,v=>{l.op=v; changed();}),value,
      select('Marker color',palette,l.color,v=>{l.color=v; changed();}),
      select('Marker shape',shapes,l.shape,v=>{l.shape=v; changed(); render();}),
      unknown,button('Done',()=>{editing=null; render();}),
      button('Delete layer',()=>{layers.splice(layers.indexOf(l),1); editing=null; changed(); render();}));
    const keys=['name','field','operator','value','color','shape','unknown','done','delete'];
    [...editor.children].forEach((el,i)=>register(el,keys[i],layerKey(l),keys[i]==='unknown'?()=>l.showUnknown:null));
  }
  render(); return {add,render};
}
