const crypto=require('crypto');
function verify(token,secret){try{const [p,s]=token.split('.'),sig=crypto.createHmac('sha256',secret).update(p).digest('base64url');if(!p||!s||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(sig)))return null;const d=JSON.parse(Buffer.from(p,'base64url').toString());return d.exp>Date.now()?d:null}catch{return null}}
module.exports=async function handler(req,res){
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 const secret=process.env.GSP_SESSION_SECRET,bot=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TELEGRAM_CHAT_ID;
 if(!secret||!verify(String(req.headers.authorization||'').replace(/^Bearer /,''),secret))return res.status(401).json({error:'Authentication required'});
 if(!bot||!chat)return res.status(503).json({error:'Telegram bot is not configured. Use the device share sheet.'});
 try{const body=req.body||{},msg=String(body.message||'').slice(0,3500);const r=await fetch(`https://api.telegram.org/bot${bot}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chat,text:msg})});const d=await r.json();if(!d.ok)throw Error('Telegram rejected the message');return res.status(200).json({ok:true})}catch(e){return res.status(502).json({error:'Telegram delivery failed'})}
};