(() => {
 'use strict';
 const course=window.COURSE||[], practice=window.PRACTICE?.lessons||[];
 const list=course.concat(practice);
 if (!list.length) return;
 const el=id=>document.getElementById(id), v=el('movie'), area=el('screen'), seek=el('seek');
 const clamp=(value,lo,hi)=>Math.min(Math.max(value,lo),hi);
 const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 const param=new URLSearchParams(location.search);
 const key=param.get('lesson')||'unit-0', lesson=list.find(l=>l.id===key);
 if (!lesson) {
   location.replace(/^(?:s[234]-|c-)/.test(key)?'exercises.html':'../index.html#year-end-materials');
   return;
 }
 const exercise=practice.includes(lesson);
 const group=exercise ? window.PRACTICE.groups[lesson.group] : null;
 const old=param.get('version')==='old' && !!lesson.old;
 const rec=old ? lesson.old : lesson, id=lesson.id, stops=rec.q||[];
 const dur=rec.len, file=(old?'videos/':'lessons/')+id+'.mp4?v='+rec.hash;
 const pathFor=(k,legacy=false,t=0)=>'player.html?lesson='+k.id+(legacy&&k.old?'&version=old':'')+(t>0?'&t='+t:'');
 const lookup=id=>list.find(k=>k.id===id);
 const get=k=>{try{return localStorage.getItem('circuit-b:'+k)}catch{return null}};
 const put=(k,x)=>{try{localStorage.setItem('circuit-b:'+k,x)}catch{}};
 const remove=k=>{try{localStorage.removeItem('circuit-b:'+k)}catch{}};
 const offset=Number(param.get('t'))||0;
 const atStart=offset>=dur?0:clamp(offset,0,dur-.3);
 const legacyStops=rec.ch.slice(1).map(([start,name])=>[start,name,start,start]);
 const pauses=old ? legacyStops : stops;
 const entry=exercise?'問題別解説':old?'旧版':'新版';
 const tag=lesson.tag+'　｜　p.'+lesson.pg;
 let playingStarted=false, lastChapter=-1, selected=-1, held=-1, used=new Set();
 let lastTime=atStart, lastSave=0, suppressSave=false, inSeek=false, clearTimer=0, hideTimer=0;
 let ready=false, sliderPressed=false, nextPosition=null, afterSeekPlay=false;
 let captionRows=[], currentCaption=-1;
 document.title=lesson.title+'（'+entry+'）｜電気回路B 授業用プレーヤー';
 el('meta').textContent=tag;
 el('lessonTitle').textContent=lesson.title;
 el('back').href=exercise?'exercises.html#'+id:'../index.html#'+(id==='unit-0'?'year-end':lesson.anchor);
 if(exercise)el('back').lastChild.textContent='問題一覧に戻る';
 function version(k,label,legacy=false) {
   const a=document.createElement('a');
   a.href=pathFor(k,legacy);a.textContent=label;
   const time=document.createElement('time');time.textContent=fmt(Math.round(legacy?k.old.len:k.len));a.append(time);
   if(k===lesson&&!!legacy===old)a.setAttribute('aria-current','page');
   el('versions').append(a);
 }
 if(exercise){
   version(lesson,'問題別解説');
   const nav=document.createElement('a');
   nav.href='exercises.html#'+lesson.group;
   nav.textContent=lesson.group==='c'?'章末の指定4問':group.heading.split('　')[0]+'の指定'+group.ids.length+'問';
   el('versions').append(nav);
 } else if(id==='unit-3'||id==='torque'){
   version(lookup('unit-3'),'本編'); version(lookup('torque'),'計算編'); version(lookup('unit-3'),'旧版',true);
 } else {
   version(lesson,'新版'); if(lesson.old)version(lesson,'旧版',true);
 }
 const timeline=!old&&(lesson.slideTimes||lesson.sheetTimes?.map(([t,p])=>[t,lesson.slides,p]));
 let activeSlide=-1;
 function showCurrentSlide(t) {
   if(!timeline)return;
   const index=timeline.findLastIndex(([time])=>time<=t+.015);
   if(index<0||activeSlide===index)return;
   activeSlide=index;
   const [,deck,page]=timeline[index], a=el('slides'), label=a.querySelector('span');
   a.hidden=false;
   if(!deck){
     a.href='units.html';label.textContent='全9単元のスライド';a.title='単元別スライド';return;
   }
   if(lesson.sheetTimes){
     a.href='slides/'+deck+'.html?v=1218plan1#slide-'+page;
     label.textContent='スライド '+page+' / '+lesson.pages;
     a.title=lesson.title+'　'+page+'枚目';
     return;
   }
   const unit=lookup(deck);
   a.href='slides/'+deck+'.html?v=1218plan1#page-'+page;
   label.textContent=id==='unit-summary'?unit.tag+'の確認問題 '+page+' / '+unit.pages:'スライド '+page+' / '+unit.pages;
   a.title=unit.title+'　'+page+'枚目';
 }
 if(lesson.slides){
   const a=el('slides');
   a.href='slides/'+lesson.slides+'.html'+(exercise?'#slide-'+lesson.start:'');
   a.querySelector('span').textContent=exercise?'この場面のスライド':'授業スライド '+lesson.pages+'枚';a.hidden=false;
 }
 if(old&&lesson.priorPages){
    const slides=el('slides');
    slides.href='slides/'+lesson.slides+'-previous.html';
    slides.querySelector('span').textContent='旧版スライド '+lesson.priorPages+'枚';
 }
 if(lesson.slides||id==='unit-summary'){
   const compact=matchMedia('(max-width:920px)');
   const links=document.querySelector('.lesson-links'),layout=document.querySelector('.layout');
   const placeLinks=()=>{
     if(compact.matches)layout.querySelector('.watch-area').append(links);
     else layout.after(links);
   };
   placeLinks();
   compact.addEventListener('change',placeLinks);
 }
 document.querySelectorAll('.direct').forEach(a=>a.href=file);
 if(id==='torque')area.classList.add('calc');
 const choices=exercise?practice:old?course.filter(k=>k.old):course;
 for(const k of choices){
   const opt=new Option(k.tag+(k.title.startsWith(k.tag)?'':'　'+k.title),pathFor(k,old));
   if(k===lesson)opt.selected=true;
   el('chooser').append(opt);
 }
 el('chooser').addEventListener('change',e=>location.assign(e.target.value));
 const cursor=choices.indexOf(lesson);
 for(const [name,other] of [['previous',choices[cursor-1]],['next',choices[cursor+1]]]){
    const a=el(name);
    if(other){a.href=pathFor(other,old);a.title=other.title;a.setAttribute('aria-label',a.textContent+'　'+other.title)}
    else {a.href=exercise?'exercises.html':'../index.html#year-end-materials';a.querySelector('span').textContent=exercise?'問題一覧':'教材一覧'}
 }
 const related=el('studyLink');
 function recommend(title,links) {
    related.hidden=false;related.replaceChildren();
    const b=document.createElement('b');b.textContent=title;related.append(b);
    for(const [text,href] of links){const a=document.createElement('a');a.href=href;a.textContent=text;related.append(a)}
 }
 if (id==='unit-3'||id==='torque')recommend('p.137の問題を開く',[
    ['例題3','slides/unit-3.html?v=1218plan1#page-19'],['問7','slides/unit-3.html?v=1218plan1#page-22'],
    ...(id==='unit-3'?[['計算編の動画',pathFor(lookup('torque'))]]:[['回転原理の動画',pathFor(lookup('unit-3'))]])
 ]);
 if(id==='unit-summary')recommend('もう一度復習する',Array.from({length:9},(_,i)=>['単元'+(i+1),pathFor(lookup('unit-'+(i+1)),old)]));
 if(id==='final')recommend('第10回の教材',[
   ['確認テストを開く','check.html'],['問題を選ぶ','slides/plan-final.html#slide-2'],
   ['PowerPointを保存','slides/plan-final/slides.pptx']
 ]);
 if(id==='review')recommend('指定問題のスライド',[
   ['A2 問1（1）','slides/plan-chapter.html#slide-3'],['A4 問1','slides/plan-chapter.html#slide-5'],
   ['A4 問2','slides/plan-chapter.html#slide-7'],['B4 問3','slides/plan-chapter.html#slide-10']
 ]);
 if(exercise){
   const url='slides/'+lesson.slides;
   recommend('この問題の教材',[
     ['最初のスライド',url+'.html#slide-'+lesson.start],
     ['全'+group.ids.length+'問のPowerPoint',url+'/slides.pptx'],
     ...(group.focus?[['指定問題のまとめ',pathFor(lookup(group.focus))]]:[]),
     ['指定9問の一覧','exercises.html']
   ]);
   const ppt=related.querySelector('a[href$=".pptx"]');
   if(ppt)ppt.download=group.download;
 }else{
   const library={end2:'s2',end3:'s3',review:'c'}[id];
   if(library&&window.PRACTICE?.groups[library]){
     const group=window.PRACTICE.groups[library], section=group.heading.replace('　','');
     const links=[[section+'の指定'+group.ids.length+'問','exercises.html#'+library],['スライドの目次','slides/'+group.slug+'.html#slide-2']];
     if(related.hidden)recommend('問題ごとに復習する',links);
     else for(const [label,target] of links){
       const link=document.createElement('a');link.href=target;link.textContent=label;related.append(link);
     }
   }
 }
 if(lesson.bookIndex){
   const sheet='slides/'+lesson.slides;
   const resources=[[old?'新版のスライド':'スライドの目次',sheet+'.html?v=1218plan1#page-2'],
     ['例題・問 全'+lesson.bookCount+'題',sheet+'.html?v=1218plan1#page-'+lesson.bookIndex],
     ['PowerPointを保存',sheet+'/slides.pptx'],['単元一覧','units.html?v=1218plan1#'+lesson.slides]];
   if(related.hidden)recommend(lesson.tag+'の教材',resources);
   else for(const [title,href] of resources){
     const link=document.createElement('a');link.href=href;link.textContent=title;related.append(link);
   }
   const ppt=related.querySelector('a[href$=".pptx"]');
   if(ppt){ppt.download=lesson.download;ppt.href+='?v=1218plan1'}
 }
 el('duration').textContent=fmt(Math.round(dur));seek.max=dur;
 v.setAttribute('aria-label',lesson.title+'の動画、'+entry);
 for(const a of related.querySelectorAll('a[href$=".pptx"]')) {a.href+='?v=1218plan1';if(!a.download&&lesson.download)a.download=lesson.download}
 v.poster='covers/'+(exercise?'ex-':old?'legacy-':'new-')+id+(exercise?'':'-title')+'.webp?v=1218plan1';
 let paintCaption=()=>{};
 const hasTranscript=!old;
 el('transcript').hidden=!hasTranscript;
 const vtt='lessons/'+id+'.vtt?v='+rec.hash;
 if(hasTranscript){
   el('vtt').href=vtt;
   const track=document.createElement('track');
   track.kind='captions';track.label='日本語';track.srclang='ja';track.src=vtt;v.append(track);
   const toggle=el('largeText'),panel=el('spoken'),who=panel.querySelector('b'),line=panel.querySelector('span');
   const narrow=matchMedia('(max-width:700px)');
   const native=track.track;
   let timer;
   function render(name,text){
     if(!toggle.checked||!text){panel.hidden=true;return}
     who.textContent=name;
     who.classList.toggle('student',name==='生徒');
     line.textContent=text;
     panel.hidden=false;
   }
   function caption(){
     clearTimeout(timer);
     if(!toggle.checked||v.error||v.ended){panel.hidden=true;return}
     if(held>=0){
       const [at,title,start]=stops[held];
       const prompt=Array.from(native.cues||[]).find(c=>c.startTime>=start-.12 && c.startTime<=at+.02);
       render('発問',prompt?.text.replace(/^[^　]+　/,'').replace(/\r?\n/g,'')||title);
       return;
     }
     const cue=native.activeCues?.[0];
     if(cue && !v.seeking && v.currentTime>=cue.startTime && v.currentTime<cue.endTime){
       const [name,...text]=cue.text.replace(/\r?\n/g,'').split('　');
       render(name,text.join('　'));
     }else{
       timer=setTimeout(()=>{panel.hidden=true},150);
     }
   }
   function apply(){
     toggle.checked=get('largeText')===null?narrow.matches:get('largeText')==='yes';
     if(toggle.checked) native.mode='hidden';
     caption();
   }
   el('captionOption').hidden=false;
   toggle.addEventListener('change',()=>{put('largeText',toggle.checked?'yes':'no');if(toggle.checked)native.mode='hidden';caption()});
   narrow.addEventListener('change',apply);
   native.addEventListener('cuechange',caption);
   track.addEventListener('load',caption);
   track.addEventListener('error',()=>{
     panel.hidden=true;toggle.disabled=true;
     el('captionOption').querySelector('span').textContent='字幕を取得できません';
   });
   v.addEventListener('seeking',()=>{clearTimeout(timer);panel.hidden=true});
   for(const event of ['seeked','play','pause','ended','error'])v.addEventListener(event,caption);
   paintCaption=caption;
   apply();

 }
 const storageKey=old?'auto-old':'auto';
 el('auto').checked=get(storageKey)==='yes';
 el('autoLabel').textContent=old?'目次の区切りで自動停止':'発問のあとで自動停止';
 el('auto').addEventListener('change',()=>{put(storageKey,el('auto').checked?'yes':'no')});
 el('speed').value=get('speed')||'1';if(!el('speed').value)el('speed').value='1';
 const applyRate=()=>{v.playbackRate=Number(el('speed').value)};
 el('speed').addEventListener('change',()=>{applyRate();put('speed',el('speed').value)});
 const side=el('index'), chapterBtns=[],qBtns=[];
 side.classList.toggle('old',old);
 el('toc').querySelector('span').textContent=rec.ch.length;
 el('questions').querySelector('span').textContent=stops.length;
 el('questions').hidden=!stops.length;
 el('indexHint').textContent=old?'旧版の目次から場面を選べます':'黄色の印は発問の停止位置です';
 function pane(questions){
   el('toc').setAttribute('aria-pressed',String(!questions)); el('questions').setAttribute('aria-pressed',String(questions));
   el('jump').hidden=!questions; el('chapters').hidden=questions;
   document.querySelector('.index-list').scrollTop=0;
   const active=questions?qBtns[selected]:chapterBtns[lastChapter];if(active)reveal(active);
 }
 el('toc').onclick=()=>pane(false);el('questions').onclick=()=>pane(true);
 function revealVideo(){
   if(area.classList.contains('wide'))return;
   const rect=area.getBoundingClientRect();
   if(rect.top<0||rect.bottom>innerHeight)area.scrollIntoView({block:'start'});
 }
 function listBtn(container,at,title,click){
   const b=document.createElement('button'); b.type='button';
   const tag=document.createElement('time');tag.textContent=fmt(at);
   const text=document.createElement('span');text.textContent=title;
   b.append(tag,text);b.addEventListener('click',()=>{click();revealVideo()});
   el(container).append(b);return b;
 }
 function mark(at,question){
    const m=document.createElement('i');if(question)m.className='q';
    m.style.left=100*at/dur+'%';el('markers').append(m);
 }
 function reveal(button){
   const list=button.closest('.index-list');if(!list||!button.offsetHeight)return;
   const rect=list.getBoundingClientRect(),r=button.getBoundingClientRect();
   if(r.top<rect.top+1)list.scrollTop+=r.top-rect.top-9;
   else if (r.bottom>rect.bottom-1)list.scrollTop+=r.bottom-rect.bottom+9;
 }
 rec.ch.forEach(([at,title],i)=>{
    const b=listBtn('chapters',at,title,()=>go(at,'play'));
    chapterBtns.push(b);if(i)mark(at,false);
 });
 stops.forEach(([at,title],i)=>{
    const b=listBtn('jump',at,title,()=>{go(at,'hold',i);showHold(i)});
    qBtns.push(b);mark(at,true);
 });
 function updateIndex(t){
   showCurrentSlide(t);
   const a=rec.ch.findLastIndex(c=>c[0]<=t+.015);
   if(a!==lastChapter){
     chapterBtns[lastChapter]?.removeAttribute('aria-current'); lastChapter=a;
     if(chapterBtns[a]){chapterBtns[a].setAttribute('aria-current','step');reveal(chapterBtns[a])}
     if(exercise&&a>=0){
       el('slides').href='slides/'+lesson.slides+'.html#slide-'+(lesson.start+a);
       el('slides').querySelector('span').textContent='スライド '+(a+1)+' / '+lesson.pages;
       el('slides').title=rec.ch[a][1];
     }
   }
   const b=stops.findIndex(([at,,start,answer])=>t>=start-.04&&t<answer+.17);
   if(b!==selected){
      qBtns[selected]?.removeAttribute('aria-current'); selected=b;
      if(qBtns[b]){qBtns[b].setAttribute('aria-current','step');reveal(qBtns[b])}
   }
   if (id==='unit-summary' && a>0){
     related.querySelectorAll('a').forEach((item,i)=>item.toggleAttribute('data-current',a===i+1))
   }
 }
 function update(t=v.currentTime){
   if(!sliderPressed)seek.value=t;
   seek.style.setProperty('--done',(100*clamp(t/dur,0,1))+'%');
   el('now').textContent=fmt(v.ended?Math.round(dur):t);
   seek.setAttribute('aria-valuetext',fmt(t)+' / '+fmt(Math.round(dur)));
   updateIndex(t);
   if(!el('transcript').open||!captionRows.length)return;
   const active=captionRows.findLastIndex(c=>c.at<=t+.03);
   if(active!==currentCaption){
     captionRows[currentCaption]?.btn.removeAttribute('aria-current');currentCaption=active;
     const btn=captionRows[active]?.btn;
     if(btn)btn.setAttribute('aria-current','true');
   }
 }
 function remember(final=false){
   if(suppressSave||!playingStarted||v.error||!ready||inSeek)return;
   const t=v.currentTime;
   if(t>dur-2.2||v.ended){try{const prev=JSON.parse(get('last'));if(prev?.id===id&&prev.old===old)remove('last')}catch{};return}
   if(t<4||(!final&&performance.now()-lastSave<2800))return;
   put('last',JSON.stringify({id,old,media:rec.hash,time:Math.floor(t)}));lastSave=performance.now();
 }
 el('forget').addEventListener('click',()=>{
   remove('last');suppressSave=true;
   el('forgot').textContent='　再生記録を消しました。';
 });
 window.addEventListener('pagehide',()=>remember(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)remember(true)});
 function playState(){
   const on=!v.paused&&!v.ended, label=on?'停止':'再生';
   el('play').classList.toggle('playing',on);
   el('play').setAttribute('aria-label',label);
   el('play').title=label+'（スペース）';el('play').querySelector('span').textContent=label;
   el('bigPlay').hidden=on||!!v.error||held>=0||(!v.ended&&playingStarted)||v.currentTime>0&&!v.ended;
   wake();
 }
 function resetHold(){held=-1;el('hold').hidden=true;paintCaption()}
 function showHold(i){
   held=i;el('hold').hidden=false;paintCaption();
   el('hold').querySelector('span').textContent=old?'目次の区切りです':'考える時間です';
   el('cont').lastChild.textContent=old?'続きへ':'解説へ';playState();
 }
 function begin(){
   if(v.error){el('videoError').hidden=false;return}
   resetHold();
   const result=v.play();
   result?.catch(e=>{if(e.name!=='AbortError'&&e.name!=='NotAllowedError')el('videoError').hidden=false;playState()});
 }
 function toggle(){
   if(inSeek){afterSeekPlay=!afterSeekPlay;return}
   if(v.paused||v.ended)begin();else v.pause();
 }
 function go(position,how='keep',holdIndex=-1){
   const t=clamp(position,0,dur);
   const shouldPlay=how==='play'||how==='keep'&&(!v.paused||afterSeekPlay);
   afterSeekPlay=shouldPlay;
   if(how!=='hold')resetHold();
   else v.pause();
   if(t<lastTime-.08){
     pauses.forEach((row,i)=>{if(t<row[0]-.05)used.delete(i)});
   }
   if(holdIndex>=0)used.add(holdIndex);
   lastTime=t;update(t);el('bigPlay').hidden=true;
   if(!ready){nextPosition=t;v.preload='auto';if(!v.currentSrc)v.load();return}
   inSeek=true;
   if(Math.abs(t-v.currentTime)<.01&&!v.seeking){
      inSeek=false;afterSeekPlay=false;if(shouldPlay)begin();else playState();return;
   }
   v.currentTime=t;
 }
 function autoCheck() {
   if(!ready||inSeek||v.seeking||sliderPressed||v.paused||v.ended)return;
   const time=v.currentTime;
   if (el('auto').checked) {
     const idx=pauses.findIndex(([t],i)=>!used.has(i)&&lastTime<t&&t<=time+.004);
     if(idx!==-1) {
       const t=pauses[idx][0];used.add(idx);v.pause();
       go(t,'hold',idx);showHold(idx);return;
     }
   }
   lastTime=time;
 }
 let raf=0;
 function checkLoop(){
   autoCheck();if(!v.paused&&!v.ended)raf=requestAnimationFrame(checkLoop);
 }
 v.addEventListener('loadedmetadata',()=>{
   ready=true;applyRate();
   const pos=nextPosition??atStart;
   if(pos>0||nextPosition!==null)go(pos,held>=0?'hold':afterSeekPlay?'play':'keep',held);
   else {update();playState()}
   nextPosition=null;
 });
 v.addEventListener('play',()=>{
   resetHold();playingStarted=true;lastTime=v.currentTime;
   cancelAnimationFrame(raf);checkLoop();playState();
 });
 v.addEventListener('pause',()=>{cancelAnimationFrame(raf);remember(true);playState()});
 v.addEventListener('timeupdate',()=>{autoCheck();if(!inSeek&&!sliderPressed)update();remember()});
 v.addEventListener('seeking',()=>{inSeek=true});
 v.addEventListener('seeked',()=>{
   if(v.seeking)return;
   inSeek=false;lastTime=v.currentTime;update();
   if(afterSeekPlay){afterSeekPlay=false;if(v.paused)begin()}
   else playState();
 });
 v.addEventListener('ended',()=>{used.clear();resetHold();update();playState();remember(true)});
 v.addEventListener('error',()=>{ready=false;el('videoError').hidden=false;el('bigPlay').hidden=true});
 el('retry').addEventListener('click',()=>{el('videoError').hidden=true;v.load()});
 el('cont').onclick=()=>{if(held<0||old)begin();else go(stops[held][3],'play')};
 el('play').onclick=toggle;el('bigPlay').onclick=toggle;v.onclick=toggle;
 el('replay').onclick=()=>go(v.currentTime-10);
 el('forward').onclick=()=>go(v.currentTime+10);
 el('mute').onclick=()=>{v.muted=!v.muted};
 v.addEventListener('volumechange',()=>{
   el('mute').classList.toggle('silent',v.muted);el('mute').title=v.muted?'消音を解除':'消音';
   el('mute').setAttribute('aria-label',el('mute').title);
 });
 seek.addEventListener('pointerdown',()=>{sliderPressed=true});
 const release=()=>{sliderPressed=false};
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
 seek.addEventListener('input',()=>go(Number(seek.value)));
 let simulated=false;
 function isWide(){return !!document.fullscreenElement||simulated}
 function wake(){
   clearTimeout(hideTimer);area.classList.remove('playing-quiet');
   if(isWide()&&!v.paused&&!v.ended)hideTimer=setTimeout(()=>{
      if(!v.paused&&!sliderPressed&&!area.querySelector('#transport:hover, .class-tools:hover, select:focus'))area.classList.add('playing-quiet');
   },2900);
 }
 function wideState(){
   const on=isWide();area.classList.toggle('wide',on);
   el('full').setAttribute('aria-label',on?'全画面を終了':'全画面');
   el('full').title=(on?'全画面を終了':'全画面')+'（F）';wake();
 }
 async function fullscreen(){
   if(simulated){simulated=false;wideState();return}
   if(document.fullscreenElement){await document.exitFullscreen();return}
   try{await area.requestFullscreen()}catch{simulated=true;wideState()}
 }
 el('full').onclick=fullscreen;
 document.addEventListener('fullscreenchange',wideState);
 ['mousemove','pointerdown','touchstart','focusin'].forEach(evt=>area.addEventListener(evt,wake,{passive:true}));
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&simulated){fullscreen();return}
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest('select,input:not(#seek),textarea,[contenteditable]'))return;
   const interactive=e.target.closest('button,a,summary');
   if(e.key===' '&&interactive&&interactive.matches(':focus-visible')&&!interactive.matches('#play,#bigPlay'))return;
   if(e.key===' '||e.key.toLowerCase()==='k'){e.preventDefault();if(!e.repeat)toggle()}
   else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(v.currentTime+(e.key==='ArrowLeft'?-5:5))}
   else if(e.key.toLowerCase()==='f'){e.preventDefault();if(!e.repeat)fullscreen()}
   else if(e.key.toLowerCase()==='m'){e.preventDefault();if(!e.repeat)v.muted=!v.muted}
   wake();
 });
 el('copy').addEventListener('click',async()=>{
   const path=new URL(pathFor(lesson,old,Math.floor(v.currentTime)),location.href).href;
   clearTimeout(clearTimer);
   try{
     await navigator.clipboard.writeText(path);el('copyText').hidden=true;
     el('copyMessage').textContent='リンクをコピーしました';
     clearTimer=setTimeout(()=>{el('copyMessage').textContent=''},3600);
   }catch{
     el('copyText').value=path;el('copyText').hidden=false;el('copyText').select();el('copyMessage').textContent='選択したURLをコピーできます';
   }
 });
 el('transcript').addEventListener('toggle',async()=>{
   if (!el('transcript').open||old)return;
   const parent=el('utterances');
   if(!captionRows.length){
      try{
       const response=await fetch(vtt);
       if(!response.ok)throw Error();
       const source=await response.text();parent.replaceChildren();
       const blocks=source.trim().split(/\r?\n\r?\n/).slice(1);
       for(const block of blocks) {
         const [stamp,...lines]=block.split(/\r?\n/);
         const [h,m,s]=stamp.split(' --> ')[0].split(':').map(Number);
         const at=h*3600+m*60+s;
         const [name,...speech]=lines.join('').split('　');
         const btn=document.createElement('button');btn.type='button';
         const time=document.createElement('time');time.textContent=fmt(at);
         const who=document.createElement('b');who.textContent=name;if(name==='生徒')who.className='student';
         const text=document.createElement('span');text.textContent=speech.join('　');
         btn.append(time,who,text);btn.onclick=()=>{go(at,'play');revealVideo()};parent.append(btn);captionRows.push({btn,at});
       }
      }catch{parent.textContent='字幕の一覧を表示できませんでした。映像内にも字幕があります。';return}
   }
   update();const target=captionRows[currentCaption]?.btn;
   if(target)parent.scrollTop=target.getBoundingClientRect().top-parent.getBoundingClientRect().top+parent.scrollTop-9;
 });
 el('fallback').hidden=true;el('player').hidden=false;
 v.controls=false;v.src=file;update(atStart);
})();
