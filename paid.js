/* GSP Paid Sensi: fixed Normal/High price matrix; payment proof is shared by the user's OS share sheet. */
(()=>{'use strict';const $=id=>document.getElementById(id),prices={Normal:{iOS:399,Android:349,PC:499},High:{iOS:799,Android:799,PC:999}},state={plan:'Normal',platform:'Android',brand:'',model:'',ram:'',storage:'',name:'',utr:'',note:''},safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cfg=()=>window.GSPApp?.getConfig?.()||{},price=()=>prices[state.plan][state.platform];
function render(){const root=$('paidModuleRoot');if(!root)return;root.innerHTML=`
<div class="form-card glass paid-box">
<div class="paid-step"><span>01</span><div><b>Choose Sensi Plan</b><small>Normal or High Performance profile</small></div></div>
<div class="paid-platforms">${['Normal','High'].map(p=>`<button class="paid-platform ${state.plan===p?'selected':''}" data-paid-plan="${p}"><b>${p==='High'?'✦':'♛'}</b><span>${p} Sensi</span><strong>SELECT</strong></button>`).join('')}</div>
<div class="paid-step"><span>02</span><div><b>Select your platform</b><small>Fixed pricing · no admin price editing</small></div></div>
<div class="paid-platforms">${['iOS','Android','PC'].map(p=>`<button class="paid-platform ${state.platform===p?'selected':''}" data-paid-platform="${p}"><b>${p==='iOS'?'':p==='Android'?'◈':'▣'}</b><span>${p==='PC'?'PC / Emulator':p}</span><strong>₹${prices[state.plan][p]}</strong></button>`).join('')}</div>
<div class="amount-card"><small>YOUR FIXED PRICE</small><strong>₹${price()}</strong><span>${state.plan} Sensi · ${state.platform}</span></div>
<div class="paid-step"><span>03</span><div><b>Device details</b><small>Enter the device used for gameplay</small></div></div>
<div class="field-block"><label>BRAND / EMULATOR</label><input id="paidBrand" value="${safe(state.brand)}" placeholder="e.g. Apple, Samsung, BlueStacks"></div>
<div class="field-block"><label>PHONE / PC MODEL</label><input id="paidModel" value="${safe(state.model)}" placeholder="Enter exact model or PC specs"></div>
<div class="two-fields"><div class="field-block"><label>RAM</label><select id="paidRam">${['','2 GB','3 GB','4 GB','6 GB','8 GB','12 GB','16 GB','32 GB','Other'].map(x=>`<option ${state.ram===x?'selected':''} value="${safe(x)}">${x||'Select RAM'}</option>`).join('')}</select></div><div class="field-block"><label>STORAGE</label><select id="paidStorage">${['','32 GB','64 GB','128 GB','256 GB','512 GB','1 TB','Other'].map(x=>`<option ${state.storage===x?'selected':''} value="${safe(x)}">${x||'Select storage'}</option>`).join('')}</select></div></div>
<div class="paid-step"><span>04</span><div><b>Payment & order details</b><small>Payment is manually verified by GSP Rolex</small></div></div>
<div class="qr-frame"><img src="qr.png" alt="GSP Rolex payment QR"><small>Scan using your payment app</small></div>
<div class="payment-key"><small>PAYMENT KEY / UPI ID</small><b>${safe(cfg().paymentKey||'UPI details will be shown after admin configures them')}</b><button id="copyPaidKey" class="copy-button">COPY PAYMENT KEY</button></div>
<p class="payment-instructions">${safe(cfg().paymentInstructions||'Complete payment, then share the transaction reference and screenshot.')}</p>
<div class="field-block"><label>YOUR NAME / PLAYER ID</label><input id="paidName" value="${safe(state.name)}" placeholder="Your name or player ID"></div>
<div class="field-block"><label>TRANSACTION REFERENCE / UTR</label><input id="paidUtr" value="${safe(state.utr)}" placeholder="Payment reference"></div>
<div class="field-block"><label>PAYMENT SCREENSHOT</label><input id="paidProof" type="file" accept="image/*"><small class="file-hint">On supported iPhone/Android browsers, the share sheet can attach this image.</small></div>
<div class="field-block"><label>ADDITIONAL DETAILS</label><textarea id="paidNote" rows="3" placeholder="Optional">${safe(state.note)}</textarea></div>
<div class="order-preview"><b>ORDER PREVIEW</b><pre id="paidPreview"></pre></div>
<button id="paidSend" class="generate-button">SHARE ORDER + PAYMENT PROOF ››</button>
<p class="payment-warning">Order status remains pending until the payment is manually verified. Never share OTP, UPI PIN or banking passwords.</p>
</div>`;
['paidBrand','paidModel','paidRam','paidStorage','paidName','paidUtr','paidNote'].forEach(id=>$(id).addEventListener('input',()=>{const k={paidBrand:'brand',paidModel:'model',paidRam:'ram',paidStorage:'storage',paidName:'name',paidUtr:'utr',paidNote:'note'}[id];state[k]=$(id).value;update()}));
document.querySelectorAll('[data-paid-plan]').forEach(b=>b.onclick=()=>{state.plan=b.dataset.paidPlan;render()});document.querySelectorAll('[data-paid-platform]').forEach(b=>b.onclick=()=>{state.platform=b.dataset.paidPlatform;render()});
$('copyPaidKey').onclick=()=>window.GSPApp.copyText(cfg().paymentKey||'UPI ID not configured');$('paidSend').onclick=send;update()}
function message(){return `GSP ROLEX SENSI ORDER\nPlan: ${state.plan} Sensi\nPlatform: ${state.platform}\nPrice: ₹${price()}\nBrand / Emulator: ${state.brand||'Not given'}\nModel: ${state.model||'Not given'}\nRAM: ${state.ram||'Not given'}\nStorage: ${state.storage||'Not given'}\nName / Player ID: ${state.name||'Not given'}\nUTR: ${state.utr||'Not given'}\nAdditional details: ${state.note||'None'}\nPlease verify my payment and order.`}
function update(){const p=$('paidPreview');if(p)p.textContent=message()}
async function send(){state.name=$('paidName').value.trim();state.utr=$('paidUtr').value.trim();state.note=$('paidNote').value.trim();if(!state.name||!state.utr||!state.model){window.GSPApp.toast('Enter name, model and transaction reference');return}const text=message(),file=$('paidProof').files?.[0];try{if(file&&navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({title:'GSP Rolex Sensi Order',text,files:[file]});window.GSPApp.toast('Share sheet opened. Select Telegram to send the order and screenshot.');return}}catch(e){if(e.name==='AbortError')return}
await window.GSPApp.copyText(text);window.GSPApp.showSupportChooser(text);window.GSPApp.toast(file?'Order copied. Attach the selected screenshot manually in Telegram/Instagram.':'Order copied. Send it through your selected support channel.')}
window.GSPPaid={init:render,refresh:render};
})();