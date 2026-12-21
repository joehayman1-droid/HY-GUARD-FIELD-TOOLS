/* Same-origin storage. No account, API, analytics, or network upload. */
window.HGXJob=(()=>{
  const key='hyguard.field-tools.job.v1';
  const empty=()=>({title:'',items:[],photos:[]});
  function get(){try{const d=JSON.parse(localStorage.getItem(key));return d&&Array.isArray(d.items)&&Array.isArray(d.photos)?{title:String(d.title||'').slice(0,100),items:d.items.map(e=>e&&typeof e.tool==='string'&&/^Pest Blok(?:$| · )/.test(e.tool)?{...e,tool:'HY-GUARD EXCLUSION '+e.tool}:e),photos:d.photos}:empty();}catch{return empty();}}
  function set(d){localStorage.setItem(key,JSON.stringify(d));}
  function append(entry,title){const d=get();if(d.items.length>=40)throw new Error('This job has 40 results. Print it and clear it before adding more.');if(title&&!d.title)d.title=title.slice(0,100);const id=window.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(36).slice(2);d.items.push({...entry,id});set(d);return d;}
  function text(d){
    const blocks=d.items.map((e,i)=>[
      (i+1)+'. '+e.tool,
      e.status?'Status: '+e.status:'',
      ...e.lines,
      e.note?'Verify before ordering: '+e.note:''
    ].filter(Boolean).join('\n'));
    const photos=d.photos.length;
    return [
      'HY-GUARD FIELD TOOLS | ORDER HANDOFF (PILOT)',
      'Job reference: '+(d.title||'Not provided'),
      ...blocks,
      photos?'Photos: '+photos+' in Job Summary. Share the PDF to include them.':''
    ].filter(Boolean).join('\n\n');
  }
  function enableOffline(root='./'){if(!('serviceWorker' in navigator)||location.protocol==='file:')return Promise.resolve(false);return navigator.serviceWorker.register(root+'sw.js',{scope:root}).then(()=>true).catch(()=>false);}
  return {get,set,append,text,enableOffline,clear:()=>set(empty())};
})();
