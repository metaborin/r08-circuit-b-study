(() => {
 'use strict';
 const {lessons,groups}=window.PRACTICE||{};
 if(!lessons?.length)return;
 const byId=new Map(lessons.map(m=>[m.id,m]));
 const fold=s=>s.replace(/[（(]1[）)]/g,"").normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,s=>String.fromCharCode(s.charCodeAt(0)+96)).replace(/[　・().、／\-－−–—〜～]/g,'');
 const corpus=lessons.map(m=>{
   const [a,b]=m.pg.split('〜').map(Number);
   const part=m.group==='c'?'章末問題 第4章 章末':('第'+m.group[1]+'節 節末問題'+m.index+' 節末問'+m.index+' 問'+m.index);
   const keys=fold([m.tag,part,m.title,m.words,...m.ch.map(c=>c[1]),m.group==='c'?m.number.replace(' 問','-'):''].join(' '));
   return {m,keys,plain:keys.replace(/\s/g,''),a,b:b||a};
 });
 function match(text){
   const query=fold(text.trim().replace(/([①-⑬])/gu,'問$1'))
     .replace(/\s*ページ/gu,'').replace(/p\s+(\d{3})/g,'p$1')
     .replace(/([abc][1-4])\s*問?\s*(\d)(?!\d)/g,'$1問$2')
     .replace(/第?([234])節(?:末問題|末)?(?:問)?(\d{1,2})/gu,'第$1節 問$2')
     .replace(/節末(?:問題)?問?(\d{1,2})/gu,'節末 問$1')
     .replace(/第?([234])節/gu,'第$1節');
   const tokens=query.split(/[\s,]+/).filter(Boolean);
   return corpus.filter(({m,keys,plain,a,b})=>tokens.every(t=>{
     if(/^p?\d{3}$/.test(t)){const p=Number(t.slice(-3));return a<=p&&b>=p}
     if(/^[abc]\d問\d$/.test(t))return m.group==='c'&&fold(m.number).replace(/\s/g,'')===t;
     if(/^問\d{1,2}$/.test(t))return m.group==='c'?m.number.split('（')[0].endsWith(t):m.index===Number(t.slice(1));
     if(/^第[234]節$/.test(t))return m.group==='s'+t[1];
     if(/^第4章$/.test(t))return true;
     if(/^\d{1,2}$/.test(t))return m.group==='c'?m.number.split('（')[0].endsWith('問'+Number(t)):m.index===Number(t);
     return keys.includes(t)||plain.includes(t);
   })).map(it=>it.m);
 }
 const duration=sec=>Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
 const previous=()=>{
   try{
     const {id,time,media}=JSON.parse(localStorage.getItem('circuit-b:last'));
     const m=byId.get(id);
     if(m&&(media?media===m.hash:id!=='c-a2-1')&&Number.isFinite(time)&&time>=4&&time<m.len-1){
       return {href:'player.html?lesson='+m.id+'&t='+Math.floor(time),label:m.tag+'　'+m.title,time:duration(Math.floor(time))};
     }
   }catch{}
 };
 function home(text){
    const area=document.querySelector('#matches');
    if(!area)return 0;
    const visible=text.trim()?match(text):[];
    area.hidden=!visible.length;
    const list=area.querySelector('ul');list.replaceChildren();
    if(!visible.length)return 0;
    area.querySelector('h2').textContent='節末・章末問題　'+visible.length+'問';
    const more=area.querySelector('.match-heading a');
    more.href='year-end/exercises.html?q='+encodeURIComponent(text.trim());
    more.textContent=visible.length>5?'全'+visible.length+'問を見る':'問題一覧で開く';
    for(const m of visible.slice(0,5)){
      const li=document.createElement('li');
      const a=document.createElement('a'),name=document.createElement('span'),tag=document.createElement('small');
      tag.textContent=m.tag+'　p.'+m.pg;
      name.textContent=m.title;
      a.href='year-end/player.html?lesson='+m.id;
      a.append(tag,name);
      const play=document.createElement('a');
      play.href=a.href;play.textContent='動画 '+duration(Math.round(m.len));play.setAttribute('aria-label',m.tag+'の動画を見る');
      const slide=document.createElement('a');
      slide.href='year-end/slides/'+m.slides+'.html#slide-'+m.start;
      slide.textContent='スライド';slide.setAttribute('aria-label',m.tag+'のスライドを見る');
      li.append(a,play,slide);list.append(li);
    }
    return visible.length;
 }
 window.exerciseSearch={match,home,previous};
 const $=s=>document.querySelector(s),input=$('#q');
 if(!input)return;
 const buttons=[...document.querySelectorAll('[data-group]')],rows=[...document.querySelectorAll('.problem')],sections=[...document.querySelectorAll('.problem-group')];
 const fromHash=()=>{
    const k=location.hash.slice(1);
    return Object.hasOwn(groups,k)?k:byId.get(k)?.group||'all';
 };
 let group=fromHash();
 function update(){
   const q=input.value.trim();
   const matches=match(q),found=new Set(matches.filter(m=>group==='all'||m.group===group).map(m=>m.id));
   rows.forEach(el=>el.hidden=!found.has(el.id));
   sections.forEach(s=>s.hidden=!s.querySelector('.problem:not([hidden])'));
   buttons.forEach(a=>{
     const scope=a.dataset.group;
     if(scope===group)a.setAttribute('aria-current','true');
     else a.removeAttribute('aria-current');
     a.querySelector('span').textContent=matches.filter(m=>scope==='all'||m.group===scope).length;
   });
   $('#empty').hidden=found.size!==0;
   $('.matching').hidden=!q;
   $('#q-count').textContent=found.size+'問が見つかりました';
   $('#clear-key').hidden=!q;
 }
 function synchronize(scroll){
   group=fromHash();
   input.value=new URLSearchParams(location.search).get('q')||'';
   if(byId.has(location.hash.slice(1)))input.value='';
   update();
   if(scroll&&location.hash){
     const target=byId.has(location.hash.slice(1))?document.getElementById(location.hash.slice(1)):$('#find');
     if(location.hash==='#top')window.scrollTo(0,0);
     else target?.scrollIntoView({block:target===$('#find')?'start':'center'});
   }
 }
 function change(active,nav=false){
   group=active;
   const url=new URL(location.href);
   if(input.value.trim())url.searchParams.set('q',input.value.trim());
   else url.searchParams.delete('q');
   url.hash=group;
   if(url.href!==location.href)history[nav?'pushState':'replaceState'](null,'',url);
   update();
   if(nav||$('#find').getBoundingClientRect().top<0||window.scrollY>160)$('#find').scrollIntoView({block:'start'});
 }
 input.addEventListener('input',()=>change(group));
 input.addEventListener('keydown',e=>{
   if(e.isComposing)return;
   if(e.key==='Escape'){input.value='';change(group)}
   if(e.key==='Enter')$('.problem:not([hidden]) .question-name')?.focus();
 });
 $('#clear-key').onclick=()=>{input.value='';change(group);input.focus()};
 $('#show-all').onclick=()=>{input.value='';change('all',true);input.focus({preventScroll:true})};
 buttons.forEach(a=>a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
   e.preventDefault();change(a.dataset.group,true);
 }));
 function resume(){
   const last=previous(),a=$('#resume-problem');
   a.hidden=!last;
   if(last){a.href=last.href;a.querySelector('b').textContent=last.label;a.querySelector('time').textContent=last.time}
 }
 window.addEventListener('pageshow',e=>{resume();if(e.persisted)synchronize(false)});
 window.addEventListener('popstate',()=>synchronize(true));
 window.addEventListener('hashchange',()=>synchronize(true));
 synchronize(false);resume();
 if(location.hash)requestAnimationFrame(()=>synchronize(true));
})();
