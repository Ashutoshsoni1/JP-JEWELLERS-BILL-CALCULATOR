document.addEventListener('DOMContentLoaded', ()=> {
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  document.getElementById('inv-date').innerText = 'Date: ' + dateStr;
});

function formatINR(n){ return '₹' + Number(n).toFixed(2); }

function calculateAndDisplay(){
  const metal = document.getElementById('metal').value;
  const weight = parseFloat(document.getElementById('weight').value) || 0;
  const rate = parseFloat(document.getElementById('rate').value) || 0;
  const makingPerc = parseFloat(document.getElementById('making').value) || 0;
  const gstPerc = parseFloat(document.getElementById('gst').value) || 0;

  const metalValue = weight * rate;
  const makingValue = metalValue * (makingPerc/100);
  const subTotal = metalValue + makingValue;
  const gstValue = subTotal * (gstPerc/100);
  const total = subTotal + gstValue;

  document.getElementById('inv-metal').innerText = metal;
  document.getElementById('inv-weight').innerText = weight.toFixed(2) + ' g';
  document.getElementById('inv-rate').innerText = formatINR(rate);

  document.getElementById('metalValue').innerText = formatINR(metalValue);
  document.getElementById('makingValue').innerText = formatINR(makingValue);
  document.getElementById('subTotal').innerText = formatINR(subTotal);
  document.getElementById('gstPerc').innerText = gstPerc.toFixed(2);
  document.getElementById('gstValue').innerText = formatINR(gstValue);
  document.getElementById('total').innerText = formatINR(total);

  return {metalValue, makingValue, subTotal, gstValue, total};
}

document.getElementById('calcBtn').addEventListener('click', calculateAndDisplay);

document.getElementById('pdfBtn').addEventListener('click', async ()=>{
  const vals = calculateAndDisplay();
  const inv = document.getElementById('invoice');
  const clone = inv.cloneNode(true);
  // ensure date is current
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-IN', {day:'2-digit', month:'short', year:'numeric'});
  clone.querySelector('#inv-date').innerText = 'Date: ' + dateStr;
  document.body.appendChild(clone);
  try{
    const canvas = await html2canvas(clone, {scale:2, useCORS:true, backgroundColor:'#ffffff'});
    const imgData = canvas.toDataURL('image/png');
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF('p','mm','a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData,'PNG',0,0,pdfWidth,pdfHeight);
    pdf.save('JP_Jewellers_Invoice.pdf');
  }catch(e){
    alert('PDF generation failed: ' + e.message);
  }finally{
    document.body.removeChild(clone);
  }
});

document.getElementById('printBtn').addEventListener('click', ()=>{
  const inv = document.getElementById('invoice');
  const w = window.open('', '_blank');
  w.document.write('<html><head><title>Invoice</title><link rel="stylesheet" href="styles.css"></head><body>');
  w.document.write(inv.outerHTML);
  w.document.write('</body></html>');
  w.document.close();
  w.focus();
  setTimeout(()=>{ w.print(); w.close(); }, 400);
});
