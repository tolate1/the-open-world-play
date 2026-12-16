import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'fflate';
import {WebSocket} from 'ws';
import {GameMap} from '../src/core/map.ts';
import {Sim} from '../src/core/sim.ts';
const endpoint = process.argv[2] || 'ws://127.0.0.1:18787/ws';
const expected = process.argv[3] || 'https://tolate1.github.io/the-open-world-play/?party=';
const sockets=[];
function connect(name, identity={guestId:'g'+randomBytes(8).toString('hex'),socialKey:randomBytes(24).toString('hex')}) {
  const ws = new WebSocket(endpoint, {origin: new URL(expected).origin});
  sockets.push(ws);
  const messages=[];
  let failed;
  ws.on('error', e => failed=e);
  ws.on('message', data=>messages.push(JSON.parse(String(data))));
  const send = m=>ws.send(JSON.stringify(m));
  ws.on('open',()=>send({type:'hello', name, ...identity}));
  async function get(type,test=()=>true, since=0) {
    for(let i=0;i<600;i++){
      if(failed) throw failed;
      const m = messages.slice(since).find(m=>m.type===type && test(m));
      if(m)return m;
      await new Promise(r=>setTimeout(r,25));
    }
    throw new Error(name+' timed out on '+type+'; '+JSON.stringify(messages.slice(-5)));
  }
  return {ws,send,get,messages,identity};
}
try {
  const a=connect('Host QA'),b=connect('Guest QA');
  const wa=await a.get('welcome'),wb=await b.get('welcome');
  assert.equal(wa.invite,expected); assert.equal(wa.demoPayments,false); assert.notEqual(wa.profile.uid,wb.profile.uid);
  const sb=(await b.get('social')).state;
  a.send({type:'social_request',code:sb.code});
  const request=(await b.get('social',m=>m.state.requests.length===1)).state.requests[0];
  b.send({type:'social_reply',id:request.id,accept:true});
  const friend=(await a.get('social',m=>m.state.friends.length===1)).state.friends[0];
  a.send({type:'party_invite',id:friend.id,createRoom:true});
  const invite=(await b.get('social',m=>m.state.invites.length===1)).state.invites[0];
  b.send({type:'party_invite_reply',id:invite.id,accept:true});
  const joined=await a.get('party',m=>m.party?.members.length===2);
  assert.match(joined.party.code,/^[A-Z0-9]{5}$/);
  const ext=new URL(expected+'party_'+joined.party.code);assert.equal(ext.pathname,'/the-open-world-play/');
  b.send({type:'party_leave'}); await b.get('party',m=>m.party===null);
  const since=b.messages.length;
  b.send({type:'party_join',code:ext.searchParams.get('party').slice(6)});
  await b.get('party',m=>m.party?.members.length===2,since);
  a.send({type:'party_start',mode:'private'});
  await a.get('error',m=>m.code==='party_not_ready');
  b.send({type:'party_ready',ready:true});
  await a.get('party',m=>m.party?.members.find(p=>p.uid===wb.profile.uid)?.ready);
  a.send({type:'party_start',mode:'private',settings:{map:'world',difficulty:0,nations:0,tribes:0,aiPlayers:2}});
  const sa=await a.get('start'),startB=await b.get('start');
  assert.equal(sa.matchId,startB.matchId);assert.notEqual(sa.you,startB.you);assert.equal(sa.config.coop,true);
  const factory=()=>new Sim(new GameMap(JSON.parse(readFileSync('public/maps/world.json','utf8')),gunzipSync(readFileSync('public/maps/world.map'))),sa.config);
  const x=factory(),y=factory();
  function tile(sim,range){
    for(let i=0;i<sim.map.N;i++)if(i%sim.map.W>=range[0]&&i%sim.map.W<=range[1]&&!sim.map.isWater(i))return i;
    throw new Error('no land');
  }
  a.send({type:'intent',intent:{t:'spawn',tile:tile(x,[280,450])}});
  b.send({type:'intent',intent:{t:'spawn',tile:tile(x,[900,1200])}});
  await a.get('turn',m=>m.n>=12);await b.get('turn',m=>m.n>=12);
  const turnList=s=>s.messages.filter(m=>m.type==='turn'&&m.n<=12);
  const ta=turnList(a),tb=turnList(b);
  assert.deepEqual(ta,tb);
  assert.deepEqual(new Set(ta.flatMap(m=>m.i).filter(i=>i.t==='spawn').map(i=>i.p)),new Set([sa.you,startB.you]));
  ta.forEach(m=>x.step(m.i));tb.forEach(m=>y.step(m.i));
  assert.equal(x.hash(),y.hash());
  b.ws.close(); await new Promise(r=>b.ws.once('close',r));
  const resumed=connect('Guest QA',b.identity), rs=await resumed.get('start');
  assert.equal(rs.matchId,sa.matchId);assert.equal(rs.you,startB.you);assert.ok(rs.turns.length>=13);
  console.log(JSON.stringify({OK:true,friendInvite:true,codeJoin:true,requiresReady:true,matchId:sa.matchId,owners:[sa.you,startB.you],matchedTurns:ta.length,simulationHash:x.hash(),reconnected:true},null,2));
}finally{for(const ws of sockets)ws.terminate();}
