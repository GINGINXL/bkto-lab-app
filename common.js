// 電腦版、手機版共用：文字、狀態、角色與武器小圖
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sg=(x,d=2)=>x==null?'—':(x>0?'+':x<0?'−':'')+Math.abs(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const cl=x=>x>0?'up':x<0?'dn':'';
const day=t=>{const d=new Date(t*1000);return `${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`};
const hm=t=>{const d=new Date(t*1000);return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const wk=t=>'週'+'日一二三四五六'[new Date(t*1000).getDay()];
const pct=(r)=>r?100*r.net/r.cap:null;
const GN=['','第一關','第二關'],num=n=>Math.round(n).toLocaleString('en-US');
const mem=(S,id)=>S.members.find(m=>m.id===id);
const vers=(S,m,f)=>S.ver.filter(v=>v.m===m&&(!f||f.includes(v.status)));
// 一關的進度＝次數和天數裡比較慢的那個
const prog=v=>{const r=v.res||{};return Math.min(1,(r.n||0)/v.need,v.need_days?(r.days||0)/v.need_days:1)};
const gateText=v=>{const r=v.res||{};return `${GN[v.gate]} ${r.n||0}／${v.need}`+((r.n||0)>=v.need&&v.need_days?`，${Math.floor(r.days||0)}／${v.need_days} 天`:'')};
const waiting=S=>S.ver.filter(v=>v.status==='passed'&&!v.rust);
const mainV=(S,m)=>vers(S,m,['testing']).sort((a,b)=>b.gate-a.gate||prog(b)-prog(a))[0];
function line(S,m){const T=vers(S,m.id,['testing']),v=mainV(S,m.id);if(waiting(S).some(x=>x.m===m.id))return['新版過兩關，等你決定','go'];if(v)return[gateText(v)+(T.length>1?`，另有 ${T.length-1} 個`:''),''];
 const n=S.queue.filter(x=>x.m===m.id).length;return n?[`${n} 個新版排隊中`,'']:['正在找下一個改法','mu']}
function headline(S){const w=waiting(S)[0],T=S.ver.filter(v=>v.status==='testing');if(!S.rules_ok)return'上鎖的規則被改過，請先確認。';if(S.down.length)return S.down.join('、')+'的資料斷了，這段時間不算。';if(w)return`「${w.name}」過了兩關，等你決定。`;
 if(T.length)return`${T.length} 個新版正在考試。`;return S.started?'目前沒有新版在考，週一會放新的進來。':`帳對完了，${day(S.first)} ${wk(S.first)} ${hm(S.first)} 開始第一次演化。`}
// 項目原有的策略：先考它自己的試，過關才拿來演化
const roster=(S,m)=>(S.strat?S.strat.rows:[]).filter(r=>r.m===m);
const rosterNote=(S,m)=>{const c=S.strat&&S.strat.count[m];return c?`考試中 ${c.exam} 個，過關 ${c.passed} 個${m==='tm'?'（標的太多，只列過關和新的）':''}`:''};
const rstat=r=>r.stop?['停止演化','mu']:r.block?[r.block.startsWith('實盤')?'實盤對不上，不演化':'沒機會，不演化','dn']:r.status==='passed'?[r.spec?'過關，可以演化':'過關，還要接上紀錄','go']:[`${r.unit==='項'?'考核':'考試'} ${r.n}／${r.need} ${r.unit}`,''];
const liveRows=S=>(S.live||[]).map(r=>({name:r.name,play:r.play,on:r.mode==='live',pnl:r.pnl,tries:r.tries,fills:r.fills,sim:r.simhit,bp:r.bp==null?null:r.bp/100,simbp:r.simbp==null?null:r.simbp/100,hold:r.hold}));
const outcome=v=>v.status==='testing'?gateText(v):v.status==='out'?'淘汰，'+v.why_end:v.status==='active'?'使用中':v.rust?'生鏽，建議換下':'過兩關';
const tier=v=>{const p=(v.res&&v.res.per100)||((v.card||{}).per100)||0;return v.rust?'r':p>=.1?'g':p>=.05?'b':p>=.02?'n':'w'};
const QN={g:'每 100U 每天 0.10U 以上',b:'0.05U 以上',n:'0.02U 以上',w:'有賺，不到 0.02U',r:'生鏽，成績變差'};
const owned=S=>S.ver.filter(v=>['passed','active'].includes(v.status));
const tagOf=v=>v.rust?['生鏽','rust']:v.status==='active'?['使用中','use']:Date.now()/1000-v.ended<7*86400?['新到手','new']:['備用',''];
const wpn=(k,s,m)=>`<canvas data-k="${esc(k)}" data-s="${s}" data-m="${m||''}"></canvas>`;
const chr=(id,s)=>`<canvas data-c="${esc(id)}" data-s="${s}"></canvas>`;
function paint(root){root.querySelectorAll('canvas[data-k]').forEach(c=>{const s=+c.dataset.s;c.width=c.height=32;c.style.width=c.style.height=32*s+'px';c.getContext('2d').drawImage(art(c.dataset.k,c.dataset.m),0,0)});
 root.querySelectorAll('canvas[data-c]').forEach(c=>{const s=+c.dataset.s;c.width=32;c.height=40;c.style.width=32*s+'px';c.style.height=40*s+'px';c.getContext('2d').drawImage(BKTO_CHARS.render(c.dataset.c,1),0,0)})}
const tintC={};
function tint(id,c,k=.3){const key=id+c+k;if(tintC[key])return tintC[key];const e=document.createElement('canvas');e.width=32;e.height=40;const q=e.getContext('2d');q.drawImage(BKTO_CHARS.render(id,1),0,0);q.globalCompositeOperation='source-atop';q.globalAlpha=k;q.fillStyle=c;q.fillRect(0,0,32,40);return tintC[key]=e}
// 場景裡會動的部分。每個動作都對應真實狀態：艙裡有分身＝考試中，灰＝剛淘汰，門亮＝有人在考那一關，站在寶箱前＝過兩關等你決定
const CX=[64,148,232,316];
const standby=(S,m)=>!mainV(S,m.id)&&!vers(S,m.id,['out']).some(o=>Date.now()/1000-o.ended<86400);
function actors(g,S,t,still){const r=(x,y,w,h,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);g.globalAlpha=1},T=still?0:t/1000;
 S.members.forEach((m,i)=>{const cx=CX[i],x=cx-32,v=mainV(S,m.id),dead=!v&&vers(S,m.id,['out']).find(o=>Date.now()/1000-o.ended<86400),on=v||dead,col=v?m.c:'#8fa3a5';
  if(on){r(x,134,32,60,col,.3);r(x,134,32,2,'#fff',.55);r(x,136,32,58,'#04181a',.12);r(x+4,136,24,58,col,.1);g.globalAlpha=v?1:.7;g.drawImage(tint(m.sprite,col,v?.3:.7),x,Math.round(v?145+Math.sin(T*1.3+i)*3:153));g.globalAlpha=1;
   if(v)for(let j=0;j<8;j++){const y=190-((T*(7+j%3*3)+j*13+i*5)%56);r(x+4+(j*11)%25+Math.sin(T*2+j)*1.2,y,j%3?1:2,j%3?1:2,'#fff',.75)}}
  let hp=null;if(!on){const p=still?{C:SK.CLIPS[0],T:3.2}:SK.plan(t,i,S.queue.some(q=>q.m===m.id));SK.run(g,p.C,i,m,p.T);hp=SK.hop(p.C,i,p.T,p.talk)}      // 空艙：待命的複製人，底座的燈不亮
  r(x,128,1,66,'#cfeee9',.65);r(x+31,128,1,66,'#cfeee9',.45);r(x+3,131,2,50,'#fff',.35);r(x+6,131,1,34,'#fff',.22);
  const p=v?prog(v):0;for(let k=0;k<8;k++)r(x+1+k*4,200,3,3,v&&k<p*8-.001?m.c:'#1b2f2c',v&&k===Math.floor(p*8)&&!still&&Math.sin(T*4)>0?.6:1);
  if(m.ok===false&&(still||Math.sin(T*5)>0))r(x+12,121,8,3,'#ff5a48');
  g.drawImage(BKTO_CHARS.render(m.sprite,1),cx+5,171+(hp!==null?hp:m.ok!==false&&Math.sin(T*1.7+i*2)>.92?-1:0))});
 [1,2].forEach(k=>{const a=S.ver.some(v=>v.status==='testing'&&v.gate===k),X=k===1?388:434;r(X-13,51,26,96,'#071c1d',a?.12+.1*Math.sin(T*2+k):.72)});
 const w=waiting(S);if(w.length){const f=.75+.25*Math.sin(T*3);r(396,176,34,14,'#f6dca0',.22*f);r(404,168,2,22,'#f6dca0',.35*f);r(396,183,34,7,'#071c1d');r(398,177,30,8,'#b58b50');r(399,178,28,1,'#e3c27c');const y=171+Math.round(Math.sin(T*2)*1.5);r(406,y,14,14,'#fff6dc');[3,6,9].forEach((d,j)=>r(408,y+d,[10,8,9][j],1,'#8b6a26'));g.drawImage(tint(mem(S,w[0].m).sprite,'#f0c763',.28),430,171)}
 for(let i=0;i<11;i++){const x=[40,112,205,352,372,448,116,200,286,444,34][i]+Math.sin(T*.6+i*2)*7,y=[130,142,136,128,176,180,200,176,132,36,176][i]+Math.cos(T*.5+i)*4,a=still?.8:.35+.55*Math.max(0,Math.sin(T*1.5+i*1.9));r(x-1,y-1,3,3,'#d9f58a',a*.3);r(x,y,1,1,'#f4ffb8',a)}
 for(let i=0;i<7;i++)r((i*71+T*5)%480,156+(i*5)%9,9,1,'#8fd0c8',.22)}
