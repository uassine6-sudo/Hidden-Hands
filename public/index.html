<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Hidden Hands</title>
<style>
:root{--bg:#f4efe6;--fg:#241d16;--card:#fff;--ac:#6c4ee0;--mut:#76695b;--ok:#2e9e5b;--bad:#d64545;--wood:#c9a273;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#17141f;--fg:#f1ecf8;--card:#241f31;--ac:#9a82ff;--mut:#aaa0bd;--ok:#4cc07f;--bad:#ff6b6b;--wood:#6b4f33;color-scheme:dark}}
body{margin:0;background:var(--bg);color:var(--fg);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;padding-top:env(safe-area-inset-top,0)}
main{max-width:520px;margin:0 auto;padding:16px}
h1{margin:0 0 4px;font-size:1.5rem;user-select:none;cursor:pointer}.sub{color:var(--mut);margin:0 0 12px}
.box{background:var(--card);border-radius:14px;padding:14px;margin:12px 0;box-shadow:0 2px 6px rgba(0,0,0,.15)}
label{display:block;margin:10px 0 4px;font-weight:600}
select,input{padding:10px;border-radius:8px;border:2px solid var(--mut);background:var(--card);color:var(--fg);font-size:1rem;width:100%;box-sizing:border-box;margin-bottom:6px}
button.b{background:var(--ac);color:#fff;border:0;border-radius:10px;padding:13px 18px;font-size:1rem;margin:6px 0;width:100%;cursor:pointer}
button.b:disabled{opacity:.5}
button.sm{padding:8px 10px;font-size:.85rem;width:auto;margin:4px 4px 0 0}
.big{text-align:center;font-size:1.2rem;padding:20px 8px}.emo{font-size:5rem;line-height:1.1}
.table{position:relative;height:320px;margin:8px auto}
.tb{position:absolute;left:50%;top:50%;width:46%;height:46%;transform:translate(-50%,-50%);border-radius:50%;background:var(--wood);display:flex;align-items:center;justify-content:center;font-size:2rem}
.p{position:absolute;transform:translate(-50%,-50%);text-align:center;font-size:.75rem;width:68px}
.av{width:48px;height:48px;border-radius:50%;background:var(--card);border:3px solid transparent;display:flex;align-items:center;justify-content:center;font-size:1.7rem;margin:0 auto 2px;box-shadow:0 2px 4px rgba(0,0,0,.25)}
.p.sel .av{border-color:var(--bad)}.vote .p{cursor:pointer}
.row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--mut)}
.win{color:var(--ok)}.lose{color:var(--bad)}
.code{font-family:monospace;word-break:break-all;background:var(--bg);padding:8px;border-radius:8px}
.boss{border:2px dashed var(--ac)}
.spot{background:rgba(214,69,69,.14);border:2px solid var(--bad);border-radius:10px;padding:10px;margin:8px 0;text-align:center;font-weight:600}
.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#111;color:#fff;padding:8px 14px;border-radius:999px;font-size:.85rem;z-index:99}
</style></head><body><main>
<h1 id="title" onclick="tapTitle()">🫣 Hidden Hands</h1>
<p class="sub">Everyone on their own phone. Only you see your card.</p>
<div id="app"></div>
</main>
<script>
var FACES=["😀","😎","🤓","🥸","🤠","😺","🐸","👽","🤖","🦊"];
var code=(location.hash||"").slice(1).replace(/[^a-z0-9]/gi,"").toLowerCase();
if(!code){code="r";for(var i=0;i<5;i++)code+="abcdefghjkmnpqrstuvwxyz"[Math.floor(Math.random()*23)];location.hash=code}
var face=FACES[Math.floor(Math.random()*FACES.length)],name="",mode="classic",ws=null,V=null,sel=[],peek=false,err="",msg="",lastPh="",isBoss=false,taps=0,tapTimer=null,toastMsg="",rigChoice="",spotTarget="";
function $(i){return document.getElementById(i)}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function send(o){if(ws&&ws.readyState==1)ws.send(JSON.stringify(o))}
function toast(m){toastMsg=m;render();setTimeout(function(){if(toastMsg===m){toastMsg="";render()}},2200)}
function tapTitle(){
  taps++;clearTimeout(tapTimer);
  tapTimer=setTimeout(function(){taps=0},700);
  if(taps>=3){taps=0;send({t:"unlock_boss"})}
}
function playSfx(kind){
  try{
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    var ctx=new AC(),o=ctx.createOscillator(),g=ctx.createGain();
    o.connect(g);g.connect(ctx.destination);
    var now=ctx.currentTime;
    if(kind=="buzz"){o.type="sawtooth";o.frequency.setValueAtTime(135,now);o.frequency.linearRampToValueAtTime(95,now+0.35);g.gain.setValueAtTime(0.15,now);o.start(now);o.stop(now+0.36)}
    else if(kind=="siren"){o.type="sine";o.frequency.setValueAtTime(520,now);o.frequency.linearRampToValueAtTime(860,now+0.25);o.frequency.linearRampToValueAtTime(520,now+0.5);g.gain.setValueAtTime(0.14,now);o.start(now);o.stop(now+0.52)}
    else if(kind=="crickets"){o.type="triangle";o.frequency.setValueAtTime(2400,now);g.gain.setValueAtTime(0.06,now);o.start(now);o.stop(now+0.12)}
    else{o.type="square";o.frequency.setValueAtTime(220,now);o.frequency.exponentialRampToValueAtTime(110,now+0.45);g.gain.setValueAtTime(0.12,now);o.start(now);o.stop(now+0.46)}
  }catch(e){}
}
function connect(){
 ws=new WebSocket((location.protocol=="https:"?"wss://":"ws://")+location.host);
 ws.onopen=function(){send({t:"join",room:code,name:name,face:face})};
 ws.onmessage=function(e){var m=JSON.parse(e.data);
  if(m.t=="error"){err=m.msg;V=null;render();return}
  if(m.t=="boss"){isBoss=!!m.enabled;render();return}
  if(m.t=="toast"){toast(m.msg);return}
  if(m.t=="sfx"){playSfx(m.sfx);toast("🔊 "+m.sfx.toUpperCase());return}
  if(m.ph!=lastPh){sel=[];peek=false;lastPh=m.ph}
  V=m;render()};
 ws.onclose=function(){V=null;render();setTimeout(connect,2000)};
}
setInterval(function(){send({t:"ping"});if(V&&V.spotlight)render()},1000);
function setName(v){name=v;send({t:"name",name:name})}
function tog(id){var k=sel.indexOf(id);if(k>=0)sel.splice(k,1);else sel.push(id);render()}
function table(v){var n=V.players.length,h="<div class='table"+(v?" vote":"")+"'><div class='tb'>🧱</div>";
 V.players.forEach(function(p,q){var a=q/n*2*Math.PI-Math.PI/2;
  var tag=p.xrayImp?" 🕵️":(p.xrayDecoy?" 🎭":"");
  h+="<div class='p"+(sel.indexOf(p.id)>=0?" sel":"")+"' style='left:"+(50+42*Math.cos(a))+"%;top:"+(50+42*Math.sin(a))+"%' "+(v&&!V.locked?"onclick='tog(\""+p.id+"\")'":"")+"><div class='av'>"+esc(p.face)+"</div>"+esc(p.name)+tag+"</div>"});
 return h+"</div>"}
