# GSP ROLEX SENSI V2 — Vercel + GitHub

## Deploy
1. GitHub repository में इस ZIP के अंदर की सभी files upload करें (root में `index.html`, `app.js`, `data.js`, `paid.js`, `styles.css`, `api/`, `vercel.json` रहें)।
2. Vercel में उसी GitHub repository को import करें।
3. Vercel → Project → Settings → Environment Variables में ये तीन variables अनिवार्य रूप से सेट करें:
   - `GSP_ADMIN_PASSWORD` — आपका निजी Admin password
   - `GSP_USER_PASSWORD` — Users का password
   - `GSP_SESSION_SECRET` — लंबा random secret (कम-से-कम 32 random characters)
4. Redeploy करें। Login screen एक ही है: Admin password से Admin Dashboard, User password से Home खुलेगा।

## Fixed Paid Sensi prices
- Normal: iOS ₹399, Android ₹349, PC ₹499
- High: iOS ₹799, Android ₹799, PC ₹999
ये prices frontend में fixed हैं; Admin UI में price editing नहीं है।

## Device database
- Catalog में कई प्रमुख brands/models starter entries हैं। यह दुनिया के हर model की exhaustive list नहीं है।
- Admin Dashboard → Device Catalog से model add/update कर सकते हैं।
- Catalog browser में save होता है। दूसरे device पर ले जाने के लिए Export/Import JSON इस्तेमाल करें।
- Refresh rate केवल कुछ verified iPhone Pro entries के लिए prefilled है; बाकी पर `Not verified` दिखेगा, गलत अनुमान नहीं लगाया गया है।

## Payment proof
- QR और UPI details अपने असली payment QR (`qr.png`) तथा Admin Payment Contact fields में रखें।
- Mobile browser में screenshot चुनकर Share Order दबाने पर supported होने पर OS share sheet खुलेगी; Telegram चुनकर image + message भेजें।
- Instagram direct message में website से स्वतः image attach/send करना सामान्य browser सुरक्षा के कारण समर्थित नहीं है; वहाँ manual attach करना होगा।
- Optional Telegram API relay text notification के लिए है। इसके लिए Vercel में `TELEGRAM_BOT_TOKEN` और `TELEGRAM_CHAT_ID` सेट करें। Bot को पहले target chat/group में जोड़ें। Screenshot upload relay इस build में नहीं है।

## Security / limitations
- Passwords source code में नहीं हैं; Vercel environment variables में रखें। पुराने prototype के hardcoded credentials और local password changes हटाए गए हैं।
- Device catalog/payment instructions/announcement इस browser में local save होते हैं; multi-device admin sync के लिए database/KV integration अगला backend step होगा।
- Sensitivity values are suggested starting points (0–200 display range), not guaranteed headshot rates or official game recommendations. Test gradually and use game-supported settings.
