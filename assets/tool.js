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
      const split=!isRib&&!$('pb-topWrap').classList.contains('hide');
      const lines=rendered.map(r=>{
        const tag=r.querySelector('.lineEdgeLabel').textContent.trim();
        const sku=r.querySelector('.lineSku').textContent.trim();
        const qty=r.querySelector('.packNum').textContent.trim();
        const edge=tag==='TOP'?'Top (ridge/peak)':tag==='BOTTOM'?'Bottom (eave/drip edge)':'All locations';
        const measured=isRib?val('rb-ribCount')+' ribs':val(split?(tag==='TOP'?'pb-feetTop':'pb-feetBot'):'pb-feetSingle')+' ft';
        return edge+': '+measured+' | '+sku+' | '+qty+' pack'+(qty==='1'?'':'s');
      });
      return {entry:{tool:(isRib?'Rib Blok':'HY-GUARD EXCLUSION Pest Blok')+' · '+(profiles[profile]||'Panel'),status:'Quantity estimate',lines,note:isRib?'Confirm the panel profile and that the rib count covers all intended locations.':'Confirm the panel profile and footage at each listed edge. Use a close-up with a tape measure if the profile is uncertain.'},title:val(p+'-jobName')};
    });
  }
}else{
 for(const isBT of [false,true]){
  const p=isBT?'bt':'dk';
  mount($(p+'-resultGrid'),()=>{
    const name=$(p+'-successTxt')?.textContent.trim()||'Verify fit';
    const sku=state.lastSku||'';
    const round=state.shape.startsWith('round');
    const stats=Object.fromEntries(Array.from($(p+'-resultGrid').querySelectorAll('.statCard')).map(card=>[card.querySelector('.statLbl').textContent,card.querySelector('.statVal').textContent]));
    const lines=isBT?['Crown measured (outside edges): '+val('bt-crownL')+' × '+val('bt-crownW')+' in','Maximum screen: '+($('bt-screenDisplay')?.textContent.trim()||'Not calculated'),'Tallest flue: '+val('bt-flueH')+' in above crown']:['Flue: '+(round?val('dk-dia')+' in diameter':val('dk-len')+' × '+val('dk-wid')+' in'),'Tile height: '+(val('dk-tileHeight')?val('dk-tileHeight')+' in':'not entered')];
    if(stats.Finish)lines.push('Finish: '+stats.Finish);
    if(!isBT&&stats.Mesh)lines.push('Mesh: '+stats.Mesh);
    lines.push(name);
    if(sku){
      lines.push('Catalog SKU: '+sku+' | 1 cap');
      if(!isBT&&stats['Leg kit']==='SSLK required')lines.push('Leg kit: SSLK | 1 kit per cap');
      if(isBT){
        const alt=Array.from($('bt-skuBlock').querySelectorAll('.skuLine')).find(row=>row.querySelector('.skuTitle2').textContent.startsWith('Hinged'));
        if(alt)lines.push('Hinged alternative: '+alt.querySelector('.skuValue2').textContent+' (instead of the standard cap)');
      }
    }else lines.push('No orderable SKU from this result.');
    return {entry:{tool:isBT?'Chimney Caps · Big Top':'Chimney Caps · Draft King',status:sku?'Catalog candidate, fit not verified':'No orderable SKU',lines,note:isBT?'Confirm every flue fits within the screen at the actual mounting position. The 2-inch-per-side rule is for screen sizing only. Verify that the chimney crown is suitable for secure attachment of the cap base.':'Confirm flue dimensions, chimney type, tile height, and any required leg kit before ordering.'},title:val(isBT?'bt-jobName':'jobName')};
  });
 }
}
J.enableOffline('../../');
})();
