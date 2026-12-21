/* Generate a local, printable letter-size PDF. No requests or uploads. */
window.HGXJobPDF = (() => {
  const brand = '#b91e1d', ink = '#222222', muted = '#545454';
  // Built-in Helvetica uses WinAnsi; map the measurement and punctuation glyphs
  // already used by the calculators to printable forms.
  function printable(v) {
    return String(v ?? '').replaceAll('\u2033','"').replaceAll('\u2032',"'")
      .replaceAll('\u2264','<=').replaceAll('\u2265','>=')
      .replaceAll('\u2192','->').replaceAll('\u2212','-')
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')
      .replace(/[^\x09\x0a\x0d\x20-\x7e\xa0-\xff\u2013-\u201e\u2022\u2026\u20ac]/gu,'?');
  }
  function build(job, logo) {
    const PDF = window.jspdf?.jsPDF;
    if (!PDF) throw new Error('PDF library not loaded');
    const pdf = new PDF({ format:'letter', unit:'pt', compress:true });
    pdf.setProperties({title:'HY-GUARD Job Summary',creator:'HY-GUARD Field Tools'});
    const W = 612, H = 792, L = 45, R = W - L, stop = 737;
    let y;
    function start(next) {
      if (next) pdf.addPage();
      if (logo?.complete && logo.naturalWidth > 0) {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = logo.naturalWidth;
          canvas.height = logo.naturalHeight;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.drawImage(logo,0,0);
          pdf.addImage(canvas.toDataURL('image/jpeg',.94),'JPEG',L,35,150,150*logo.naturalHeight/logo.naturalWidth,'hyguard-logo');
        } catch { pdf.setFont('helvetica','bold').setFontSize(14).setTextColor(ink).text('HY-GUARD EXCLUSION',L,60); }
      } else {
        pdf.setFont('helvetica','bold').setFontSize(14).setTextColor(ink).text('HY-GUARD EXCLUSION',L,60);
      }
      pdf.setDrawColor(brand).setLineWidth(1.6).line(L,85,R,85);
      pdf.setFont('helvetica','bold').setFontSize(22).setTextColor(ink).text('Job Summary',L,114);
      y = 137;
    }
    function reserve(height) { if (y + height > stop) start(true); }
    function write(value,{size=11,weight='normal',color=ink}={}) {
      if (!value) return;
      const lines = printable(value).split(/\r?\n/);
      for (const line of lines) {
        pdf.setFont('helvetica',weight).setFontSize(size);
        for (const wrapped of pdf.splitTextToSize(line,R-L)) {
          reserve(size+4);
          pdf.setFont('helvetica',weight).setFontSize(size).setTextColor(color).text(wrapped,L,y);
          y += size + 4;
        }
      }
    }
    start(false);
    if (job.title) { write('Job: '+job.title,{size:13,weight:'bold'}); y += 6; }
    if (!job.items.length) write('No tool results saved.',{color:muted});
    for (const result of job.items.slice(0,40)) {
      reserve(45);
      pdf.setDrawColor('#dedede').setLineWidth(.6).line(L,y-3,R,y-3);
      y += 13;
      write(result.tool,{size:13,weight:'bold'});
      if (result.status) write('Status: '+result.status,{size:10,weight:'bold'});
      for (const line of (result.lines || []).slice(0,40)) write(line);
      if (result.note) write('Verify before ordering: '+result.note,{size:10,color:muted});
      y += 10;
    }
    const photos = job.photos.slice(0,4);
    for (let i=0; i<photos.length; i++) {
      const photo = photos[i], caption = photos.length===1 ? 'Job photo' : 'Job photo '+(i+1);
      try {
        if (typeof photo.src!=='string' || !photo.src.startsWith('data:image/jpeg;base64,')) throw new Error('Invalid photo');
        const {width,height} = pdf.getImageProperties(photo.src);
        const scale = Math.min((R-L)/width,410/height);
        if (!Number.isFinite(scale) || scale<=0) throw new Error('Missing image dimensions');
        reserve(26+height*scale); write(caption,{size:12,weight:'bold'});
        pdf.addImage(photo.src,'JPEG',L,y,width*scale,height*scale,'job-photo-'+i,'FAST');
        y += height*scale+20;
      } catch { write(caption+' could not be included.',{color:muted}); y += 8; }
    }
    for (let page=1,total=pdf.getNumberOfPages();page<=total;page++) {
      pdf.setPage(page).setDrawColor('#dedede').setLineWidth(.6).line(L,749,R,749);
      pdf.setFont('helvetica','normal').setFontSize(9).setTextColor(muted)
        .text('Confirm fit and installation requirements before ordering.',L,764)
        .text(page+' / '+total,R,764,{align:'right'});
    }
    return pdf.output('blob');
  }
  return {build};
})();
