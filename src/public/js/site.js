const profile=document.querySelector('#profile');
const gauge=document.querySelector('#gauge');
const colour=document.querySelector('#colour');
const length=document.querySelector('#length');
const quantity=document.querySelector('#quantity');
const heroImage=document.querySelector('.showcase-frame img');heroImage?.addEventListener('error',()=>{const fallback=heroImage.dataset.fallback;if(fallback&&heroImage.getAttribute('src')!==fallback){heroImage.setAttribute('src',fallback);heroImage.removeAttribute('data-fallback');}});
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
document.querySelectorAll('.configure-tile').forEach(button=>{if(!profile)return;button.addEventListener('click',()=>{const option=new Option(button.dataset.tileName,button.dataset.profile);option.dataset.tileSlug=button.dataset.tileSlug||'';profile.add(option);profile.selectedIndex=profile.options.length-1;const gaugeValue=button.dataset.gauge;if(![...gauge.options].some(item=>item.value===gaugeValue))gauge.add(new Option(gaugeValue,gaugeValue));gauge.value=gaugeValue;const match=[...colour.options].find(item=>item.value.toLowerCase()===button.dataset.colour.toLowerCase());if(match)colour.value=match.value;updateEstimate();document.querySelector('#configure').scrollIntoView({behavior:'smooth',block:'center'});});});
document.querySelector('#roofForm')?.addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget;const values=Object.fromEntries(new FormData(form));const response=await fetch('/api/roof-calculator',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':document.querySelector('meta[name="csrf-token"]')?.content||''},body:JSON.stringify(values)});const result=document.querySelector('#roofResult');if(!response.ok){const error=await response.json();result.textContent=error.error;return;}const estimate=await response.json();result.innerHTML=`<strong>${estimate.sheets} sheets</strong> · ${estimate.ridgeCaps} ridge caps · ${estimate.flashing} flashing lengths<br><small>Includes ${estimate.wastePercent}% cutting allowance.</small>`;});
updateEstimate();
document.querySelector('#quoteForm')?.addEventListener('submit',event=>{event.preventDefault();const data=Object.fromEntries(new FormData(event.currentTarget));const message=`Roofing quote request from ${data.name} (${data.phone})${data.email?` · ${data.email}`:''}. Project location: ${data.location||'To confirm'}. Details: ${data.details}`;const number=event.currentTarget.dataset.whatsapp;const url=`https://wa.me/${number||''}?text=${encodeURIComponent(message)}`;document.querySelector('#quoteMessage').innerHTML=`Quote request prepared. <a href="${url}" target="_blank" rel="noopener">Continue in WhatsApp ↗</a>`;});
const requestedTile=new URLSearchParams(window.location.search).get('tile');if(requestedTile){const button=document.querySelector(`.configure-tile[data-tile-slug="${CSS.escape(requestedTile)}"]`);button?.click();}
const galleryItems=[...document.querySelectorAll('.gallery-item')];if(galleryItems.length){const dialog=document.createElement('dialog');dialog.className='gallery-lightbox';dialog.setAttribute('aria-label','Project image inspection');const close=document.createElement('button');close.type='button';close.className='lightbox-close';close.setAttribute('aria-label','Close project image');close.textContent='×';const image=document.createElement('img');image.className='lightbox-image';const caption=document.createElement('p');caption.className='lightbox-caption';dialog.append(close,image,caption);document.body.append(dialog);const open=item=>{image.src=item.dataset.gallerySrc;image.alt=item.dataset.galleryAlt||'';caption.textContent=item.dataset.galleryTitle||'';dialog.showModal();};galleryItems.forEach(item=>{item.addEventListener('click',()=>open(item));item.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open(item);}});});close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});}