function copyLink(){try{navigator.clipboard.writeText(location.href);msg="Link copied! Send it to your friends."}catch(e){msg="Copy the link above."}render()}
function bossBox(){
 if(!isBoss||!V)return "";
 var h="<div class='box boss'><b>👑 Creator Console</b>";
 h+="<div><button class='b sm' onclick='send({t:\"boss_sfx\",sfx:\"dramatic\"})'>🎬 Hit</button><button class='b sm' onclick='send({t:\"boss_sfx\",sfx:\"buzz\"})'>🚨 Lie Buzz</button><button class='b sm' onclick='send({t:\"boss_sfx\",sfx:\"siren\"})'>🚔 Raid</button><button class='b sm' onclick='send({t:\"boss_sfx\",sfx:\"crickets\"})'>🦗 Crickets</button></div>";
 if(V.ph=="lobby"){
  h+="<label>Rig next deal</label><select onchange='rigChoice=this.value;send({t:\"boss_rig\",rig:rigChoice||null})'><option value=''>Fair random deal</option><option value='all_imp'>Everyone is an Imposter!</option>"+V.players.map(function(p){return "<option value='force:"+p.id+"'>Force "+esc(p.name)+" to be Imposter</option>"}).join("")+"</select>";
 }
 if(V.ph=="play"){
  h+="<label>Interrogate (10s spotlight)</label><select onchange='spotTarget=this.value;send({t:\"boss_spot\",targetId:spotTarget||null})'><option value=''>None</option>"+V.players.map(function(p){return "<option value='"+p.id+"'>"+esc(p.name)+"</option>"}).join("")+"</select>";
  h+="<label>Flip role right now</label><div>"+V.players.map(function(p){return "<button class='b sm' onclick='send({t:\"boss_flip\",targetId:\""+p.id+"\"})'>Flip "+esc(p.name)+"</button>"}).join("")+"</div>";
 }
 return h+"</div>";
}
function render(){
 var a=$("app"),h="";
 if(err){a.innerHTML="<div class='box'>"+esc(err)+"</div>";return}
 if(!V){a.innerHTML="<div class='box'>Connecting… (the first load can take up to a minute)</div>";return}
 var host=V.host==V.you;
 if(V.ph=="lobby"){
  h="<div class='box'><b>Invite friends</b><div class='code'>"+esc(location.href)+"</div><button class='b' onclick='copyLink()'>Copy link</button>"+(msg?"<p>"+esc(msg)+"</p>":"")+"</div>";
  h+="<div class='box'><label>Your name</label><input value='"+esc(name)+"' placeholder='Your name' oninput='setName(this.value)'><b>In the room ("+V.players.length+")</b>";
  V.players.forEach(function(p){
   var tag=p.xrayImp?" 🕵️":(p.xrayDecoy?" 🎭":"");
   h+="<div class='row'><span>"+esc(p.face)+" "+esc(p.name)+tag+(p.id==V.you?" (you)":"")+(p.id==V.host?" 👑":"")+"</span></div>"});
  h+="</div>";
  if(host)h+="<div class='box'><label>Twist</label><select onchange='mode=this.value'>"+[["classic","Classic: 1 imposter"],["two","Two imposters (4+ players)"],["double","Double Agent (1 decoy object)"],["chaos","Chaos: 1, 2 or everyone!"]].map(function(o){return "<option value='"+o[0]+"'"+(o[0]==mode?" selected":"")+">"+o[1]+"</option>"}).join("")+"</select><button class='b' "+(V.players.length<3?"disabled":"")+" onclick='send({t:\"start\",mode:mode})'>Deal the cards"+(V.players.length<3?" (need 3+ players)":"")+"</button></div>";
  else h+="<div class='box'>Waiting for the host to start…</div>";
 }else if(V.ph=="play"){var c=V.card;
  h="<div class='box big'>"+(peek?(c.imp?"<div class='emo'>🚫</div><b>You have nothing</b><p>You’re the imposter. Bluff!</p>":"<div class='emo'>"+c.o[0]+"</div><b>"+c.o[1]+"</b><p>"+(c.decoy?"Careful—defend your item!":"Don’t say it out loud!")+"</p>"):"<div class='emo'>🂠</div><b>Your card is hidden</b>")+"<button class='b' onclick='peek=!peek;render()'>"+(peek?"Hide my card":"Peek at my card")+"</button></div>";
  if(V.spotlight&&V.spotlight.until>Date.now()){
   var sec=Math.max(1,Math.ceil((V.spotlight.until-Date.now())/1000));
   h+="<div class='spot'>🔦 INTERROGATION: "+esc(V.spotlight.name)+" — "+sec+"s to answer!</div>";
  }
  h+="<div class='box'><b>Talk time!</b> Say what you hold, ask each other questions. Someone is lying…</div>"+table(false);
  if(host)h+="<button class='b' onclick='send({t:\"tovote\"})'>Time to vote</button>";
 }else if(V.ph=="vote"){
  h="<div class='box'><b>Vote:</b> tap the players you think are imposters, then lock in.</div>"+table(true)+"<button class='b' "+(V.locked?"disabled":"")+" onclick='send({t:\"vote\",sel:sel})'>"+(V.locked?"Vote locked. Waiting for others…":"Lock my vote")+"</button>";
 }else{var r=V.result;
  h="<div class='box big'><b class='"+(r.ok?"win":"lose")+"'>"+(r.ok?"The table wins! 🎉":"The imposters win! 😈")+"</b>"+(r.all?"<p>Everyone was bluffing!</p>":"")+"</div><div class='box'>";
  V.players.forEach(function(p){
   var roleTxt=r.roles[p.id]?"🚫 Imposter":(r.decoys&&r.decoys[p.id]?"🎭 "+r.decoyObj[0]+" "+r.decoyObj[1]:r.o[0]+" "+r.o[1]);
   h+="<div class='row'><span>"+esc(p.face)+" "+esc(p.name)+(r.caught.indexOf(p.id)>=0?" 👈":"")+"</span><span>"+roleTxt+"</span></div>"});
  h+="</div>"+(host?"<button class='b' onclick='send({t:\"again\"})'>Play again</button>":"");
 }
 h+=bossBox();
 if(toastMsg)h+="<div class='toast'>"+esc(toastMsg)+"</div>";
 a.innerHTML=h;
}
render();connect();
</script></body></html>
