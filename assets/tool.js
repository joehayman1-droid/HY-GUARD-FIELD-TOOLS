(()=>{const $=id=>document.getElementById(id),J=window.HGXJob;if(!J)return;
const mount=(parent,build)=>{if(!parent)return;const row=document.createElement('div');row.className='hg-save';const b=document.createElement('button');b.type='button';b.textContent='Add to Job Summary';const out=document.createElement('output');out.setAttribute('aria-live','polite');row.append(b,out);parent.after(row);b.onclick=()=>{try{const {entry,title}=build();J.append(entry,title);out.textContent='Added on this device. ';const link=document.createElement('a');link.href='../../#job';link.textContent='View summary';out.append(link);}catch(e){out.textContent=e?.name==='QuotaExceededError'?'Device storage is full. Remove an old job or photo.':e?.message||'Unable to save this result.';}};};
const val=id=>$(id)?.value?.trim()||'';
if(document.body.dataset.hgTool==='pest'){
  for(const isRib of [false,true]){
    const p=isRib?'rb':'pb';
    mount($(p+'-skuLine'),()=>{
      const rendered=Array.from($(p+'-skuLine')?.querySelectorAll('.lineRow')||[]);
      if(!rendered.length||rendered.some(r=>!r.querySelector('.packNum')))throw new Error(isRib?'Choose a profile and enter the rib count first.':'Choose a profile and enter the footage for each selected edge first.');
      const profile=$(p+"-panelGrid")?.querySelector('[data-selected="true"]')?.dataset.panel;
      const profiles={ag:'Agricultural',comm:'Commercial',industrial:'Industrial',ss:'Standing Seam'};
      const lines=rendered.map((r,i)=>{const tag=r.querySelector('.lineEdgeLabel')?.textContent.trim();const sku=r.querySelector('.lineSku')?.textContent.trim();const qty=r.querySelector('.packNum')?.textContent.trim();const footage=isRib?val('rb-ribCount')+' ribs':val(!$('pb-topWrap').classList.contains('hide')?(i===0?'pb-feetTop':'pb-feetBot'):'pb-feetSingle')+' ft';return tag+': '+footage+' | '+sku+' | '+qty+' pack'+(qty==='1'?'':'s');});
      return {entry:{tool:(isRib?'Rib Blok':'HY-GUARD EXCLUSION Pest Blok')+' · '+(profiles[profile]||'Panel'),lines},title:val(p+'-jobName')};
    });
  }
}else{
 for(const isBT of [false,true]){
  const p=isBT?'bt':'dk';
  mount($(p+'-resultGrid'),()=>{
    const name=$(p+'-successTxt')?.textContent.trim()||'Verify fit';
    const sku=state.lastSku||'';
    const round=Boolean(val('dk-dia'))&&state.shape.startsWith('round');
    const lines=isBT?['Crown: '+val('bt-crownL')+' × '+val('bt-crownW')+' in','Maximum screen: '+($('bt-screenDisplay')?.textContent.trim()||'Not calculated'),'Tallest flue: '+val('bt-flueH')+' in above crown']:['Flue: '+(round?val('dk-dia')+' in diameter':val('dk-len')+' × '+val('dk-wid')+' in'),'Tile height: '+(val('dk-tileHeight')||'not entered')+' in'];
    lines.push(name);if(sku)lines.push('Catalog SKU: '+sku+' | 1 cap');else lines.push('No SKU to order');
    return {entry:{tool:isBT?'Chimney Caps · Big Top':'Chimney Caps · Draft King',lines,note:isBT?'Candidate only. Verify all flues fit inside the screen footprint and confirm the mounting conditions.':'Verify chimney type, fit, and applicable instructions before ordering.'},title:val(isBT?'bt-jobName':'jobName')};
  });
 }
}
J.enableOffline('../../');
})();
