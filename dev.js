/* 개발자용 치트. 위 화살표를 누른 채 F2 로 연다. 이 파일과 index.html 의 dev.js 한 줄을 지우면 모두 사라진다. */
(()=>{
const DEV=window.DEV={god:false,fly:false,fast:false,pos:false};let before=null,back='play',box,out,tab=0,upOn=false,msgT;
const G=()=>window.game,S=()=>G().get().save;
const css=document.createElement('style');css.textContent=`
#dev{position:absolute;inset:0;z-index:12;display:grid;grid-template:auto 1fr auto/clamp(92px,15cqw,176px) 1fr;background:#0a1418;color:#e8f2ea;font-size:clamp(11px,1.5cqw,17px);line-height:1.5;text-align:left}
#dev[hidden]{display:none}
#dev button{font:inherit;min-height:0;min-width:0;margin:0;padding:.35em .8em;background:#1c3a3e;color:#e8f2ea;border:2px solid #35605f;box-shadow:none;text-align:left;cursor:pointer;transform:none}
#dev button:hover{background:#28525a}
#dev button:focus-visible{outline:2px solid #ffd05a;outline-offset:1px}
#dev button.on{background:#7a5a1c;border-color:#ffd05a;color:#fff6d8}
#dev button.warn{background:#3c1c22;border-color:#8c3a40;color:#ffd4cc}
#dev button.warn:hover{background:#5c262e}
#dev button:disabled{opacity:.4;cursor:default}
#dev .top,#dev .bot{grid-column:1/-1;display:flex;align-items:center;gap:1em;padding:.7em 1.2em;background:#10242a}
#dev .top{border-bottom:2px solid #35605f}#dev .bot{border-top:2px solid #35605f}
#dev .top b{font-size:1.25em;color:#ffd05a}#dev .top span,#dev .bot span{flex:1;color:#9fc4b8;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#dev nav{display:flex;flex-direction:column;gap:.4em;padding:1em .8em;border-right:2px solid #35605f;background:#0d1c21}
#dev main{overflow-y:auto;padding:.9em 1.2em 1.4em;min-height:0;scrollbar-width:thin;scrollbar-color:#4d7f7c #0000}
#dev h3{margin:0 0 .5em;font-size:1em;font-weight:bold;color:#ffd05a}
#dev section{margin:0 0 1.2em}#dev section:last-child{margin:0}
#dev .g{display:grid;gap:.45em;grid-template-columns:repeat(auto-fill,minmax(11.5em,1fr))}
#dev .g.w{grid-template-columns:repeat(auto-fill,minmax(16em,1fr))}
#dev .g button{display:flex;justify-content:space-between;align-items:center;gap:.6em}
#dev .g i{font-style:normal;color:#9fc4b8;white-space:nowrap}#dev .g .on i{color:#ffd05a}
#devpos{position:absolute;left:8px;bottom:6px;z-index:8;font-size:12px;color:#ffe9a0;background:#000a;padding:2px 6px;pointer-events:none}`;
document.head.append(css);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const keep=()=>{if(!before)before=JSON.stringify(S())};
const done=()=>{G().dress();G().saveNow()};
const has=id=>S().got.includes(id);
const ids=t=>ITEMS.filter(i=>i.type===t),cnt=t=>ids(t).filter(i=>has(i.id)).length;
const give=t=>{keep();for(const i of ids(t))if(!has(i.id))S().got.push(i.id);S().max=5+cnt('heart');G().p.hp=S().max;done()};
const flip=id=>{keep();const g=S().got,i=g.indexOf(id);i<0?g.push(id):g.splice(i,1);done()};
const flag=(...L)=>{for(const f of L)if(!S().flags.includes(f))S().flags.push(f)};
const wake=()=>{if(!G().get().room)G().respawn()};
const go=(x,y)=>{keep();const p=G().p;hide();wake();G().setMode('play');G().unsit();p.x=x*T;p.y=G().settle(p.x,y*T);p.vx=p.vy=0;p.dead=0;p.eq=null;p.safe=[p.x,p.y]};
const say=t=>{const e=box.querySelector('.bot span');if(!e)return;e.textContent=t;clearTimeout(msgT);msgT=setTimeout(()=>{e.textContent=''},2200)};
// 단추 하나: 글, 하는 일, {on 켜짐, r 오른쪽 글, warn 지우는 일, m 누른 뒤 아래에 뜨는 말}
const mk=(t,f,o={})=>{const b=el('button',o.on?'on':o.warn?'warn':'');b.type='button';b.append(el('span','',t));if(o.r!=null)b.append(el('i','',o.r));b.onclick=()=>{f();if(!box.hidden){draw();say(o.m||`${t} 완료`)}};return b};
const sec=(t,L,w)=>{const s=el('section'),d=el('div','g'+(w?' w':''));d.append(...L);s.append(el('h3','',t),d);return s};
const PLACE={
 '보금자리':[['시작한 곳',()=>[START.x,START.y]],['벽화',69.4,92]],
 '붉은 숲':[['마토리',388.6,18],['마토리 (후반)',740,42]],
 '노란 밀밭':[['입구',758,40],['스코트',853,39],['풍차 꼭대기',891,16],['틈 앞',962,42],['오래된 곳간',1012,70],['동쪽 끝',1056,42]],
 '윈터 벨':[['입구',1086,41],['사슬 다리',1183,44],['배관 구역',1154,82],['성채 바닥',1232,145],['성채 중간',1362,78],['성채 꼭대기',1240,15],['언 호수',1396,48],['김케이',1474,48],['눈 언덕',1509,44],['얼음 동굴',1586,103],['산꼭대기',1626,3],['동쪽 끝',1669,43]],
 '버섯 미로':[['입구',1703,42]],
 '끝나지 않는 다도회':[['입구',1950,40],['앨리스',1986,40],['들판 끝',2074,40]],
 '한남더힐':[['숨겨진 굴 앞',1182.4,118.5],['방 안',1572,162]]};
const TABS=[
 ['상태',()=>{const tg=(k,t)=>mk(t,()=>{DEV[k]=!DEV[k];if(k==='pos')out.hidden=!DEV.pos},{on:DEV[k],r:DEV[k]?'켜짐':'꺼짐',m:`${t} ${DEV[k]?'끔':'켬'}`});return[
  sec('켜고 끄기',[tg('god','무적'),tg('fly','날기 (벽 통과)'),tg('fast','2배속'),tg('pos','좌표 표시')]),
  sec('체력',[mk('체력 모두 회복',()=>{G().p.hp=S().max},{r:`${G().p.hp} / ${S().max}`})])]}],
 ['아이템',()=>{const row=(t,n)=>mk(n,()=>give(t),{r:`${cnt(t)} / ${ids(t).length}`,on:cnt(t)===ids(t).length,m:`${n} 모두 얻음`}),one=(id,n)=>mk(n,()=>flip(id),{on:has(id),r:has(id)?'있음':'없음',m:`${n} ${has(id)?'뺌':'얻음'}`});return[
  sec('장신구 켜고 끄기',ids('orn').map(i=>one(i.id,INV.find(v=>v.id===i.id).n+(i.id==='jump'?' (2단 점프)':i.id==='dash'?' (대시)':''))),1),
  sec('모두 얻기',[row('orn','장신구'),row('bell','방울'),row('heart','생명 조각'),row('seed','빛의 씨앗'),row('dew','이슬'),row('sheet','악보'),row('grain','은빛 밀')]),
  sec('받는 물건 켜고 끄기',[['orgel','차가운 오르골'],['watch','회중시계'],['photo','산꼭대기 사진'],['letter','편지'],['gemb','마토리의 보석'],['gemc','스코트의 보석'],['gemy','김케이의 보석'],['gema','앨리스의 보석']].map(q=>one(...q))),
  sec('지우기',[mk('아이템과 이야기 모두 비우기',()=>{keep();const s=S();s.got=[];s.flags=[];s.mem=[];s.max=5;G().p.hp=5;G().resetWalls();done()},{warn:1,m:'모두 비움'})],1)]}],
 ['이동',()=>{const M={};for(const k of['보금자리','이름 없는 숲','뿌리 동굴','붉은 숲','노란 밀밭','윈터 벨','버섯 미로','끝나지 않는 다도회','한남더힐',...ROOMS.map(r=>r.name)])M[k]=M[k]||[];
  for(const b of BENCHES){const r=ROOMS.find(r=>b.x>=r.x&&b.x<r.x+r.w&&b.y>=r.y&&b.y<r.y+r.h);if(!r)continue;const L=M[r.name];L.push(mk(`쉼터 ${L.length+1}`,()=>go(b.x,b.y),{r:S().rest.includes(b.id)?'찾음':''}))}
  for(const k in PLACE)M[k].push(...PLACE[k].map(([n,x,y])=>mk(n,()=>typeof x==='function'?go(...x()):go(x,y))));
  return[...Object.keys(M).filter(k=>M[k].length).map(k=>sec(k,M[k])),sec('쉼터와 지도',[mk('모든 쉼터 열기',()=>{keep();S().rest=BENCHES.map(b=>b.id);done()},{r:`${S().rest.length} / ${BENCHES.length}`}),mk('지도 전부 밝히기',()=>{keep();S().vis=Array.from({length:PW/80*36},(_,i)=>i);S().seen=[...new Set([...S().seen,...ROOMS.map(r=>r.id)])];done()})])]}],
 ['이야기와 업적',()=>[
  sec('엔딩',[mk('앨리스를 들판 끝으로',()=>{keep();flag('al:met','al:feel','al:gone','q:awho','q:awhat');G().placeAlice();done()}),mk('엔딩 보기',()=>{keep();hide();wake();G().finStart()}),mk('크레딧만 보기',()=>{keep();hide();wake();G().finStart(17)}),mk('진리의 서 열기',()=>{keep();G().win('five');done()},{m:'5주년! 업적과 진리의 서를 열었음'})]),
  sec('처음으로 되돌리기',[mk('모든 인물과의 대화',()=>{keep();S().flags=S().flags.filter(f=>!/^(met|told|gift|q:|sc:|yk:|al:)/.test(f));done()},{warn:1,m:'대화를 처음으로 되돌림'}),mk('열린 문과 부순 벽',()=>{keep();S().flags=S().flags.filter(f=>!/^[kg]\d/.test(f));G().resetWalls();done()},{warn:1,m:'문과 벽을 되돌림'})],1),
  sec('업적 (되돌리기로 돌아오지 않음)',[mk('업적 모두 열기',()=>G().achAll(true)),mk('업적 모두 비우기',()=>G().achAll(false),{warn:1})],1)]]];
function undo(){if(!before)return;G().setSave(JSON.parse(before));before=null;for(const k in DEV)if(DEV[k]===true)DEV[k]=false;out.hidden=true;G().respawn();hide();G().setMode('play')}
function draw(top){const B=()=>[...box.querySelectorAll('button')],at=B().indexOf(document.activeElement),y=box.querySelector('main')?.scrollTop||0;
 const t=el('div','top'),n=el('nav'),m=el('main'),f=el('div','bot'),x=el('button','','닫기'),u=el('button','warn','치트 쓰기 전으로 되돌리기');
 x.type=u.type='button';x.onclick=hide;u.onclick=undo;u.disabled=!before;t.append(el('b','','개발자 치트'),el('span','',G().get().room?.name||''),x);f.append(el('span','',''),u);
 n.append(...TABS.map(([k],i)=>{const b=el('button',i===tab?'on':'',k);b.type='button';b.onclick=()=>{tab=i;draw(1);box.querySelectorAll('nav button')[i].focus()};return b}));m.append(...TABS[tab][1]());
 box.replaceChildren(t,n,m,f);m.scrollTop=top?0:y;if(!top&&at>=0)B()[at]?.focus({preventScroll:true})}
// 방향키로 가장 가까운 단추를 고른다
function move(dx,dy){const L=[...box.querySelectorAll('button:not(:disabled)')],c=document.activeElement;if(!L.includes(c)){box.querySelectorAll('nav button')[tab].focus();return}
 const R=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r]},[cx,cy,cr]=R(c);let best,bd=1e9;
 for(const e of L){if(e===c)continue;const[x,y,r]=R(e),gap=dx?(dx>0?r.left-cr.right:cr.left-r.right):dy>0?r.top-cr.bottom:cr.top-r.bottom;if(gap<-2)continue;const off=dx?Math.max(0,Math.abs(y-cy)-4):Math.max(0,r.left-cx,cx-r.right),d=gap+off*(dx?4:2)+(c.closest('main')&&!e.closest('main')&&dy?900:0);if(d<bd){bd=d;best=e}}
 if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'nearest'})}}
