/* Paid Sensi is deliberately isolated so payment/order UI can be upgraded separately. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const safe = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let state = { platform:'Android', brand:'', model:'', ram:'', storage:'', note:'', utr:'', name:'', proof:'' };
  const defaults = { Android:149, iOS:199, PC:249 };
  const cfg = () => window.GSPApp?.getConfig?.() || {};
  const priceFor = p => Number(cfg().prices?.[p] ?? defaults[p]);
  const platformOptions = ['Android','iOS','PC'];
  function render(){
    const root=$('paidModuleRoot'); if(!root) return;
    root.innerHTML = `
      <div class="form-card glass paid-box">
        <div class="paid-step"><span>01</span><div><b>Select your platform</b><small>Choose the device you play on</small></div></div>
        <div class="paid-platforms">${platformOptions.map(p=>`<button class="paid-platform ${state.platform===p?'selected':''}" data-paid-platform="${p}"><b>${p==='iOS'?'':p==='Android'?'◈':'▣'}</b><span>${p==='PC'?'PC / Emulator':p}</span><strong>₹${priceFor(p)}</strong></button>`).join('')}</div>
        <div class="paid-step"><span>02</span><div><b>Device details</b><small>Enter your exact model information</small></div></div>
        <div class="field-block"><label>${state.platform==='PC'?'EMULATOR':'PHONE COMPANY'}</label><select id="paidBrand"><option value="">Choose ${state.platform==='PC'?'emulator':'company'}</option>${(state.platform==='PC'?window.GSP_DATA.emulators:Object.keys(window.GSP_DATA.brands).filter(x=>state.platform==='iOS'?x==='Apple':x!=='Apple')).map(x=>`<option ${state.brand===x?'selected':''}>${safe(x)}</option>`).join('')}</select></div>
        <div class="field-block"><label>${state.platform==='PC'?'EMULATOR / PC MODEL':'PHONE MODEL'}</label><input id="paidModel" value="${safe(state.model)}" placeholder="${state.platform==='PC'?'e.g. BlueStacks 5 / PC specs':'Choose a company, then enter or select your model'}"></div>
        <div class="two-fields"><div class="field-block"><label>RAM</label><select id="paidRam"><option value="">Select RAM</option>${window.GSP_DATA.ram.map(x=>`<option ${state.ram===x?'selected':''}>${safe(x)}</option>`).join('')}</select></div><div class="field-block"><label>STORAGE / ROM</label><select id="paidStorage"><option value="">Select storage</option>${window.GSP_DATA.storage.map(x=>`<option ${state.storage===x?'selected':''}>${safe(x)}</option>`).join('')}</select></div></div>
        <button id="paidNext" class="generate-button">NEXT · PAYMENT DETAILS <b>››</b></button>
      </div>
      <div id="paidPaymentStep" class="form-card glass hidden">
        <div class="paid-step"><span>03</span><div><b>Payment details</b><small>Review the amount and payment instructions</small></div></div>
        <div class="amount-card"><small>AMOUNT TO PAY</small><strong id="paidAmount">₹${priceFor(state.platform)}</strong><span>${state.platform} · GSP Rolex Sensi</span></div>
        <div class="qr-frame"><img src="qr.png" alt="GSP Rolex payment QR"><small>Scan the QR using your payment app</small></div>
        <div class="payment-key"><small>PAYMENT KEY / UPI ID</small><b id="paidKey">${safe(cfg().paymentKey||'Contact support for current payment instructions')}</b><button id="copyPaidKey" class="copy-button">COPY PAYMENT KEY</button></div>
        <p class="payment-instructions" id="paidInstructions">${safe(cfg().paymentInstructions||'Make the payment, then enter the transaction details below.')}</p>
        <div class="field-block"><label>YOUR NAME / PLAYER ID</label><input id="paidName" placeholder="Enter your name or player ID"></div>
        <div class="field-block"><label>TRANSACTION REFERENCE / UTR</label><input id="paidUtr" placeholder="Enter transaction reference"></div>
        <div class="field-block"><label>PAYMENT SCREENSHOT</label><input id="paidProof" type="file" accept="image/*"><small class="file-hint">Choose your payment screenshot. You will attach it manually in the message.</small></div>
        <div class="field-block"><label>ADDITIONAL DETAILS</label><textarea id="paidNote" rows="3" placeholder="Any extra details for your order"></textarea></div>
        <div class="order-preview"><b>ORDER DETAILS PREVIEW</b><pre id="paidPreview"></pre></div>
        <button id="paidSend" class="generate-button">CONTINUE TO SUPPORT <b>››</b></button>
        <p class="payment-warning">Payment is not verified automatically. Your order is pending until GSP Rolex confirms it. Never share OTP, PIN or banking passwords.</p>
      </div>`;
    $('paidBrand').addEventListener('change',e=>{state.brand=e.target.value;const models=window.GSP_DATA.brands[state.brand]||[];if(models.length && state.platform!=='PC' && !state.model) $('paidModel').value=models[0];updatePreview()});
    ['paidModel','paidRam','paidStorage','paidName','paidUtr','paidNote'].forEach(id=>$(id).addEventListener('input',()=>{const key={paidModel:'model',paidRam:'ram',paidStorage:'storage',paidName:'name',paidUtr:'utr',paidNote:'note'}[id];state[key]=$(id).value;updatePreview()}));
    $('paidProof').addEventListener('change',e=>{state.proof=e.target.files?.[0]?.name||'';updatePreview()});
    document.querySelectorAll('[data-paid-platform]').forEach(b=>b.addEventListener('click',()=>{state.platform=b.dataset.paidPlatform;state.brand='';state.model='';render()}));
    $('paidNext').addEventListener('click',()=>{state.brand=$('paidBrand').value;state.model=$('paidModel').value.trim();state.ram=$('paidRam').value;state.storage=$('paidStorage').value;if(!state.model){window.GSPApp.toast('Enter your phone or emulator model');return} $('paidPaymentStep').classList.remove('hidden');$('paidAmount').textContent='₹'+priceFor(state.platform);$('paidKey').textContent=cfg().paymentKey||'Contact support for current payment instructions';$('paidInstructions').textContent=cfg().paymentInstructions||'Make payment and share your transaction details.';updatePreview();$('paidPaymentStep').scrollIntoView({behavior:'smooth',block:'start'})});
    $('copyPaidKey').addEventListener('click',()=>window.GSPApp.copyText(cfg().paymentKey||'Payment key not configured'));
    $('paidSend').addEventListener('click',sendOrder);
    updatePreview();
  }
  function message(){return `Hello GSP Rolex, I want to request Paid Sensi.\nPlatform: ${state.platform}\nCompany / Emulator: ${state.brand||'Not selected'}\nModel: ${state.model||'Not provided'}\nRAM: ${state.ram||'Not provided'}\nStorage: ${state.storage||'Not provided'}\nAmount: ₹${priceFor(state.platform)}\nName / Player ID: ${state.name||'Not provided'}\nUTR: ${state.utr||'Not provided'}\nPayment screenshot: ${state.proof||'Will attach in chat'}\nAdditional details: ${state.note||'None'}\nPlease verify my order.`}
  function updatePreview(){const p=$('paidPreview');if(p)p.textContent=message()}
  async function sendOrder(){state.name=$('paidName').value.trim();state.utr=$('paidUtr').value.trim();state.note=$('paidNote').value.trim();state.proof=$('paidProof').files?.[0]?.name||state.proof;if(!state.name||!state.utr){window.GSPApp.toast('Enter your name and transaction reference');return}await window.GSPApp.copyText(message());window.GSPApp.showSupportChooser(message());}
  window.GSPPaid={init:render,refresh:()=>{if($('paidModuleRoot')?.innerHTML)render()}};
})();
