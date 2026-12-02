import { alphabet, byId, byTerm, choose, entries, nearby, ordered, search } from './entries.mjs';

const $ = id => document.getElementById(id);
const el = (tag,text='',attributes={}) => {
  const node=document.createElement(tag);
  node.textContent=text;
  for (const [name,value] of Object.entries(attributes)) node.setAttribute(name,value);
  return node;
};
const hash = id => '#'+encodeURIComponent(id);
const readId = () => {
  try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; }
};
const isUtilityHash = id => id==='detail'||id==='main';
let current = byId.get(readId()) ?? byTerm.get('墓碑');
let letter='', matched=[], toastTimer;
const repo = location.hostname.endsWith('.github.io') ? [location.hostname.split('.')[0], location.pathname.split('/')[1]].filter(Boolean) : [];
if(repo.length===1) repo.push(location.hostname);
if(repo.length===2) {
  const suggest=$('suggest');
  suggest.href='https://github.com/'+repo.map(encodeURIComponent).join('/')+'/issues/new?template=term.yml';
  suggest.hidden=false;
}
$('total').textContent=entries.length;

function flash(message) {
  clearTimeout(toastTimer); $('toast').textContent=message;
  toastTimer=setTimeout(()=>$('toast').textContent='',2800);
}
function wordLink(e,text=e.term,cls='') {
  const a=el('a',text,{href:hash(e.id)});
  if(cls) a.className=cls;
  a.addEventListener('click',ev=>{
    if(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey) return;
    ev.preventDefault(); select(e,true);
  });
  return a;
}
function select(e,focus=false) {
  current=e;
  if(location.hash!==hash(e.id)) history.pushState(null,'',hash(e.id));
  renderEntry(); renderWords();
  if(focus) { $('detail').focus({preventScroll:true}); $('detail').scrollIntoView({block:'nearest'}); }
}
function renderWords() {
  matched=search($('search').value,letter);
  const container=$('words'); container.replaceChildren();
  $('count').textContent=matched.length+' 条';
  $('random').disabled=matched.length===0;
  if(!matched.length) container.append(el('p','没找到。试试短一些的词，或清除字母筛选。',{class:'group'}));
  let prev='';
  for(const e of matched) {
    if(e.initial!==prev){container.append(el('p',e.initial,{class:'group'}));prev=e.initial;}
    const a=wordLink(e,e.term,'word');
    if(e.id===current.id)a.setAttribute('aria-current','true');
    a.append(el('small',e.pinyin));container.append(a);
  }
}
function section(title,text) {
  const node=el('section','',{class:'sub'}); node.append(el('h3',title),el('p',text)); return node;
}
function renderEntry() {
  const root=$('detail');root.replaceChildren();
  const bar=el('div','',{class:'entrybar'});const share=el('button','复制词条链接',{type:'button',id:'share-entry'});
  share.addEventListener('click',()=>copy(current.id));
  bar.append(el('span',current.category,{class:'badge'}),share);
  const plain=el('section','',{class:'plain'});plain.append(el('span','用大白话说'),el('strong',current.plain));
  root.append(bar,el('h2',current.term,{class:'entry-title'}),el('p',current.pinyin+'  /  '+current.english,{class:'minor'}),plain,
    section('定义',current.definition),section('例句',current.example),section('译文',current.translation),section('用词提醒',current.note));
  const related=el('section','',{class:'sub'});const links=el('div','',{class:'links'});
  for(const name of current.related){const entry=byTerm.get(name); if(entry) links.append(wordLink(entry));}
  related.append(el('h3','相关词条'),links);root.append(related);
  const [prev,next]=nearby(current.id);
  const nav=el('nav','',{class:'adjacent','aria-label':'相邻词条'});
  nav.append(prev?wordLink(prev,'← '+prev.term):el('span'),next?wordLink(next,next.term+' →'):el('span'));
  root.append(nav);
  document.title=current.term+' · 工程术语口袋书';
}
async function copy(id='') {
  const url=new URL(location.href);url.search='';url.hash=id;
  try {await navigator.clipboard.writeText(url.href);flash('链接已复制');}
  catch {window.prompt('复制这个链接',url.href);}
}
const groups=['',...alphabet];
for(const value of groups) {
  const button=el('button',value||'全部',{type:'button','aria-label':value?'筛选字母 '+value:'全部词条','aria-pressed':String(!value)});
  button.disabled=Boolean(value)&&!entries.some(e=>e.initial===value);
  button.addEventListener('click',()=>{
    letter=value;
    for(const other of $('letters').children) other.setAttribute('aria-pressed',String(other===button));
    renderWords();
  });
  $('letters').append(button);
}
$('search').addEventListener('input',renderWords);
$('search').addEventListener('keydown',ev=>{
  if(ev.key==='Enter'&&matched.length) {ev.preventDefault();select(matched[0],true);}
  if(ev.key==='Escape'){$('search').value='';renderWords();}
});
$('random').addEventListener('click',()=>{const next=choose(matched,current.id);if(next)select(next,true);});
$('share-site').addEventListener('click',()=>copy());
function restore() {
  const id=readId();
  if(isUtilityHash(id))return;
  current=byId.get(id)??byTerm.get('墓碑');
  renderEntry();renderWords();
}
window.addEventListener('hashchange',restore);
window.addEventListener('popstate',restore);
document.addEventListener('keydown',ev=>{
  if(ev.key==='/'&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!ev.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])')){
    ev.preventDefault();$('search').focus();
  }
});
renderEntry();renderWords();