function open(){if(!G()?.get().save)return;const m=G().get().mode;if(m==='lid'||m==='intro'||m==='cheat'||document.getElementById('note'))return;back=m;if(m==='play')G().setMode('pause');box.hidden=false;draw(1);box.querySelectorAll('nav button')[tab].focus()}
function hide(){box.hidden=true;if(back==='play'&&G().get().mode==='pause')G().setMode('play');back=''}
DEV.open=open;
addEventListener('keydown',e=>{if(e.code==='ArrowUp')upOn=true;if(!box)return;
 if(e.code==='F2'){if(box.hidden&&!upOn)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)box.hidden?open():hide();return}
 if(box.hidden)return;e.stopImmediatePropagation();const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];
 if(d){e.preventDefault();move(...d)}else if(e.code==='Escape'||e.code==='KeyX')e.repeat||hide();else if(e.code==='KeyZ'&&!e.repeat){e.preventDefault();document.activeElement?.closest?.('#dev button')?.click()}},true);
addEventListener('keyup',e=>{if(e.code==='ArrowUp')upOn=false},true);addEventListener('blur',()=>{upOn=false});
addEventListener('DOMContentLoaded',()=>{const st=document.getElementById('stage');box=el('div');box.id='dev';box.hidden=true;out=el('div');out.id='devpos';out.hidden=true;st.append(box,out);
 setInterval(()=>{if(DEV.pos&&G())out.textContent=`x ${(G().p.x/T).toFixed(1)}  y ${(G().p.y/T).toFixed(1)}  ${G().get().room?.name||''}`},100)});
})();
