(() => {
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const storage='circuit-b:check:1218';
  const items=$$('.item'),links=$$('.quiz-nav a'), start=$('#start'),reset=$('#reset');
  let until=0,remaining=1200000,clock=0;
  let marks=Array(7).fill('');
  try{
    const saved=JSON.parse(sessionStorage.getItem(storage));
    if(saved&&Array.isArray(saved.marks)&&saved.marks.length===7&&saved.marks.every(x=>['ok','retry',''].includes(x)))marks=saved.marks;
    if(saved&&Number.isFinite(saved.remaining)&&saved.remaining>=0&&saved.remaining<=1200000)remaining=saved.remaining;
    if(saved&&Number.isFinite(saved.until)&&saved.until>0&&saved.until<=Date.now()+1200000)until=saved.until;
  } catch {}
  function save(){
    try{sessionStorage.setItem(storage,JSON.stringify({until,remaining,marks}))} catch {}
  }
  function tick(){
    const time=Math.ceil((until?Math.max(0,until-Date.now()):remaining)/1000);
    const m=Math.floor(time/60), s=time%60;
    $('#remain').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
    if(time===0&&until){until=0;remaining=0;clearInterval(clock);save()}
    start.textContent=until?'一時停止':time===0?'もう一度開始':remaining<1200000?'再開':'タイマー開始';
    const msg=time===0?'20分が経ちました。解説を開いて答え合わせをしましょう。':'';
    if($('#notice').textContent!==msg)$('#notice').textContent=msg;
    $('.clock').classList.toggle('done',!time);
  }
  start.addEventListener('click',()=>{
    if(until){remaining=Math.max(0,until-Date.now());until=0;clearInterval(clock)}
    else{if(!remaining)remaining=1200000;until=Date.now()+remaining;clock=setInterval(tick,250)}
    tick();save();
  });
  reset.addEventListener('click',()=>{clearInterval(clock);remaining=1200000;until=0;tick();save()});
  if(until)clock=setInterval(tick,250);
  tick();
  window.addEventListener('pageshow',tick);
  function sync(){
    let ok=0,retry=0;
    items.forEach((box,i)=>{
       const value=marks[i];
       if(value==='ok')ok++;
       if(value==='retry')retry++;
       if(value)links[i].dataset.mark=value;else delete links[i].dataset.mark;
       const text=value==='retry'?'、解き直す':value==='ok'?'、解けた':'';
       links[i].setAttribute('aria-label','第'+(i+1)+'問　'+box.querySelector('h2').textContent+text);
       box.querySelectorAll('[data-judge]').forEach(a=>a.setAttribute('aria-pressed',String(value===a.dataset.judge)));
    });
    $('#progress').textContent='解けた '+ok+' 問 ／ 解き直す '+retry+' 問';
    $('.feedback').hidden=ok+retry===0;
    $('#again').hidden=!retry;
    $('#clear').hidden=ok+retry===0;
  }
  const jump=(i)=>{
    if(i<0)return;
    const article=items[i];article.querySelector('details').open=false;
    article.querySelector('summary').focus({preventScroll:true});location.hash=article.id;
    article.scrollIntoView({block:'start'});
  };
  items.forEach((box,i)=>{
    box.querySelectorAll('[data-judge]').forEach(a=>a.addEventListener('click',()=>{
      marks[i]=marks[i]===a.dataset.judge?'':a.dataset.judge;
      save();sync();
    }));
  });
  $('#again').addEventListener('click',()=>jump(marks.indexOf('retry')));
  $('#clear').addEventListener('click',()=>{marks.fill('');save();sync()});
  $('#close-all').addEventListener('click',()=>{
    $$('details').forEach(a=>a.open=false);
    jump(marks.includes('retry')?marks.indexOf('retry'):0);
  });
  function indicate(){
    const y=Math.min(190,innerHeight*.28);
    let index=items.findLastIndex(a=>a.getBoundingClientRect().top<=y);
    if(index<0)index=0;
    links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  }
  let pending=false;
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{indicate();pending=false})}},{passive:true});
  addEventListener('resize',indicate);
  const printSheet=key=>{
    const states=$$('details').map(a=>a.open);
    document.body.classList.toggle('print-key',key);
    if(key)$$('details').forEach(a=>a.open=true);
    try {window.print()} finally {
      document.body.classList.remove('print-key');
      $$('details').forEach((a,i)=>a.open=states[i]);
    }
  };
  $('#print').addEventListener('click',()=>printSheet(false));
  $('#print-key').addEventListener('click',()=>printSheet(true));
  $$('.mark,.paper-actions,.clock,#close-all').forEach(a=>a.hidden=false);
  sync();indicate();
})();
