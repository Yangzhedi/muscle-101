import { weeks } from './course.js';

const stages = [
  ['基础原理','<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>'],
  ['上肢与抓握','<path d="M6 12 4 5l3-3 4 2-1 3H7l2 5c4-4 8-4 11-1s2 8-3 9c-5 1-10 1-14-2l1-13M9 12l-1 3m8-4q-3 0-4 2"/>'],
  ['躯干与下肢','<circle cx="13" cy="4" r="2"/><path d="m5 11 3-3 4-1 4 4 4 1m-8-5-2 6 5 2 2 6M10 13l-2 5-5 2"/>'],
  ['动作与康复','<path d="M2 12h5l3-9 4 18 3-9h5"/>']
];
const $ = id => document.getElementById(id);
const num = i => String(i).padStart(2, '0');
const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
const arrow = icon('<path d="m9 6 6 6-6 6"/>');
const fold = icon('<path d="m6 9 6 6 6-6"/>');
const book = icon('<path d="M3 5q4-2 9 .5 5-2.5 9-.5v15q-4-2-9 .5-5-2.5-9-.5zM12 5.5v15"/>');
const key = 'muscle101:v1:';
const cache = new Map();
function get(k) {
  try { return cache.get(k) ?? localStorage.getItem(key+k) ?? ''; }
  catch { $('warning').hidden=false; return cache.get(k) ?? ''; }
}
function save(k,v) {
  cache.set(k,v);
  try { localStorage.setItem(key+k,v); }
  catch { $('warning').hidden=false; }
}
function done(i) { return get('done'+i)==='1'; }
function count(first=1,n=64) {
  let result=0;
  for(let i=first;i<first+n;i++) if(done(i)) result++;
  return result;
}
function nextLesson() {
  for(let i=1;i<=64;i++) if(!done(i)) return i;
  return 0;
}
const toWeek = l => Math.ceil(l/4);

let cardWeek = 0;
let lastWeek = 0;
const detailNodes = () => [...document.querySelectorAll('.week')];

$('stages').innerHTML = stages.map(([title,d],i)=>`
  <a href="#stage-${i+1}" id="stage-link-${i}">
    <span class="stage-icon">${icon(d)}</span>
    <span><b>${title}</b><small>第 ${i*4+1}–${i*4+4} 周</small></span>${arrow}
  </a>`).join('');

