import { WebSocketServer } from 'ws';
const port = process.env.PORT || 2567;
const wss = new WebSocketServer({ port });
const players = new Map();
const safeName = s => String(s || 'Pengembara').replace(/[<>]/g,'').slice(0,16);
function broadcast(){
  const state={players:[...players.values()]};
  const data=JSON.stringify(state);
  for(const client of wss.clients) if(client.readyState===1) client.send(data);
}
wss.on('connection', ws=>{
  const id=crypto.randomUUID();
  players.set(id,{id,name:'Pengembara',position:{x:0,y:0,z:0}});
  ws.on('message', raw=>{
    try{
      const msg=JSON.parse(raw.toString());
      const p=players.get(id); if(!p)return;
      if(msg.type==='join')p.name=safeName(msg.name);
      if(msg.type==='move'&&msg.position){
        const {x,y,z,rotation}=msg.position;
        // Basic server-side sanity limits. Production game needs stronger validation/auth.
        if([x,y,z].every(Number.isFinite)){
          p.position={x:Math.max(-30,Math.min(30,x)),y:Math.max(0,Math.min(10,y)),z:Math.max(-60,Math.min(20,z)),rotation:Number.isFinite(rotation)?rotation:0};
        }
      }
      broadcast();
    }catch{}
  });
  ws.on('close',()=>{players.delete(id);broadcast();});
  broadcast();
});
console.log(`EDUVERSE realtime server listening on ${port}`);
