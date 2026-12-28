const profile=document.querySelector('#profile');
const gauge=document.querySelector('#gauge');
const colour=document.querySelector('#colour');
const length=document.querySelector('#length');
const quantity=document.querySelector('#quantity');
const naira=value=>new Intl.NumberFormat('en-NG',{style:'currency',currency:'NGN',maximumFractionDigits:0}).format(value/100);
async function updateEstimate(){
  if(!profile)return;
  const profileText=profile.options[profile.selectedIndex].text;
  const gaugeText=gauge.value;
  const chosen=colour.options[colour.selectedIndex];
  document.querySelector('#swatch').style.background=chosen.value;
  document.querySelector('#summaryColour').textContent=chosen.text;
  document.querySelector('#summaryConfig').textContent=`${profileText} · ${gaugeText} mm · ${length.value} m`;
  const params=new URLSearchParams({profile:profile.value,gauge:gaugeText,colour_hex:chosen.value});
  const productResponse=await fetch(`/api/products?${params}`);const catalogue=await productResponse.json();const product=catalogue.products?.[0];
  if(!product){document.querySelector('#estimate').textContent='Ask for pricing';return;}
  const result=await fetch('/api/configure',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':document.querySelector('meta[name="csrf-token"]')?.content||''},body:JSON.stringify({productId:product.id,lengthMm:Math.round(Number(length.value)*1000),quantity:Number(quantity.value)})});
  if(result.ok){const data=await result.json();document.querySelector('#estimate').textContent=naira(data.lineTotalKobo);}
  const message=`Hello Ruftech Aluminium, please quote ${quantity.value} ${profileText} sheets, ${gaugeText} mm gauge, ${chosen.text}, ${length.value} m cut length.`;
  document.querySelector('#waLink').href=`https://wa.me/?text=${encodeURIComponent(message)}`;
}
[profile,gauge,colour,length,quantity].forEach(el=>el?.addEventListener('input',updateEstimate));
document.querySelectorAll('.choose-product').forEach(button=>button.addEventListener('click',()=>{profile.value=button.dataset.profile;gauge.value=button.dataset.gauge;const match=[...colour.options].find(o=>o.value.toLowerCase()===button.dataset.colour.toLowerCase());if(match)colour.value=match.value;updateEstimate();document.querySelector('#configure').scrollIntoView({behavior:'smooth'});}));
document.querySelector('#roofForm')?.addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget;const values=Object.fromEntries(new FormData(form));const response=await fetch('/api/roof-calculator',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':document.querySelector('meta[name="csrf-token"]')?.content||''},body:JSON.stringify(values)});const result=document.querySelector('#roofResult');if(!response.ok){const error=await response.json();result.textContent=error.error;return;}const estimate=await response.json();result.innerHTML=`<strong>${estimate.sheets} sheets</strong> · ${estimate.ridgeCaps} ridge caps · ${estimate.flashing} flashing lengths<br><small>Includes ${estimate.wastePercent}% cutting allowance.</small>`;});
updateEstimate();
