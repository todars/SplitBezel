const copy = structuredClone;
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const object = x => x && typeof x === 'object' && !Array.isArray(x);
function check(ok){if(!ok) throw Error('Invalid Phase 7 data')}
const named = s => typeof s === 'string' && !!s.trim();

export function layout(name,root){
  return validate({version:7,id:crypto.randomUUID(),name,root,theme:{},styles:{},colors:{}});
}
export function validate(doc){
  check(doc?.version===7 && named(doc.id) && !Object.hasOwn(Object.prototype,doc.id) && named(doc.name));
  for(const k of ['theme','styles','colors']) check(object(doc[k]));
  const ids = new Set();
  function visit(n,depth){
    check(depth<=64 && object(n) && named(n.id) && !ids.has(n.id) && named(n.type));
    ids.add(n.id);
    if(n.type==='group'){
      check(Array.isArray(n.children));
      n.children.forEach(c=>visit(c,depth+1));
    }else check(!Object.hasOwn(n,'children'));
  }
  check(doc.root?.type==='group');
  visit(doc.root,0);
  // Only persisted fields cross the editor boundary.
  const {version,id,name,root,theme,styles,colors}=doc;
  return copy({version,id,name,root,theme,styles,colors});
}
export function appearance(doc,node,key){
  const shared=Object.hasOwn(doc.styles,node.styleId)?doc.styles[node.styleId]:null;
  for(const layer of [node.overrides,shared,doc.theme]){
    if(!layer || !Object.hasOwn(layer,key)) continue;
    const v=layer[key];
    if(!object(v) || !Object.hasOwn(v,'colorRef')) return v;
    if(Object.hasOwn(doc.colors,v.colorRef)) return doc.colors[v.colorRef];
  }
}
function matches(rule,run){
  return rule.game===run.game && rule.category===run.category &&
    Object.entries(rule.vars||{}).every(([k,v])=>Object.hasOwn(run.vars||{},k)&&run.vars[k]===v);
}
export function record(records,run){
  if(![run.game,run.category,run.timing].every(named)) return null;
  const found=records.filter(r=>r.timing===run.timing && matches(r,run) &&
    (r.partial===true || Object.keys(r.vars||{}).length===Object.keys(run.vars||{}).length));
  return found.length===1 ? copy(found[0]) : null;
}
export function target(rules,run,fallback){
  const ordered=rules.filter(r=>matches(r,run)).sort((a,b)=>Object.keys(b.vars||{}).length-Object.keys(a.vars||{}).length);
  return ordered[0]?.id ?? fallback;
}
export class Workspace {
  constructor(storage,initial){
    this.storage=storage;
    this.data=JSON.parse(storage.getItem('splitbezel8')??'null')??{version:7,saved:{},previous:{},published:{},draft:null,active:null};
    check(this.data.version===7);
    this.edit=validate(this.data.last ? this.data.saved[this.data.last] : initial);
    this.needsRecovery=!!this.data.draft;
  }
  commit(change){
    check(!this.needsRecovery);
    const next=copy(this.data);
    change(next);
    this.storage.setItem('splitbezel8',JSON.stringify(next));
    this.data=next;
  }
  get output(){return copy(this.data.published[this.data.active]??null)}
  get dirty(){return !same(validate(this.edit),this.data.saved[this.edit.id])}
  get pending(){return !same(validate(this.edit),this.data.published[this.edit.id])}
  autosave(){
    const draft=validate(this.edit);
    this.commit(d=>{d.draft=draft});
  }
  restore(){this.edit=validate(this.data.draft);this.needsRecovery=false}
  discardRecovery(){
    check(this.needsRecovery);
    this.needsRecovery=false;
    try{this.commit(d=>{d.draft=null})}catch(e){this.needsRecovery=true;throw e}
  }
  revert(){this.edit=validate(this.data.previous[this.edit.id])}
  save({name,publish=false}={}){
    const doc=validate(this.edit);
    if(name!==undefined){check(named(name));doc.name=name;doc.id=crypto.randomUUID()}
    this.commit(d=>{
      if(Object.hasOwn(d.saved,doc.id) && !same(d.saved[doc.id],doc)) d.previous[doc.id]=d.saved[doc.id];
      d.saved[doc.id]=doc;
      d.last=doc.id;
      d.draft=null;
      if(publish){d.published[doc.id]=copy(doc);d.active=doc.id}
    });
    this.edit=copy(doc);
  }
  switchTo(id,phase,follow=false){
    if(this.needsRecovery||phase!=='NotRunning'||!Object.hasOwn(this.data.published,id)) return false;
    const next=validate(this.data.published[id]);
    const sync=follow&&!this.dirty&&!this.pending&&!this.data.draft&&same(next,this.data.saved[id]);
    this.commit(d=>{d.active=id;if(sync)d.last=id});
    if(sync)this.edit=next;
    return true;
  }
}