function progress() {
  const total = count();
  $('overall').textContent = `已完成 ${total} / 64 节`;
  $('percent').textContent = Math.round(total/64*100)+'%';
  document.querySelector('progress').value = total;
  const next=nextLesson();
  $('resume').href = next ? '#lesson-'+next : '#cards';
  $('resume').querySelector('span').textContent = next ? (total ? '继续学习' : '开始学习') : '回顾学习卡';
  $('next-info').textContent = next ? `第 ${num(toWeek(next))} 周  /  第 ${(next-1)%4+1} 节` : '全部 64 节已完成';
  for(const el of detailNodes()){
    const i=Number(el.dataset.week);
    const n=count((i-1)*4+1,4);
    el.querySelector('.ratio').textContent=n+' / 4';
    el.classList.toggle('finished',n===4);
  }
}
function lessonHTML(day,l) {
  return `<div class="lesson" id="lesson-${l}">
    <input type="checkbox" id="check-${l}" data-lesson="${l}" ${done(l)?'checked':''}>
    <div class="lesson-main">
      <label for="check-${l}"><span>第 ${(l-1)%4+1} 节</span>${day.title}</label>
      <p>${day.task}</p>
      <div class="pages">${book} 书 ${day.book} 页 <i></i> PDF ${day.pdf} 页</div>
    </div>
  </div>`;
}
function weekHTML(week,i) {
  return `<details class="week" id="week-${i}" data-week="${i}">
    <summary>
      <span class="week-tag">第 ${num(i)} 周</span>
      <strong>${week.title}</strong>
      <span class="ratio"></span>${fold}
    </summary>
    <div class="week-body">
      <div class="objective"><span>${week.chapter}</span>${week.objective}</div>
      ${week.lessons.map((day,j)=>lessonHTML(day,(i-1)*4+1+j)).join('')}
      <div class="quiz">
        <h4>合书自测</h4><p>${week.question}</p>
        <div class="quiz-buttons">
          <button type="button" aria-expanded="false" aria-controls="answer-${i}">参考解释${fold}</button>
          <button type="button" aria-expanded="false" aria-controls="notes-${i}">我的笔记${fold}</button>
          <a href="#card-${i}">动作分析卡 ↗</a>
        </div>
        <p hidden class="answer" id="answer-${i}">${week.answer}</p>
        <div id="notes-${i}" hidden><textarea data-field="notes${i}" aria-label="第 ${i} 周笔记" placeholder="写下自己的答案或还想查证的问题…" rows="4"></textarea></div>
      </div>
    </div>
  </details>`;
}
function updateExpandLabel() {
  const allOpen=detailNodes().every(w=>w.open);
  $('toggle-all').textContent=allOpen?'全部收起':'全部展开';
}
function setStage(s,week) {
  document.querySelectorAll('#stages a').forEach((el,i)=>{
    if(i===s) el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current');
  });
  $('stage-title').innerHTML=`<span>阶段 ${num(s+1)}</span>${stages[s][0]}`;
  $('weeks').innerHTML=weeks.slice(4*s,4*s+4).map((w,j)=>weekHTML(w,s*4+j+1)).join('');
  for(const el of detailNodes()){
    const i=Number(el.dataset.week);
    const notes = el.querySelector('textarea');
    notes.value=get('notes'+i);
    el.open=(i===week);
    el.addEventListener('toggle',()=>{
      if(el.open) lastWeek=i;
      updateExpandLabel();
    });
  }
  $('pager').innerHTML = (s ? `<a class="textlink" href="#stage-${s}">← ${stages[s-1][0]}</a>` : '<span></span>')+
    (s<3 ? `<a class="textlink" href="#stage-${s+2}">${stages[s+1][0]} →</a>` : '<a class="textlink" href="#cards">回顾分析卡 →</a>');
  lastWeek=week;
  progress();
  updateExpandLabel();
}
$('toggle-all').onclick=()=>{
  const open=detailNodes().some(w=>!w.open);
  detailNodes().forEach(w=>w.open=open);
  updateExpandLabel();
};
$('weeks').addEventListener('change',e=>{
  const id=e.target.dataset.lesson;
  if(!id) return;
  save('done'+id,e.target.checked?'1':'0');
  lastWeek=toWeek(Number(id));
  progress();
});
$('weeks').addEventListener('click',e=>{
  const button=e.target.closest('button[aria-controls]');
  if(!button) return;
  const node=$(button.getAttribute('aria-controls'));
  node.hidden=!node.hidden;
  button.setAttribute('aria-expanded',String(!node.hidden));
  node.querySelector('textarea')?.focus();
});

