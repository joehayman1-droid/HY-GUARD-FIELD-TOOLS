(()=>{const themeBtn=document.getElementById('hg-home-theme'),themeLabel=document.getElementById('hg-home-theme-label');function applyTheme(t){document.documentElement.dataset.theme=t;const next=t==='dark'?'Light':'Dark';themeLabel.textContent=next;themeBtn.setAttribute('aria-label','Switch to '+next.toLowerCase()+' mode');}try{applyTheme(localStorage.getItem('hgx-field-theme')==='dark'?'dark':'light');}catch{applyTheme('light');}themeBtn.onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(t);try{localStorage.setItem('hgx-field-theme',t);}catch{}};
const $=id=>document.getElementById(id),J=window.HGXJob,job=$('job-title-input'),status=$('job-status');let d=J.get(),pdfURL='',pdfFile=null;
const pdfActions=$('job-pdf-actions'),sharePDF=$('share-job-pdf'),openPDF=$('open-job-pdf'),downloadPDF=$('download-job-pdf');
function invalidatePDF(){if(pdfURL)URL.revokeObjectURL(pdfURL);pdfURL='';pdfFile=null;pdfActions.hidden=true;sharePDF.hidden=true;openPDF.removeAttribute('href');downloadPDF.removeAttribute('href');}
function set(next){J.set(next);d=next;invalidatePDF();}
function el(tag,value,className){const e=document.createElement(tag);if(value)e.textContent=value;if(className)e.className=className;return e;}
function removeButton(text,onClick){const b=el('button',text,'hg-quiet');b.type='button';b.onclick=onClick;return b;}
function draw(){job.value=d.title;$('item-count').textContent=d.items.length+' '+(d.items.length===1?'result':'results');const rs=$('job-results'),ph=$('job-photos');rs.replaceChildren();ph.replaceChildren();if(!d.items.length)rs.append(el('p','No saved results yet. Open a tool and tap Add to Job Summary when you get a result.','hg-note'));
for(const entry of d.items){const card=el('article','','hg-item'),row=el('div','','hg-itemrow');row.append(el('strong',entry.tool),removeButton('Remove',()=>{const next={...d,items:d.items.filter(e=>e.id!==entry.id)};try{set(next);draw();status.textContent='Result removed.';}catch{status.textContent='Unable to update browser storage.';}}));card.append(row);if(entry.status)card.append(el('p','Status: '+entry.status,'hg-note'));card.append(el('p',entry.lines.join('\n')));if(entry.note)card.append(el('p','Verify before ordering: '+entry.note,'hg-note'));rs.append(card);}
d.photos.forEach((p,i)=>{if(!p.src?.startsWith('data:image/jpeg;base64,'))return;const f=el('figure'),img=el('img');img.src=p.src;img.alt=p.name||'Job photo';f.append(img,removeButton('Remove photo',()=>{try{set({...d,photos:d.photos.filter((_,j)=>i!==j)});draw();status.textContent='Photo removed.';}catch{status.textContent='Unable to update browser storage.';}}));ph.append(f);});}
draw();
job.oninput=()=>{try{set({...d,title:job.value.trim()});}catch{status.textContent='Unable to save the job reference on this device.';}};
$('clear-job').onclick=()=>{if(!confirm('Clear job results, reference, and photos on this device?'))return;try{J.clear();d=J.get();invalidatePDF();draw();status.textContent='Job cleared.';}catch{status.textContent='Unable to clear browser storage.';}};
$('print-job').onclick=()=>{
  try{
    if(!pdfURL){
      const blob=window.HGXJobPDF.build(d,document.querySelector('.hg-logo'));
      const name='HY-GUARD-Job-Summary.pdf';
      pdfURL=URL.createObjectURL(blob);
      openPDF.href=downloadPDF.href=pdfURL;downloadPDF.download=name;
      if(typeof File==='function'){pdfFile=new File([blob],name,{type:'application/pdf'});}
      try{sharePDF.hidden=!(pdfFile && navigator.share && navigator.canShare?.({files:[pdfFile]}));}catch{sharePDF.hidden=true;}
    }
    pdfActions.hidden=false;status.textContent='PDF ready.';
    (sharePDF.hidden?downloadPDF:sharePDF).focus();
  }catch{invalidatePDF();status.textContent='Couldn’t create the PDF. Reload and try again. Copy summary is still available.';}
};
sharePDF.onclick=async()=>{
  if(!pdfFile)return;
  try{await navigator.share({files:[pdfFile]});}
  catch(e){if(e?.name!=='AbortError')status.textContent='Sharing isn’t available in this browser. Try Download PDF or Open PDF.';}
};
$('copy-job').onclick=async()=>{if(!d.items.length){status.textContent='Add a tool result first.';return;}const msg=J.text(d);try{await navigator.clipboard.writeText(msg);status.textContent='Copied. Paste into an order, ticket, or message.';$('copy-fallback').hidden=true;}catch{const t=$('copy-fallback');t.hidden=false;t.value=msg;t.focus();t.select();status.textContent='Select and copy this order summary. Use the PDF to include photos.';}};
$('job-photo').onchange=async ev=>{const f=ev.target.files?.[0];ev.target.value='';if(!f)return;if(d.photos.length>=4){status.textContent='Remove a photo before adding another.';return;}if(f.size>24*1024*1024){status.textContent='Choose a photo smaller than 24 MB.';return;}const url=URL.createObjectURL(f);try{const img=new Image();img.src=url;await img.decode();const scale=Math.min(1,900/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d').drawImage(img,0,0,c.width,c.height);set({...d,photos:[...d.photos,{name:(f.name||'Job photo').slice(0,100),src:c.toDataURL('image/jpeg',.72)}]});draw();status.textContent='Photo added on this device.';}catch{status.textContent='Couldn’t add that photo. Try a JPEG or PNG and check device storage.';}finally{URL.revokeObjectURL(url);}};
const off=$('offline-status');J.enableOffline().then(ok=>{if(!ok){off.textContent='Offline setup needs HTTPS or localhost.';return;}off.textContent='Preparing tools for offline use.';navigator.serviceWorker.ready.then(()=>off.textContent='Core tools cached on this device.');});
})();
