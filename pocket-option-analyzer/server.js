const express=require("express"),path=require("path");
const app=express(); app.use(express.json()); app.use(express.static(path.join(__dirname,"public")));
const KEY=process.env.OTCHARTS_API_KEY; let clients=new Set(), aborter=null;
let state={venue:"otc",symbol:"EURUSD_otc",tf:60,candles:[]};
const url=(p,q)=>{const u=new URL("https://otcharts.com/v1/"+p);Object.entries(q).forEach(([k,v])=>u.searchParams.set(k,String(v)));return u};
async function get(p,q){const r=await fetch(url(p,q),{headers:{Authorization:"Bearer "+KEY}});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||d.message||"Provider error "+r.status);return d}
function send(event,data){const s="event: "+event+"\ndata: "+JSON.stringify(data)+"\n\n";clients.forEach(c=>c.write(s))}
function stop(){if(aborter)aborter.abort();aborter=null}
async function stream(){stop();const ctl=new AbortController();aborter=ctl;try{
 const r=await fetch(url("stream",{venue:state.venue,symbol:state.symbol}),{headers:{Authorization:"Bearer "+KEY,Accept:"text/event-stream"},signal:ctl.signal});
 if(!r.ok||!r.body)throw Error(await r.text()||"Live stream unavailable; check API plan/book access");
 send("status",{status:"connected",message:"Live stream connected"});
 const rd=r.body.getReader(),dec=new TextDecoder();let buf="";
 while(true){const x=await rd.read();if(x.done)break;buf+=dec.decode(x.value,{stream:true});let i;
 while((i=buf.indexOf("\n\n"))>=0){const block=buf.slice(0,i);buf=buf.slice(i+2);const ev=(block.match(/^event:\s*(.+)$/m)||[])[1]||"message";const raw=(block.match(/^data:\s*(.+)$/m)||[])[1];if(!raw)continue;let d;try{d=JSON.parse(raw)}catch{continue}
 if(ev==="tick"&&Number.isFinite(+d.price)){const t=Math.floor(+d.time/state.tf)*state.tf;let c=state.candles.at(-1);if(!c||c.time!==t){c={time:t,open:+d.price,high:+d.price,low:+d.price,close:+d.price};state.candles.push(c);if(state.candles.length>250)state.candles.shift()}else{c.high=Math.max(c.high,+d.price);c.low=Math.min(c.low,+d.price);c.close=+d.price}send("market",{candles:state.candles})}
 else if(["closed","dropped","replaced","unavailable"].includes(ev))send("status",{status:"warning",message:"Feed event: "+ev});
 }} }catch(e){if(e.name!=="AbortError")send("status",{status:"error",message:e.message})}}
app.get("/api/events",(req,res)=>{res.set({"Content-Type":"text/event-stream","Cache-Control":"no-cache","Connection":"keep-alive"});res.flushHeaders?.();clients.add(res);res.write("event: status\ndata: "+JSON.stringify({status:"ready",message:"Analyzer connected"})+"\n\n");if(state.candles.length)res.write("event: market\ndata: "+JSON.stringify({candles:state.candles})+"\n\n");req.on("close",()=>clients.delete(res))});
app.post("/api/start",async(req,res)=>{if(!KEY)return res.status(503).json({error:"Server admin must set OTCHARTS_API_KEY in hosting environment variables."});
 const venue=req.body.venue==="po_live"?"po_live":"otc",symbol=String(req.body.symbol||"").trim(),tf=Number(req.body.tf||60);
 if(!/^[A-Za-z0-9_#./-]{3,40}$/.test(symbol)||![60,300].includes(tf))return res.status(400).json({error:"Invalid symbol or timeframe"});
 stop();state={venue,symbol,tf,candles:[]};try{const d=await get("candles",{venue,symbol,tf,limit:150});state.candles=(d.candles||[]);if(!state.candles.length)throw Error("No candle history. Check symbol and book access.");stream();res.json({ok:true,candles:state.candles,gaps:d.gaps||null})}catch(e){res.status(502).json({error:e.message})}});
app.get("/api/symbols",async(req,res)=>{if(!KEY)return res.status(503).json({error:"API key not configured"});try{res.json(await get("symbols",{venue:req.query.venue||"otc"}))}catch(e){res.status(502).json({error:e.message})}});
app.get("/api/health",(_,res)=>res.json({ok:true,apiKeyConfigured:!!KEY}));
app.listen(process.env.PORT||3000,()=>console.log("Pocket Option analyzer started"));