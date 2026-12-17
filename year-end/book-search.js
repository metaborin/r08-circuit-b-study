(() => {
  'use strict';
  // Unit, section, textbook number, printed page, slide, level, topic, title, movie position, related only.
  const entries = [
    [1,2,"例題1",133,9,"授業","磁束密度","磁束密度 B は何 T か？","unit-1&t=101.333",0],
    [1,2,"問1",133,12,"授業","鉄心の磁束密度","鉄心の断面を通る磁束の密度は？","unit-1&t=138.9",0],
    [1,2,"問2",133,15,"授業","面を貫く磁束","磁束密度から、磁束の総量を求めよう","unit-1&t=170.0",0],
    [2,2,"問4",134,4,"授業","力の向き","左手の親指は、右と左のどちらを指す？","unit-2&t=37.933",0],
    [3,2,"例題3",137,19,"授業","1000 回巻き","例題3　1000 回巻きのコイルに働くトルクは？","torque",0],
    [3,2,"問7",137,22,"授業","電流とトルク","問7　電流を 100 mA から 50 mA に減らすと？","torque&t=64.267",0],
    [4,3,"問2",145,9,"授業","起磁力と電流","1000 回巻きのコイルの起磁力はいくらか？","unit-4&t=108.467",0],
    [5,3,"例題1",145,8,"授業","磁気抵抗","環状鉄心の磁気抵抗を求める準備をしよう","unit-5&t=73.0",0],
    [5,3,"問1",145,13,"授業","別の鉄心の抵抗","別の鉄心の磁気抵抗を求めよう","unit-5&t=136.367",0],
    [6,4,"例題1",162,13,"授業","鎖交数と起電力","磁束が 0.02 Wb から 0.12 Wb に増えたら？","unit-6&t=121.5",0],
    [6,4,"問1",162,7,"授業","起電力の向き","同じ N 極を遠ざけると、起電力はどちら向き？","unit-6&t=61.1",0],
    [7,4,"例題2",165,10,"授業","直角に動く導体","毎秒 100 m で導体を動かすと、起電力は何 V か？","unit-7&t=110.133",0],
    [7,4,"問3",165,12,"授業","大きさと向き","長さ 40 cm、速さ 50 cm/s なら、起電力は？","unit-7&t=132.467",0],
    [8,4,"例題4",171,10,"授業","自己誘導と L","2 V の起電力が生じたコイルの L は何 mH か？","unit-8&t=84.333",0],
    [8,4,"問6",171,14,"授業","自己誘導起電力","0.1 ms で 0.5 A 変化すると、起電力は何 V か？","unit-8&t=144.667",0],
    [9,4,"例題12",183,11,"授業","コイルのエネルギー","200 mH のコイルに 5 A を流すと何 J 蓄えられる？","unit-9&t=118.667",0],
    [9,4,"問24",183,14,"授業","100 mA と W","10 H のコイルに 100 mA を流したときの W は？","unit-9&t=148.933",0]
  ];
  function normalize(text) {
    return text.normalize('NFKC').toLowerCase()
      .replace(/[ぁ-ゖ]/g, c=>String.fromCharCode(c.charCodeAt(0)+96))
      .replace(/モータ(?!ー)/g,'モーター')
      .replace(/p\s*\.?\s*(\d{3})(?!\d)/g,' $1 ').replace(/(\d{3})\s*(?:ページ|頁)/g,' $1 ')
      .replace(/([節\d])\s*(?:ノ|ト)\s*(?=例題|問\d)/g,'$1 ')
      .replace(/(?:第\s*)?([234])\s*節/g,' 第$1節 ')
      .replace(/(例題|問|単元)\s*([0-9]+)/g,' $1$2 ')
      .replace(/[・、,　\s]+/g,' ').trim();
  }
  const records = entries.map(([unit,section,num,pg,slide,level,topic,title,video,related]) => ({
    unit,section,num,pg,slide,level,topic,video,related,
    words:normalize(['単元'+unit,'第'+section+'節',num,pg,level,topic,title].join(' '))
  }));
  function find(text) {
    if (!text.trim() || /節末|章末|[①-⑬]/u.test(text)) return [];
    const terms=normalize(text).split(' ').filter(Boolean);
    if (!terms.length) return [];
    const numbers=terms.filter(t=>/^(例題|問)\d+$/.test(t));
    const keys=terms.filter(t=>!numbers.includes(t));
    return records.filter(r=>(!numbers.length||numbers.includes(r.num))&&keys.every(t=>{
      if (/^\d{3}$/.test(t)) return +t===r.pg;
      if (/^(単元|第)\d+節?$/.test(t)) return r.words.split(' ').includes(t);
      return r.words.includes(t);
    }));
  }
  window.Textbook={find,normalize};
  const panel=document.getElementById('textbook');
  if (!panel) return;
  const list=panel.querySelector('ul'),more=panel.querySelector('.match-heading a');
  function element(tag,text) {
    const node=document.createElement(tag);
    node.textContent=text;
    return node;
  }
  window.Textbook.home=text=>{
    const hits=find(text);
    const n=hits.length;
    list.replaceChildren();
    panel.hidden=!n;
    if (!n) return 0;
    panel.querySelector('h2').textContent='教科書の例題・問　'+n+'題';
    more.href='year-end/units.html?v=1218plan1&q='+encodeURIComponent(text.trim())+'#problems';
    more.textContent=n>4?'全'+n+'題を見る':'単元別に見る';
    for(const r of hits.slice(0,4)){
      const li=document.createElement('li');
      const tag='第'+r.section+'節　単元'+r.unit+'　p.'+r.pg;
      const title=r.num+'　'+r.topic;
      const path='year-end/slides/unit-'+r.unit+'.html?v=1218plan1#page-';
      function link(label,href) {
        const a=element('a',label);
        a.href=href;
        if(label)a.setAttribute('aria-label',tag+' '+title+'の'+label);
        li.append(a);
        return a;
      }
      link('',path+r.slide).append(element('small',tag+'　'+r.level),element('span',title));
      link('問題',path+r.slide);
      link('解説',path+(r.slide+1));
      link(r.related?'関連動画':'動画','year-end/player.html?lesson='+r.video);
      list.append(li);
    }
    return n;
  };
})();
