(() => {
 'use strict';
 const lessons = window.LESSONS || [], resources = window.RESOURCES || [];
 const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
 const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const mathText=window.StudyMath.text, mathHTML=window.StudyMath.html, fraction=window.StudyMath.fraction;
 const KEY='r08-circuit-b-study-v1';
 let storageAvailable=true, state={completed:[],answers:{},lastLesson:null,history:[]};
 try {const saved=JSON.parse(localStorage.getItem(KEY)||'null'); if(saved&&Array.isArray(saved.completed)&&saved.answers&&typeof saved.answers==='object')state={...state,...saved};} catch(e) {storageAvailable=false;}
 state.completed=state.completed.filter(id=>lessons.some(l=>l.id===id));
 state.answers=Object.fromEntries(Object.entries(state.answers).filter(([key])=>lessons.some(l=>key.startsWith(l.id+':'))));
 if(!lessons.some(l=>l.id===state.lastLesson))state.lastLesson=null;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){storageAvailable=false; toast('このブラウザでは記録を保存できません。学習は続けられます。');}updateProgress();};
 const resourceTopics=[['capacitor','コンデンサ'],['magnets','磁石・磁極'],['field','磁界の向き・強さ'],['circle','円形コイル'],['wire','直線導体'],['solenoid','ソレノイド'],['toroid','環状コイル'],['review','まとめ・復習']];

 const visualTopics = {
  capacitor:{diagram:'capacitor-parallel',pages:'p.102–109',description:'並列・直列、電荷、エネルギー'},
  magnets:{diagram:'magnet-field',pages:'p.118–121',description:'磁石の性質・磁極に働く力'},
  field:{diagram:'pole-field',pages:'p.122–125',description:'右ねじの法則・磁界の強さ'},
  circle:{diagram:'circle-field',pages:'p.126',description:'円形コイルの中心の磁界'},
  wire:{diagram:'wire-field',pages:'p.127–128',description:'直線導体のまわりの磁界'},
  solenoid:{diagram:'solenoid-field',pages:'p.129',description:'長いコイルの内部の磁界'},
  toroid:{diagram:'toroid-field',pages:'p.130',description:'環状コイルの内部の磁界'},
  review:{diagram:'magnet-field',pages:'p.131・指定問題',description:'電流と磁界のまとめ・復習'}
 };
 const diagramDescriptions = {
  'capacitor-parallel':'並列接続のコンデンサ。どちらにも同じ電圧Vがかかる。',
  'capacitor-series':'直列接続のコンデンサ。未充電から充電すると電荷の大きさが等しくなる。',
  'capacitor-energy':'コンデンサの正負の極板と、蓄えられるエネルギー。',
  'magnet-field':'棒磁石の磁力線。磁石の外側ではN極からS極へ向かう。',
  'wire-field':'紙面の手前へ流れる電流と、反時計回りの同心円状の磁界。',
  'circle-field':'円形コイルを流れる電流と中心の磁界。rはコイルの半径。',
  'solenoid-field':'十分に長いソレノイドの内部の磁界。Nは1メートル当たりの巻数。',
  'toroid-field':'環状コイルの内部の磁界。rは平均半径、Nは全体の巻数。',
  'pole-field':'N極から広がる磁界と、磁界内のN極に働く力。'
 };
 const lessonDiagrams = {parallel:'capacitor-parallel',series:'capacitor-series',energy:'capacitor-energy','capacitor-summary':'capacitor-parallel',poles:'magnet-field',direction:'wire-field','point-field':'pole-field','current-field':'circle-field'};
 function diagramImage(name, decorative=false){return `<img src="assets/diagrams/${name}.svg?v=20261117-fractions1" alt="${decorative?'':escape(diagramDescriptions[name]||'学習の図')}" width="480" height="280" loading="lazy">`;}
 function diagramFigure(name,caption=''){return `<figure class="diagram-figure">${diagramImage(name)}${caption?`<figcaption>${escape(caption)}</figcaption>`:''}</figure>`;}
 function scopeOverview(){return `<div class="scope-overview">
  <article class="scope-topic-card capacitor"><div class="scope-topic-figure">${diagramImage('capacitor-parallel')}</div><div class="scope-topic-body"><small>第3章 静電気</small><h2>コンデンサ</h2><p><strong>教科書 p.102–109</strong><br>並列・直列、電荷の再分配、エネルギー</p><div class="scope-topic-links"><a href="#scope/capacitor">範囲・指定問題を確認 <span aria-hidden="true">→</span></a><a href="#resources/topic/capacitor">この単元の授業教材 <span aria-hidden="true">→</span></a></div></div></article>
  <article class="scope-topic-card magnetic"><div class="scope-topic-figure">${diagramImage('magnet-field')}</div><div class="scope-topic-body"><small>第4章 磁気・1節</small><h2>電流と磁界</h2><p><strong>教科書 p.118–131</strong><br>磁石・磁極、磁界の向き、磁界の計算</p><div class="scope-topic-links"><a href="#scope/magnetic">範囲・指定問題を確認 <span aria-hidden="true">→</span></a><a href="#resources/topic/magnetic">この単元の授業教材 <span aria-hidden="true">→</span></a></div></div></article>
 </div>`;}
 function topicPicker(){return `<div class="topic-picker" role="group" aria-label="図から教材の単元を選ぶ">${resourceTopics.map(([id,title])=>{const t=visualTopics[id];return `<button type="button" class="topic-pick ${resourceTopic===id?'active':''}" data-resource-topic="${id}" aria-pressed="${resourceTopic===id}">${diagramImage(t.diagram,true)}<span class="topic-pick-copy"><strong>${title}</strong><small>${t.pages}</small></span><span class="topic-count">${resources.filter(r=>resourceTopicOf(r)===id).length}点</span></button>`;}).join('')}</div>`;}

 let toastTimer, practice=null, resourceFilter='all', resourceTopic='all', resourceQuery='', unitFilter='all';
 let activeResource=null, activePartIndex=0, playbackVersion=0;
 let usagePlayer;
 function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3000);}
 function updateProgress(){const n=state.completed.length;$('#sidebar-progress').style.width=`${lessons.length?n/lessons.length*100:0}%`;$('#sidebar-progress-text').textContent=`${n} / ${lessons.length} 単元 学習済み`;}
 function heading(en,title,desc){return `<div class="page-heading"><div class="eyebrow">${en}</div><h1>${title}</h1><p>${desc}</p></div>`;}
 function meta(l){return `<div class="meta"><span class="tag ${l.category==='magnetic'?'blue':''}">${l.category==='magnetic'?'電流と磁界':'コンデンサ・静電気'}</span><span>教科書 ${escape(l.pages)}</span><span>約${l.minutes}分</span></div>`;}

 function unitCard(l,i){return `<a href="#lesson/${l.id}" class="unit-card"><div class="unit-visual">${diagramImage(lessonDiagrams[l.id],true)}</div><span class="unit-number">${String(i+1).padStart(2,'0')}</span><div class="unit-card-body"><h3>${escape(l.title)}</h3><p>${escape(l.summary)}</p>${meta(l)}</div>${state.completed.includes(l.id)?'<span class="completed-badge">✓ 学習済</span>':'<span class="unit-arrow" aria-hidden="true">›</span>'}</a>`;}
 function resourceTopicOf(r){return r.topic||(r.category==='capacitor'?'capacitor':'review');}
 function resourceTopicName(r){return resourceTopics.find(([id])=>id===resourceTopicOf(r))?.[1]||'授業教材';}
 function resourceTypeLabel(r){return r.type==='video'?'動画':r.type==='print'?'プリント':'スライド';}
 function resourceCard(r){const label=resourceTypeLabel(r),split=r.type==='video'&&Array.isArray(r.parts)&&r.parts.length>1;return `<article class="resource-card"><button type="button" class="resource-cover" data-resource="${escape(r.id)}" aria-haspopup="dialog" aria-label="${escape(r.title+(r.type==='video'?'の動画を再生':'の'+label+'を開く'))}"><img src="${escape(r.thumb)}" alt="" loading="lazy"><span class="cover-action" aria-hidden="true">${r.type==='video'?'▶':'▤'}</span><span class="cover-label">${r.type==='video'?'▶ 動画 · '+escape(r.duration||''):'▤ '+label+' · '+escape(r.pages||'')+'ページ'}</span></button><div class="resource-info"><div class="resource-topic-label">${escape(resourceTopicName(r))}${split?`<span>${r.parts.length}本に分割</span>`:''}</div><h3>${escape(r.title)}</h3><p>${escape(r.subtitle||'')}</p>${r.note?`<div class="resource-note">${escape(r.note)}</div>`:''}<button class="button secondary" data-resource="${escape(r.id)}">${r.type==='video'?'動画を見る　▶':label+'を開く　↗'}</button>${r.originalFile?'<span class="resource-original-hint">PowerPointのダウンロードもできます</span>':''}</div></article>`;}

 function notebookNotice(){return '<details class="archive-notebook"><summary>当時のノート提出日</summary><dl class="notebook-deadlines"><div><dt>甲組：</dt><dd><time datetime="2026-12-02">12月2日（水）</time> 3限</dd></div><div><dt>乙組：</dt><dd><time datetime="2026-12-04">12月4日（金）</time> 1限</dd></div></dl><p class="notebook-notice-note">提出日は、各クラスとも2学期期末テスト後の最初の電気回路Bの授業でした。</p></details>';}
 function home(){const next=lessons.find(l=>l.id===state.lastLesson&&!state.completed.includes(l.id))||lessons.find(l=>!state.completed.includes(l.id))||lessons[0];const videos=resources.filter(r=>r.type==='video').length,slides=resources.filter(r=>r.type==='slide').length;
 const featured=['capacitor-review','video-capacitor-review','magnetic-lesson','video-magnets','lesson-magnetic-review','video-magnetic-review'].map(id=>resources.find(r=>r.id===id)).filter(Boolean);
 return `<section class="study-hero"><div class="study-hero-copy">
   <div class="eyebrow">返却済み</div><h1>2学期期末テストの解き直し</h1>
   <p>返却された答案を手元に置いて、間違えた問題の番号から解説を開こう。</p>
   <div class="hero-actions"><a class="button" href="#exam-review">問題・模範解答・解説を見る <span aria-hidden="true">→</span></a>
   <a class="button secondary" href="#scope">当時のテスト範囲</a><a class="button secondary" href="#resources">当時の授業教材</a></div>
   </div><aside class="study-start-note"><h2>解き直しの進め方</h2><ol>
   <li><strong>問題番号を選ぶ</strong><span>答案で、もう一度解きたい問題を探す</span></li>
   <li><strong>考え方を確かめる</strong><span>解説と自分の途中式や図を見比べる</span></li>
   <li><strong>自分で解き直す</strong><span>模範解答を閉じ、答えと単位を確認する</span></li>
   </ol></aside></section>
 <section class="section home-scope"><div class="section-heading"><div><div class="section-kicker">01 · テスト範囲</div><h2>2学期期末で出題した範囲</h2><p>章末問題は指定された番号だけ。詳しくは範囲表で確認しよう。</p></div><a href="#scope/problems" class="text-link">指定問題の一覧 <span aria-hidden="true">→</span></a></div>${scopeOverview()}</section>
 <section class="section home-materials"><div class="section-heading"><div><div class="section-kicker">02 · 授業の教材</div><h2>動画・スライドで復習</h2><p>画像をクリックすると開きます。動画は開くと再生が始まります。</p></div><a href="#resources" class="text-link">全${resources.length}点を見る <span aria-hidden="true">→</span></a></div><div class="material-type-links"><a class="material-type-link video" href="#resources/type/video"><span class="material-type-icon" aria-hidden="true">▶</span><strong>動画で解き方をたどる</strong><span>${videos}本の動画 <b aria-hidden="true">→</b></span></a><a class="material-type-link slide" href="#resources/type/slide"><span class="material-type-icon" aria-hidden="true">▤</span><strong>スライドで要点を確認</strong><span>${slides}点のスライド <b aria-hidden="true">→</b></span></a></div><div class="resource-grid home-resource-grid">${featured.map(resourceCard).join('')}</div></section>
 <section class="section secondary-learning"><div class="section-heading"><div><div class="section-kicker">03 · もう少し練習したいときに</div><h2>理解を助ける学習ツール</h2><p>解説と確認問題は、授業教材・教科書での学習を補うために使おう。</p></div></div><div class="support-links"><a href="#units"><strong>図と解説で理解する <span aria-hidden="true">→</span></strong><span>8単元の要点と、段階ごとの計算例</span></a><a href="#formulas"><strong>形から公式を選ぶ <span aria-hidden="true">→</span></strong><span>回路・導体の図と公式をセットで確認</span></a><a href="#practice"><strong>確認問題に取り組む <span aria-hidden="true">→</span></strong><span>自習用の24問で理解をチェック</span></a><a href="#lab"><strong>数値を変えて確かめる <span aria-hidden="true">→</span></strong><span>容量・電圧・電流と計算結果の関係</span></a></div>${next?`<div class="continue-study"><span>補助学習の記録：${state.completed.length} / ${lessons.length} 単元 学習済み</span><a href="#lesson/${next.id}" class="text-link">${state.lastLesson?'続きの解説を読む':'単元の解説を読む'} <span aria-hidden="true">→</span></a></div>`:''}</section>`;
 }
 function units(){return heading('補助学習 · 図と解説','図から単元を選ぼう','授業の教材で復習したあとに。回路や磁界の図を見ながら、ポイントと計算例を確かめよう。')+`<div class="chips" aria-label="単元の絞り込み">${[['all','すべて'],['capacitor','コンデンサ・静電気'],['magnetic','電流と磁界']].map(([id,name])=>`<button class="chip ${unitFilter===id?'active':''}" data-unit-filter="${id}" aria-pressed="${unitFilter===id}">${name}</button>`).join('')}</div><div class="unit-grid">${lessons.map((l,i)=>({l,i})).filter(({l})=>unitFilter==='all'||unitFilter===l.category).map(({l,i})=>unitCard(l,i)).join('')}</div><p class="storage-note">学習済みのチェックは、この端末・ブラウザにだけ保存されます。先生への送信はありません。</p>`;}

 function resourcePage(){const videos=resources.filter(r=>r.type==='video').length,slides=resources.filter(r=>r.type==='slide').length,prints=resources.filter(r=>r.type==='print').length;return heading('授業の教材','授業の動画・スライド・プリント','復習したい単元を図から選ぼう。教材の画像をクリックすると、動画・スライド・プリントが開きます。')+`<div class="resource-intro"><span>動画 <strong>${videos}本</strong> · スライド <strong>${slides}点</strong> · プリント <strong>${prints}点</strong></span><a class="text-link" href="#scope">テスト範囲・指定問題を確認 <span aria-hidden="true">→</span></a></div>${topicPicker()}<div class="resource-toolbar"><label class="resource-search" for="resource-search"><span>教材を検索</span><input id="resource-search" type="search" value="${escape(resourceQuery)}" placeholder="例：並列、右ねじ、問7"></label><label class="resource-topic-select" for="resource-topic"><span>単元で絞り込む</span><select id="resource-topic"><option value="all" ${resourceTopic==='all'?'selected':''}>すべての単元</option><option value="magnetic" ${resourceTopic==='magnetic'?'selected':''}>電流と磁界（全単元）</option>${resourceTopics.map(([id,name])=>`<option value="${id}" ${resourceTopic===id?'selected':''}>${name}</option>`).join('')}</select></label></div><div class="resource-filter-row"><div class="chips" aria-label="教材の種類">${[['all','すべて'],['video','▶ 動画'],['slide','▤ スライド'],['print','▤ プリント']].map(([id,name])=>`<button class="chip ${resourceFilter===id?'active':''}" data-resource-filter="${id}" aria-pressed="${resourceFilter===id}">${name}</button>`).join('')}</div><p id="resource-count" role="status" aria-live="polite"></p><button type="button" class="text-link" data-clear-resources>絞り込みを解除</button></div><div class="material-groups" id="resource-results"></div><div class="notice"><strong>教材に範囲外の説明が含まれる場合は、各教材の注記を確認してください。</strong> 動画は開くと音声付きで再生が始まります。ブラウザで止まる場合は再生ボタンを押してください。${resources.some(r=>r.type==='video'&&Array.isArray(r.parts)&&r.parts.length>1)?'分割された動画は、順番に続けて再生できます。':''}</div>`;}
 function filterResources(){const term=resourceQuery.normalize('NFKC').toLowerCase().trim();const matches=resources.filter(r=>(resourceFilter==='all'||resourceFilter===r.type)&&(resourceTopic==='all'||(resourceTopic==='magnetic'?resourceTopicOf(r)!=='capacitor':resourceTopic===resourceTopicOf(r)))&&[r.title,r.subtitle,r.note,resourceTypeLabel(r),resourceTopicName(r),...(r.tags||[])].join(' ').normalize('NFKC').toLowerCase().includes(term));
  $('#resource-results').innerHTML=resourceTopics.map(([id,name])=>{const group=matches.filter(r=>resourceTopicOf(r)===id);if(!group.length)return '';return `<section class="material-group" aria-labelledby="materials-${id}"><div class="material-group-heading"><div><h2 id="materials-${id}">${name}</h2><span>${visualTopics[id].description} · ${visualTopics[id].pages}</span></div><a href="#scope/${id==='capacitor'?'capacitor':'magnetic'}" class="text-link">範囲を確認 <span aria-hidden="true">→</span></a></div><div class="resource-grid">${group.map(resourceCard).join('')}</div></section>`;}).join('')||'<p class="empty">該当する教材がありません。「絞り込みを解除」するか、別の言葉で探してみてください。</p>';
  $('#resource-count').textContent=`${matches.length} / ${resources.length} 点を表示`;
  $$('[data-resource-topic]').forEach(b=>{const selected=b.dataset.resourceTopic===resourceTopic;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',selected);});
 }
 function setResourceTopic(topic){resourceTopic=topic;$('#resource-topic').value=topic;filterResources();}
 function lessonVisualSection(l){const images=l.id==='current-field'?['circle-field','wire-field','solenoid-field','toroid-field']:[lessonDiagrams[l.id]];const related=resources.filter(r=>r.lessons.includes(l.id));return `<section class="lesson-visual-grid"><div class="lesson-diagrams">${images.map(name=>diagramFigure(name)).join('')}</div><div class="lesson-materials"><div class="section-kicker">授業の教材と一緒に</div><h2>授業の教材で確認</h2><p>先に授業の説明を見返してから、下の解説と例題へ進もう。</p><div class="lesson-material-links">${related.map(r=>`<button type="button" class="button secondary" data-resource="${r.id}">${r.type==='video'?'▶ 動画':'▤ '+resourceTypeLabel(r)}<br>${escape(r.title)}</button>`).join('')}</div><a href="#resources" class="text-link">授業教材をすべて見る <span aria-hidden="true">→</span></a></div></section>`;}
 function videoParts(r){return Array.isArray(r.parts)&&r.parts.length?r.parts:[{file:r.file,duration:r.duration,start:0}];}
 function partStart(value){if(typeof value==='string')return value;const seconds=Math.max(0,Math.floor(Number(value)||0)),minutes=Math.floor(seconds/60);return `${minutes}:${String(seconds%60).padStart(2,'0')}`;}
 function partLabel(part,index,total){return part.label||`${index+1} / ${total}（${partStart(part.start)}〜）`;}
 function setResourceLinks(file){$('#resource-direct').href=file;$('#resource-download').href=file;}
 function selectResourcePart(index,autoplay=false){
  const r=activeResource,video=$('#resource-video');if(!r||r.type!=='video'||!video)return;
  const parts=videoParts(r);if(!Number.isInteger(index)||index<0||index>=parts.length)return;
  usagePlayer?.beforePartChange();
  const version=++playbackVersion;activePartIndex=index;video.pause();video.src=parts[index].file;video.load();setResourceLinks(parts[index].file);
  $$('#resource-body [data-video-part]').forEach(button=>{const selected=Number(button.dataset.videoPart)===index;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',selected);});
  const current=$('#resource-part-current');if(current)current.textContent=`表示中：${partLabel(parts[index],index,parts.length)}`;
  const status=$('#resource-playback-status');status.hidden=true;status.textContent='';
  if(autoplay){const playing=video.play();if(playing&&typeof playing.catch==='function')playing.catch(()=>{if(version!==playbackVersion||activeResource!==r)return;status.hidden=false;status.textContent='動画を開きました。再生ボタンを押して続けてください。';});}
 }
 function closeResourceMedia(){usagePlayer?.close();usagePlayer=undefined;playbackVersion++;activeResource=null;const video=$('#resource-video');if(video){video.pause();video.removeAttribute('src');video.load();}$('#resource-body').innerHTML='';}
 function showResource(id){
  const r=resources.find(v=>v.id===id);if(!r)return;closeResourceMedia();activeResource=r;activePartIndex=0;$('#resource-title').textContent=r.title;
  const parts=r.type==='video'?videoParts(r):[],split=parts.length>1;
  const partPicker=split?`<section class="video-parts" aria-label="分割動画を選ぶ"><p>この教材は${parts.length}本に分かれています。1本が終わると、次の動画へ続けて進みます。</p><div class="video-part-buttons">${parts.map((part,index)=>`<button class="chip" data-video-part="${index}" aria-pressed="false">${escape(partLabel(part,index,parts.length))}</button>`).join('')}</div><p id="resource-part-current" class="resource-part-current" aria-live="polite"></p></section>`:'';
  $('#resource-body').innerHTML=(r.type!=='video'?`<a class="mobile-pdf-open" href="${escape(r.file)}" target="_blank" rel="noopener">${resourceTypeLabel(r)}を別タブで開く ↗</a>`:'')+(r.note?`<p class="resource-advisory">${escape(r.note)}</p>`:'')+partPicker+(r.type==='video'?`<video id="resource-video" controls playsinline preload="metadata" poster="${escape(r.thumb)}">動画を再生できない場合は、下の「別タブで開く」を使ってください。</video><p id="resource-playback-status" class="resource-playback-status" role="status" hidden></p>`:`<iframe src="${escape(r.file)}#view=FitH" title="${escape(r.title)} PDF"></iframe>`);
  const original=$('#resource-original');original.hidden=!r.originalFile;if(r.originalFile)original.href=r.originalFile;else original.removeAttribute('href');
  if(!$('#resource-dialog').open)$('#resource-dialog').showModal();
  if(r.type==='slide')window.StudyUsage?.slideOpen(r.id);
  if(r.type==='video')usagePlayer=window.StudyUsage?.observeVideo($('#resource-video'),r.id);
  if(r.type==='video'){const video=$('#resource-video');video.addEventListener('playing',()=>{if(activeResource===r)$('#resource-playback-status').hidden=true;});video.addEventListener('ended',()=>{if(activeResource!==r||!$('#resource-dialog').open)return;if(activePartIndex+1<parts.length)selectResourcePart(activePartIndex+1,true);else{const status=$('#resource-playback-status');status.hidden=false;status.textContent='最後まで再生しました。もう一度見るときは、再生ボタン'+(split?'または上の動画番号':'')+'を選んでください。';}});selectResourcePart(0,true);}else setResourceLinks(r.file);
 }
 function quizCard(l,qi,session=false){const q=l.quiz[qi],key=`${l.id}:${qi}`,answer=session?practice.answers[practice.index]:state.answers[key];const answered=Number.isInteger(answer);return `<div class="quiz-card"><div class="quiz-number">${session?'CHECK '+String(practice.index+1).padStart(2,'0'):'CHECK '+String(qi+1).padStart(2,'0')}</div><h3>${mathText(q.question)}</h3><div class="options">${q.options.map((opt,i)=>`<button class="option ${answered?(i===q.answer?'correct':i===answer?'wrong':''):''}" ${answered?'disabled':''} data-answer="${i}" data-lesson="${l.id}" data-question="${qi}" ${session?'data-session="true"':''}><span class="option-letter">${String.fromCharCode(65+i)}</span><span>${mathText(opt)}</span>${answered&&i===q.answer?'<span aria-label="正解">✓</span>':''}</button>`).join('')}</div>${answered?`<div class="feedback ${answer===q.answer?'':'wrong'}" role="status"><strong>${answer===q.answer?'正解です。':'もう一度、ポイントを確認しよう。'} 正答：${String.fromCharCode(65+q.answer)}</strong>${mathText(q.explanation)}</div>`:''}</div>`;}
 function lessonPage(id){const l=lessons.find(l=>l.id===id);if(!l)return heading('NOT FOUND','単元が見つかりません','メニューから単元を選び直してください。');state.lastLesson=id;save();const i=lessons.indexOf(l);return `<div class="lesson-top"><a class="text-link" href="#units">← 単元一覧に戻る</a><div class="meta">LESSON ${String(i+1).padStart(2,'0')} / ${lessons.length}　·　約${l.minutes}分</div></div><div class="lesson-title">${meta(l)}<h1>${escape(l.title)}</h1><p>${escape(l.summary)}</p></div>${l.textbookPractice?`<div class="notice textbook-practice"><strong>教科書で練習</strong><p>${escape(l.textbookPractice)}</p><a href="#scope" class="text-link">範囲・指定問題の一覧を見る →</a></div>`:''}${lessonVisualSection(l)}<div class="lesson-layout"><div><article class="article-card"><h2>まず、ここを理解しよう</h2>${l.sections.map(s=>`<section class="lesson-section"><h3>${escape(s.heading)}</h3>${mathHTML(s.html)}</section>`).join('')}</article><section class="article-card"><div class="eyebrow">WORKED EXAMPLE</div><h2>例題を、一歩ずつ</h2><div class="example-question">${mathText(l.example.question)}</div><div id="solution-steps" data-step="0" data-lesson="${l.id}" aria-live="polite"></div><div class="step-actions"><button class="button small" id="next-step">解き方を1つ見る →</button><button class="text-link" id="all-steps">全部見る</button></div></section><section id="lesson-quiz"><div class="section-heading"><div><h2>理解できたか、確かめよう</h2><p>まずノートで考えてから、答えを選ぼう。</p></div></div><div id="lesson-questions">${l.quiz.map((q,i)=>quizCard(l,i)).join('')}</div><button class="text-link" data-retry-lesson="${l.id}">この単元の問題を解き直す ↻</button></section><div class="notice"><strong>ひと通り学習したら</strong><p>不安なところがあれば、何度でも戻って大丈夫。</p><div style="display:flex;gap:15px;flex-wrap:wrap;margin-top:13px"><button class="button small" data-complete="${l.id}">${state.completed.includes(l.id)?'✓ 学習済み（チェックを外す）':'この単元を学習済みにする ✓'}</button>${lessons[i+1]?`<a href="#lesson/${lessons[i+1].id}" class="button secondary small">次の単元へ →</a>`:'<a href="#practice" class="button secondary small">まとめの確認問題へ →</a>'}</div></div></div><aside class="lesson-aside"><section class="note-card"><div class="eyebrow">GOAL</div><h3>この単元のゴール</h3><ul class="goal-list">${l.goals.map(g=>`<li>${escape(g)}</li>`).join('')}</ul></section><section class="note-card tinted"><div class="eyebrow">ONE POINT</div><h3>ここに気をつけよう</h3><p>${mathText(l.tip)}</p></section><section class="note-card"><h3>あわせて見よう</h3>${resources.filter(r=>r.lessons.includes(l.id)).map(r=>`<button class="button secondary small" data-resource="${r.id}">${r.type==='video'?'▶':'▤'} ${escape(r.title)}</button>`).join('')||'<p>公式ノートで、式と単位を確認。</p>'}<a href="#formulas" class="text-link" style="display:block;margin-top:15px">公式ノートへ →</a></section></aside></div>`;}
 function revealSteps(all=false){const target=$('#solution-steps');if(!target)return;const l=lessons.find(l=>l.id===target.dataset.lesson);const old=Number(target.dataset.step),count=all?l.example.steps.length:Math.min(old+1,l.example.steps.length);target.dataset.step=count;target.innerHTML=l.example.steps.slice(0,count).map((s,i)=>`<div class="solution-step"><span class="step-label">STEP ${i+1} · ${escape(s.label)}</span>${mathHTML(s.html)}</div>`).join('')+(count===l.example.steps.length?`<div class="solution-answer">答え　${mathText(l.example.answer)}</div>`:'');$('#next-step').disabled=count===l.example.steps.length;$('#next-step').textContent=count===l.example.steps.length?'解説をすべて表示しました':'次のステップを見る →';$('#all-steps').hidden=count===l.example.steps.length;}
 function practicePage(){if(practice)return renderPractice();const last=state.history[0];return heading('補助学習 · 確認問題','確認問題','公式を選ぶ力と、計算の順序を確かめよう。解説を読んで、苦手な単元へ戻れます。')+`<section class="practice-start"><div class="eyebrow">READY TO TRY?</div><h2 style="margin-top:10px">今の理解度をチェックしよう。</h2><p>8単元から出題します。制限時間はありません。<br>ノートと電卓を用意して、自分のペースで取り組もう。</p><div class="practice-options"><button class="button" data-start-practice="10">まずは10問 →</button><button class="button secondary" data-start-practice="24">全24問に挑戦</button></div>${last?`<div class="notice">前回の結果：<strong>${last.score} / ${last.total} 問正解</strong>　${escape(last.date)}</div>`:''}<p class="storage-note">この問題は自習用に作成した確認問題です。実際の試験問題・配点を示すものではありません。</p></section><section class="section"><div class="section-heading"><h2>単元ごとに確認する</h2></div><div class="unit-grid">${lessons.map(unitCard).join('')}</div></section>`;}
 function startPractice(count){let pool=lessons.flatMap(l=>l.quiz.map((q,i)=>({id:l.id,qi:i})));for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}practice={items:pool.slice(0,count),answers:[],index:0,done:false};$('#main').innerHTML=practicePage();window.scrollTo(0,0);}
 function renderPractice(){if(practice.done)return renderResult();const item=practice.items[practice.index],l=lessons.find(l=>l.id===item.id);return heading('PRACTICE','確認問題',l.title)+`<div class="quiz-session"><div class="quiz-progress"><span>${practice.index+1} / ${practice.items.length} 問</span><button class="text-link" id="quit-practice">いったん終了</button></div><div class="progress-track"><i style="width:${practice.index/practice.items.length*100}%"></i></div>${quizCard(l,item.qi,true)}<div style="display:flex;justify-content:flex-end;margin-top:18px"><button class="button" id="next-question" ${!Number.isInteger(practice.answers[practice.index])?'disabled':''}>${practice.index===practice.items.length-1?'結果を見る':'次の問題へ'} →</button></div></div>`;}
 function renderResult(){let score=0;const weak=new Set();practice.items.forEach((item,i)=>{const l=lessons.find(l=>l.id===item.id);if(practice.answers[i]===l.quiz[item.qi].answer)score++;else weak.add(l.id);});if(!practice.recorded){state.history.unshift({score,total:practice.items.length,date:new Date().toLocaleDateString('ja-JP')});state.history=state.history.slice(0,10);practice.recorded=true;save();}return heading('NICE WORK','おつかれさまでした。','正解できたところを自信に。迷ったところは、もう一度たしかめよう。')+`<section class="practice-start"><div class="eyebrow">YOUR RESULT</div><div class="result-score">${score}<small> / ${practice.items.length} 問正解</small></div><p>${weak.size?'次の単元を復習すると、理解がもっと確かになります。':'全問正解です！ 時間を置いて、もう一度説明できるか確かめよう。'}</p><div class="result-links">${[...weak].map(id=>`<a class="button secondary small" href="#lesson/${id}">${escape(lessons.find(l=>l.id===id).shortTitle)} →</a>`).join('')}</div><div class="practice-options" style="margin-top:25px"><button class="button" data-start-practice="${practice.items.length}">もう一度挑戦する ↻</button><button class="button secondary" id="finish-practice">確認問題のトップへ</button></div></section>`;}

 function formulas(){const cards=lessons.flatMap(l=>{const groups=l.id==='current-field'?l.formulas.map((f,i)=>({image:['circle-field','wire-field','solenoid-field','toroid-field'][i],title:f.name,items:[f]})):[{image:lessonDiagrams[l.id],title:l.shortTitle,items:l.formulas}];return groups.map(group=>`<article class="formula-card"><div class="formula-visual">${diagramImage(group.image)}</div><h2>${escape(group.title)}</h2>${group.items.map(f=>`<div class="formula-item"><h3>${escape(f.name)}</h3><div class="formula-expression">${mathText(f.expression)}</div><p>${mathText(f.note)}</p></div>`).join('')}<a href="#lesson/${l.id}">${escape(l.shortTitle)}の解説を読む <span aria-hidden="true">→</span></a></article>`);});return heading('補助学習 · 公式ノート','図から公式を選ぼう','まず回路のつながりや導体の形を確認。式と単位をセットで使おう。')+`<div class="notice"><strong>計算の順番：</strong> ① 単位をそろえる → ② 図から公式を選ぶ → ③ 代入する → ④ 答えと単位を確認</div><div class="formula-grid">${cards.join('')}</div><p class="storage-note">ソレノイドの H = NI の N は1 m当たりの巻数。円形・環状コイルの N は全体の巻数です。</p>`;}
 const lab={mode:'parallel',c1:2,c2:3,v:12,current:4,radius:10};
 function labPage(){return heading('補助学習 · ためして理解','ためして理解','数値を変えて、式が表す関係を確かめよう。')+`<section class="lab-panel"><div><h2>コンデンサの並列・直列</h2><div class="lab-tabs"><button class="chip ${lab.mode==='parallel'?'active':''}" data-lab-mode="parallel" aria-pressed="${lab.mode==='parallel'}">並列接続</button><button class="chip ${lab.mode==='series'?'active':''}" data-lab-mode="series" aria-pressed="${lab.mode==='series'}">直列接続</button></div><div class="lab-diagram" id="capacitor-diagram">${diagramImage(lab.mode==='parallel'?'capacitor-parallel':'capacitor-series')}</div>${slider('c1','静電容量 C₁','μF',1,10,lab.c1,1)}${slider('c2','静電容量 C₂','μF',1,10,lab.c2,1)}${slider('v','電源電圧 V','V',1,24,lab.v,1)}<p class="lab-caption">最初は電荷がない理想的なコンデンサに、電源をつないだ場合を考えます。</p></div><div class="lab-output" id="capacitor-output" aria-live="polite"></div></section><section class="lab-panel section"><div><h2>直線導体のまわりの磁界</h2><p class="lab-caption">電流を2倍にしたら？ 距離を2倍にしたら？</p>${slider('current','電流 I','A',1,10,lab.current,1)}${slider('radius','導体からの距離 r','cm',5,50,lab.radius,5)}<div class="notice">H = ${fraction('I','2πr')}　※ r は m に換算。<br>十分に長い直線導体を考えます。</div></div><div class="lab-output" id="magnetic-output" aria-live="polite"></div></section>`;}
 function slider(id,label,unit,min,max,value,step){return `<div class="field"><label for="lab-${id}">${label}<strong id="value-${id}">${value} ${unit}</strong></label><input id="lab-${id}" type="range" data-lab-input="${id}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label} ${unit}"></div>`;}
 function fmt(n){return Number(n.toFixed(3)).toLocaleString('ja-JP',{maximumFractionDigits:3});}
 function updateLab(){const parallel=lab.mode==='parallel';$('#capacitor-diagram').innerHTML=diagramImage(parallel?'capacitor-parallel':'capacitor-series');const c=parallel?lab.c1+lab.c2:lab.c1*lab.c2/(lab.c1+lab.c2),q=c*lab.v,v1=parallel?lab.v:q/lab.c1,v2=parallel?lab.v:q/lab.c2;$('#capacitor-output').innerHTML=`<span class="eyebrow">合成静電容量</span><div class="lab-result">${fmt(c)} <small>μF</small></div><dl><dt>全体の電荷 Q</dt><dd>${fmt(q)} μC</dd><dt>C₁ の電圧 V₁</dt><dd>${fmt(v1)} V</dd><dt>C₂ の電圧 V₂</dt><dd>${fmt(v2)} V</dd><dt>C₁ の電荷 Q₁</dt><dd>${fmt(lab.c1*v1)} μC</dd><dt>C₂ の電荷 Q₂</dt><dd>${fmt(lab.c2*v2)} μC</dd></dl><p>${parallel?'並列では、どちらも電源と同じ電圧。合成静電容量は足し算です。':'直列では、両方に同じ大きさの電荷。容量が小さいほうに大きな電圧がかかります。'}</p>`;const h=lab.current/(2*Math.PI*lab.radius/100);$('#magnetic-output').innerHTML=`${diagramFigure('wire-field')}<span class="eyebrow">磁界の大きさ H</span><div class="lab-result">${fmt(h)} <small>${fraction('A','m')}</small></div><p>I = ${lab.current} A、r = ${fmt(lab.radius/100)} m<br>電流に比例し、導体からの距離に反比例します。<br>計算には円周率 π を使っています。</p>`;}

 function scopeSummary(){
  const chapters=[
   {id:'capacitor',title:'コンデンサ・静電気',chapter:'第3章',pages:'p.102–109',diagram:'capacitor-parallel',rows:[
    ['102','並列接続','例題4／問8'],
    ['103–104','直列接続・電圧の分担','例題5／問9'],
    ['105','充放電計算・電荷の再分配','例題6／問10'],
    ['106','蓄えられるエネルギー','例題7／問11'],
    ['107–108','誘電損・圧電効果・静電吸引力','問12']
   ],practice:[
    {pages:'p.109',label:'節末',inside:'❶・❸・❹・❺・❻・❼',outside:'❷'},
    {pages:'p.114–116',label:'章末',inside:'<b>A2：</b>2・3・4・6　<b>B2：</b>3–7　<b>C2：</b>2',outside:'A1：1–6／A2：1・5／B1：全部／B2：1・2／C2：1'}
   ],note:'計算の基本：Q = CV（p.98）。電荷・容量・電圧の関係を使う。'},
   {id:'magnetic',title:'電流と磁界',chapter:'第4章 1節',pages:'p.118–131',diagram:'wire-field',rows:[
    ['118–119','磁石・磁力・磁力線・磁気誘導','―'],
    ['120–121','磁極に働く力','例題1／問1・2'],
    ['122–123','右ねじ・⊙⊗・コイルの磁界の向き','例題2／問3・4'],
    ['124–125','磁界の強さ・磁極に働く力','例題3／問5・6'],
    ['126','円形コイル中心の磁界','例題4／問7・8'],
    ['127–128','直線導体の周囲の磁界','例題5／問9・10'],
    ['129','無限に長いソレノイド内の磁界','例題6／問11・12'],
    ['130','環状コイル内部の磁界','例題7／問13・14']
   ],practice:[
    {pages:'p.131',label:'節末',inside:'❶–❻ すべて',outside:'なし'},
    {pages:'p.186–187',label:'章末',inside:'<b>A1：</b>1の①–⑤、2、3',outside:'A1：1の⑥・⑦／A2・A4・B4：全部／p.186上部の②–⑥'}
   ],note:''}
  ];
  return '<section class="scope-snapshot" aria-labelledby="scope-snapshot-title">'+
   '<header class="scope-snapshot-head"><div><p class="scope-snapshot-course">電気回路B · 2学期期末</p><h1 id="scope-snapshot-title">テスト範囲</h1></div><div class="scope-exam-pills"><span>試験 <strong>50分</strong></span><span><strong>電卓を持参</strong>（使用可）</span></div><nav class="scope-snapshot-nav" aria-label="テストに関するページ"><a href="#scope/details">詳しい範囲・指定問題 →</a><a href="#exam-review">テストの解説 →</a></nav></header>'+
   notebookNotice()+
   '<p class="scope-snapshot-key"><span>ページ・問題番号は<strong>教科書の番号</strong>です。</span><span class="scope-key-in">◎ 範囲内を優先</span><span class="scope-key-out">× 範囲外</span><span>章末問題は指定番号のみ</span></p>'+
   '<div class="scope-snapshot-columns">'+chapters.map(c=>
    '<section class="scope-snapshot-chapter '+c.id+'" aria-labelledby="snapshot-'+c.id+'"><div class="scope-snapshot-chapter-head"><div class="scope-snapshot-icon">'+diagramImage(c.diagram,true)+'</div><div><span>'+c.chapter+'</span><h2 id="snapshot-'+c.id+'">'+c.title+'</h2></div><strong>'+c.pages+'</strong><a href="#resources/topic/'+c.id+'" class="scope-snapshot-materials">授業教材 →</a></div>'+
    '<table class="scope-snapshot-table"><caption class="scope-screen-reader">'+c.title+'の学習内容と例題・問</caption><thead><tr><th scope="col">ページ</th><th scope="col">学習内容</th><th scope="col">例題・問</th></tr></thead><tbody>'+c.rows.map(row=>'<tr><td>p.'+row[0]+'</td><td>'+row[1]+'</td><td>'+row[2]+'</td></tr>').join('')+'</tbody></table>'+
    '<h3 class="scope-snapshot-practice-title">節末・章末の指定問題</h3><div class="scope-snapshot-practice">'+c.practice.map(p=>
     '<div class="scope-assignment-row"><div class="scope-assignment-label"><strong>'+p.pages+'</strong><span>'+p.label+'</span></div><div><p class="scope-assignment-in"><span>◎ 範囲内</span> '+p.inside+'</p><p class="scope-assignment-out"><span>× 範囲外</span> '+p.outside+'</p></div></div>'
    ).join('')+'</div>'+(c.note?'<p class="scope-snapshot-note">'+c.note+'</p>':'')+'</section>'
   ).join('')+'</div>'+
   '<div class="scope-snapshot-foot"><section class="scope-snapshot-excluded"><h2>× 範囲外の内容</h2><p><span>放電（p.110–114）</span><span>点電荷間のクーロン力</span><span>点電荷の電界・電位</span><span>球の静電容量</span><span>電磁誘導</span><span>導体に働く電磁力</span><span>磁気回路</span><span>インダクタンス</span></p></section><section class="scope-snapshot-challenge"><h2>△ チャレンジ〈任意〉</h2><p>第3章 章末 <strong>B2：8（p.116）</strong><br>p.99の範囲外公式も使用。通常の範囲を先に。</p></section></div>'+
   '<p class="scope-snapshot-reminder"><strong>◎ ここは範囲内：</strong>p.105の充放電計算、p.119の磁気誘導、磁極に働く力。<span>「放電」「電磁誘導」「導体に働く電磁力」と区別しよう。</span></p></section>';
 }

 function scopeDetails(){return '<a href="#scope" class="text-link scope-back-to-summary">← テスト範囲の一覧に戻る</a>'+heading('テスト範囲・指定問題','テスト範囲','教科書の印刷ページ番号で確認し、指定された例題・問・練習問題に取り組もう。')+notebookNotice()+`
 <section class="exam-summary" aria-label="試験の案内"><div><span>試験時間</span><strong>50分</strong></div><div><span>持ち物</span><strong>電卓を持参</strong><small>テストで使用できます</small></div><div><span>基本の範囲</span><strong>コンデンサ・電流と磁界</strong><small>章末問題は下の指定番号のみ</small></div></section>
 ${scopeOverview()}<nav class="scope-jump-links" aria-label="範囲表の項目へ移動"><a href="#scope/capacitor">コンデンサの範囲</a><a href="#scope/magnetic">電流と磁界の範囲</a><a href="#scope/problems">節末・章末の指定問題</a><a href="#scope/exclusions">範囲外の内容</a></nav>
 <article class="article-card" id="scope-capacitor"><div class="scope-section-heading"><div class="scope-section-icon">${diagramImage('capacitor-series',true)}</div><h2>第3章 静電気 <span class="scope-page">p.102–109</span></h2></div><div class="scope-summary-links"><a class="button secondary small" href="#resources/topic/capacitor">コンデンサの授業教材を見る →</a></div><p class="table-hint">表は横にスクロールできます。</p><div class="scope-scroll" tabindex="0" role="region" aria-label="第3章の範囲と例題・問"><table class="scope-table syllabus-table"><thead><tr><th scope="col">ページ</th><th scope="col">学習内容</th><th scope="col">例題・問</th></tr></thead><tbody>
 <tr><td>p.102</td><td><a href="#lesson/parallel">コンデンサの並列接続</a><br><span class="scope-formula">C = C₁ + C₂</span></td><td>例題4、問8</td></tr>
 <tr><td>p.103–104</td><td><a href="#lesson/series">コンデンサの直列接続、電圧の分担</a><br>電圧は静電容量に反比例</td><td>例題5、問9</td></tr>
 <tr><td>p.105</td><td><a href="#lesson/series">コンデンサの充放電の計算（電荷の再分配）</a></td><td>例題6、問10</td></tr>
 <tr><td>p.106</td><td><a href="#lesson/energy">コンデンサにたくわえられるエネルギー</a><br><span class="scope-formula">W = ${fraction('1','2')}VQ = ${fraction('1','2')}CV²</span></td><td>例題7、問11</td></tr>
 <tr><td>p.107–108</td><td><a href="#lesson/energy">誘電損、圧電効果、静電吸引力</a></td><td>問12</td></tr>
 </tbody></table></div><div class="notice"><strong>計算の基本：Q = CV（電荷 = 静電容量 × 電圧）</strong><br>p.98の内容ですが、今回の計算でよく使います。</div></article>
 <article class="article-card" id="scope-magnetic"><div class="scope-section-heading"><div class="scope-section-icon">${diagramImage('wire-field',true)}</div><h2>第4章 磁気・1節「電流と磁界」 <span class="scope-page">p.118–131</span></h2></div><div class="scope-summary-links"><a class="button secondary small" href="#resources/topic/magnetic">電流と磁界の授業教材を見る →</a></div><p class="table-hint">表は横にスクロールできます。</p><div class="scope-scroll" tabindex="0" role="region" aria-label="第4章の範囲と例題・問"><table class="scope-table syllabus-table"><thead><tr><th scope="col">ページ</th><th scope="col">学習内容</th><th scope="col">例題・問</th></tr></thead><tbody>
 <tr><td>p.118–119</td><td><a href="#lesson/poles">磁石の性質、磁力（吸引力・反発力）、磁力線の性質、磁気誘導</a></td><td>―</td></tr>
 <tr><td>p.120–121</td><td><a href="#lesson/poles">磁極に働く力</a><br><span class="scope-formula">F = 6.33 × 10⁴ × ${fraction('m₁m₂','r²')}</span></td><td>例題1、問1・2</td></tr>
 <tr><td>p.122–123</td><td><a href="#lesson/direction">アンペアの右ねじの法則、⊙と⊗、コイルの磁界の向き</a></td><td>例題2、問3・4</td></tr>
 <tr><td>p.124–125</td><td><a href="#lesson/point-field">磁界の強さ</a><br><span class="scope-formula">H = 6.33 × 10⁴ × ${fraction('m','r²')}、F = mH</span></td><td>例題3、問5・6</td></tr>
 <tr><td>p.126</td><td><a href="#lesson/current-field">円形コイルの中心の磁界</a><br><span class="scope-formula">H = ${fraction('NI','2r')}</span></td><td>例題4、問7・8</td></tr>
 <tr><td>p.127–128</td><td><a href="#lesson/current-field">直線状導体の周囲の磁界</a><br><span class="scope-formula">H = ${fraction('I','2πr')}</span></td><td>例題5、問9・10</td></tr>
 <tr><td>p.129</td><td><a href="#lesson/current-field">無限に長いソレノイド内の磁界</a><br><span class="scope-formula">H = NI</span><br><small>この式のNは1 m当たりの巻数</small></td><td>例題6、問11・12</td></tr>
 <tr><td>p.130</td><td><a href="#lesson/current-field">環状コイルの内部の磁界</a><br><span class="scope-formula">H = ${fraction('NI','2πr')}</span></td><td>例題7、問13・14</td></tr>
 </tbody></table></div><p><strong>磁気誘導（p.119）は範囲内</strong>です。のちに学ぶ「電磁誘導」とは異なります。磁極どうしの力・磁界が磁極に及ぼす力も範囲内です。</p></article>
 <article class="article-card" id="assigned-problems"><h2>練習しておく問題</h2><p>節末問題・章末問題は、次の<strong>「範囲内」だけ</strong>を解いておこう。ページ全体が範囲に入るわけではありません。</p><p class="table-hint">表は横にスクロールできます。</p><div class="scope-scroll" tabindex="0" role="region" aria-label="練習問題の範囲内と範囲外"><table class="scope-table assignment-table"><thead><tr><th scope="col">問題</th><th scope="col">◎ 範囲内（解いておこう）</th><th scope="col">× 範囲外（解かなくてよい）</th></tr></thead><tbody>
 <tr><th scope="row">第3章2節 節末問題<br>p.109<br><button type="button" class="button secondary small" data-resource="video-capacitor-review-background" aria-haspopup="dialog" aria-label="第3章2節の節末問題の解説動画を開く">節末問題の動画 ▶</button></th><td class="scope-in">❶、❸、❹、❺、❻、❼</td><td>❷</td></tr>
 <tr><th scope="row">第3章 章末問題<br>p.114–116<br><button type="button" class="button secondary small" data-resource="video-capacitor-chapter-a2" aria-haspopup="dialog" aria-label="第3章章末問題A2の解説動画を開く">A2の動画 ▶</button><br><button type="button" class="button secondary small" data-resource="video-capacitor-chapter-b2c2" aria-haspopup="dialog" aria-label="第3章章末問題B2・C2の解説動画を開く">B2・C2の動画 ▶</button></th><td class="scope-in"><strong>A2：</strong>2・3・4・6<br><strong>B2：</strong>3・4・5・6・7<br><strong>C2：</strong>2</td><td><strong>A1：</strong>1–6<br><strong>A2：</strong>1・5<br><strong>B1：</strong>すべて<br><strong>B2：</strong>1・2<br><strong>C2：</strong>1</td></tr>
 <tr><th scope="row">第4章1節 節末問題<br>p.131<br><button type="button" class="button secondary small" data-resource="video-magnetic-review-background" aria-haspopup="dialog" aria-label="第4章1節の節末問題の解説動画を開く">節末問題の動画 ▶</button></th><td class="scope-in">❶–❻ すべて</td><td>―</td></tr>
 <tr><th scope="row">第4章 章末問題<br>p.186–187<br><button type="button" class="button secondary small" data-resource="video-magnetic-chapter-a1" aria-haspopup="dialog" aria-label="第4章章末問題A1の解説動画を開く">A1の動画 ▶</button></th><td class="scope-in"><strong>A1：</strong>1の①–⑤、2、3</td><td><strong>A1：</strong>1の⑥・⑦<br><strong>A2・A4・B4：</strong>すべて<br>p.186上部の②–⑥</td></tr>
 </tbody></table></div><section class="challenge-note"><h3>チャレンジ（余裕がある人）</h3><p><strong>第3章 章末 B2：8（p.116）</strong><br>範囲外のp.99の公式も使います。まずは上の範囲内の問題を優先しましょう。<br>B2：8の解説動画は未収録です。</p></section><p class="storage-note">サイトの確認問題は、教科書の指定問題を解くための補助練習です。上の問題番号は教科書の番号であり、サイトのCHECK番号とは別です。</p></article>
 <article class="article-card" id="scope-exclusions"><h2>テストに出ない内容</h2><ul class="scope-exclusions"><li>放電（p.110–114）</li><li>点電荷間のクーロン力、点電荷の電界・電位、球の静電容量</li><li>電磁誘導</li><li>導体に働く電磁力</li><li>磁気回路</li><li>インダクタンス</li></ul><p>電磁力の解説・例題・確認問題は掲載していません。<strong>コンデンサの充放電の計算（p.105）は範囲内</strong>です。「放電（p.110–114）」と区別しましょう。</p></article>
 <article class="article-card"><h2>このサイトの使い方</h2><p>まず「テスト範囲」でページと指定問題を確認し、「授業教材」で復習してから、教科書の問題に取り組みましょう。「図と解説」「公式ノート」「確認問題」は補助として活用できます。</p><h3>学習記録について</h3><p>学習済みのチェックと解答は、この端末のブラウザ内にだけ保存されます。</p><div class="reset-zone"><button class="button secondary small" id="reset-progress">このブラウザの学習記録を消去</button><div id="reset-confirm"></div></div></article>`;}


 function setMobileMenu(open,restoreFocus=false){
  const button=$('#mobile-menu-toggle');
  if(!button)return;
  $('.sidebar').classList.toggle('is-menu-open',open);
  button.setAttribute('aria-expanded',String(open));
  if(restoreFocus)button.focus();
 }
 function labelScopeTables(){
  $$('.scope-table,.scope-snapshot-table').forEach(table=>{
   table.setAttribute('role','table');
   const labels=Array.from(table.querySelectorAll('thead th'),th=>th.textContent.trim());
   table.querySelectorAll('thead,tbody').forEach(group=>group.setAttribute('role','rowgroup'));
   table.querySelectorAll('tr').forEach(row=>row.setAttribute('role','row'));
   table.querySelectorAll('thead th').forEach(th=>th.setAttribute('role','columnheader'));
   table.querySelectorAll('tbody tr').forEach(row=>row.querySelectorAll('th,td').forEach((cell,i)=>{
    cell.setAttribute('role',cell.tagName==='TH'?'rowheader':'cell');
    cell.dataset.label=labels[i]||'';
   }));
  });
 }

 function route(){setMobileMenu(false);if($('#resource-dialog').open)$('#resource-dialog').close();const raw=location.hash.slice(1)||'home', [page,id,value]=raw.split('/');
  const nav=page==='lesson'?'units':page;$$('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===nav);if(a.dataset.nav===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  if(page==='resources'){resourceQuery='';resourceTopic=id==='topic'&&(value==='magnetic'||resourceTopics.some(([key])=>key===value))?value:'all';resourceFilter=id==='type'&&['slide','video','print'].includes(value)?value:'all';}
  const titles={home:'復習ホーム',units:'図と解説',resources:'授業の動画・スライド・プリント',practice:'確認問題',formulas:'公式ノート',lab:'ためして理解',scope:'テスト範囲','exam-review':'テストの解説',lesson:'単元の学習'};$('#breadcrumb').textContent=titles[page]||'復習ホーム';document.title=`${titles[page]||'復習ホーム'} | 2学期期末テスト（返却済み）| 電気回路B`;
  $('#main').classList.toggle('scope-summary-main',page==='scope'&&!id);const renderers={home,units,resources:resourcePage,practice:practicePage,formulas,lab:labPage,scope:()=>id?scopeDetails():scopeSummary(),'exam-review':()=>window.renderExamReview(id)};$('#main').innerHTML=page==='lesson'?lessonPage(id):(renderers[page]||home)();if(page==='resources')filterResources();if(page==='lab')updateLab();if(page==='scope')labelScopeTables();
  if(!storageAvailable&&page==='home')$('#main').insertAdjacentHTML('afterbegin','<div class="notice">このブラウザでは記録を保存できません。ページを閉じると学習記録が消える場合があります。</div>');updateProgress();window.scrollTo(0,0);
  if(page==='scope'&&id){const targets={capacitor:'scope-capacitor',magnetic:'scope-magnetic',problems:'assigned-problems',exclusions:'scope-exclusions'};const target=targets[id]&&$('#'+targets[id]);if(target){target.setAttribute('tabindex','-1');target.scrollIntoView({block:'start'});target.focus({preventScroll:true});}}
  window.StudyUsage?.pageView(page,id);
 }
 document.addEventListener('click',e=>{if(e.target.closest('[data-nav]')&&$('.sidebar').classList.contains('is-menu-open')){setMobileMenu(false);$('#main').focus();}if(e.target.closest('.skip')){e.preventDefault();$('#main').focus();$('#main').scrollIntoView();return;}const el=e.target.closest('button,[data-resource]');if(!el)return;const d=el.dataset;
  if(el.id==='mobile-menu-toggle')setMobileMenu(el.getAttribute('aria-expanded')!=='true');
  if(d.resource)showResource(d.resource);
  if(d.resourceTopic)setResourceTopic(d.resourceTopic);
  if(d.clearResources!==undefined){resourceFilter='all';resourceTopic='all';resourceQuery='';$('#main').innerHTML=resourcePage();filterResources();$('#resource-search').focus();}
  if(d.videoPart!==undefined)selectResourcePart(Number(d.videoPart),true);
  if(d.unitFilter){unitFilter=d.unitFilter;$('#main').innerHTML=units();}
  if(d.resourceFilter){resourceFilter=d.resourceFilter;$$('[data-resource-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.resourceFilter===resourceFilter);b.setAttribute('aria-pressed',b.dataset.resourceFilter===resourceFilter);});filterResources();}
  if(el.id==='next-step')revealSteps();if(el.id==='all-steps')revealSteps(true);
  if(d.answer!==undefined){const answer=Number(d.answer),l=lessons.find(l=>l.id===d.lesson),qi=Number(d.question);if(!l)return;if(d.session){if(Number.isInteger(practice.answers[practice.index]))return;practice.answers[practice.index]=answer;state.answers[`${l.id}:${qi}`]=answer;save();$('#main').innerHTML=practicePage();}else{state.answers[`${l.id}:${qi}`]=answer;save();el.closest('.quiz-card').outerHTML=quizCard(l,qi);}}
  if(d.retryLesson){const l=lessons.find(l=>l.id===d.retryLesson);l.quiz.forEach((q,i)=>delete state.answers[`${l.id}:${i}`]);save();$('#lesson-questions').innerHTML=l.quiz.map((q,i)=>quizCard(l,i)).join('');toast('もう一度、答えを選べます。');}
  if(d.complete){const id=d.complete;if(state.completed.includes(id))state.completed=state.completed.filter(v=>v!==id);else state.completed.push(id);save();el.textContent=state.completed.includes(id)?'✓ 学習済み（チェックを外す）':'この単元を学習済みにする ✓';toast(state.completed.includes(id)?'学習済みにしました。おつかれさま！':'チェックを外しました。');}
  if(d.startPractice)startPractice(Number(d.startPractice));
  if(el.id==='next-question'){if(!Number.isInteger(practice.answers[practice.index]))return;if(practice.index===practice.items.length-1)practice.done=true;else practice.index++;$('#main').innerHTML=practicePage();window.scrollTo(0,0);}
  if(el.id==='quit-practice'||el.id==='finish-practice'){practice=null;$('#main').innerHTML=practicePage();window.scrollTo(0,0);}
  if(d.labMode){lab.mode=d.labMode;$$('[data-lab-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.labMode===lab.mode);b.setAttribute('aria-pressed',b.dataset.labMode===lab.mode);});updateLab();}
  if(el.id==='reset-progress')$('#reset-confirm').innerHTML='<p style="margin-top:15px">このブラウザのチェックと解答記録をすべて消します。</p><button class="button small" id="confirm-reset">記録を消去する</button> <button class="text-link" id="cancel-reset">キャンセル</button>';
  if(el.id==='cancel-reset')$('#reset-confirm').innerHTML='';
  if(el.id==='confirm-reset'){state={completed:[],answers:{},lastLesson:null,history:[]};practice=null;save();$('#reset-confirm').innerHTML='';toast('学習記録を消去しました。');}
 });
 document.addEventListener('input',e=>{if(e.target.id==='resource-search'){resourceQuery=e.target.value;filterResources();}if(e.target.dataset.labInput){const id=e.target.dataset.labInput;lab[id]=Number(e.target.value);$('#value-'+id).textContent=`${lab[id]} ${e.target.dataset.unit}`;updateLab();}});
 document.addEventListener('change',e=>{if(e.target.id==='resource-topic'){setResourceTopic(e.target.value);}});
 $('#close-resource').addEventListener('click',()=>$('#resource-dialog').close());$('#resource-dialog').addEventListener('close',closeResourceMedia);$('#resource-dialog').addEventListener('click',e=>{if(e.target===$('#resource-dialog')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close();}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.sidebar').classList.contains('is-menu-open')&&!$('#resource-dialog').open){e.preventDefault();setMobileMenu(false,true);}});
 window.addEventListener('hashchange',route);route();
})();

