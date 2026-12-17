(() => {
  const select=document.querySelector('#desk .pager select');
  if(!select)return;
  const pages=[...document.querySelectorAll('#desk :is(.paper,.slide-frame)')];
  const labels=Array.from(select.options,(o,i)=>{
    const phase=pages[i]?.querySelector('.topline span')?.textContent.split('　').at(-1);
    if(phase && !o.text.endsWith(phase))o.text+='　'+phase;
    return o.text.replace(/^\s*\d+\s*\/\s*\d+\s*/,'');
  });
  const box=document.createElement('label');
  box.className='page-picker';
  const count=document.createElement('b'),name=document.createElement('span');
  count.setAttribute('aria-hidden','true');
  name.setAttribute('aria-hidden','true');
  select.before(box);
  box.append(count,name,select);
  function sync(){
    const i=select.selectedIndex;
    count.textContent=(i+1)+' / '+labels.length;
    name.textContent=labels[i];
    box.title=select.options[i]?.textContent||'';
  }
  // The visible counter stays in sync after a swipe, keyboard or menu change.
  new MutationObserver(sync).observe(document.querySelector('.pager [role="status"]'),{childList:true});
  sync();
})();
