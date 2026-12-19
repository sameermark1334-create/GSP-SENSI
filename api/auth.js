const crypto=require('crypto');
module.exports=async function handler(req,res){
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
 const admin=process.env.GSP_ADMIN_PASSWORD,user=process.env.GSP_USER_PASSWORD,secret=process.env.GSP_SESSION_SECRET;
 if(!admin||!user||!secret)return res.status(503).json({error:'Set GSP_ADMIN_PASSWORD, GSP_USER_PASSWORD and GSP_SESSION_SECRET in Vercel.'});
 const password=String(req.body?.password||'');
 const safe=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y)};
 let role=safe(password,admin)?'admin':safe(password,user)?'user':null;
 if(!role)return res.status(401).json({error:'Incorrect password'});
 const payload=Buffer.from(JSON.stringify({role,exp:Date.now()+8*60*60*1000})).toString('base64url');
 const sig=crypto.createHmac('sha256',secret).update(payload).digest('base64url');
 res.setHeader('Cache-Control','no-store');return res.status(200).json({role,token:payload+'.'+sig,announcement:''});
};