// Study notes are restored through form properties, never interpreted as markup.
const prompts=[
  ['动作和日期','例如：12 月 29 日 · 从椅子上起身'],
  ['观察条件','起始姿势、固定端、接触面和负重分别是什么？'],
  ['关键肌肉','描述近端与远端附着、跨过的关节、拉力线和外力方向。'],
  ['分段推理','分成准备、动作、结束等阶段，逐行写出关节方向、外力趋势、主要肌肉和收缩方式。'],
  ['换一个条件','物品更远或手有支撑会怎样？还缺哪些证据？']
];
const rubric=['说清固定端与关节方向','能描述肌肉跨关节的路径','讲出外力的转动趋势','解释收缩或稳定作用','说明还不能确定什么'];
$('week-select').innerHTML=weeks.map((w,i)=>`<option value="${i+1}">第 ${num(i+1)} 周 · ${w.title}</option>`).join('');
$('week-select').onchange=e=>location.hash='card-'+e.target.value;
function showCard(i) {
  cardWeek=i;
  $('week-select').value=String(i);
  $('backlink').href='#week-'+i;
  $('form').innerHTML=`<div class="panel">${prompts.map(([name,hint],j)=>`
    <label class="entry">${name}<textarea rows="${[1,2,2,4,2][j]}" placeholder="${hint}" data-field="card${i}.${j}"></textarea></label>`).join('')}</div>
    <div class="panel"><div class="between"><h2>自我检查</h2><b id="score"></b></div>
    <div class="rubric">${rubric.map((r,j)=>`<label><input type="checkbox" data-field="rule${i}.${j}">${r}</label>`).join('')}</div>
    <p class="soft">达到 4 分可以换一个动作。低于 4 分时，先重练没把握的那一步。</p></div>`;
  $('form').querySelectorAll('[data-field]').forEach(f=>{
    const v=get(f.dataset.field);
    if(f.type==='checkbox') f.checked=v==='1';
    else f.value=v;
  });
  updateScore();
  $('save-state').textContent='自动保存在当前浏览器';
}
function updateScore() {
  $('score').textContent=document.querySelectorAll('#form input:checked').length+' / 5';
}
document.addEventListener('input',e=>{
  const f=e.target;
  if(!f.dataset.field) return;
  save(f.dataset.field, f.type==='checkbox' ? (f.checked?'1':'0') : f.value);
  if(f.closest('#form')){
    updateScore();
    $('save-state').textContent=$('warning').hidden?'已保存到当前浏览器':'本次记录仅在当前页面可用';
  }
});
$('export').onclick=()=>{
  const lines=['# Muscle 101 学习记录',`已完成 ${count()} / 64 节`];
  weeks.forEach((w,j)=>{
    const i=j+1;
    lines.push('',`## 第 ${i} 周 · ${w.title}`);
    w.lessons.forEach((l,k)=>lines.push(`- [${done(j*4+k+1)?'x':' '}] ${l.title}`));
    lines.push('',w.question,get('notes'+i)||'（未记录）');
    prompts.forEach(([n],k)=>lines.push('',`### ${n}`,get('card'+i+'.'+k)||''));
    rubric.forEach((r,k)=>lines.push(`- [${get('rule'+i+'.'+k)==='1'?'x':' '}] ${r}`));
  });
  const a=document.createElement('a');
  a.download='Muscle-101-学习记录.md';
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/markdown;charset=utf-8'}));
  a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
function route() {
  const [key,index]=location.hash.slice(1).split('-');
  const i=Number(index);
  const page=(key==='cards'||key==='card')?'cards':key==='guide'?'guide':'outline';
  for(const p of ['outline','cards','guide']){
    $(p).hidden=p!==page;
    if(p===page) $('nav-'+p).setAttribute('aria-current','page');
    else $('nav-'+p).removeAttribute('aria-current');
  }
  const active=toWeek(nextLesson()||64);
  let target=null;
  const valid=max=>Number.isInteger(i)&&i>=1&&i<=max;
  if(page==='outline'){
    let w=active;
    if(key==='stage'&&valid(4)){
      const start=(i-1)*4+1;
      w=active>=start&&active<start+4 ? active : start;
      target='syllabus';
    }else if(key==='lesson'&&valid(64)){
      w=toWeek(i);target='lesson-'+i;
    }else if(key==='week'&&valid(16)){
      w=i;target='week-'+i;
    }
    setStage(Math.floor((w-1)/4),w);
  }else if(page==='cards'){
    showCard(key==='card'&&valid(16)?i:lastWeek||cardWeek||active);
  }
  if(target){
    const dest=$(target);
    dest.scrollIntoView({block:key==='lesson'?'center':'start'});
    if(key==='lesson'){
      dest.classList.add('current');
      $('check-'+i).focus({preventScroll:true});
    }
  }else window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(link && location.hash===link.hash && !e.metaKey && !e.ctrlKey){e.preventDefault();route()}
});
window.addEventListener('storage',e=>{
  if(!e.key?.startsWith(key)) return;
  cache.delete(e.key.slice(key.length));
  if(e.key.startsWith(key+'done')){
    const id=e.key.slice((key+'done').length);
    const el=$('check-'+id);
    if(el) el.checked=done(Number(id));
    progress();
  }else{
    document.querySelectorAll('[data-field]').forEach(f=>{
      if(key+f.dataset.field!==e.key||f===document.activeElement) return;
      if(f.type==='checkbox') f.checked=e.newValue==='1';
      else f.value=e.newValue||'';
    });
    if($('score')) updateScore();
  }
});
const directory=$('directory');
$('browse').onclick=()=>{
  $('contents').innerHTML=stages.map(([title],s)=>{
    const entries=weeks.slice(4*s,4*s+4).map(({title},j)=>{
      const n=4*s+j+1;
      const score=count(4*n-3,4);
      return `<a href="#week-${n}"><span>${num(n)}</span>${title}<small>${score} / 4</small></a>`;
    });
    return `<section><h3>${title}</h3>${entries.join('')}</section>`;
  }).join('');
  directory.showModal();
  directory.scrollTop=0;
};
directory.addEventListener('click',e=>{
  if(e.target.closest('a,button')) directory.close();
});
window.addEventListener('hashchange',()=>directory.close());

history.scrollRestoration='manual';
route();
