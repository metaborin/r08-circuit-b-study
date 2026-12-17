(() => {
  'use strict';
  const sections = [...document.querySelectorAll('.division')];
  const entries = [...document.querySelectorAll('article.unit')];
  const navs = [...document.querySelectorAll('.tools nav a')];
  const input = document.getElementById('q');
  const reset = document.getElementById('reset');
  const result = document.getElementById('result');
  const normalize = s => s.normalize('NFKC').toLowerCase()
    .replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+0x60))
    .replace(/モータ(?!ー)/g,'モーター').replace(/([問元節題])\s+(\d)/g,'$1$2')
    .replace(/p\s*\.?\s*(?=\d{3}\b)/g,'').replace(/\s+/g,' ').trim();
  const sources = entries.map(row=>normalize(row.dataset.find));
  function filter() {
    const search=normalize(input.value);
    const terms=search.split(' ').filter(Boolean);
    let n=0;
    entries.forEach((row,i)=>{
      const hit=terms.every(term=>{
        const field=sources[i];
        if (/^(?:問|例題|単元|節末問題)?[0-9]+$/.test(term)) {
          const re=new RegExp('(?:^|[^0-9])'+term+'(?![0-9])');
          return re.test(field);
        }
        return field.includes(term);
      });
      row.hidden=!hit;if(hit)n++;
    });
    sections.forEach(section=>section.hidden=!section.querySelector('.unit:not([hidden])'));
    result.hidden=!search;
    result.querySelector('p').textContent=n?n+'単元が見つかりました。':'該当する単元がありません。検索語を変えてみてください。';
  }
  function mark(){
    const target=document.getElementById(location.hash.slice(1));
    const active=target?.closest('.division')?.id||'top';
    for (const a of navs){
      if(a.hash==='#'+active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
    }
  }
  function clear(){input.value='';filter()}
  input.addEventListener('input',filter);
  for(const a of navs)a.addEventListener('click',clear);
  window.addEventListener('hashchange',mark);
  window.addEventListener('pageshow',()=>{filter();mark()});
  reset.addEventListener('click',()=>{clear();input.focus()});
  input.parentElement.hidden=false;
  filter();mark();

  // Each PPTX is already compressed. Store the nine originals in a UTF-8 ZIP
  // in memory so the website only needs to host one copy per unit.
  const button=document.getElementById('zip'),info=document.getElementById('zip-info');
  if(location.protocol==='file:'||!window.fetch||!window.TextEncoder||!URL.createObjectURL)return;
  const downloads=[...document.querySelectorAll('a.ppt[download]')];
  const crcTable=Uint32Array.from({length:256},(_,n)=>{
    for(let i=0;i<8;i++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;
    return n>>>0;
  });
  const crc32=bytes=>{
    let n=0xffffffff;
    for(const b of bytes)n=crcTable[(n^b)&255]^(n>>>8);
    return (n^0xffffffff)>>>0;
  };
  function pack(units){
    const enc=new TextEncoder(),local=[],central=[];
    const today=new Date();
    const date=(Math.max(0,today.getFullYear()-1980)<<9)|((today.getMonth()+1)<<5)|today.getDate();
    const time=(today.getHours()<<11)|(today.getMinutes()<<5)|(today.getSeconds()>>>1);
    let cursor=0,last=0;
    for(const entry of units){
      const name=enc.encode(entry.name),data=entry.data;
      const head=new Uint8Array(30);
      const h=new DataView(head.buffer);
      h.setUint32(0,0x04034b50,true);
      h.setUint16(4,20,true);
      h.setUint16(6,0x800,true);
      h.setUint16(10,time,true);h.setUint16(12,date,true);
      h.setUint32(14,crc32(data),true);
      h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);
      h.setUint16(26,name.length,true);
      const dir=new Uint8Array(46),d=new DataView(dir.buffer);
      d.setUint32(0,0x02014b50,true);
      d.setUint16(4,20,true);dir.set(head.subarray(4),6);
      d.setUint32(42,cursor,true);
      local.push(head,name,data);central.push(dir,name);
      cursor+=head.length+name.length+data.length;
      last+=dir.length+name.length;
    }
    const end=new DataView(new ArrayBuffer(22));
    end.setUint32(0,0x06054b50,true);
    end.setUint16(8,units.length,true);end.setUint16(10,units.length,true);
    end.setUint32(12,last,true);end.setUint32(16,cursor,true);
    return new Blob([...local,...central,end.buffer],{type:'application/zip'});
  }
  button.hidden=false;info.hidden=false;
  button.addEventListener('click',async()=>{
    button.disabled=true;
    let count=0;
    info.textContent='全9冊を読み込んでいます…';
    try {
      const files=await Promise.all(downloads.map(async a=>{
        const res=await fetch(a.href);
        if(!res.ok)throw Error('powerpoint');
        const data=new Uint8Array(await res.arrayBuffer());
        if(data[0]!==80||data[1]!==75||data[2]!==3||data[3]!==4)throw Error('invalid');
        info.textContent=(++count)+' / '+downloads.length+' 冊';
        return {data,name:a.download};
      }));
      const url=URL.createObjectURL(pack(files));
      const link=document.createElement('a');
      link.href=url;link.download='電気回路B_学年末_全9単元_授業スライド.zip';
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),90000);
      info.textContent='全9冊のZIPを作成しました。';
    } catch {
      info.textContent='一括保存できませんでした。各単元の保存ボタンもご利用いただけます。';
    } finally {button.disabled=false}
  });
})();
