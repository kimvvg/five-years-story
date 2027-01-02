{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),VW=480,VH=270;g.imageSmoothingEnabled=false;// 화면 480x270: 모든 그림의 도트 크기가 같다
const fit=()=>{cv.style.imageRendering=cv.clientWidth*devicePixelRatio<480?'auto':'pixelated'};addEventListener('resize',fit);fit();
const img=s=>{const i=new Image;i.src=s;return i},hero=img('hero.png'),props=img('props.png'),bed=img('bed.png'),icons=img('icons24.png'),bigroot=img('bigroot.png'),bard=img('bard.png'),mural=img('mural.png'),crowI=img('crow.png'),grainI=img('grain.png'),millI=img('mill.png'),bladeI=img('blades.png'),barnI=img('barn.png'),hanbok=img('hanbok.png'),yukiI=img('yuki.png'),iceI=img('ice.png'),wbellI=img('wbell.png'),cityI=img('city.png'),walkI=img('walk.png'),coatI=img('coat.png'),watchI=img('watch.png'),aliceI=img('alice.png'),makerI=img('maker.png'),caveI=img('cave.png'),portalI=img('portal.png'),studioI=img('studio.png'),wisA=[0,1,2].map(i=>img(`wis${i}.png`)),OV=Object.fromEntries(LAYERS.map(k=>[k,img(`o_${k}.png`)])),chunks=CHUNKS.map(([i,j])=>{const c=new Image;c.cx=i*960;c.cy=j*704;c.nm=`${j>2?'map-deep':'map'}/w${j}${i.toString(16)}.png`;return c});
const mk0=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},heroC=mk0(512,384),heroF=mk0(512,384);
const wear=(c,f)=>{const x=c.getContext('2d');x.clearRect(0,0,512,384);x.drawImage(hero,0,0);for(const k of LAYERS)if(f(k))x.drawImage(OV[k],0,0)},dress=()=>{hanC=null;wear(heroC,has)};let hanC=null;const hanDress=()=>{hanC=mk0(64,48);const x=hanC.getContext('2d');x.drawImage(hanbok,0,0);for(const k of['jump','pin1','dash','pin2'])if(has(k))x.drawImage(OV[k],256,96,64,48,0,0,64,48)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const seeded=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+1013904223|0)>>>0)/4294967296;
// 조작감 숫자 (60분의 1초 기준)
let EZ=1;// 점검용: 1보다 작으면 몸이 무거워진다
const GRAV=.32,FALL=6.5,RUN=1.9,JUMP=6.3,JUMP2=5.6,DASH=5.5,DASHT=12;

/* ---------- 저장 ---------- */
const KEY='forest-bell-3',fresh=()=>({max:5,got:[],bench:-1,seen:[],mem:[],vis:[],flags:[],rest:[],time:0,v:7});
let save=fresh();const VC=420,wide=(L,w)=>L.map(v=>(v/w|0)*VC+v%w);// VC: 지도 한 줄의 칸 수
const rd=k=>{try{const s=JSON.parse(localStorage.getItem(k));if(s&&Array.isArray(s.got)){const o={...fresh(),v:1,...s};if(o.v<2){o.vis=o.vis.map(v=>(v/96|0)*160+v%96);o.v=2}
 if(o.v<4)o.vis=o.vis.map(v=>(v/160|0)*216+v%160);
 if(o.v<7)o.vis=wide(o.vis,o.v<5?216:o.v<6?276:336);
 if(o.v<3){o.rest=BENCHES.filter(b=>o.vis.includes(cell(b.x*T,b.y*T-8))).map(b=>b.id);if(o.got.includes('cardi')&&o.got.includes('hb')&&['c1','c2','c3','c4'].every(c=>o.got.includes(c)))o.flags.push('gift');}
 if(o.v<4&&o.flags.includes('met'))o.flags.push('q:who','q:what','q:lute');o.v=7;
 if(o.bench in OLD_BENCH)o.bench=OLD_BENCH[o.bench];if(o.bench>=0&&!o.rest.includes(o.bench))o.rest.push(o.bench);o.max=5+ITEMS.filter(i=>i.type==='heart'&&o.got.includes(i.id)).length;return o}}catch(e){}return null};
const wr=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch(e){}};
const load=()=>{const s=rd(KEY);try{if(s&&localStorage.getItem(KEY+'-b')===null)wr(KEY+'-b',s)}catch(e){}return s};
const storeRest=()=>{store();wr(KEY+'-b',save)};
// 중단하고 로비로: 마지막 쉼터 저장 뒤의 일은 버린다
const discard=()=>{const b=rd(KEY+'-b');wr(KEY,b);save=b||fresh()};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const has=i=>save.got.includes(i);

/* ---------- 소리 ---------- */
const CK='forest-bell-config',DEFKEYS={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',jump:'KeyZ',atk:'KeyX',dash:'KeyC',map:'KeyM',inv:'KeyI'};
let cfg={bgm:60,sfx:80,keys:{...DEFKEYS}};try{const c=JSON.parse(localStorage.getItem(CK));if(c)cfg={bgm:c.bgm??60,sfx:c.sfx??80,keys:{...DEFKEYS,...c.keys}}}catch(e){}
const storeCfg=()=>{try{localStorage.setItem(CK,JSON.stringify(cfg))}catch(e){}};
let ac=null,gS=null,gB=null,note=0;
const vol=()=>{if(gS){gS.gain.value=(cfg.sfx/100)**1.5*1.4;gB.gain.value=(cfg.bgm/100)**1.5*1.8}};
const tone=(f,t=.12,type='square',v=.05,to=f,d=0,bus=gS)=>{if(!ac||!bus)return;const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime+d;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+t);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(a).connect(bus);o.start(n);o.stop(n+t)};
const sfx={jump:()=>tone(260,.13,'square',.035,520),jump2:()=>{tone(880,.3,'sine',.07);tone(1320,.35,'sine',.05,1320,.05)},dash:()=>tone(700,.16,'sawtooth',.03,120),slash:()=>tone(900,.08,'triangle',.06,240),hit:()=>tone(190,.1,'square',.06,70),hurt:()=>tone(220,.3,'sawtooth',.07,55),bell:()=>[1046,1568,2093].forEach((f,i)=>tone(f,.5,'sine',.05,f,i*.07)),relic:()=>[523,659,784,1046,1318].forEach((f,i)=>tone(f,.6,'triangle',.07,f,i*.11)),boom:()=>tone(90,.35,'square',.09,30),bounce:()=>{tone(180,.28,'sine',.12,620);tone(90,.12,'square',.03,60)},crack:()=>tone(140,.12,'sawtooth',.03,60),grab:()=>{tone(300,.07,'triangle',.06,210);tone(1200,.04,'square',.012,500)},kick:()=>{tone(240,.12,'square',.035,560);tone(120,.1,'triangle',.06,60)},talk:()=>tone(rnd(330,392),.05,'triangle',.035),splash:()=>{tone(520,.22,'sine',.09,120);tone(900,.12,'triangle',.04,260,.03);[340,420,300].forEach((f,i)=>tone(f,.09,'sine',.04,f*1.7,.12+i*.07))},nav:()=>tone(620,.05,'triangle',.035,700),ok:()=>tone(520,.1,'triangle',.05,880),no:()=>tone(420,.1,'triangle',.04,250),wear:()=>[659,831,988,1319,1661].forEach((f,i)=>tone(f,.8,'triangle',.05,f,i*.07)),chime:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,1.1,'sine',.05,f,i*.05)),gate:()=>[196,262,330,392,523].forEach((f,i)=>tone(f,.9,'triangle',.06,f,i*.14))};
const SCALE={mush:[196,220,262,311,370,440],tea:[262,330,392,440,523,659],winter:[294,370,440,554,587,740],frost:[147,185,220,277,294,370],wheat:[262,294,330,392,440,523],burrow:[131,165,196,220,262,330],forest:[220,261,329,392,440,523],canopy:[261,329,392,440,523,659],cave:[165,196,247,294,330,392],dusk:[110,131,165,175,220,262]};
const start=()=>{try{ac=ac||new(window.AudioContext||webkitAudioContext)();if(!gS){gS=ac.createGain();gB=ac.createGain();gS.connect(ac.destination);gB.connect(ac.destination);vol()}ac.resume()}catch(e){}};
// 브라우저는 누르기 전에는 소리를 막는다. 안내 글을 넘긴 뒤의 첫 누름에 소리를 켠다
for(const n of['keydown','pointerup','click'])addEventListener(n,()=>{if(!$('note')&&ac?.state!=='running')start()},true);
// 배경음: 멈춤 화면이나 지도에서도 계속 흐른다
const inLobby=()=>!room;
/* 로비 음악: 임시로 만든 곡. 파일로 바꾸려면 아래에 이름을 적는다 (예: 'lobby.mp3') */
const LOBBY_FILE='';
const NF=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return 440*2**(({C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[m[1]]+(m[2]?1:0)+(m[3]-4)*12)/12)};
const TUNE=`E5 - G5 - C6 - B5 G5|D5 - G5 - B5 - A5 -|C5 - E5 - A5 - G5 E5|B4 - E5 - G5 - - -|A4 - C5 - F5 - E5 C5|G4 - C5 - E5 - D5 -|F4 - A4 - D5 - C5 A4|B4 - D5 - - - - -|E5 - G5 - C6 - D6 E6|D6 - B5 - G5 - - -|C6 - A5 - E5 - G5 -|A5 - F5 - C5 - - -|D5 F5 A5 - G5 F5 E5 -|D5 - G4 - B4 - D5 -|E5 - D5 - C5 - - -|- - - - - - - -`.split('|').map(b=>b.split(' ')),
 CH=['C3 G3 C4 E4','B2 G3 B3 D4','A2 E3 A3 C4','E2 B2 E3 G3','F2 C3 F3 A3','E2 C3 G3 C4','D2 A2 D3 F3','G2 D3 G3 B3','C3 G3 C4 E4','G2 D3 G3 B3','A2 E3 A3 C4','F2 C3 F3 A3','D2 A2 D3 F3','G2 D3 G3 B3','C3 G3 C4 E4','C3 G3 C4 E4'].map(c=>c.split(' '));
let lt=0,ls=0,lobA=null;const STEP=.29;
const tuneStep=(n,d,bus,lead=1)=>{const b=n>>3&15,k=n&7,m=TUNE[b][k],c=CH[b];if(m!=='-'&&lead){tone(NF(m),1.5,'sine',.075,undefined,d,bus);tone(NF(m)*2,.7,'sine',.018,undefined,d,bus);tone(NF(m)*3,.18,'sine',.012,undefined,d,bus)}const a=c[[0,1,2,3,2,1,2,3][k]];tone(NF(a),k?.9:2.4,'triangle',k?.022:.05,undefined,d,bus)};
setInterval(()=>{if(!ac)return;const on=inLobby();if(LOBBY_FILE){if(!lobA){lobA=new Audio(LOBBY_FILE);lobA.loop=true}lobA.volume=(cfg.bgm/100)**1.5;if(on&&lobA.paused)lobA.play().catch(()=>{});if(!on&&!lobA.paused)lobA.pause();return}
 if(!on){lt=0;ls=0;return}const n=ac.currentTime;if(lt<n)lt=n+.1;while(lt<n+.45){tuneStep(ls,lt-n,gB);ls=(ls+1)%128;lt+=STEP}},120);
/* 지역 배경음. 지역의 id 마다 파일 하나. 지역을 옮기면 서서히 바뀌고, 돌아오면 듣던 곳부터 이어진다. 노래가 흐르는 동안에는 쉰다 */
const BGMF={nest:'bgm-nest.mp3',root:'bgm-root.mp3',wood:'bgm-wood.mp3',red:'bgm-red.mp3',wheat:'bgm-wheat.mp3',bell:'bgm-bell.mp3',mush:'bgm-mush.mp3',tea:'bgm-tea.mp3',maker:'bgm-hannam.mp3'},BGM_VOL=.185;
// 풀어 놓은 음원은 자리를 많이 차지해서 최근에 쓴 셋만 남겨 둔다
const bufs=new Map(),getBuf=f=>{let q=bufs.get(f);bufs.delete(f);q=q||fetch(f).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).catch(()=>{bufs.delete(f);return null});bufs.set(f,q);while(bufs.size>3)bufs.delete(bufs.keys().next().value);return q};
let bg=null,bgPos={},bgBad={},bgT=0;const hasBgm=()=>BGMF[room.id]&&!bgBad[room.id];
function bgStop(d=1.2){const q=bg;bg=null;if(!q?.src)return;const n=ac.currentTime;bgPos[q.id]=(n-q.t)%q.src.buffer.duration;const v=q.g.gain;v.cancelScheduledValues(n);v.setValueAtTime(Math.min(BGM_VOL,(n-q.t1)/1.5*BGM_VOL),n);v.linearRampToValueAtTime(0,n+d);q.src.stop(n+d+.05)}
function bgStart(id){const me=bg={id};getBuf(BGMF[id]).then(b=>{if(bg!==me)return;if(!b){bgBad[id]=1;bg=null;return}const n=ac.currentTime,at=(bgPos[id]||0)%b.duration;me.g=ac.createGain();me.g.gain.setValueAtTime(0,n);me.g.gain.linearRampToValueAtTime(BGM_VOL,n+1.5);me.src=ac.createBufferSource();me.src.buffer=b;me.src.loop=true;me.src.connect(me.g);me.g.connect(gB);me.t=n-at;me.t1=n;me.src.start(n,at)})}
setInterval(()=>{if(!ac)return;if(inLobby()){if(bg)bgStop();bgPos={};return}const w=song||mode==='fin'||!hasBgm()?null:room.id;if(bg?.id===(w||undefined)){bgT=0;return}if(!w){if(bg)bgStop(.8);return}if(bg&&++bgT<4)return;bgT=0;if(bg)bgStop();bgStart(w)},120);
setInterval(()=>{if(!ac||inLobby()||song||hasBgm())return;const th=room.theme,s=SCALE[th];note++;if(note%2||Math.random()<.4)tone(s[Math.random()*s.length|0],1.6,'triangle',.03,undefined,0,gB);if(note%8===1)tone(s[0]/2,2.8,'sine',.05,undefined,0,gB);if(note%16===9)tone(s[2],3.2,'sine',.025,undefined,0,gB)},420);

/* ---------- 입력 ---------- */
const actOf=code=>Object.keys(cfg.keys).find(k=>cfg.keys[k]===code);
const KN={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',ShiftLeft:'왼쪽 Shift',ShiftRight:'오른쪽 Shift',ControlLeft:'왼쪽 Ctrl',ControlRight:'오른쪽 Ctrl',AltLeft:'왼쪽 Alt',AltRight:'오른쪽 Alt',Tab:'Tab',Backspace:'Backspace',CapsLock:'Caps Lock',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'=',Backquote:'`',Backslash:'\\'};
const keyName=c=>KN[c]||c.replace(/^Key|^Digit/,'').replace('Numpad','숫자패드 ');
const ACT={left:'왼쪽 이동',right:'오른쪽 이동',up:'위 / 쉬기',down:'아래',jump:'점프',atk:'공격',dash:'대시',map:'지도',inv:'인벤토리'};
const touch=matchMedia('(pointer:coarse)').matches,TN={left:'←',right:'→',up:'↑',down:'↓',jump:'점프',atk:'공격',dash:'대시',map:'지도',inv:'메뉴'};
const keyed=t=>t.replace(/\{(\w+)\}/g,(_,k)=>touch?(k.length>2&&'jumpatkdashmap'.includes(k)?`[${TN[k]}]`:TN[k]):keyName(cfg.keys[k]));
const held={},buf={};
const press=k=>{if(mode==='lid'||mode==='cheat')return;if(mode==='guide'){guideEnd();return}if(mode==='fin'){finKey(k);return}if(mode==='dlg'){dlgKey(k);return}if(mode==='intro'){if((k==='jump'||k==='atk')&&!held[k])nextLine();held[k]=1;return}if(!held[k])buf[k]=8;held[k]=1;if(k==='map'&&(mode==='play'||mode==='map'))toggleMap();if(k==='inv'&&(mode==='play'||mode==='inv'))toggleInv()};
let rebind=null,noteKey=null;
addEventListener('keydown',e=>{
 if($('note')){noteKey?.(e);return}
 if(rebind){e.preventDefault();e.stopPropagation();if(e.code==='Escape')return endBind();if(['Space','Enter','NumpadEnter','F5','F11','F12','MetaLeft','MetaRight'].includes(e.code)){$('bindmsg').textContent='이 키는 쓸 수 없습니다. 다른 키를 눌러 주세요.';return}
  const other=actOf(e.code);if(other&&other!==rebind)cfg.keys[other]=cfg.keys[rebind];cfg.keys[rebind]=e.code;storeCfg();return endBind(other&&other!==rebind?`${ACT[other]} 키와 서로 바꿨습니다.`:'')}
 if(mode==='lid'){e.preventDefault();return}
 if(mode==='fin'){const k=['Enter','Space'].includes(e.code)?'jump':actOf(e.code);if(k||e.code==='Escape'){e.preventDefault();if(e.code==='Escape'){if(!e.repeat)finSkip()}else if(!e.repeat){start();finKey(k)}}return}
 if(mode==='cheat'){ceKey(e);return}
 if(mode==='play'&&e.code==='KeyK'&&held.up){e.preventDefault();if(!e.repeat&&ceOpen())return}
 if(mode==='dlg'){const q={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'up',ArrowRight:'down',Enter:'jump',Space:'jump'}[e.code]||actOf(e.code);if(q){e.preventDefault();if(!e.repeat)dlgKey(q)}return}
 if(mode==='guide'){if(e.metaKey||e.ctrlKey||e.altKey||/^(F\d+|Shift|Control|Alt|Meta|CapsLock|HangulMode|HanjaMode)$/.test(e.key))return;e.preventDefault();if(!e.repeat)guideEnd();return}
 if(e.code==='Escape'){if(mode==='intro')skipIntro();else if(mode==='play')show('pause');else cancel();return}
 const k=actOf(e.code);
 if(mode!=='play'&&mode!=='intro'){// 메뉴: 화살표로 고르고 점프 키로 선택, 공격 키로 취소
  const dir={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.code]||(['left','right','up','down'].includes(k)?k:null);
  if(dir){e.preventDefault();nav(dir);return}
  if(k==='jump'){e.preventDefault();if(!e.repeat){start();if(mode==='map'&&hereOff())return;const a=document.activeElement,q=$(panels[mode]);const b=q.contains(a)&&a.matches('button')?a:$(focus[mode]||'invb');if(!b.disabled){sfx.ok();b.click()}}return}
  if(k==='atk'){e.preventDefault();if(!e.repeat)cancel();return}
  if((k==='map'&&mode==='map')||(k==='inv'&&(mode==='inv'||mode==='pause'))){e.preventDefault();if(!e.repeat){k==='map'?toggleMap():toggleInv()}}
  return}
 if(mode==='intro'){if((e.code==='Space'||e.code==='Enter')&&document.activeElement!==$('skip')){e.preventDefault();if(!e.repeat)nextLine()}else if(k){e.preventDefault();if(!e.repeat)press(k)}return}
 if(mode==='play'&&e.code==='Space')e.preventDefault();
 if(!k)return;e.preventDefault();if(!e.repeat){start();press(k)}},true);
addEventListener('keyup',e=>{if(mode==='fin')FIN.fast=0;const k=actOf(e.code);if(k)held[k]=0});
const letGo=()=>{for(const k in held)held[k]=0;for(const k in buf)buf[k]=0};
addEventListener('blur',()=>{letGo();if(mode==='play')show('pause')});
for(const b of document.querySelectorAll('#pad button')){const k=b.dataset.k,off=()=>{held[k]=0;b.classList.remove('on')};
 b.addEventListener('pointerdown',e=>{e.preventDefault();start();b.classList.add('on');press(k)});for(const n of['pointerup','pointercancel','pointerleave','lostpointercapture'])b.addEventListener(n,off)}
addEventListener('contextmenu',e=>{if(e.target.closest('#pad'))e.preventDefault()});
const take=k=>buf[k]>0?(buf[k]=0,true):false;

/* ---------- 화면 전환 ---------- */
let mode='title';const panels={title:'title',pop:'pop',map:'mapp',pause:'pause',end:'end',how:'how',guide:'guide',set:'set',inv:'inv',quit:'quit',dlg:'dlg',ach:'ach',truth:'truth',letter:'letter'},focus={title:'go',pop:'popb',map:'mapb',pause:'res',end:'endb',how:'howb',set:'setb',inv:'invb',quit:'qno',ach:'achb',truth:'truthb',letter:'letterb'};
const show=m=>{if(m!=='play'){SAY.t=0;$('say').hidden=true}if(m==='title'||m==='pause')trShow();if(m==='pause'&&(mode==='play'||mode==='lid'))ri=0;mode=m;for(const k in panels)$(panels[k]).hidden=k!==m;$('pz').hidden=m!=='play';if(m!=='play'){letGo();$('sign').hidden=true;if(focus[m])$(focus[m])?.focus({preventScroll:true});const q=panels[m]&&$(panels[m]);if(q)q.scrollTop=0;if(m==='pause'){spin();ring()[ri].focus({preventScroll:true})}}else document.activeElement?.blur()};
const resume=()=>show('play');

let from='pause';const sub=m=>()=>{from=mode;if(m==='how')drawHow();else if(m==='ach')drawAch();else drawSet();start();show(m)},back=()=>{rebind=null;show(from)};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function drawHow(to='howl'){const R=[[['left','right'],'좌우로 이동'],[['jump'],'점프. 오래 누르면 더 높이'],[['atk'],'공격. 금이 간 벽과 종꽃을 칠 수 있다'],[['down','atk'],'공중에서 아래로 베기. 가시를 딛고 튀어 오른다'],[['down','jump'],'발판 아래로 내려가기'],[['down'],'누르고 있으면 몸을 낮춘다. 그대로 기어갈 수 있다'],[['up'],'인물과 대화, 쉼터에서 휴식과 저장. 누르고 있으면 위를 본다'],[['map'],'지도'],[['inv'],'인벤토리'],[['esc'],'일시 정지. 게임 방법을 다시 볼 수 있다']];if(save.seen.includes('red'))R.splice(2,0,[['left','right'],'공중에서 담쟁이 벽 쪽으로 누르면 잠깐 매달린다. 점프로 벽을 찬다']);
 if(has('jump'))R.splice(2,0,[['jump','jump'],'공중에서 한 번 더 점프']);if(has('dash'))R.splice(3,0,[['dash'],'대시. 공중에서도 한 번']);
 $(to).replaceChildren(...R.map(([k,t])=>{const r=el('div','hr'),a=el('span','ks');k.forEach((q,i)=>{if(i&&q!==k[0]&&!(q==='right'))a.append(el('i','','+'));a.append(el('kbd','',q==='esc'?touch?'메뉴':'Esc':touch?TN[q]:keyName(cfg.keys[q])))});r.append(a,el('span','',t));return r}))}
function drawSet(){for(const k of['bgm','sfx']){$(k).value=cfg[k];$(k+'v').textContent=cfg[k]}
 $('binds').replaceChildren(...Object.keys(ACT).map(k=>{const b=el('button','bind');b.type='button';b.append(el('span','',ACT[k]),el('kbd','',rebind===k?'키를 누르세요':keyName(cfg.keys[k])));if(rebind===k)b.classList.add('on');b.onclick=()=>{rebind=k;$('bindmsg').textContent='바꿀 키를 누르세요. Esc 를 누르면 취소합니다.';drawSet()};return b}))}
const endBind=(m='')=>{rebind=null;$('bindmsg').textContent=m;drawSet();carve()};
for(const k of['bgm','sfx'])$(k).oninput=()=>{cfg[k]=+$(k).value;$(k+'v').textContent=cfg[k];vol();storeCfg()};
$('sfx').onchange=()=>{start();sfx.bell()};
$('keyr').onclick=()=>{cfg.keys={...DEFKEYS};storeCfg();endBind('기본 키로 되돌렸습니다.')};
$('howb').onclick=$('setb').onclick=$('achb').onclick=back;$('tach').onclick=$('pach').onclick=sub('ach');$('phow').onclick=$('thow').onclick=sub('how');$('pset').onclick=$('tset').onclick=sub('set');
let over='play';// 지도와 인벤토리를 어디서 열었는지
const leave=()=>{tv=null;if(over==='pause')show('pause');else resume()};
const toggleMap=()=>{if(mode!=='map')tv=null;if(mode==='map')return leave();over=mode;mz=1;mapAt=null;mapTo(...mapPos());show('map');$('mhere').hidden=false;drawMap()},toggleInv=()=>{if(mode==='inv')return leave();over=mode;drawInv();show('inv')};
const cancel=()=>{if(mode==='title'||mode==='end')return;sfx.no();if(mode==='truth')return show(trR);if(mode==='letter'){letBack();return}if(mode==='quit')show('pause');else if(mode==='pause'||mode==='pop')resume();else if(mode==='map'||mode==='inv')leave();else if(mode==='how'||mode==='set'||mode==='ach')back()};
/* 일시 정지 메뉴: 좌우로 돌려 가운데 것을 고른다 */
let ri=0;const RI={res:['..x.......','..xxx.....','..xxxxx...','..xxxxxxx.','..xxxxxxxx','..xxxxxxxx','..xxxxxxx.','..xxxxx...','..xxx.....','..x.......'],pinv:['...xxxx...','..x....x..','.xxxxxxxx.','xxxxxxxxxx','xxxx..xxxx','xxxx..xxxx','xxxxxxxxxx','xxxxxxxxxx','xxxxxxxxxx','.xxxxxxxx.'],mp:['x..xxx..xx','xxxxxxxxxx','xx.xxxx.xx','xx.xxxx.xx','xx.xxxx.xx','xx.xxxx.xx','xx.xxxx.xx','xx.xxxx.xx','xxxxxxxxxx','xx..xxx..x'],pach:['xxxxxxxxxx','x.xxxxxx.x','x.xxxxxx.x','xx.xxxx.xx','.xxxxxxxx.','...xxxx...','....xx....','....xx....','...xxxx...','..xxxxxx..'],phow:['..xxxxxx..','.xx....xx.','.xx....xx.','......xx..','.....xx...','....xx....','....xx....','..........','....xx....','....xx....'],pset:['....xx....','.x.xxxx.x.','.xxxxxxxx.','.xxx..xxx.','xxx....xxx','xxx....xxx','.xxx..xxx.','.xxxxxxxx.','.x.xxxx.x.','....xx....'],lob:['xxxxxx....','x....x....','x....x..x.','x....x..xx','x..xxxxxxx','x..xxxxxxx','x....x..xx','x....x..x.','x....x....','xxxxxx....'],devb:['.......xx.','......xx..','......xx.x','......xxxx','.....xxxx.','....xxx...','...xxx....','..xxx.....','.xxx......','.xx.......']};
const ring=()=>[...document.querySelectorAll('#pause .ring button')];
function spin(){const L=ring(),n=L.length,h=n>>1,W=innerWidth>620||$('stage').clientWidth>620?17.4:26;ri=(ri%n+n)%n;L.forEach((b,i)=>{if(!b.firstElementChild&&RI[b.id]){const c=mk0(20,20),x=c.getContext('2d');RI[b.id].forEach((q,y)=>[...q].forEach((v,k)=>{if(v==='x'){x.fillStyle='#fff3df';x.fillRect(k*2,y*2,2,2);x.fillStyle='#d8b98a';x.fillRect(k*2,y*2+1,2,1)}}));b.prepend(c)}
  const o=(i-ri+n+h)%n-h,a=Math.abs(o);b.classList.toggle('cur',!o);b.tabIndex=o?-1:0;b.style.transform=`translate(-50%,-50%) translateX(${o*W*(a>1?.93:1)}cqw) scale(${[1.08,.86,.7][a]||.5})`;b.style.opacity=[1,.8,.42][a]||0;b.style.pointerEvents=a>2?'none':'';b.style.zIndex=9-a});
 $('rdots').replaceChildren(...L.map((_,i)=>el(i===ri?'b':'span','',i===ri?'◆':'◇')))}
const turn=d=>{ri+=d;spin();ring()[ri].focus({preventScroll:true});sfx.nav()};
{const c=document.querySelector('#pause .ring');let x0=null,moved=false;c.addEventListener('pointerdown',e=>{x0=e.clientX;moved=false});c.addEventListener('pointerup',e=>{if(x0!==null&&Math.abs(e.clientX-x0)>28){moved=true;turn(e.clientX<x0?1:-1);setTimeout(()=>moved=false,60)}x0=null});
 c.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=ring().indexOf(b);if(moved||i!==ri){e.stopPropagation();e.preventDefault();if(!moved){const n=ring().length,h=n>>1;turn((i-ri+n+h)%n-h)}}},true);
 $('rl').onclick=()=>turn(-1);$('rr').onclick=()=>turn(1);addEventListener('resize',()=>{if(mode==='pause')spin()})}
function nav(d){if(mode==='pause'){if(d==='left'||d==='right'){if(document.activeElement===$('ptr'))ring()[ri].focus({preventScroll:true});else turn(d==='left'?-1:1)}else if(d==='up'&&!$('ptr').hidden){$('ptr').focus({preventScroll:true});sfx.nav()}else if(d==='down'){ring()[ri].focus({preventScroll:true})}return}if(mode==='letter'){if(d==='up'||d==='down')letTo((letY??$('paper').scrollTop)+(d==='up'?-1:1)*$('paper').clientHeight/6);return}if(mode==='map'){if(tv){aimSpot(d);return}if(d==='left'||d==='right')panMap(d==='left'?-64:64);else panMap(0,d==='up'?-48:48);return}const q=$(panels[mode]),a=document.activeElement;if(a?.type==='range'&&q.contains(a)&&(d==='left'||d==='right')){a.value=+a.value+(d==='left'?-5:5);a.dispatchEvent(new Event('input'));sfx.nav();return}
 const L=[...q.querySelectorAll('button,input')].filter(b=>!b.disabled&&b.offsetParent!==null);if(!q.contains(a)){L[0]?.focus();return}
 const c=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r]},A=c(a);let best=null,bs=1e9;
 for(const e of L){if(e===a)continue;const B=c(e),dx=B[0]-A[0],dy=B[1]-A[1];const v=d==='left'||d==='right',m=v?dx*(d==='right'?1:-1):dy*(d==='down'?1:-1),o=v?Math.max(0,Math.abs(dy)-(A[2].height+B[2].height)/4):Math.max(0,Math.abs(dx)-(A[2].width+B[2].width)/4);if(m<4)continue;const k=m+o*3;if(k<bs){bs=k;best=e}}
 if(best){best.focus();best.scrollIntoView({block:'nearest'});sfx.nav()}}
// 크게 보이는 그림을 두 번 누르면, 뒷면이 있는 것은 뒤집힌다
let invV=null,invT=0;$('invi').addEventListener('click',()=>{const n=performance.now(),v=invV,e=$('invi');if(!v?.back||n-invT>450){invT=n;return}invT=0;e.classList.add('edge');sfx.nav();setTimeout(()=>{e.classList.remove('edge');if(invV!==v)return;const b=e.classList.toggle('back');e.style.backgroundImage=b?`url(${v.back})`:'';if(b)win('sunny')},140)});
// 차가운 오르골: 쓰면 게임으로 돌아가 음악이 바뀐다. 다시 쓰면 멈춘다. 다른 연주가 끝나면 이어서 흐른다
/* 편지: 위아래 키, 휠, 손가락으로 내려 읽는다 */
let letY=null;const letMax=()=>$('paper').scrollHeight-$('paper').clientHeight,letMore=()=>$('papern').classList.toggle('off',$('paper').scrollTop>letMax()-4);
function letTo(y,now){y=clamp(y,0,letMax());if(now||calm){letY=null;$('paper').scrollTop=y;letMore();return}const run=letY===null;letY=y;if(run)requestAnimationFrame(letRun)}
function letRun(){if(letY===null||mode!=='letter'){letY=null;return}const e=$('paper'),d=letY-e.scrollTop;if(Math.abs(d)<2){e.scrollTop=letY;letY=null;return}e.scrollTop+=Math.sign(d)*Math.max(1,Math.abs(d)*.22);requestAnimationFrame(letRun)}
$('paper').addEventListener('scroll',letMore);for(const n of['wheel','pointerdown'])$('paper').addEventListener(n,()=>{letY=null},{passive:true});addEventListener('resize',()=>{if(mode==='letter')letMore()});
let orgOn=false;const letBack=()=>{show('inv');[...$('slots').children].find(b=>b.getAttribute('aria-label')==='편지')?.focus({preventScroll:true})};$('letterb').onclick=()=>{sfx.no();letBack()};
$('invuse').onclick=()=>{if(invV?.id==='letter'){$('paper').replaceChildren(...LETTER.flatMap(q=>[...q.t.map(t=>el('p','',t)),el('p','by',`- ${q.by} -`)]));show('letter');letTo(0,1);[659,880].forEach((f,i)=>tone(f,.8,'sine',.04,f,i*.12));return}orgOn=!orgOn;if(orgOn){win('orgel');playSong('orgel',{px:p.x});for(let i=0;i<(calm?6:18);i++)fx.push({x:p.x+rnd(-16,16),y:p.y-rnd(10,44),vx:rnd(-.5,.5),vy:rnd(-1,-.2),l:rnd(30,60),c:['#d8f8ff','#8ad6ee','#fff'][i%3],up:1})}else if(song?.k==='orgel')stopSong();resume()};
// 회중시계: 금색 시침이 다음에 갈 곳을 가리킨다
const WAY=()=>{const x=p.x/T,y=p.y/T;if(x>1862)return fl('al:gone')?[2080,42]:[1986,42];if(x>1680)return[1741,44];if(x>1650&&y>47)return[1658,44];if(x>1571&&y>52&&(x>1592||y>99))return[1658,100];if(x>1571&&x<1593&&y>33)return[1583,104];if(x<1571)return x<1382&&x>1222&&y>47?[1379,45]:x<1222&&x>1080&&y>62?[1226,146]:[1576,32];return[1700,44]};
function watchFace(){const c=mk0(192,192),k=c.getContext('2d'),[a,b]=WAY(),t=inMaze()?MZ.d*Math.PI/4-Math.PI/2:Math.atan2(b*T-p.y+18,a*T-p.x);k.imageSmoothingEnabled=false;k.drawImage(watchI,0,0,192,192);for(let i=0;i<9;i++){const d=i*4,x=Math.round((96+Math.cos(t)*d)/4)*4,y=Math.round((112+Math.sin(t)*d)/4)*4;k.fillStyle='#b07818';k.fillRect(x-4,y,8,8);k.fillStyle='#ffd84a';k.fillRect(x-4,y-4,8,8)}k.fillStyle='#b07818';k.fillRect(88,104,16,16);k.fillStyle='#ffe9a0';k.fillRect(92,108,4,4);const e=$('invi');e.className='back';e.style.backgroundImage=`url(${c.toDataURL()})`}
function drawInv(){const slot=v=>{const own=v.id?has(v.id):count(v.type)>0,b=el('button','slot'+(own?'':' none')),i=el('i');b.type='button';i.style.backgroundPosition=`${-v.icon*100}% 0`;i.style.backgroundPosition=`${v.icon/22*100}% 0`;b.append(i);if(v.type)b.append(el('span','',`${count(v.type)}`));b.setAttribute('aria-label',own?v.n:'아직 찾지 못한 것');
  const look=()=>{invV=own?v:null;$('invi').style.backgroundImage='';for(const q of $('slots').children)q.classList.toggle('sel',q===b);$('invi').className=own?'':'none';$('invi').style.backgroundPosition=i.style.backgroundPosition;$('invn').textContent=own?v.n+(v.type?`  ${count(v.type)} / ${total(v.type)}`:''):'？？？';$('invd').textContent=own?v.d:'아직 찾지 못했다.';$('invu').textContent=own&&v.use?keyed(v.use):'';const u=$('invuse');u.hidden=!(own&&v.act);u.textContent=orgOn&&v.id==='orgel'?'멈추기':'사용하기';if(own&&v.pic){$('invi').className='pic';$('invi').style.backgroundImage=`url(${v.pic})`}if(own&&v.id==='watch')watchFace()};b.onfocus=b.onmouseenter=look;b.onclick=()=>{look();if(own&&v.act)$('invuse').focus({preventScroll:true})};return b};
 const L=INV.map(slot);$('slots').replaceChildren(...L);L[0].onfocus();focus.inv=null;setTimeout(()=>{if(mode==='inv')L[0].focus({preventScroll:true})})}
/* 업적: 저장과 따로 남아, 새로 시작해도 사라지지 않는다 */
const AKEY='forest-bell-ach';let won=new Set;try{won=new Set(JSON.parse(localStorage.getItem(AKEY)||'[]').filter(i=>ACH.some(a=>a.id===i)))}catch(e){}
const seenR=i=>save.seen.includes(i),fl=f=>save.flags.includes(f),allOf=t=>count(t)>=total(t);let pogoN=0,muralT=0;
const ACHC={jump:()=>has('jump'),root:()=>WALLS.some(w=>w.t==='g'&&w.item==='bell'&&w.open),sheet:()=>fl('gift'),grain:()=>fl('sc:gift'),rest:()=>BENCHES.every(b=>save.rest.includes(b.id)),seed:()=>allOf('seed'),dew:()=>allOf('dew'),heart:()=>allOf('heart'),bell:()=>allOf('bell'),orn:()=>allOf('orn'),mem:()=>TRACES.every(t=>save.mem.includes(t.id)),wis:()=>wis.on&&wis.k==='wis'&&wis.e>=1,hero:()=>wis.on&&wis.k==='city'&&wis.e>=1,xbell:()=>fl('wbell'),photo:()=>has('photo'),tea:()=>room?.id==='tea',gemb:()=>has('gemb'),gemc:()=>has('gemc'),gemy:()=>has('gemy'),gema:()=>has('gema'),maker:()=>room?.id==='maker',pogo:()=>pogoN>=10,mill:()=>p.ground&&Math.abs(p.x-892.5*T)<44&&p.y<18.6*T,mural:()=>{const q=TRACES.find(t=>t.id==='m6');muralT=Math.abs(p.x-q.px)<q.w&&Math.abs(p.y-q.py)<50?muralT+1:0;return muralT>32}};
const medal=(c,a,on)=>{const x=c.getContext('2d');x.clearRect(0,0,24,24);const D=on?(a.h?['#7a4fb0','#c79ae8','#f4e2ff']:['#a46a24','#f3c53c','#fff2b8']):['#23403f','#3d6160','#5c8482'];x.fillStyle=on?'#c3281c':'#2c4a48';x.fillRect(7,13,4,10);x.fillRect(13,13,4,10);x.fillStyle=on?'#8c1519':'#223c3a';x.fillRect(9,13,2,8);x.fillRect(13,13,2,8);for(const[r,k]of[[9,0],[8,1]])for(let j=-r;j<=r;j++){const w=Math.sqrt(r*r-j*j)|0;x.fillStyle=D[k];x.fillRect(12-w,9+j,w*2,1)}x.fillStyle=D[2];const S=on?(a.h?['..x..','.xxx.','xxxxx','.xxx.','..x..']:['..x..','..x..','xxxxx','.xxx.','.x.x.']):['.xx..','...x.','..x..','.....','..x..'];S.forEach((q,j)=>[...q].forEach((v,i)=>{if(v==='x')x.fillRect(7+i*2,4+j*2,2,2)}))};
const TQ=[];let tOn=false;const toast=()=>{if(tOn||!TQ.length)return;tOn=true;const a=TQ.shift();medal($('toastc'),a,true);$('toastt').textContent=a.n;$('toastk').textContent=a.k||'업적 달성';$('toast').classList.add('on');[784,988,1175].forEach((f,i)=>tone(f,.5,'sine',.045,f,i*.09));setTimeout(()=>{$('toast').classList.remove('on');setTimeout(()=>{tOn=false;toast()},450)},2900)};
const keepWon=()=>{try{localStorage.setItem(AKEY,JSON.stringify([...won]))}catch(e){}};
const win=id=>{if(won.has(id))return;const a=ACH.find(a=>a.id===id);if(!a)return;won.add(id);keepWon();TQ.push(a);toast()};
const achCheck=()=>{for(const k in ACHC)if(!won.has(k)&&ACHC[k]())win(k)};
let trR='title';const trOn=()=>won.has('five'),trShow=()=>{const on=trOn();$('ttr').hidden=$('ptr').hidden=!on;$('ttl').textContent=on?'다섯 해의 이야기':'2027년 1월 1일을 위한 게임';$('tts').hidden=on;$('ttp').textContent=on?'한 곳에 피어난 기적적인 여정':'갑자기개쩌는게임만들어서치즈냥놀래켜야지프로젝트'};$('truthb').onclick=()=>{sfx.no();show(trR)};$('ttr').onclick=$('ptr').onclick=()=>{trR=mode;start();sfx.ok();drawTruth();show('truth');$('truthl').querySelector('button').focus({preventScroll:true})};
function drawTruth(){const row=(n,t,ok)=>{const b=el('button',ok?'ok':'');b.type='button';b.append(el('b','',n),document.createTextNode(keyed(t)));return b};
 $('truthl').replaceChildren(el('h3','','히든 업적'),...TRUTH.map(q=>row(q.n||ACH.find(a=>a.id===q.a).n,q.t,won.has(q.a))))}
function drawAch(){$('achn').textContent=`${won.size} / ${ACH.length}`;const L=[...ACH].sort((a,b)=>(a.h||0)-(b.h||0));$('achl').replaceChildren(...L.map(a=>{const on=won.has(a.id),b=el('button',on?'':'no'),c=mk0(24,24);b.type='button';medal(c,a,on);b.append(c,el('b','',on||!a.h?a.n:'？？？'),el('i','',on||!a.h?a.d:'숨겨진 업적'));return b}))}
const pop=(t,d)=>{$('popt').textContent=t;$('popd').textContent=d;show('pop')};
let areaT;const banner=t=>{$('area').textContent=t;$('area').classList.add('on');clearTimeout(areaT);areaT=setTimeout(()=>$('area').classList.remove('on'),1800)};
$('lob').onclick=()=>show('quit');$('qno').onclick=()=>show('pause');$('qyes').onclick=()=>lidRun(()=>{discard();goTitle()});
// 위아래에서 검은 사각형이 닫혔다가 다시 열린다
function lidRun(mid,ms=1100){show('lid');const t0=performance.now(),D=calm?250:ms,H=calm?100:420;let done=false;[392,330,262].forEach((f,i)=>tone(f,1.4,'sine',.05,f,i*.28));
 (function f(){const t=performance.now()-t0,e=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};let k=t<D?e(t/D):t<D+H?1:1-e((t-D-H)/D);if(t>=D&&!done){done=true;mid()}$('l1').style.height=$('l2').style.height=k*50.4+'%';if(t<2*D+H)requestAnimationFrame(f);else $('l1').style.height=$('l2').style.height=0})()}
$('pz').onclick=()=>show('pause');$('res').onclick=resume;$('mp').onclick=toggleMap;$('pinv').onclick=toggleInv;$('tgo').onclick=goSpot;$('mapb').onclick=$('invb').onclick=leave;$('popb').onclick=resume;
$('go').onclick=()=>{start();save=fresh();wr(KEY+'-b',null);store();startIntro()};
$('cont').onclick=()=>{start();const s=load();if(s)save=s;respawn();show('play')};
$('endb').onclick=()=>{if(I.done){I.done=0;goTitle();return}p.x=2091*T;p.y=settle(p.x,42*T);p.vx=0;resume()};
/* 지도: 가 본 칸만 지형 그대로 드러난다 */
const count=t=>ITEMS.filter(i=>i.type===t&&has(i.id)).length,total=t=>ITEMS.filter(i=>i.type===t).length;
let mapI=null,mapO=null,mapL=null,mapW=-1,MPT=[];// MPT: 지금 지도에 찍힌 표시들
const MK={bell:['..x..','.xxx.','.xxx.','xxxxx','..x..','#ffd23f'],heart:['xx.xx','xxxxx','xxxxx','.xxx.','..x..','#ff4b57'],orn:['..x..','..x..','xxxxx','.xxx.','x...x','#ffffff'],seed:['..x..','.xxx.','xxxxx','.xxx.','..x..','#9dff6a'],dew:['..x..','.xxx.','xxxxx','xxxxx','.xxx.','#6fd6ff'],sheet:['xxxx.','x.xxx','xxx.x','x.xxx','xxxxx','#f0dcb4'],grain:['x.x.x','xxxxx','.xxx.','..x..','..x..','#bfeaf6'],npc:['.xxx.','.xxx.','.xxx.','xxxxx','xxxxx','#e0a0ff']};
const mark=(c,t,x,y)=>{const m=MK[t];for(const[k,s]of[[1,'#0b1a1e'],[0,m[5]]]){c.fillStyle=s;for(let b=0;b<5;b++)for(let a=0;a<5;a++)if(m[b][a]==='x')k?c.fillRect(x+a-3,y+b-3,3,3):c.fillRect(x+a-2,y+b-2,1,1)}};
for(const e of document.querySelectorAll('[data-mk]')){const c=e.getContext('2d');c.scale(2,2);mark(c,e.dataset.mk,4,4)}
let mapX=0,tv=null;// tv: 이동할 쉼터를 고르는 중이면 그 쉼터
const spots=()=>BENCHES.filter(b=>save.rest.includes(b.id));
function openTravel(){over='play';mz=1;mapAt=null;$('mhere').hidden=true;tv=spots().filter(b=>b.id!==save.bench).sort((a,b)=>Math.hypot(a.px-p.x,a.py-p.y)-Math.hypot(b.px-p.x,b.py-p.y))[0];if(!tv)return;pickSpot(tv);show('map');$('tgo').focus({preventScroll:true});sfx.ok()}
// mz: 배율. mapX, mapY 는 지도(1칸=10px)에서 화면 왼쪽 위에 오는 자리
let mz=1,mapY=0,mapV=null,mapN=-1;const MZMIN=768/(PW/10),MZMAX=3,mapPos=()=>inMaker()||inCave()?[HID.x+130,HID.y+136]:inMaze()?[1738*T,46*T]:[p.x,p.y];
function mapClamp(){const c=(v,L,W)=>L<=W?(L-W)/2:clamp(v,0,L-W);mapX=c(mapX,PW/10,768/mz);mapY=c(mapY,PH/10,282/mz)}
function mapTo(x,y){mapX=x/10-384/mz;mapY=y/10-141/mz;mapClamp()}
function mapZoom(k,sx=384,sy=141){const o=mz;mz=clamp(mz*k,MZMIN,MZMAX);if(Math.abs(mz-1)<.06)mz=1;if(o===mz)return;mapX+=sx/o-sx/mz;mapY+=sy/o-sy/mz;mapClamp();drawMap()}
$('mapp').addEventListener('wheel',e=>{e.preventDefault();const R=$('mapc').getBoundingClientRect();mapZoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0016),clamp((e.clientX-R.left)*768/R.width,0,768),clamp((e.clientY-R.top)*282/R.height,0,282))},{passive:false});
function pickSpot(b){tv=b;mapTo(b.px,b.py);$('tgo').style.opacity=b.id===save.bench?.45:1;drawMap()}
function aimSpot(d){let best=null,bs=1e9;for(const b of spots()){if(b===tv)continue;const dx=b.px-tv.px,dy=b.py-tv.py,h=d==='left'||d==='right',m=h?dx*(d==='right'?1:-1):dy*(d==='down'?1:-1),o=Math.abs(h?dy:dx);if(m<8)continue;const k=m+o*(h?1.2:.6);if(k<bs){bs=k;best=b}}if(best){pickSpot(best);sfx.nav()}}
function goSpot(){if(!tv||tv.id===save.bench)return;const b=tv;lidRun(()=>{tv=null;save.bench=b.id;respawn();storeRest();show('play')},450)}
const panMap=(d,v=0)=>{const o=mapX,q=mapY;mapX+=d/mz;mapY+=v/mz;mapClamp();if(o!==mapX||q!==mapY){sfx.nav();drawMap()}};
{let at=null;const m=$('mapc'),pos=e=>{const R=m.getBoundingClientRect();return[(e.clientX-R.left)*768/R.width/mz,(e.clientY-R.top)*282/R.height/mz]};
 m.onpointerdown=e=>{const[a,b]=pos(e);if(tv){const x=(a+mapX)*10,y=(b+mapY)*10,q=spots().sort((a,b)=>Math.hypot(a.px-x,a.py-y)-Math.hypot(b.px-x,b.py-y))[0];if(q&&Math.hypot(q.px-x,q.py-y)<260/Math.min(1,mz)){pickSpot(q);sfx.nav();return}}at=[a+mapX,b+mapY];m.setPointerCapture(e.pointerId)};
 m.onpointermove=e=>{if(!at)return;const[a,b]=pos(e);mapX=at[0]-a;mapY=at[1]-b;mapClamp();drawMap()};m.onpointerup=m.onpointercancel=()=>at=null}
function drawMap(){$('mapt').textContent=tv?'어디로 갈까?':'지도';$('tgo').hidden=!tv;$('mapb').className=tv?'ghost':'';const c=$('mapc').getContext('2d'),q=10,MW=PW/q,MH=PH/q;
 const wn=WALLS.reduce((n,w)=>n+(w.open?1:0),0);if(!mapI||mapW!==wn){mapW=wn;mapI=mk(MW,MH);mapO=new Uint8Array(MW*MH);const m=mapI.getContext('2d'),d=m.createImageData(MW,MH),C={forest:[44,92,70],cave:[34,72,102],canopy:[128,62,46],dusk:[98,48,70],wheat:[138,106,38],burrow:[98,72,40],winter:[84,108,140],frost:[50,76,118],mush:[80,58,116],tea:[84,126,62]};mapN=-1;
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(!solid(x*q+5,y*q+5)&&!hidMap(x*q+5,y*q+5)){const z=zoneAt(x*q/T,y*q/T)||ROOMS[0],i=y*MW+x,k=i*4;mapO[i]=1;d.data.set(C[z.theme],k);d.data[k+3]=255}m.putImageData(d,0,0)}
 // 가 본 칸만 보여 준다. 윤곽선은 길이 좁아 보이지 않게 벽 쪽에 긋는다
 if(mapN!==save.vis.length){mapN=save.vis.length;mapV=mapV||mk(MW,MH);mapL=mapL||mk(MW,MH);const m=mapV.getContext('2d'),l=mapL.getContext('2d'),d=l.createImageData(MW,MH),u=new Uint32Array(d.data.buffer);m.clearRect(0,0,MW,MH);
  for(const v of save.vis){const x=v%VC*8,y=(v/VC|0)*8;m.drawImage(mapI,x,y,8,8,x,y,8,8);for(let b=y;b<y+8&&b<MH;b++)for(let a=x;a<x+8;a++)if(mapO[b*MW+a])for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=a+i,Y=b+j;if(X>=0&&X<MW&&Y>=0&&Y<MH&&!mapO[Y*MW+X])u[Y*MW+X]=0xffffffff}}l.putImageData(d,0,0)}
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,768,282);mapClamp();c.imageSmoothingEnabled=mz<1;const put=i=>c.drawImage(i,Math.round(-mapX*mz),Math.round(-mapY*mz),MW*mz,MH*mz);put(mapV);for(let n=mz<.4?4:mz<.7?2:1;n--;)put(mapL);// 작게 볼 때는 선이 흐려지지 않게 겹쳐 긋는다
 const spot=(x,y,n,t)=>MPT.push({x:(x/q-mapX)*mz,y:(y/q-mapY)*mz,n,t});MPT=[];
 const k=mz>=2?2:1,on=(x,y)=>{c.setTransform(k,0,0,k,Math.round((x/q-mapX)*mz),Math.round((y/q-mapY)*mz))};// 표시는 배율과 상관없이 또렷하게 찍는다
 for(const b of BENCHES)if(save.vis.includes(cell(b.px,b.py-8))||tv&&save.rest.includes(b.id)){const ok=!tv||save.rest.includes(b.id);spot(b.px,b.py-10,'쉼터',save.bench===b.id?'마지막으로 쉬었던 곳. 쓰러지면 여기서 깨어난다.':save.rest.includes(b.id)?'쉬면 체력을 회복하고 여정을 저장한다. 다른 쉼터로 갈 수도 있다.':'아직 쉬어 보지 않은 쉼터.');on(b.px,b.py);c.fillStyle=ok?'#f3c53c':'#6f7f7a';c.fillRect(-3,-3,6,2);if(tv&&ok){c.fillRect(-5,-9,10,10);c.fillStyle='#10262a';c.fillRect(-3,-5,6,2);if(b===tv){c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(-9,-13,18,18);c.fillStyle='#fff';c.fillRect(-1,-24,2,6);c.fillRect(-3,-20,6,2)}}}
 for(const w of WALLS)if(w.t==='g'&&!w.open&&save.vis.includes(cell(w.x,w.y+w.h-20))){const N={seed:'빛의 씨앗',dew:'이슬',bell:'방울'}[w.item];spot(w.x+w.w/2,w.y+w.h/2,'닫힌 문',`${N} ${w.need}개를 모으면 열린다. (지금 ${count(w.item)}개)`);on(w.x,w.y);c.fillStyle='#8fe06a';c.fillRect(-1,0,3,Math.max(3,w.h/q*mz/k))}
 for(const i of ITEMS)if(!i.npc&&i.type!=='key'&&!has(i.id)&&save.vis.includes(cell(i.px,i.py-10))){spot(i.px,i.py-20,...MTIP[i.type]);on(i.px,i.py-20);mark(c,i.type,0,0)}
 // 말을 걸 수 있는 사람. 가 본 곳에만 나오고, 이름은 만난 뒤에 나온다. 숨겨진 방의 제작자는 지도에 없다
 for(const n of NPCS)if(n.at!=='maker'&&save.vis.includes(cell(n.px,n.py-10))){on(n.px,n.py);c.scale(2,2);mark(c,'npc',0,-2);const m=NMET[n.at];spot(n.px,n.py-20,fl(m[1])?m[0]:'누군가',fl(m[1])?'가까이 가면 말을 걸 수 있다.':'아직 만나지 못한 사람이 있다.');if(mz>=1&&fl(m[1])){c.setTransform(1,0,0,1,0,0);c.textAlign='center';c.font='12px Galmuri11,sans-serif';const x=Math.round((n.px/q-mapX)*mz),y=Math.round((n.py/q-mapY)*mz)+(k>1?22:15);c.fillStyle='#0b1a1e';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1]])c.fillText(m[0],x+a,y+b);c.fillStyle='#f0ccff';c.fillText(m[0],x,y)}}
 c.setTransform(1,0,0,1,0,0);c.textAlign='center';c.font=(mz<.5?11:13)+'px Galmuri11,sans-serif';for(const r of ROOMS)if(r.lx&&save.seen.includes(r.id)){const x=(r.lx*T/q-mapX)*mz,y=(r.ly*T/q-mapY)*mz+(mz<.5&&['root','wheat','mush','wood'].includes(r.id)?14:0);c.fillStyle='#0b1a1ecc';c.fillText(r.name,x+1,y+1);c.fillStyle='#fff3df';c.fillText(r.name,x,y)}
 {const[x,y]=mapPos();spot(x,y-20,'','난 여기 있어!');on(x,y);c.fillStyle='#fff';c.fillRect(-4,-7,8,8);c.fillStyle='#c3281c';c.fillRect(-2,-5,4,4)}
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#ffe9a0';c.font='16px sans-serif';if(mapX>2)c.fillText('◀',12,146);if(mapX<PW/10-768/mz-2)c.fillText('▶',756,146);if(mz>1){if(mapY>1)c.fillText('▲',384,16);if(mapY<PH/10-282/mz-1)c.fillText('▼',384,276)}
 if(!touch){c.textAlign='right';c.font='11px Galmuri11,sans-serif';const t=`휠로 확대/축소  ×${mz.toFixed(1)}`,w=c.measureText(t).width;c.fillStyle='#0b1a1ed0';c.fillRect(756-w,262,w+12,18);c.fillStyle='#fff3dfd0';c.fillText(t,762,275)}mapBub()}
const MTIP={bell:['방울','작은 방울이 떨어져 있다. 모을수록 멀리까지 울린다.'],heart:['생명 조각','얻으면 최대 체력이 한 칸 늘어난다.'],orn:['장신구','몸에 걸칠 수 있는 물건이 놓여 있다.'],seed:['빛의 씨앗','은은하게 빛나는 씨앗. 모으면 닫힌 문이 열린다.'],dew:['이슬','뿌리 끝에 맺힌 이슬. 모으면 닫힌 문이 열린다.'],sheet:['악보','바람에 날아간 누군가의 악보.'],grain:['은빛 밀','정성 담긴 밀. 가까이에서 베면 거둘 수 있다.']};
// 지도 위의 말풍선. mhere: 지도를 켜면 뜨고 점프 키나 누르기로 사라진다, mtip: 가리킨 표시의 설명
let mapAt=null;
function bubAt(e,x,y){const P=$('mapp').getBoundingClientRect(),R=$('mapc').getBoundingClientRect(),X=R.left-P.left+x*R.width/768,Y=R.top-P.top+y*R.height/282,w=e.offsetWidth/2,L=clamp(X,w+6,Math.max(w+6,P.width-w-6)),dn=Y-e.offsetHeight-18<0;e.classList.toggle('dn',dn);e.style.left=L+'px';e.style.top=Y+(dn?8:-4)*R.height/282+'px';e.style.setProperty('--t',clamp(50+(X-L)/w*50,8,92)+'%')}
function mapBub(){const h=$('mhere'),me=MPT[MPT.length-1];if(!me||$('mapp').hidden)return;h.style.visibility=me.x<0||me.x>768||me.y<-4||me.y>282?'hidden':'';if(!h.hidden)bubAt(h,me.x,me.y);
 const t=$('mtip');let q=null,d=13;if(mapAt)for(const m of MPT){if(m===me&&!h.hidden)continue;const k=Math.hypot(m.x-mapAt[0],m.y-mapAt[1]);if(k<d){d=k;q=m}}
 if(q){const k=q.n+'|'+q.t;if(t.dataset.k!==k){t.dataset.k=k;t.replaceChildren(...(q.n?[el('b','',q.n)]:[]),q.t)}t.hidden=false;bubAt(t,q.x,q.y)}else t.hidden=true;$('mapc').style.cursor=q?'help':''}
const hereOff=()=>{const h=$('mhere');if(h.hidden)return false;h.hidden=true;sfx.nav();mapBub();return true};
$('mapp').addEventListener('pointerdown',hereOff);
for(const n of['pointermove','pointerdown','pointerleave'])$('mapc').addEventListener(n,e=>{const R=$('mapc').getBoundingClientRect();mapAt=n==='pointerleave'?null:[(e.clientX-R.left)*768/R.width,(e.clientY-R.top)*282/R.height];mapBub()});
addEventListener('resize',()=>{if(mode==='map')mapBub()});
const NMET={bard:['마토리','met'],again:['마토리','met'],crow:['스코트','sc:met'],yuki:['김케이','yk:met'],alice:['앨리스','al:met']};
const cell=(x,y)=>(y/80|0)*VC+(x/80|0);

/* ---------- 배경과 타일 그리기 ---------- */
const CAVY=t=>t==='cave'||t==='burrow'||t==='frost';
const TH={
 mush:{sky:['#1a1440','#2c2260','#4a3a86','#7a62ac'],lay:['#4a3c84','#33296a','#211a4c'],leaf:['#4a3c84','#33296a','#211a4c'],g2:'#a8f0d4'},
 tea:{sky:['#7ebce6','#a8d8f0','#e2eede','#fbe2c8'],lay:['#a4d0b4','#86c08a','#66a868'],leaf:['#f2b8cc','#fcdce4','#b8e07e'],g2:'#e4f6a8'},
 winter:{sky:['#48628a','#7c9ac0','#b4c9e0','#e4edf6'],lay:['#8ba5c6','#5c779c','#2e4466'],leaf:['#c4d5e8','#a9bfda','#7f9bc0'],g2:'#f4fbff'},
 frost:{sky:['#0a1020','#101a30','#182642','#203456'],lay:['#1a2a48','#142038','#0e172a'],leaf:['#1a2a48','#142038','#0e172a'],g2:'#d3e4f4'},
 wheat:{sky:['#5f9fb0','#a8c8a8','#f2d68a','#ffe9ae'],lay:['#d9bd78','#c0913f','#8f6428'],leaf:['#e6cc86','#d3a548','#a87830'],deep:'#1c140c',soil:['#2e2016','#4a3420','#6a4a28'],edge:'#8f6a36',g1:'#d29a2e',g2:'#ffdf6e',plat:'#865e2e'},
 burrow:{sky:['#1a120e','#2a1c14','#3a281a','#4c3622'],lay:['#3a281a','#2e1f15','#20150f'],leaf:['#3a281a','#2e1f15','#20150f'],deep:'#120c0a',soil:['#201612','#34241a','#4c3622'],edge:'#8a6a3c',g1:'#b0802e',g2:'#f0c860',plat:'#6a4a2a'},
 forest:{sky:['#2b6a6c','#4b9185','#86c4a0','#cfe8b8'],lay:['#6fae95','#3f8078','#245356'],leaf:['#5b9f86','#2f6e66','#1a4347'],deep:'#0f2226',soil:['#1b3034','#2b3a37','#46443a'],edge:'#6d5a42',g1:'#3f8f46',g2:'#8fd152',plat:'#7a5138'},
 canopy:{sky:['#7c4a78','#c96b7c','#f0a07f','#fbdba0'],lay:['#d98078','#9c4f6c','#5e3557'],leaf:['#e08a68','#b04a4c','#6c2f4a'],deep:'#2a1730',soil:['#3a2138','#54303f','#784a43'],edge:'#a0694c',g1:'#c3432c',g2:'#f5a742',plat:'#8a5540'},
 cave:{sky:['#0e1733','#15234a','#1d3460','#28507a'],lay:['#1f3763','#182a50','#101c39'],leaf:['#1f3763','#182a50','#101c39'],deep:'#090f20',soil:['#131c36','#1d2947','#2d3a5a'],edge:'#50628a',g1:'#2f8c8a',g2:'#7be8c8',plat:'#5a5470'},
 dusk:{sky:['#33203f','#6e3550','#b9504f','#eb9660'],lay:['#8d4252','#5c2d48','#381d38'],leaf:['#a5463f','#6e2c40','#3f1c38'],deep:'#1a1022',soil:['#2a1a2e','#3d2734','#5a3b3a'],edge:'#80543f',g1:'#8f3a30',g2:'#e0793a',plat:'#7a4a38'}};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const BW=720,bgs={};
function blob(c,x,y,r,R){for(const o of[-BW,0,BW])for(let j=-r;j<=r;j+=2){const w=Math.sqrt(r*r-j*j)*(1.15+.15*Math.sin(j*2.3+r+x|0));c.fillRect(Math.round((x+o-w)/2)*2,Math.round((y+j)/2)*2,Math.round(w)*2,2)}}
function bgOf(th){if(bgs[th])return bgs[th];const t=TH[th],R=seeded(th.length*977+th.charCodeAt(0)),out=[];
 const s=mk(VW,VH),c=s.getContext('2d'),n=t.sky.length;
 for(let y=0;y<VH;y+=2)for(let x=0;x<VW;x+=2){const f=y/VH*(n-1),b=((x/2+y/2*2)%4+((x>>2)+(y>>1))%2)/5;c.fillStyle=t.sky[Math.min(n-1,Math.floor(f+b*.55))];c.fillRect(x,y,2,2)}
 if(th==='canopy'||th==='dusk'){c.fillStyle='#ffe6b0';for(let j=-26;j<=26;j+=2){const w=Math.sqrt(676-j*j)|0;c.fillRect(330-w,(th==='dusk'?130:96)+j,w*2,2)}}
 if(th==='wheat'){c.fillStyle='#fff6d8';for(let j=-22;j<=22;j+=2){const w=Math.sqrt(484-j*j)|0;c.fillRect((348-w)&~1,70+j,w*2,2)}for(let i=0;i<7;i++){const x=R()*VW,y=18+R()*70,n=3+R()*4|0;c.fillStyle='#fff3cf';for(let q=0;q<n;q++)c.fillRect((x+q*13)&~1,(y+Math.abs(q-n/2)*3)&~1,22,4)}}
 out.push(s);
 for(let l=0;l<3;l++){const k=mk(BW,VH),c=k.getContext('2d');c.fillStyle=t.lay[l];
  if(th==='mush'){const F=(x,y,w,h)=>{for(const o of[-BW,0,BW])c.fillRect((x+o)&~1,y&~1,Math.max(2,w&~1),Math.max(2,h&~1))},hi=['#6a5aa8','#54459a','#3c3080'][l];
   for(let i=0;i<[9,8,6][l];i++){const n=[9,8,6][l],x=(i+.15+R()*.7)*BW/n|0,h=[70,110,150][l]+R()*[70,70,60][l],w=[22,34,52][l]+R()*[16,22,30][l],y=VH-h;c.fillStyle=t.lay[l];F(x-w*.07,y,w*.14,h);for(let q=0;q<w*.42;q+=2){const e=Math.sqrt(1-(1-q/(w*.42))**2);c.fillStyle=q<w*.12?hi:t.lay[l];F(x-w/2*e,y-w*.3+q,w*e,2)}c.fillStyle=['#a48ae0','#8ae0d0','#e08ac0'][(i+l)%3];for(let k=0;k<3;k++)F(x-w*.26+k*w*.24,y-w*.16-(k===1?w*.08:0),4,2)}
   c.fillStyle=t.lay[l];for(let x=0;x<BW;x+=2)c.fillRect(x,(VH-[24,18,10][l]-6*Math.sin(Math.PI*2*x/BW*(2+l))-3*Math.sin(Math.PI*2*x/BW*7))&~1,2,VH);out.push(k);continue}
  if(th==='tea'){const F=(x,y,w,h)=>{for(const o of[-BW,0,BW])c.fillRect((x+o)&~1,y&~1,Math.max(2,w&~1),Math.max(2,h&~1))},blob=(x,y,r,A,B)=>{for(let j=-r;j<=r;j+=2){const e=Math.sqrt(r*r-j*j);c.fillStyle=j<-r*.2?B:A;F(x-e*1.2,y+j,e*2.4,2)}};
   if(l===0)for(let i=0;i<6;i++){const x=(i+R())*BW/6,y=30+R()*60;for(const[a,b,r]of[[0,0,12],[16,-6,15],[34,0,11],[-14,3,8]])blob(x+a,y+b,r,'#eaf2f4','#ffffff')}
   const H=x=>[150,186,220][l]+[14,11,8][l]*Math.sin(Math.PI*2*x/BW*(1+l)+l)+4*Math.sin(Math.PI*2*x/BW*(4+l));
   for(let i=0;i<[5,8,6][l];i++){const n=[5,8,6][l],x=(i+.2+R()*.6)*BW/n|0,r=[9,14,20][l]+R()*6,y=H(x);c.fillStyle='#7a5a50';F(x-2,y-r,4,r+4);R()<.35?blob(x,y-r*1.9,r,'#eaa8c0','#fbd4e0'):blob(x,y-r*1.9,r,['#8cc09a','#6cb078','#4e9458'][l],['#b4dcb4','#96d08e','#7cbc6c'][l])}
   for(let x=0;x<BW;x+=2){c.fillStyle=['#c0e0c0','#a8d898','#8cc874'][l];c.fillRect(x,H(x)&~1,2,VH);c.fillStyle=t.lay[l];c.fillRect(x,(H(x)+8+((x>>1)%4)*2)&~1,2,VH)}
   for(let i=0;i<[20,46,70][l];i++){c.fillStyle=['#fbd46a','#ffffff','#f29ab4','#c79ae8'][i%4];const x=R()*BW;F(x,H(x)+4+R()*40,2,2)}out.push(k);continue}
  if(th==='winter'){const px=(x,y,w,h)=>{for(const o of[-BW,0,BW])c.fillRect((x+o)&~1,y&~1,Math.max(2,w&~1),Math.max(2,h&~1))},SN=['#dfe9f4','#eef5fb','#c9d9ea'][l];
   if(l===0){const P=[];for(let i=0;i<9;i++)P.push([(i+.2+R()*.6)*BW/9,96+R()*52,1.1+R()*.7]);const H=x=>{let m=196;for(const[a,b,k]of P)for(const o of[-BW,0,BW])m=Math.min(m,b+Math.abs(x-a-o)/k);return m};
     for(let x=0;x<BW;x+=2){const y=H(x);c.fillStyle=t.lay[0];c.fillRect(x,y&~1,2,VH);c.fillStyle=SN;const d=H(x-6)-y;c.fillRect(x,y&~1,2,(d>0?26:12)*Math.max(0,1-(y-96)/90)+((x>>1)%3)*2)}
     for(const[x,h,w]of[[180,92,20],[206,44,30],[236,58,16],[520,70,16],[540,40,34]]){c.fillStyle='#7690b4';px(x-w/2,206-h,w,VH);for(let q=0;q<w;q+=2)px(x-w/2+q/2,206-h-q,w-q,2);c.fillStyle=SN;px(x-w/2-2,206-h,w+4,2);c.fillStyle='#ffd9a0';if(w<24)px(x-2,206-h+14,4,8);else for(let q=0;q<2;q++)px(x-8+q*12,206-h+12,4,4)}}
   else if(l===1){const H=x=>196+8*Math.sin(Math.PI*2*x/BW*2)+5*Math.sin(Math.PI*2*x/BW*5+1);
     for(let i=0;i<8;i++){const x=(i+.2+R()*.6)*BW/8|0,w=34+R()*26,h=26+R()*20,y=H(x)+10;c.fillStyle=t.lay[1];px(x-w/2,y-h,w,h+20);const e=w*.42;for(let q=0;q<e;q+=2){c.fillStyle=q<4?t.lay[1]:SN;px(x-w/2-4+q*1.3,y-h-q,w+8-q*2.6,2)}c.fillStyle='#4a6286';px(x+w*.2,y-h-e*.9,6,14);c.fillStyle='#ffcf8a';px(x-w*.28,y-h+8,6,8);if(R()<.6)px(x+w*.14,y-h+8,6,8)}
     for(let x=0;x<BW;x+=2){c.fillStyle=SN;c.fillRect(x,H(x)&~1,2,VH);c.fillStyle='#b4c9e0';c.fillRect(x,(H(x)+14+((x>>1)%5)*2)&~1,2,VH)}}
   else{const H=x=>226+7*Math.sin(Math.PI*2*x/BW*3+2)+3*Math.sin(Math.PI*2*x/BW*8);
     for(let i=0;i<11;i++){const x=(i+.15+R()*.7)*BW/11|0,h=70+R()*70,n=h/14|0,y0=H(x)+6;c.fillStyle=t.lay[2];px(x-3,y0-12,6,16);for(let k=0;k<n;k++){const yb=y0-8-k*13,w=(n-k)*6+8;for(let q=0;q<18;q+=2){c.fillStyle=q>10&&((q+k)%4)?'#9fb8d6':t.lay[2];const u=w*(1-q/18)*(q>10?.8:1);px(x-u,yb-q,u*2,2)}}}
     for(let x=0;x<BW;x+=2){c.fillStyle='#a9bfda';c.fillRect(x,H(x)&~1,2,VH);c.fillStyle='#8aa5c8';c.fillRect(x,(H(x)+10+((x>>1)%4)*2)&~1,2,VH)}}
   out.push(k);continue}
  if(th==='wheat'){const H=x=>{const a=Math.PI*2*x/BW;return[150+14*Math.sin(a*2+1)+7*Math.sin(a*5),182+12*Math.sin(a*3+2)+5*Math.sin(a*7+1),214+8*Math.sin(a*4)+4*Math.sin(a*9+2)][l]&~1};
   for(let x=0;x<BW;x+=2)c.fillRect(x,H(x),2,VH);
   if(l===0)for(const[x,z]of[[120,1],[460,.8]]){const y=H(x);c.fillStyle='#a98a5a';for(let q=0;q<46*z;q+=2){const w=(9+q*.16)*z;c.fillRect((x-w)&~1,(y-46*z+q)&~1,(w*2)&~1,2)}c.fillStyle='#8a5a3a';for(let q=0;q<10;q+=2)c.fillRect(x-q,(y-56*z+q)&~1,q*2,2);c.fillStyle='#f4e2b4';for(let b=0;b<4;b++){const a=b*Math.PI/2+.5;for(let q=4;q<34*z;q+=2){c.fillRect((x+Math.cos(a)*q)&~1,(y-48*z+Math.sin(a)*q)&~1,2,2);if(q>9)c.fillRect((x+Math.cos(a)*q-Math.sin(a)*4)&~1,(y-48*z+Math.sin(a)*q+Math.cos(a)*4)&~1,4,2)}}}
   if(l===1){for(let i=0;i<13;i++){const x=(i+R()*.7)*BW/13|0,y=H(x),h=16+R()*22;c.fillStyle='#7d5a2a';c.fillRect(x&~1,(y-h)&~1,4,h);c.fillStyle='#b08a3a';for(let q=0;q<5;q++){const r=5+R()*7;for(let j=-r;j<=r;j+=2){const w=Math.sqrt(r*r-j*j);c.fillRect((x-w+R()*8-4)&~1,(y-h+j)&~1,(w*2)&~1,2)}}}}
   // 밀 이삭
   const n=[260,420,520][l];for(let i=0;i<n;i++){const x=(R()*BW)&~1,y=H(x)+R()*[60,70,70][l],h=[4,8,16][l]*(.7+R()*.6);c.fillStyle=t.leaf[l];c.fillRect(x,(y-h)&~1,2,h);c.fillStyle=['#f3e0a4','#ecc466','#d9a84a'][l];c.fillRect(x,(y-h-2)&~1,l?2:2,[2,4,6][l])}
   out.push(k);continue}
  if(th==='cave'){for(let x=0;x<BW;x+=2){const a=Math.PI*2*x/BW,u=30+l*6+18*Math.sin(a*3+l)+12*Math.sin(a*11+l*2)+Math.max(0,Math.sin(a*17+l*4))*36,d=40-l*4+16*Math.sin(a*4+l*3)+Math.max(0,Math.sin(a*13+l))*24;c.fillRect(x,0,2,u&~1);c.fillRect(x,VH-(d&~1),2,d)}
   for(let i=0;i<9;i++){const x=R()*BW|0,h=14+R()*22|0,y=VH-34-R()*14;c.fillStyle=['#3f7fa8','#4fb0b8','#7be8c8'][l];if(l<2)for(let q=0;q<h;q+=2)c.fillRect(x+(q>>3),y-q,Math.max(2,8-q/h*8|0),2);else{c.globalAlpha=.7;c.fillRect(x,y,2,2);c.globalAlpha=1}}}
  else{const N=[17,11,7][l],w0=[7,14,26][l];
   for(let i=0;i<N;i++){const x=(i+.2+R()*.6)*BW/N|0,w=w0*(.7+R()*.6);c.fillStyle=t.lay[l];for(let y=0;y<VH;y+=2){const e=Math.max(0,(y-VH+50)/10),v=w+e*e*.9+(R()<.12?2:0);c.fillRect((x-v/2|0)&~1,y,v|0,2)}
    for(let b=0;b<2;b++){const by=60+R()*90,s=R()<.5?-1:1;for(let q=0;q<30+l*10;q+=2)c.fillRect(x+s*q,by-q*.6&~1,4,3+l)}}
   c.fillStyle=t.leaf[l];const M=[30,24,18][l];for(let i=0;i<M;i++)blob(c,R()*BW,R()*34-12-l*4,16+R()*22+l*4,R);
   for(let i=0;i<M;i++)blob(c,R()*BW,VH+6-R()*12+(l?6:0),12+R()*18+l*5,R);
   if(l<2){c.fillStyle=l?t.lay[0]:t.sky[2];c.globalAlpha=.35;for(let i=0;i<90;i++)c.fillRect(R()*BW&~1,(R()<.6?R()*56:VH-R()*34)&~1,4,2);c.globalAlpha=1}}
  out.push(k)}
 return bgs[th]=out}

/* ---------- 지형: mask.json 의 점 하나하나가 땅이다 ---------- */
let mask=null;const bit=i=>mask[i>>3]>>(i&7)&1;const PLAT_ALL=[],WALLS=[];
const solid=(x,y)=>{x|=0;y=Math.floor(y);if(x<1||x>=PW-1||y>=PH||y<0)return true;if(bit(y*PW+x))return true;for(const w of WALLS)if(!w.open&&x>=w.x&&x<w.x+w.w&&y>=w.y&&y<w.y+w.h)return true;return false};
const live=q=>q.t==='c'?q.st<1||q.k<34:q.t==='l'?bellT[q.id]>0:true;
const platRef=(x,y0,y1)=>{for(const q of PLAT_ALL)if(y0<=q.y&&y1>=q.y&&x>=q.x-4&&x<=q.x+q.w+4&&live(q))return q;return null};
const settle=(x,y)=>{while(solid(x,y)&&y>0)y--;const y0=y;while(!solid(x,y)&&y<PH)y++;const q=PLAT_ALL.filter(q=>!q.t&&x>=q.x&&x<=q.x+q.w&&q.y>=y0&&q.y<y).sort((a,b)=>a.y-b.y)[0];return q?q.y:y};
let waterC=null;const BED={x:0,y:0},G_=t=>GIM.filter(g=>g.t===t),bellT={};
// 윈터 벨 골짜기 바닥의 벽 속. 굴은 숙여야 들어가지고, 들어가기 전에는 바위로 보인다
const HID={x:18616,y:1776,sx:25024,sy:2400,a:0,pw:0},hidR=[[34,8,190,128],[224,112,72,24],[6,112,28,24]];// hidR: 방, 들어가는 굴, 아래 동굴로 빠지는 굴
const inCave=()=>p.x>HID.x+14&&p.x<HID.x+290&&p.y>HID.y+7&&p.y<HID.y+140,inMaker=()=>p.x>=HID.sx&&p.x<HID.sx+480&&p.y>=HID.sy&&p.y<HID.sy+272;
const hidMap=(x,y)=>x>=HID.sx&&x<HID.sx+480&&y>=HID.sy&&y<HID.sy+272||!fl('mk:cave')&&x>=HID.x+8&&x<HID.x+290&&y>=HID.y&&y<HID.y+137;
const portalOn=()=>[won.has('five'),has('gemb'),has('gemc'),has('gemy'),has('gema'),has('photo')];
const hidL=[[HID.x+130,HID.y+90,0,0,96],[HID.x+60,HID.y+120,0,0,60],[HID.x+200,HID.y+120,0,0,60]];// 빛은 안에 들어갔을 때만 켜진다
function hidCarve(){const put=(x,y,w,h,v)=>{for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){const i=b*PW+a;v?mask[i>>3]|=1<<(i&7):mask[i>>3]&=~(1<<(i&7))}};for(const[x,y,w,h]of hidR)put(HID.x+x,HID.y+y,w,h,0);put(18904,1912,46,22,1);put(18950,1918,4,16,1);put(HID.sx+16,HID.sy+34,448,192,0);LIGHTS.push(...hidL)}
function hidWarp(x,y,f){HID.pw=1;[196,247,294,392].forEach((f,i)=>tone(f,1.6,'sine',.05,f*1.5,i*.09));tone(70,1.4,'sawtooth',.03,150);warp(x,y,f);p.safe=[18840,settle(18840,1300)];store()}
function hidStep(){const c=inCave(),m=inMaker();HID.a=clamp(HID.a+(c&&p.x<HID.x+289?.07:-.07),0,1);for(const l of hidL)l[2]=l[4]*HID.a;if(HID.pw>0)HID.pw=Math.max(0,HID.pw-.018);if(!c&&!m)return;p.safe=[18840,settle(18840,1300)];
 if(c&&p.x<HID.x+262&&!fl('mk:cave')){flagOn('mk:cave');mapI=null;store();[330,415,494].forEach((f,i)=>tone(f,1.6,'sine',.045,f,i*.2))}
 const n=portalOn(),ok=n.every(v=>v),dx=c?HID.x+130:HID.sx+60;
 if(!p.ground||p.cr||Math.abs(p.x-dx)>20){return}
 if(m||ok){talk=keyed('{up} 지옥문');if(take('up'))m?hidWarp(HID.x+130,HID.y+136,1):hidWarp(HID.sx+62,HID.sy+226,1)}else talk='지옥문'}
// 움직임을 멈추지 않고 머리 위에 뜨는 말풍선
const SAY={t:0,c:0};
function sayGo(){if(!SAY.t){SAY.c=0;$('say').textContent=NOATK;$('say').style.minWidth='0'}SAY.t=170}
function sayStep(){const e=$('say');if(!SAY.t)return;if(!inMaker()){SAY.t=0;e.hidden=true;return}
 if(SAY.c<NOATK.length){if(tick%2===0){SAY.c++;if(NOATK[SAY.c-1]!==' '&&SAY.c%2)sfx.talk();e.replaceChildren(NOATK.slice(0,SAY.c),el('i','',NOATK.slice(SAY.c)))}}else SAY.t--;
 e.hidden=!SAY.t;if(SAY.t)sayPlace()}
function sayPlace(){const S=$('stage'),k=S.clientWidth/VW,n=NPCS.find(n=>n.id==='maker'),e=$('say'),w=e.offsetWidth/2,x=(n.px-cam.x)*k,L=clamp(x,w+6,S.clientWidth-w-6);e.style.left=L+'px';e.style.top=(n.py-cam.y-54-n.up)*k+'px';e.style.setProperty('--t',clamp(50+(x-L)/w*50,8,92)+'%')}
function hidDraw(X,Y){const q=portalI,f=(tick>>2)%16;
 if(inMaker()){g.drawImage(studioI,X(HID.sx),Y(HID.sy));g.drawImage(q,f*32,0,32,48,X(HID.sx+44),Y(HID.sy+162),32,48)}
 else if(HID.a>0){const n=portalOn(),ok=n.every(v=>v),x=X(HID.x),y=Y(HID.y);g.globalAlpha=HID.a;g.drawImage(caveI,x,y);if(ok)g.drawImage(q,f*32,0,32,48,x+114,y+72,32,48);[21,17,18,19,20,16].forEach((k,i)=>{if(n[i])g.drawImage(icons,k*24,0,24,24,x+44+i*29,y+21,24,24)});g.globalAlpha=1}
 else return;if(!calm&&tick%9===0&&(inMaker()||portalOn().every(v=>v))){const bx=inMaker()?HID.sx+60:HID.x+130,by=inMaker()?HID.sy+186:HID.y+96;fx.push({x:bx+rnd(-18,18),y:by+rnd(-22,26),vx:rnd(-.5,.5),vy:rnd(-.4,.1),l:44,c:['#c884ff','#7428c8','#f0d0ff'][tick%3],up:1})}}
function loadMask(rows){mask=new Uint8Array(PW*PH/8+1|0);const fill=(a,b)=>{for(;a<b&&a&7;a++)mask[a>>3]|=1<<(a&7);const e=b&~7;if(a<e){mask.fill(255,a>>3,e>>3);a=e}for(;a<b;a++)mask[a>>3]|=1<<(a&7)};rows.forEach((r,y)=>{let x=0,v=1;for(const n of r){if(v)fill(y*PW+x,y*PW+x+n);x+=n;v^=1}if(v)fill(y*PW+x,(y+1)*PW)});hidCarve();
 PLAT_ALL.push(...PLATS.map(([x,y,w])=>({x,y,w})));for(const g of GIM){if('cml'.includes(g.t)){g.x0=g.x;g.y0=g.y;g.st=0;g.k=0;g.vx=g.vy=0;PLAT_ALL.push(g)}if('kg'.includes(g.t)){g.hp=3;WALLS.push(g)}if(g.t==='f')bellT[g.id]=0;if(g.t==='i'){g.st=0;g.k=0;g.fl=g.y+2;while(!solid(g.x,g.fl)&&g.fl<PH-8)g.fl++;const s=SNOW.find(s=>g.x>s[0]&&g.x<s[0]+s[2]&&g.fl>s[1]);if(s)g.fl=s[1]+4;g.ft=Math.sqrt(Math.max(0,g.fl-g.y-g.l)*2/.3)}g.th=zoneAt(g.x/T,g.y/T-1)?.theme}
 for(const w of WALLS)if(w.t==='g'&&w.item==='bell'){const c=mk(bigroot.width,bigroot.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bigroot,0,0);const d=x.getImageData(0,0,c.width,c.height);w.rx=w.x+w.w/2-c.width/2|0;w.ry=w.y+w.h/2-c.height/2|0;for(let b=0;b<c.height;b++)for(let a=0;a<c.width;a++)if(bit((w.ry+b)*PW+w.rx+a)&&bit((w.ry+b-3)*PW+w.rx+a)&&bit((w.ry+b+3)*PW+w.rx+a))d.data[(b*c.width+a)*4+3]=0;x.putImageData(d,0,0);w.cv=c}
 for(const L of[ITEMS.filter(i=>!i.npc),BENCHES,SIGNS,TRACES,NPCS])for(const o of L){o.px=o.x*T;o.py=settle(o.px,o.y*T)}
 for(const i of ITEMS)if(i.npc)i.px=i.py=-9999;else{const q=PLAT_ALL.find(q=>q.t&&i.px>=q.x&&i.px<=q.x+q.w&&q.y>=i.y*T-8&&q.y<i.py);if(q)i.py=q.y}
 {const[a,b,w]=WATER[0],x0=a*T|0,y0=w*T|0,W=(b-a)*T|0,H=72;waterC=mk0(W,H);const c=waterC.getContext('2d'),d=c.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!bit((y0+y)*PW+x0+x)){const k=(y*W+x)*4;d.data.set(y<1?[190,250,240,235]:y<3?[96,206,214,170]:[26,104,150,104+y*.5],k)}c.putImageData(d,0,0)}
 START.px=START.x*T;START.py=settle(START.px,START.y*T);BED.x=START.px;BED.y=START.py-BED_H;PLAT_ALL.push({x:BED.x-44,y:BED.y,w:88});LIGHTS.push([BED.x,BED.y-6,56,1]);BEDP=PLAT_ALL[PLAT_ALL.length-1]}
let BEDP=null;const inWater=(x,y)=>x>WATER[0][0]*T&&x<WATER[0][1]*T&&y>WATER[0][2]*T&&y<WATER[0][2]*T+80;
/* ---------- 기믹 ---------- */
const flag=g=>g.t+g.x+'_'+g.y;
function resetWalls(){for(const w of WALLS){w.open=save.flags.includes(flag(w));w.hp=3;w.hit=0}for(const g of G_('c')){g.st=0;g.k=0}for(const k in bellT)bellT[k]=0}
const pulse=g=>{const t=(tick+g.off)%150;return t<62?0:t<82?-1:t<88?(t-82)/6:t<140?1:(150-t)/10};// -1 은 솟기 직전의 떨림
function gimmicks(){
 for(const g of GIM){
  if(g.t==='m'){const a=tick/g.T*6.2832,x=g.x0+Math.sin(a)*g.dx,y=Math.round(g.y0-Math.cos(a)*g.dy),dx=x-g.x,dy=y-g.y;g.x=x;g.y=y;if(p.on===g&&p.ground){if(!hits(p,p.x+dx,p.y+dy)){p.x+=dx;p.y=g.y}}}
  else if(g.t==='c'){if(g.st===0){if(p.on===g&&p.ground){g.st=1;g.k=0;sfx.crack()}}else{g.k++;if(g.k===34){sfx.crack();burst(g.x+g.w/2,g.y+4,10,['#a8854e','#6d5432'],1.2)}if(g.k>150){g.st=0;g.k=0}}}
  else if(g.t==='b'){if(g.sq>0)g.sq--;if(p.vy>0&&!p.dead&&Math.abs(p.x-g.x)<18&&p.y>g.y-16&&p.y<g.y+4){p.y=g.y-16;p.vy=-g.v;p.pogo=1;p.ground=false;p.on=null;p.coy=0;p.air=AIR();p.dashes=1;p.dash=0;g.sq=14;sfx.bounce();burst(g.x,g.y-14,8,['#f078a0','#ffe2e8'],1.6)}}
  else if(g.t==='w'){if(p.x>g.x-2&&p.x<g.x+g.w+2&&p.y>g.y&&p.y<g.y+g.h+26&&!p.dead&&p.dash<=0){p.vy=Math.max(p.vy-.62,-3.3);p.pogo=1;if(p.ground&&p.vy<-.3){p.ground=false;p.on=null}}if(!calm&&tick%7===0&&Math.abs(g.x-p.x)<400)fx.push({x:g.x+rnd(0,g.w),y:g.y+rnd(20,g.h),vx:0,vy:-2.6,l:30,c:'#ffe27a',up:1})}
  else if(g.t==='t'){if(pulse(g)===1&&p.x>g.x-3&&p.x<g.x+g.w+3&&p.y>g.y-14&&p.y<g.y+10&&!p.dead&&!(p.inv>0))hurt(Math.sign(p.x-g.x-g.w/2)||1)}
  else if(g.t==='g'&&!g.open){if(Math.abs(p.x-g.x-g.w/2)<46&&p.y>g.y&&p.y<g.y+g.h+8&&count(g.item)>=g.need){for(const h of WALLS)if(h.t==='g'&&h.item===g.item&&!h.open){h.open=true;h.fd=90;save.flags.push(flag(h))}store();sfx.gate();shake=calm?0:14;for(let i=0;i<6;i++)burst(g.x+g.w/2,g.y+g.h*i/6,8,['#6ea868','#b8f4a0'],1.8);banner('문이 열렸다')}}
 }
 icicles();
 for(const k in bellT)if(bellT[k]>0){bellT[k]--;if(bellT[k]<100&&bellT[k]>0&&bellT[k]%25===0)tone(1175,.06,'sine',.03)}}
// 고드름: 밑으로 다가오면 흔들리다가 떨어지고, 한참 뒤에 다시 자란다
const ICS=GIM.filter(g=>g.t==='i'),BGL=GIM.find(g=>g.t==='q');
function icicles(){for(const g of ICS){if(Math.abs(g.x-p.x)>520)continue;const dx=p.x-g.x,ax=Math.abs(dx);
  if(g.st===0){const near=ax<20||dx*p.vx<0&&ax<20+Math.abs(p.vx)*(12+g.ft*.4);if(near&&p.y>g.y+10&&p.y<g.fl+30&&!p.dead&&!p.eq){g.st=1;g.k=0;if(ax<300)tone(2100+Math.random()*500,.1,'triangle',.03,1500)}}
  else if(g.st===1){if(++g.k>=32){g.st=2;g.yy=g.y;g.vy=.6}else if(g.k%6===0&&!calm)fx.push({x:g.x+rnd(-4,4),y:g.y+2,vx:0,vy:.8,l:26,c:'#dff4ff'})}
  else if(g.st===2){g.vy=Math.min(7,g.vy+.3);g.yy+=g.vy;const tip=g.yy+g.l;if(ax<11&&tip>p.y-p.h&&g.yy<p.y-4&&!p.dead&&p.inv<=0){hurt(Math.sign(dx)||1);g.st=3}else if(tip>=g.fl)g.st=3;if(g.st===3){g.k=0;burst(g.x,Math.min(g.fl,tip)-4,calm?4:12,['#d8f8ff','#8ad6ee','#4fa3cc'],2);if(ax<360){tone(1500,.12,'triangle',.035,500);tone(2600,.08,'sine',.02,1400,.03)}}}
  else if(++g.k>420){if(ax>90||g.k>900){g.st=0;g.k=0;g.gr=40}}
  if(g.gr>0)g.gr--}}
/* ---------- 버섯 미로 ----------
 같은 모양의 방에 길이 여덟 갈래. 회중시계의 시침이 가리키는 쪽으로 여덟 번 나아가면 빠져나간다. 틀리면 입구로 돌아온다 */
const MZ={x:1800*T,y:92*T,n:0,d:0,f:0,len:8},inMaze=()=>Math.abs(p.x-MZ.x)<41*T&&Math.abs(p.y-MZ.y)<41*T;
const mzNext=()=>{let d;do d=Math.random()*8|0;while(d===MZ.d);MZ.d=d};
function warp(x,y,f){Object.assign(p,{x,y,vx:0,vy:0,on:null,dash:0,atk:0,hurt:0,pogo:0,ground:true,safe:[x,y]});if(f)p.face=f;fx=[];fade=1;follow(1);const z=zoneAt(x/T,(y-12)/T);if(z)enter(z)}
function mazeExit(){const a=(p.x-MZ.x)/T,b=(p.y-MZ.y)/T;if(b<-30.4)return 0;if(b>31)return 4;if(Math.abs(a)<33)return-1;return a>0?(b<-10?1:b>10?3:2):b<-10?7:b>10?5:6}
function maze(){const x=p.x/T,hi=p.y<60*T;if(p.dead)return false;
 if(hi&&x>1737&&x<1746){MZ.n=0;MZ.f=0;mzNext();warp(MZ.x,MZ.y+3*T);sfx.gate?.();return true}
 if(hi&&x>1850&&x<1866){warp(1731*T,settle(1731*T,44*T),-1);return true}
 if(!inMaze())return false;const d=mazeExit();if(d<0)return false;
 if(d===MZ.d){if(++MZ.n>=MZ.len){MZ.n=0;MZ.f=0;flagOn('maze');warp(1871*T,settle(1871*T,44*T),1);store();[523,659,784,1047].forEach((f,i)=>tone(f,1.4,'sine',.05,f,i*.12));return true}
  mzNext();warp(MZ.x,MZ.y+3*T);[587,880].forEach((f,i)=>tone(f,.9,'sine',.05,f,i*.1))}
 else{MZ.n=0;MZ.f=0;warp(1731*T,settle(1731*T,44*T),-1);banner('처음으로 돌아왔다');tone(196,.8,'triangle',.06,120)}return true}
// 안개. 나아갈수록 짙어지고, 마지막에는 햇빛을 머금은 리본 둘레만 보인다
let fogC=null,fogB=null;
function fogDraw(X,Y){const f=MZ.f;if(f<.01)return;if(!fogC){fogC=mk(VW,VH);fogB=mk(160,160);const b=fogB.getContext('2d'),G=b.createRadialGradient(80,80,4,80,80,80);G.addColorStop(0,'rgba(244,238,255,.5)');G.addColorStop(1,'rgba(244,238,255,0)');b.fillStyle=G;b.fillRect(0,0,160,160)}
 const c=fogC.getContext('2d'),x=X(p.x),y=Y(p.y)-20,R=30+190*(1-f)**1.3,a=Math.min(1,f**.75*1.02);c.globalCompositeOperation='source-over';c.clearRect(0,0,VW,VH);c.fillStyle=`rgba(188,178,214,${a})`;c.fillRect(0,0,VW,VH);
 const t=calm?0:tick;for(let i=0;i<14;i++){const u=((i*97+t*(.12+i%4*.07)-cam.x*.6)%640+640)%640-160,v=(i*61%VH)+Math.sin(t*.006+i)*18-80,k=170+i%3*60;c.globalAlpha=a*.8;c.drawImage(fogB,u,v,k,k*.8)}c.globalAlpha=1;
 c.globalCompositeOperation='destination-out';const G=c.createRadialGradient(x,y,R*.35,x,y,R);G.addColorStop(0,'rgba(0,0,0,1)');G.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=G;c.fillRect(x-R,y-R,R*2,R*2);g.drawImage(fogC,0,0);
 const s=26+Math.sin(tick*.05)*3,A=g.createRadialGradient(x-6*p.face,y-10,1,x-6*p.face,y-10,s);A.addColorStop(0,'rgba(255,214,120,.55)');A.addColorStop(1,'rgba(255,190,90,0)');g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,.3+f);g.fillStyle=A;g.fillRect(x-60,y-60,120,120);g.globalCompositeOperation='source-over';g.globalAlpha=1}
const snowAt=()=>SNOW.find(s=>p.x>s[0]-1&&p.x<s[0]+s[2]+1&&p.y>s[1]&&p.y<s[1]+s[3]+10);
const GRN=ITEMS.filter(i=>i.type==='grain');
function reap(i){save.got.push(i.id);sfx.bell();[659,784,988].forEach((f,k)=>tone(f,.6,'sine',.04,f,k*.07));for(let k=0;k<(calm?8:26);k++)fx.push({x:i.px+rnd(-10,10),y:i.py-rnd(4,38),vx:rnd(-1.4,1.4),vy:rnd(-1.8,-.2),l:rnd(26,50),c:['#e8fbff','#bfe6f2','#8cc3da'][k%3],up:1});if(allOf('grain'))banner('은빛 밀을 모두 거뒀다');store()}
function strike(){const A=p.dirA,x=A==='f'?p.x+p.face*24:p.x,y=A==='u'?p.y-48:A==='d'?p.y+6:p.y-20,near=(X,Y,w,h)=>Math.abs(x-X)<w/2+20&&Math.abs(y-Y)<h/2+18;for(const i of GRN)if(!has(i.id)&&(near(i.px,i.py-18,20,30)||Math.abs(i.px-p.x)<24&&Math.abs(i.py-p.y)<26))reap(i);
 for(const w of WALLS)if(w.t==='k'&&!w.open&&!p.hitS.has(w)&&near(w.x+w.w/2,w.y+w.h/2,w.w,w.h)){p.hitS.add(w);if(w.s&&p.x<w.x+w.w/2){w.hit=6;sfx.hit();burst(w.x,y,5,['#d8f8ff','#8ad6ee']);continue}w.hit=8;stop=3;shake=calm?0:5;sfx.hit();burst(w.x+w.w/2,y,8,['#7f9c98','#33504c']);if(--w.hp<=0){w.open=true;save.flags.push(flag(w));store();sfx.boom();for(let i=0;i<6;i++)burst(w.x+w.w/2,w.y+w.h*i/6,8,['#7f9c98','#33504c'],2.4)}}
 if(BGL&&!p.hitS.has(BGL)&&near(BGL.x,BGL.y+52,58,72)){p.hitS.add(BGL);BGL.sw=160;stop=4;shake=calm?0:6;[98,147,196,247,392].forEach((f,i)=>tone(f,5.5-i*.7,i<2?'triangle':'sine',[.09,.06,.05,.03,.025][i],f*.995,i*.012));for(let i=0;i<(calm?10:40);i++)fx.push({x:BGL.x+rnd(-60,60),y:BGL.y+rnd(-4,20),vx:rnd(-.6,.6),vy:rnd(.2,1.4),l:rnd(50,110),c:i%3?'#f4fbff':'#a9c4e2',up:1});if(!fl('wbell')){save.flags.push('wbell');store();banner('겨울 종이 울렸다')}}
 for(const f of GIM)if(f.t==='f'&&!p.hitS.has(f)&&near(f.x,f.y-20,16,34)){p.hitS.add(f);bellT[f.id]=f.dur;f.sw=30;stop=2;sfx.chime();burst(f.x,f.y-22,14,['#ffec96','#fff'],1.8)}}

/* ---------- 벽에 새긴 빛나는 글씨 ---------- */
const DD={cat:[[0,9,0,1,4,5,9,5,13,1,13,9,7,13,0,9],[4,8,5,8],[9,8,10,8]],hop:[[0,13,6,2,12,13],[3,5,6,1,9,5]],down:[[6,0,6,12],[1,8,6,13,11,8]],star:[[6,0,6,12],[0,6,12,6],[2,2,10,10],[10,2,2,10]],seed:[[6,0,11,6,6,13,1,6,6,0],[6,4,6,9]]};
function carve(){for(const s of SIGNS)if(s.wall){const L=keyed(s.t).split('\n'),R=seeded(s.x*97|0),c=mk(260,L.length*17+14),x=c.getContext('2d',{willReadFrequently:true});x.font='11px Galmuri11,"Malgun Gothic",sans-serif';x.textBaseline='top';x.fillStyle='#fff';let W=0;
  L.forEach((t,i)=>{let u=24+i*5;for(const ch of t){x.fillText(ch,u|0,6+i*17+(R()*3|0)-1);u+=x.measureText(ch).width+(ch===' '?0:.6)}W=Math.max(W,u)});
  x.strokeStyle='#fff';x.lineWidth=1.2;for(const q of DD[s.dd]||[]){x.beginPath();for(let i=0;i<q.length;i+=2)x.lineTo(q[i]+4.5,q[i+1]+5.5);x.stroke()}
  const w=Math.min(260,Math.ceil(W)+8),h=c.height,d=x.getImageData(0,0,w,h),on=(a,b)=>a>=0&&b>=0&&a<w&&b<h&&d.data[(b*w+a)*4+3]>105,o=mk(w,h),y=o.getContext('2d'),e=y.createImageData(w,h);
  for(let b=0;b<h;b++)for(let a=0;a<w;a++){const k=(b*w+a)*4;if(on(a,b))e.data.set([226,255,240,255],k);else if(on(a-1,b)||on(a+1,b)||on(a,b-1)||on(a,b+1))e.data.set([54,196,178,150],k);else if(on(a-1,b-1)||on(a+1,b+1)||on(a-2,b)||on(a+2,b)||on(a,b+2)||on(a,b-2))e.data.set([30,130,130,80],k)}
  y.putImageData(e,0,0);s.cv=o}}

/* ---------- 상태 ---------- */
const inZ=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h,zoneAt=(x,y)=>ROOMS.find(r=>inZ(r,x,y));
const p={x:0,y:0,vx:0,vy:0,face:1,hp:5,w:12,h:36};// x,y = 발밑 가운데
const MURAL=[1000,1349];// 벽화 (mural.png, 214x112)
let muralC=null,lookY=0,room=null,sky='forest',skyOld='forest',skyT=1,dim=0,cam={x:0,y:0},fx=[],tick=0,stop=0,shake=0,fade=0,sit=false,talk='',talkN='',talkC='';
const flies=Array.from({length:26},()=>({x:rnd(0,VW),y:rnd(0,VH),a:rnd(0,6),s:rnd(.2,.6)}));
function enter(r){if(r===room)return;const same=room&&room.id===r.id;room=r;if(!save.seen.includes(r.id))save.seen.push(r.id);if(mode!=='intro'&&!same)banner(r.name);if(!CAVY(r.theme)&&r.theme!==sky){skyOld=sky;sky=r.theme;skyT=0}}
function respawn(){wis.on=false;wis.e=0;resetWalls();const b=BENCHES.find(b=>b.id===save.bench),x=b?b.px:START.px,y=b?b.py:START.py;Object.assign(p,{x,y,vx:0,vy:0,hp:save.max,inv:0,dash:0,cd:0,atk:0,ground:true,coy:0,air:1,dashes:1,hurt:0,face:1,dead:0,on:null,h:36,cr:0,wl:null,wg:0,ws:0,lock:0,look:0,idle:0,nap:-1,eq:null,wet:false,snow:0,skid:false,safe:[x,y]});for(const g of ICS){g.st=0;g.k=0}dress();sit=!!b;letGo();room=null;fx=[];fade=1;enter(zoneAt(x/T,(y-12)/T)||ROOMS[0]);dim=CAVY(room.theme)?1:0;skyT=1;follow(1)}
function follow(k){if(inMaker()){cam.x=HID.sx;cam.y=HID.sy;return}const tx=clamp(p.x-VW/2+p.face*24,0,PW-VW),ty=clamp(p.y-VH*.6-lookY,0,PH-VH);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k}
// 몸통은 네모, 발끝은 둥글게: 비탈에서 발이 뜨지 않는다
const hits=(o,x,y)=>{const w=o.w/2,e=y-.01;if(solid(x-1,e)||solid(x+1,e)||solid(x-w+2,e-3)||solid(x+w-2,e-3))return true;for(let d=7;d<o.h;d+=6)if(solid(x-w,e-d)||solid(x+w-.01,e-d))return true;return solid(x-w,e-o.h+1)||solid(x+w-.01,e-o.h+1)||solid(x,e-o.h+1)};
// 발밑 7px 양옆을 재어, 한쪽은 벽이고 한쪽은 낭떠러지면 벽면이다
const drop_=(x,y)=>{if(solid(x,y-1)){for(let k=1;k<=13;k++)if(!solid(x,y-1-k))return-k;return-14}for(let k=0;k<=13;k++)if(solid(x,y+k))return k;return 14};
const steep=(x,y)=>{const a=drop_(x-7,y),b=drop_(x+7,y);return a<=-11&&b>=11?1:b<=-11&&a>=11?-1:0};
function move(o,drop){const was=o.ground;let hx=false;o.ground=false;
 let n=Math.ceil(Math.abs(o.vx));for(let i=0;i<n;i++){const s=o.vx/n;if(!hits(o,o.x+s,o.y)){o.x+=s;continue}let up=0;for(let k=1;k<=(was?3:1);k++)if(!hits(o,o.x+s,o.y-k)){up=k;break}if(!up){hx=true;break}o.x+=s;o.y-=up}
 if(was&&o.vy>=0&&!drop&&!hits(o,o.x,o.y+1)&&!platRef(o.x,o.y-.01,o.y+1))for(let k=2;k<=6;k++)if(hits(o,o.x,o.y+k)){o.y=Math.floor(o.y)+k-1;break}
 n=Math.ceil(Math.abs(o.vy));for(let i=0;i<n;i++){const s=o.vy/n,ny=o.y+s;if(hits(o,o.x,ny)){if(s>0){o.ground=true;o.on=null;o.onPlat=false;o.y=Math.floor(ny-.01);for(let n_=0;n_<40&&hits(o,o.x,o.y);n_++)o.y--}o.vy=0;break}
  if(s>0&&!drop){const q=platRef(o.x,o.y-.001,ny);if(q){o.y=q.y;o.vy=0;o.ground=true;o.onPlat=true;o.on=q;break}}
  o.y=ny;o.onPlat=false;o.on=null}
 if(o.ground&&!o.onPlat){const d=steep(o.x,o.y);if(d){o.ground=false;o.coy=0;o.slide=d;o.vy=Math.max(o.vy,1.4);for(let i=0;i<3;i++)if(!hits(o,o.x+d,o.y))o.x+=d;else if(!hits(o,o.x+d,o.y+1)){o.x+=d;o.y++}else break}}
 return hx}
const burst=(x,y,n,c,s=2)=>{for(let i=0;i<(calm?n/3:n);i++)fx.push({x,y,vx:rnd(-s,s),vy:rnd(-s,s*.5),l:rnd(14,30),c:Array.isArray(c)?c[i%c.length]:c})};
const AIR=()=>fl('j3')?2:1;// 공중에서 더 뛸 수 있는 횟수
const inThorn=(x,y,m=0)=>THORNS.some(t=>x>t[0]-m&&x<t[0]+t[2]+m&&y>t[1]-(t[2]>150?10:1)-m&&y<t[1]+40);
const leaf=()=>room.theme==='cave'?'#5fd8bc':TH[room.theme].g2;
function hurt(dir,th){if(window.DEV?.god)return;if(p.dead||(p.inv>0&&!th))return;p.hp--;p.inv=80;p.hurt=14;p.dash=0;p.atk=0;sit=false;stop=7;shake=calm?0:8;sfx.hurt();burst(p.x,p.y-20,14,['#c3281c','#fff']);
 if(p.hp<=0){p.dead=1;p.vx=0;return}
 if(th){p.x=p.safe[0];p.y=p.safe[1];p.vx=p.vy=0;fade=1;follow(1)}else{p.vx=dir*2.6;p.vy=-3.2}}

// 담쟁이 벽: 잠깐 매달리고, 벽을 차고 뛴다
const CLING=42,VN=GIM.filter(g=>g.t==='v');
const vine=s=>{const X=p.x+s*(p.w/2+1.5);return solid(X,p.y-8)&&solid(X,p.y-28)&&VN.some(v=>v.d===-s&&Math.abs(v.x+16-(p.x+s*6))<6&&p.y-14>v.y-8&&p.y-22<v.y+v.h+8)};
function player(){
 if(window.DEV?.fly&&!p.eq&&!sit&&!p.dead){const v=held.dash?9:4.5;p.x=clamp(p.x+((held.right?1:0)-(held.left?1:0))*v,20,PW-20);p.y=clamp(p.y+((held.down?1:0)-(held.up?1:0))*v,60,PH-10);p.vx=p.vy=0;p.ground=false;p.wl=null;p.h=36;if(held.right||held.left)p.face=held.right?1:-1;talk='';const r=zoneAt(p.x/T,(p.y-12)/T);if(r)enter(r);const c=cell(p.x,p.y-20);for(const d of[0,-1,1,-VC,VC])if(!inMaze()&&!save.vis.includes(c+d))save.vis.push(c+d);return}
 for(const k in buf)if(buf[k]>0)buf[k]--;
 if(p.dead){if(++p.dead>70)respawn();return}
 if(p.inv>0)p.inv--;if(p.cd>0)p.cd--;if(p.atk>0)p.atk--;
 if(p.eq){equipStep();return}
 if(sit){if(held.left||held.right||buf.jump||buf.atk)sit=false;else{if(take('up')&&save.rest.length>1)openTravel();return}}
 const dir=(held.right?1:0)-(held.left?1:0);
 // 물속
 const wet=inWater(p.x,p.y-14);if(wet!==p.wet){p.wet=wet;if(wet||p.vy<-1){const sy=WATER[0][2]*T;sfx.splash();for(let i=0;i<(calm?6:18);i++)fx.push({x:p.x+rnd(-9,9),y:sy,vx:rnd(-1.3,1.3),vy:rnd(-3.2,-1),l:rnd(18,34),c:i%3?'#8fe0f0':'#e8ffff'})}}
 if(wet&&tick%34===0)fx.push({x:p.x+p.face*6,y:p.y-26,vx:rnd(-.1,.1),vy:-.6,l:40,c:'#d8fbff',up:1});
 const sn=!p.dead&&snowAt(),dep=sn?p.y-sn[1]:0,icy=p.ground&&!p.onPlat&&ICE.some(q=>p.x>q[0]&&p.x<q[0]+q[2]&&Math.abs(p.y-q[1])<26);p.skid=icy&&!dir;
 if(sn&&!p.snow){sfx.land?.();burst(p.x,sn[1],8,['#fff','#c9d9ea'],1.4)}p.snow=dep;if(sn){p.coy=6;p.air=AIR();p.dashes=1;if(dep>46){p.snow=0;burst(p.x,sn[1],18,['#fff','#c9d9ea'],2);hurt(0,true);return}}
 if(icy&&!calm&&Math.abs(p.vx)>1&&(p.skid||dir*p.vx<0)&&tick%3===0)fx.push({x:p.x-Math.sign(p.vx)*4,y:p.y-1,vx:-p.vx*.2,vy:-.5,l:16,c:'#d8f8ff'});
 const mv=wet?.55:sn?.6:icy?1.22:1,gr=wet?.13:GRAV,mf=wet?1.6:FALL,jp=wet?.55:sn?1-dep*.007:1;
 // 앉기: 머리 위가 막혀 있으면 일어서지 못한다
 p.h=36;const room_=!hits(p,p.x,p.y);const was0=p.cr;p.cr=(held.down&&p.ground&&p.dash<=0&&p.hurt<=0)||((p.cr||!room_)&&!room_)?1:0;if(p.cr)p.h=22;
 p.look=held.up&&p.ground&&!dir&&!p.cr&&p.nap<0&&p.atk<=0?p.look+1:0;lookY+=((p.look>26?74:0)-lookY)*.07;
 // 잎사귀 침대에서 가만히 30초
 if(p.on===BEDP&&p.ground&&!dir&&!held.jump&&!held.atk&&!held.dash&&!held.down){if(++p.idle===1800){p.nap=0;tone(392,1.4,'sine',.04);tone(294,1.8,'sine',.04,294,.3)}if(p.nap>=0&&take('up')){if(++p.nap>=NAP.length){p.nap=-1;p.idle=0;startSleep();return}tone(330-p.nap*30,.9,'sine',.05)}}else{p.idle=0;p.nap=-1}
 if(p.lock>0)p.lock--;if(p.wg>0)p.wg--;
 if(!p.ground&&dir&&!wet&&p.lock<=0&&p.hurt<=0&&p.vy>-1.4&&!p.cr&&vine(dir)){if(!p.wl){p.wl={s:dir,t:0};p.air=AIR();p.dashes=1;p.dash=0;p.atk=0;sfx.grab();burst(p.x+dir*7,p.y-22,5,['#e2563a','#ffd08a'],1)}p.wl.t++;p.face=dir;p.ws=dir;p.wg=7;if(p.wl.t===CLING)burst(p.x+dir*7,p.y-14,4,['#c4301f'],1)}else p.wl=null;
 if(p.hurt>0){p.hurt--;p.vy+=gr}
 else if((p.wl||p.wg>0)&&!p.ground&&buf.jump>0){buf.jump=0;p.vy=-6.1*EZ;p.vx=-p.ws*2.9;p.lock=10;p.wg=0;p.wl=null;p.face=-p.ws;p.pogo=1;p.coy=0;sfx.kick();burst(p.x+p.ws*7,p.y-10,8,['#e2563a','#fff'],1.6)}
 else if(p.wl){p.vx=p.wl.s*.4;p.vy=p.wl.t<CLING?.1:Math.min(2.3,p.vy+.12);if(p.wl.t>=CLING&&tick%5===0)fx.push({x:p.x+p.ws*7,y:p.y-24,vx:-p.ws*.4,vy:-.3,l:16,c:'#e2563a'})}
 else if(p.dash>0){p.dash--;p.vx=p.face*DASH*(wet?.6:1);p.vy=0;if(p.dash%2==0)fx.push({ghost:1,x:p.x,y:p.y,f:p.face,l:14});if(!p.dash)p.vx=p.face*RUN}
 else{
  if(p.lock<=0)p.vx+=(dir*RUN*EZ*mv*(p.cr?.48:1)-p.vx)*(p.ground?icy?.026:.35:.22)*(wet?.5:1);if(Math.abs(p.vx)<.05)p.vx=0;if(dir&&!p.atk&&p.lock<=0)p.face=dir;
  p.vy=Math.min(Math.max(mf,p.vy-.4),p.vy+gr*(!held.jump&&p.vy<-1.5&&!p.pogo?2.4:1));if(p.vy>=0)p.pogo=0;
  if(p.ground&&p.onPlat&&held.down&&buf.jump){buf.jump=0;p.drop=8}
  else if(p.coy>0&&room_&&take('jump')){p.cr=0;p.h=36;p.vy=-JUMP*EZ*jp;p.coy=0;p.ground=false;sfx.jump();burst(p.x,p.y,5,leaf(),1)}
  else if(!p.ground&&p.coy<=0&&(has('jump')||fl('j3'))&&p.air&&take('jump')){const j3=fl('j3')&&p.air<2;p.air--;p.vy=-JUMP2*EZ*jp;sfx.jump2();for(let i=0;i<12;i++)fx.push({x:p.x+Math.cos(i*.52)*12,y:p.y+Math.sin(i*.52)*4,vx:Math.cos(i*.52),vy:.3,l:20,c:j3?'#ff4a3c':'#f3c53c'})}
  if(!p.cr&&has('dash')&&p.cd<=0&&p.dashes&&take('dash')){if(dir)p.face=dir;p.dash=DASHT;p.dashes=0;p.cd=26;sfx.dash()}
  if(inMaker()&&take('atk'))sayGo();
  if(!p.cr&&p.atk<=0&&take('atk')){p.atk=18;p.dirA=held.up?'u':held.down&&!p.ground?'d':'f';p.struck=false;p.hitS=new Set;sfx.slash()}
 }
 if(sn&&p.vy>=0&&p.dash<=0){p.vy=.36;if(tick%16===0)fx.push({x:p.x+rnd(-9,9),y:sn[1],vx:rnd(-.3,.3),vy:-.6,l:18,c:'#fff'})}
 if(p.drop>0)p.drop--;const was=p.ground,vy=p.vy;move(p,p.drop>0);
 if(p.ground){p.coy=6;p.air=AIR();p.dashes=1;if(!was&&vy>4)burst(p.x,p.y,6,leaf(),1);
  if(!p.onPlat&&!SNOW.some(q=>p.x>q[0]-6&&p.x<q[0]+q[2]+6&&Math.abs(p.y-q[1])<80)&&!inThorn(p.x,p.y,44)&&[-20,20].every(d=>{for(let k=-20;k<22;k++)if(solid(p.x+d,p.y+k))return true;return false}))p.safe=[p.x,p.y]}
 else if(p.coy>0)p.coy--;
 if(inThorn(p.x,p.y)){hurt(0,true);return}
 if(p.atk>6&&p.atk<16)strike();
 if(p.atk>6&&p.atk<16&&p.dirA==='d'&&!p.struck&&inThorn(p.x,p.y+14)){p.struck=true;p.vy=-5;p.pogo=1;p.air=AIR();p.dashes=1;sfx.hit();pogoN++}
 if(p.ground)pogoN=0;
 for(const i of ITEMS)if(i.type!=='grain'&&!has(i.id)&&Math.abs(i.px-p.x)<16&&p.y>i.py-26&&p.y-p.h<i.py){save.got.push(i.id);burst(i.px,i.py-12,20,['#f3c53c','#fff']);
  if(i.type==='heart')sfx.relic();else if(i.type!=='orn'&&i.type!=='key')sfx.bell();
  if(i.type==='heart'){save.max++;p.hp=save.max;banner('최대 체력 증가!')}
  if(i.type==='orn'||i.type==='key'){store();p.eq={v:INV.find(v=>v.id===i.id),t:0,x:i.px,y:i.py-16};p.vx=0;p.dash=0;p.atk=0;letGo();return}
  store()}
 talk=p.nap>=0?keyed(NAP[p.nap]):'';talkN='';talkC='';if(p.nap>=0)return;
 for(const s of SIGNS)if(!s.wall&&Math.abs(s.px-p.x)<s.w&&Math.abs(s.py-p.y)<34){talk=keyed(s.t);talkC=s.c||''}
 for(const s of TRACES)if(Math.abs(s.px-p.x)<s.w&&Math.abs(s.py-p.y)<44){talk=s.t;talkN=s.n;if(!save.mem.includes(s.id)&&p.ground){save.mem.push(s.id);store();[523,659,880].forEach((f,i)=>tone(f,.9,'sine',.04,f,i*.16));burst(p.x,p.y-24,10,['#ff9a86','#ffd9a0'],1.2)}}
 for(const i of GRN)if(!has(i.id)&&Math.abs(i.px-p.x)<30&&Math.abs(i.py-p.y)<26)talk=keyed('{atk} 은빛 밀을 거둔다');
 for(const n of NPCS)if(Math.abs(n.px-p.x)<52&&Math.abs(n.py-p.y)<20&&p.ground){talk=keyed('{up} 말을 건다');if(take('up')){dlgOpen(n);return}}
 hidStep();if(mode!=='play')return;
 for(const b of BENCHES)if(Math.abs(b.px-p.x)<18&&Math.abs(b.py-p.y)<8&&p.ground){if(!talkN||held.up)talk=keyed('{up} 휴식 (체력 회복과 저장)');if(take('up')){sit=true;p.vx=0;p.hp=save.max;save.bench=b.id;if(!save.rest.includes(b.id))save.rest.push(b.id);storeRest();wis.on=song?.k==='song2'&&!song.wait&&NPCS.some(n=>Math.abs(n.px-p.x)<200&&Math.abs(n.py-p.y)<40);if(wis.on){p.face=1;wis.k='wis'}sfx.bell();burst(p.x,p.y-20,16,wis.on?['#d8b4f6','#fbeaff']:['#f3c53c','#8fd152']);banner('여정을 보관했다')}}
 const r=zoneAt(p.x/T,(p.y-12)/T);if(r)enter(r);
 const c=cell(p.x,p.y-20);for(const d of[0,-1,1,-VC,VC,-2,2,-VC-1,-VC+1,VC-1,VC+1])if(!inMaze()&&!inMaker()&&!save.vis.includes(c+d))save.vis.push(c+d);
 if(maze())return;
 if(p.x>2092*T){p.x=2092*T;p.vx=0}
}
/* 장신구 장착: 떠올랐다가 몸으로 내려앉고, 빛과 함께 모습이 바뀐다 */
const SPOT={jump:[-22,-18],dash:[-6,-32],pin1:[0,-38],pin2:[9,-36],cheese:[6,-20],heart:[5,-16],cardi:[-1,-16],garter:[0,-9],orgel:[12,-20],watch:[11,-19],photo:[11,-20],gemb:[12,-20],gemc:[12,-20],gemy:[12,-20],gema:[12,-20],letter:[12,-20]};
function equipStep(){const e=p.eq;e.t++;p.h=36;p.vx=0;p.vy=Math.min(FALL,p.vy+GRAV);move(p);p.cr=0;
 if(e.t===2)tone(523,.7,'sine',.05,1046);
 if(e.t<72&&e.t%4===0&&!calm)fx.push({x:p.x+rnd(-26,26),y:p.y-rnd(0,56),vx:0,vy:-.5,l:26,c:'#ffe9a0',up:1});
 if(e.t===72){wear(heroC,has);sfx.wear();for(let i=0;i<(calm?8:28);i++){const a=i/28*6.283;fx.push({x:p.x,y:p.y-22,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,l:26,c:i%2?'#fff':'#ffd76a',up:1})}}
 if(e.t>80){talk=e.v.d+(e.v.use?'\n'+keyed(e.v.use):'');talkN=e.v.n}
 if(e.t>104&&(take('jump')||take('atk'))||e.t>(e.v.use?620:300)){p.eq=null;p.ground=true;talk='';e.then?.()}}
function goTitle(){room=null;fx=[];sit=false;talk='';banner('');$('area').classList.remove('on');save=load()||save;titleMenu();show('title')}
function titleMenu(){trShow();const h=!!save.seen.length;$('cont').hidden=!h;$('go').className=h?'ghost':'';focus.title=h?'cont':'go'}
/* ---------- 말풍선 대화 ---------- */
const G0={n:null};let D=G0;
// 앨리스는 함께 가기로 한 뒤 들판 끝에서 기다린다
function placeAlice(){const n=NPCS.find(n=>n.id==='alice');n.gone=fl('al:gone');n.px=(n.gone?2080:n.x)*T;n.py=settle(n.px,40*T);if(n.gone)finLoad()}
function dlgOpen(n,at){D={n,opts:null,sel:0};p.vx=0;p.look=0;p.face=n.px<p.x?-1:1;if(Math.abs(n.px-p.x)<26)p.x=clamp(p.x,0,PW);show('dlg');$('dlg').hidden=false;if(ac){const q={bard:gifted()||count('sheet')>=4?'song2':'song',crow:allOf('grain')&&!has('dash')?'leave':'',yuki:'top',alice:'alice'}[n.at];if(q)loadSong(q)}dlgGo(at?at:n.at==='bard'&&fl('met')?'back':n.at==='crow'&&fl('sc:met')?'crowback':n.at==='yuki'&&fl('yk:met')?'yback':n.at==='maker'&&has('letter')?'mback':n.at==='alice'&&n.gone?'aend':n.at==='alice'&&fl('al:met')?'aback':n.at)}
const flagOn=f=>{if(!save.flags.includes(f))save.flags.push(f)},gifted=()=>save.flags.includes('gift');
const TRIP={btrip:'gemb',ctrip:'gemc',ytrip:'gemy',atrip:'gema'};
function dlgGo(k){if(has(TRIP[k]))k+='b';if(k==='mback'&&orgOn)k='morgel';if(k==='afeel'){flagOn('al:feel');playSong('alice',D.n)}if(k==='atogether')playSong('together',D.n);if(k==='amenu'&&(song?.k==='alice'||song?.k==='together'))stopSong();if(k==='sheet'&&count('sheet')>=4)k='sheet4';if(k==='song'){if(gifted())k='song2';playSong(k,D.n)}if(ASK[D.n.at]?.some(c=>c[1]===k))flagOn('q:'+k);if(k==='yfeel'&&has('watch'))k='yfeel2';if(k==='ytop'||k==='yfeel'||k==='yfeel2')playSong(k==='ytop'?'top':'feel',D.n);if(k==='ymenu'&&(song?.k==='top'||song?.k==='feel'))stopSong();if(k==='chave')k=allOf('grain')?'cdone':count('grain')?'csome':'cnone';if(k==='cdone'){playSong('leave',D.n)}const N=TALK[k];Object.assign(D,{k,N,i:0,c:0,opts:null});if(N.fx&&!N.fx.endsWith('gift'))flagOn(N.fx);$('cho').replaceChildren();dlgLine()}
const NC={bard:'#7a34c8',again:'#7a34c8',crow:'#c8501c',yuki:'#2f5fc0',alice:'#2f7fc0',maker:'#c3281c'};// 이름 글씨의 색
function bubSet(n){const t=D.t.slice(0,n),h=D.hl;if(!h||n<=h[0]){$('bubt').textContent=t;return}const b=el('b','',t.slice(h[0],h[1]));b.style.color=D.tip?'#c3281c':NC[D.n.at]||'#c3281c';$('bubt').replaceChildren(t.slice(0,h[0]),b,t.slice(h[1]))}
function dlgLine(){const q=D.N.s[D.i];const gt=D.n.at==='crow'?'grain':'sheet';D.t=keyed(q.replace('{n}',count(gt)).replace('{r}',total(gt)-count(gt)).replace('{N}',total(gt)));{const a=D.t.indexOf('<'),z=D.t.indexOf('>');D.hl=a>=0&&z>a?[a,z-1]:null;if(D.hl)D.t=D.t.replace(/[<>]/g,'');D.tip=/^\[.*\]$/.test(D.t);if(D.tip){D.t=D.t.slice(1,-1);D.hl=[0,D.t.length]}}D.c=0;D.w=0;$('bubn').hidden=true;{const m=D.t.match(/^~(\d+)~/),k=m?m[1]/100:1;if(m)D.t=D.t.slice(m[0].length);$('bubt').style.fontSize=k+'em';$('bub').style.whiteSpace=k>1?'nowrap':'';$('bub').style.maxWidth=k>1?'none':'';D.big=k>1.5;if(D.big&&!calm)quake=k*1.15}$('bub').style.minHeight=0;$('bubt').textContent=D.t;$('bub').style.minWidth=0;const w=$('bub').offsetWidth,h=$('bub').offsetHeight;$('bub').style.minWidth=w+'px';$('bub').style.minHeight=h+'px';$('bubt').textContent='';dlgPlace()}
// 말풍선은 말하는 사람 머리 위에, 선택지는 그 옆에
function dlgPlace(){const S=$('stage'),k=S.clientWidth/VW,o={x:D.n.px,y:D.n.py},x=(o.x-cam.x)*k,y=(o.y-cam.y-54-(D.n.up||0))*k,b=$('bub'),c=$('cho'),w=b.offsetWidth/2,cw=D.opts?c.offsetWidth:0;let L=clamp(x,w+6,S.clientWidth-w-6);const fitR=L+w+10+cw<S.clientWidth-4,fitL=L-w-10-cw>=4;if(D.opts&&!fitR&&!fitL)L=Math.min(cw+14+w,S.clientWidth-w-4);b.style.left=L+'px';b.style.top=Math.max(y,b.offsetHeight+6)+'px';b.style.setProperty('--t',clamp(50+(x-L)/w*50,8,92)+'%');
 if(D.opts){const r=L+w+10,l=L-w-10-cw,right=fitR&&(p.x>=D.n.px||!fitL);c.style.left=(right?r:Math.max(4,l))+'px';c.style.top=clamp(Math.max(y,b.offsetHeight+6)-b.offsetHeight/2-c.offsetHeight/2,6,S.clientHeight-c.offsetHeight-6)+'px'}}
// 큰 글씨가 이어지는 동안 화면이 떨리고, 보통 크기로 돌아오면 천천히 잦아든다
let quake=0;const calmDown=()=>{quake=quake>.45?quake*.986:0};
function dlgStep(){tick++;if(!D.big)calmDown();follow(.08);if(D.c<D.t.length){if(tick%(D.n.at==='yuki'?5:2)===0){D.c++;const ch=D.t[D.c-1];if(ch!==' '&&D.c%2)D.n.at==='crow'?tone(rnd(200,250),.05,'square',.014,rnd(170,230)):D.n.at==='yuki'?ch!=='.'&&tone(rnd(430,500),.09,'triangle',.022,rnd(400,460)):sfx.talk();bubSet(D.c)}}else if(!D.opts){$('bubn').hidden=false;if(D.i===D.N.s.length-1&&D.N.menu)dlgChoices()}dlgPlace();for(const f of fx){f.l--;f.x+=f.vx;f.y+=f.vy}fx=fx.filter(f=>f.l>0)}
function dlgChoices(){const mk=typeof D.N.menu==='string'?D.N.menu:D.n.at,A=ASK[mk],ask=!!A&&A.some(c=>!save.flags.includes('q:'+c[1]));D.opts=ask?A:MENU[mk].filter(c=>c[1]==='atrip'?has('gemb')&&has('gemc')&&has('gemy'):TRIP[c[1]]?fl('al:gone'):c[1]==='atogether'?fl('al:feel'):c[1]==='sheet'?count('sheet')>0&&!gifted():c[1]==='cgrain'?!fl('sc:told')&&!fl('sc:gift'):c[1]==='chave'?fl('sc:told')&&!fl('sc:gift'):c[1]==='ytop'?fl('wbell')&&!has('orgel'):true);D.sel=-1;$('bubn').hidden=true;$('cho').classList.remove('no');$('cho').replaceChildren(...D.opts.map(([t,n],i)=>{const b=el('button',ask&&save.flags.includes('q:'+n)?'heard':'',t);b.type='button';b.onpointermove=e=>{if(e.pointerType==='mouse'&&D.sel!==i)dlgSel(i)};b.onclick=()=>{sfx.ok();dlgGo(n)};return b}),el('small','','↑ ↓ 로 고르기'))}
function dlgSel(i){const n=D.opts.length;D.sel=(i+n)%n;[...$('cho').querySelectorAll('button')].forEach((b,k)=>{b.classList.toggle('sel',k===D.sel);if(k===D.sel)b.scrollIntoView({block:'nearest'})})}
function dlgKey(k){if(!D.n)return;if(D.opts){if(k==='up'||k==='down'){dlgSel(D.sel<0?(k==='up'?-1:0):D.sel+(k==='up'?-1:1));sfx.nav()}else if(k==='jump'){if(D.sel<0){const c=$('cho');c.classList.remove('no');void c.offsetWidth;c.classList.add('no')}else{sfx.ok();dlgGo(D.opts[D.sel][1])}}return}
 if(k!=='jump'&&k!=='atk')return;if(D.c<D.t.length){D.c=D.t.length;bubSet(D.c);return}if(k==='atk')return;
 if(D.i+1<D.N.s.length){D.i++;dlgLine();return}
 if(D.N.fx?.endsWith('gift')){const n=D.n,[o,nx]={gift:['cardi'],'sc:gift':['dash','cdone2'],'yk:orgel-gift':['orgel','ytop2'],'yk:watch-gift':['watch','yfeel1'],'gemb-gift':['gemb','btrip2'],'gemc-gift':['gemc','ctrip2'],'gemy-gift':['gemy','ytrip2'],'gema-gift':['gema','atrip2'],'mk:letter-gift':['letter','mmenu']}[D.N.fx];flagOn(D.N.fx);dlgEnd();if(!has(o)){save.got.push(o);store();p.eq={v:INV.find(v=>v.id===o),t:0,x:n.px,y:n.py-30,then:nx?()=>dlgOpen(n,nx):null};p.vx=0;letGo()}return}
 if(D.N.menu){dlgChoices();return}
 if(D.N.go)dlgGo(D.N.go);else{const k=D.k;if(k==='cdone2'||k==='atogether')stopSong();dlgEnd();if(k==='atogether'){flagOn('al:gone');store();fade=2.4;placeAlice();[523,659,784].forEach((f,i)=>tone(f,1.4,'sine',.045,f,i*.16))}if(k==='ago')lidRun(finStart)}}
function dlgEnd(){D=G0;$('dlg').hidden=true;$('cho').replaceChildren();store();show('play')}
$('dlg').addEventListener('pointerdown',e=>{if(!e.target.closest('button'))dlgKey('jump')});
/* 음유시인의 연주. 연주하는 동안 주변 음악은 쉰다 */
// "여우비": 받은 완성본(샘플.mp3). 앞뒤 빈 곳과 음량만 맞췄다. 파일을 못 읽으면 아래에 적힌 곡을 대신 연주한다
// 악보를 얻기 전의 곡(song)은 로비 음악의 앞부분을 같은 결의 류트 소리로 연주한 것 (lute/first.py)
const SONGF={song:'bard-first.mp3',song2:'rain-final.mp3',leave:'ev-scott.mp3'/* 허수아비가 리본을 줄 때. 파일 이름을 넣으면 그 곡으로 바뀐다 */,top:'ev-kay.mp3'/* 군인: 꼭대기의 종 */,feel:'ev-kay.mp3'/* 군인: 찾는 것에 대하여 */,orgel:'winterbell.mp3',alice:'ev-alice.mp3'/* 앨리스: 찾는 것에 대하여 */,together:'ev-alice.mp3'/* 앨리스: 같이 가면 안 돼? */,fin:''/* 엔딩 */,cred:''/* 엔딩 크레딧 */},SONG_VOL=.21;
const loadSong=k=>getBuf(SONGF[k]);
const RAIN=`A4 - C5 E5 - D5|C5 - B4 A4 - -|G4 - C5 D5 - E5|D5 - - - - -|A4 - C5 E5 - G5|F5 - E5 C5 - -|D5 - F5 E5 - C5|B4 - - - - -|C5 - D5 E5 - -|F5 - G5 A5 - -|G5 - E5 D5 - C5|B4 - D5 E5 - -|A5 - - G5 - E5|F5 - G5 A5 - C6|B5 - - A5 - G5|E5 - - - - -|A5 - B5 C6 - B5|A5 - G5 E5 - -|F5 - A5 G5 - F5|E5 - - - D5 E5|F5 - E5 D5 - C5|B4 - C5 D5 - E5|C5 - B4 A4 - -|A4 - - - - -`.split('|').map(b=>b.split(' ')),
 RCH=['A2 E3 A3 C4','F2 C3 A3 C4','C3 G3 C4 E4','G2 D3 G3 B3','A2 E3 A3 C4','F2 C3 A3 C4','D3 A3 D4 F4','E2 B2 G#3 B3','C3 G3 C4 E4','F2 C3 A3 C4','C3 G3 C4 E4','E2 B2 G#3 B3','A2 E3 A3 C4','F2 C3 A3 C4','G2 D3 G3 B3','C3 G3 C4 E4','A2 E3 A3 C4','E2 B2 G3 B3','F2 C3 A3 C4','C3 G3 C4 E4','D3 A3 D4 F4','E2 B2 G#3 B3','A2 E3 A3 C4','A2 E3 A3 C4'].map(c=>c.split(' '));
let song=null;
const pluck=(f,l,v,d)=>{tone(f,l,'triangle',v,undefined,d,gB);tone(f*2,l*.45,'sine',v*.35,undefined,d,gB);tone(f*4,.06,'sine',v*.14,undefined,d,gB)};
function rainStep(n,d){const b=n/6|0,k=n%6,m=RAIN[b][k],full=b>=12&&b<20;if(m!=='-'){pluck(NF(m),2.1,full?.085:.07,d);if(full)tone(NF(m)/2,1.6,'triangle',.03,undefined,d+.02,gB)}
 if(k===0&&b>=8)for(const q of[1,2,3])tone(NF(RCH[b][q]),2.2,'sine',full?.03:.018,undefined,d,gB);pluck(NF(RCH[b][[0,1,2,3,2,1][k]]),k?1:2.4,k?.02:.045,d);if((n*7)%5===0)tone(NF('A6')*[1,1.2,1.5][n%3],.12,'sine',.007,undefined,d+.14,gB)}
// 허수아비가 리본을 줄 때 흐르는 임시 곡. 대화가 끝날 때까지 되풀이된다
const LEAVE='G4 - B4 - D5 - - -|C5 - B4 - G4 - - -|A4 - C5 - E5 - D5 -|B4 - - - - - D4 -|E4 - G4 - B4 - A4 -|G4 - E4 - C5 - - -|B4 - A4 - G4 - A4 -|D5 - - - - - - -|G5 - F#5 - D5 - - -|E5 - D5 - B4 - - -|C5 - E5 - G5 - E5 -|D5 - - - B4 - - -|C5 - B4 - A4 - G4 -|E4 - - - A4 - B4 -|A4 - - - F#4 - - -|G4 - - - - - - -'.split('|').map(b=>b.split(' ')),
 LCH=['G2 D3 B3','C3 G3 E4','A2 E3 C4','G2 D3 B3','E2 B2 G3','C3 G3 E4','A2 E3 C4','D3 A3 F#4','G2 D3 B3','E2 B2 G3','C3 G3 E4','G2 D3 B3','A2 E3 C4','C3 G3 E4','D3 A3 F#4','G2 D3 B3'].map(c=>c.split(' '));
const bars=t=>t.split('|').map(b=>b.trim().split(' ')),TRK={leave:[LEAVE,LCH,.33],// 임시 곡들. 대화가 끝날 때까지 되풀이된다
 top:[bars('A4 - D5 - F#5 - E5 -|D5 - - - A4 - - -|B4 - D5 - G5 - F#5 -|E5 - - - - - - -|F#5 - A5 - D6 - C#6 -|B5 - - - A5 - F#5 -|G5 - F#5 - E5 - C#5 -|D5 - - - - - - -'),bars('D3 A3 F#4|B2 F#3 D4|G2 D3 B3|A2 E3 C#4|D3 A3 F#4|B2 F#3 D4|G2 E3 B3|D3 A3 F#4'),.3],
 feel:[bars('E5 - - - C5 - - -|B4 - - - - - - -|A4 - - - C5 - B4 -|G4 - - - - - - -|F4 - - - A4 - C5 -|E5 - - - D5 - - -|C5 - B4 - G#4 - - -|A4 - - - - - - -'),bars('A2 E3 C4|E2 B2 G3|F2 C3 A3|C3 G3 E4|D3 A3 F4|A2 E3 C4|E2 B2 G#3|A2 E3 C4'),.4],
 alice:[bars('E5 - - G5 - - C6 -|B5 - - G5 - - - -|A5 - - F5 - - A5 -|G5 - - - - - - -|E5 - - F5 - - G5 -|A5 - - C6 - - B5 -|A5 - G5 - F5 - D5 -|E5 - - - - - - -|C5 - - E5 - - A5 -|G5 - - E5 - - - -|F5 - - A5 - - C6 -|B5 - - - - - G5 -|C6 - - B5 - - A5 -|G5 - - E5 - - C5 -|D5 - F5 - E5 - D5 -|C5 - - - - - - -'),bars('C3 G3 E4|E3 B3 G4|F3 C4 A4|C3 G3 E4|A2 E3 C4|F3 C4 A4|D3 A3 F4|C3 G3 E4|A2 E3 C4|C3 G3 E4|F3 C4 A4|G2 D3 B3|A2 E3 C4|C3 G3 E4|G2 D3 B3|C3 G3 E4'),.32],
 together:[bars('G4 - C5 - E5 - - -|D5 - - - C5 - D5 -|E5 - - G5 - - E5 -|D5 - - - - - - -|C5 - E5 - A5 - - -|G5 - - - E5 - C5 -|F5 - E5 - D5 - E5 -|C5 - - - - - - -'),bars('C3 G3 E4|G2 D3 B3|A2 E3 C4|G2 D3 B3|F2 C3 A3|C3 G3 E4|D3 A3 F4|C3 G3 E4'),.36],
 fin:[bars('E5 - - - D5 - C5 -|D5 - - - G4 - - -|A4 - C5 - E5 - D5 -|D5 - - - - - - -|E5 - - - G5 - A5 -|G5 - - - E5 - - -|F5 - E5 - D5 - C5 -|D5 - - - - - G4 -|C5 - E5 - G5 - - -|B5 - A5 - G5 - - -|A5 - - - C6 - B5 -|G5 - - - - - E5 -|F5 - A5 - C6 - - -|B5 - G5 - E5 - - -|D5 - F5 - E5 - D5 -|C5 - - - - - - -|A4 - C5 - E5 - A5 -|G5 - - - - - E5 -|F5 - - - G5 - A5 -|G5 - - - - - - -|C6 - - - B5 - A5 -|G5 - E5 - C5 - - -|D5 - - - F5 - B4 -|C5 - - - - - - -'),bars('C3 G3 E4|G2 D3 B3|A2 E3 C4|G2 D3 B3|C3 G3 E4|E3 B3 G4|F2 C3 A3|G2 D3 B3|A2 E3 C4|E2 B2 G3|F2 C3 A3|C3 G3 E4|F2 C3 A3|E2 B2 G3|G2 D3 B3|C3 G3 E4|A2 E3 C4|E2 B2 G3|F2 C3 A3|C3 G3 E4|F2 C3 A3|C3 G3 E4|G2 D3 B3|C3 G3 E4'),.36],
 cred:[bars('G4 - B4 - D5 - G5 -|F#5 - - - D5 - - -|E5 - G5 - B5 - A5 -|G5 - - - - - D5 -|C5 - E5 - G5 - F#5 -|D5 - - - B4 - - -|C5 - B4 - A4 - B4 -|A4 - - - - - D5 -|G5 - - F#5 - - G5 -|A5 - - F#5 - - D5 -|B5 - - A5 - - G5 -|E5 - - - - - G5 -|C6 - B5 - A5 - G5 -|B5 - - - G5 - D5 -|A5 - G5 - F#5 - A5 -|G5 - - - - - - -'),bars('G2 D3 B3|D3 A3 F#4|E3 B3 G4|G2 D3 B3|C3 G3 E4|G2 D3 B3|A2 E3 C4|D3 A3 F#4|G2 D3 B3|D3 A3 F#4|E3 B3 G4|C3 G3 E4|C3 G3 E4|G2 D3 B3|D3 A3 F#4|G2 D3 B3'),.31]};
function leaveStep(n,d){const[LEAVE,LCH]=TRK[song.k],b=(n>>3)%LEAVE.length,k=n&7,m=LEAVE[b][k];if(m!=='-')pluck(NF(m),2.4,.07,d);if(k%2===0)tone(NF(LCH[b][[0,1,2,1][k>>1]]),k?1.6:3,'triangle',k?.028:.05,undefined,d,gB)}
function stopSong(){if(song?.src){const n=ac.currentTime,q=song;q.g.gain.cancelScheduledValues(n);q.g.gain.setValueAtTime(q.g.gain.value,n);q.g.gain.linearRampToValueAtTime(0,n+.8);q.src.onended=null;q.src.stop(n+.85)}song=null}
function playSong(k,n){stopSong();if(!ac)return;if(k==='song'||k==='song2')win(k==='song2'?'rain':'song');const me=song={k,n:0,t:ac.currentTime+.15,x:n.px};if(!SONGF[k])return;me.wait=1;
 loadSong(k).then(b=>{if(song!==me)return;me.wait=0;me.t=ac.currentTime+.1;if(!b)return;me.g=ac.createGain();me.g.gain.value=SONG_VOL;me.src=ac.createBufferSource();me.src.buffer=b;me.src.loop=!!TRK[k]||k==='orgel';me.src.connect(me.g);me.g.connect(gB);me.src.onended=()=>{if(song===me)song=null};me.src.start()})}
setInterval(()=>{if(inLobby()&&orgOn)orgOn=false;if(!ac)return;if(!song){if(orgOn&&mode==='play'&&!p.eq)playSong('orgel',{px:p.x});return}if(inLobby()||song.k!=='orgel'&&Math.abs(p.x-song.x)>640){stopSong();return}const now=ac.currentTime,R=song.k==='song2';if(song.wait||song.src)return;if(song.t<now)song.t=now+.05;while(song&&song.t<now+.4){if(!TRK[song.k]&&song.n>=(R?RAIN.length*6:64)){if(now>song.t+1.5||song.end&&now>song.end)song=null;else song.end=song.end||now+2;break}TRK[song.k]?leaveStep(song.n,song.t-now):R?rainStep(song.n,song.t-now):tuneStep(song.n,song.t-now,gB);song.n++;song.t+=TRK[song.k]?TRK[song.k][2]:R?.27:.29}},120);
/* ---------- 로비 배경: 지금까지 만든 곳을 천천히 훑는다 ---------- */
const SCENES=[{x:94,y:65,th:'cave'},{x:262,y:44,th:'forest'},{x:386,y:5,th:'canopy'},{x:98,y:112,th:'cave'},{x:76,y:36,th:'cave'},{x:334,y:45,th:'forest'},{x:560,y:114,th:'dusk'},{x:168,y:103,th:'cave'},{x:150,y:8,th:'canopy'},{x:214,y:131,th:'cave'},{x:797,y:36.4,th:'wheat'},{x:876,y:19,th:'wheat'},{x:1112,y:33,th:'winter'},{x:1416,y:42,th:'winter'},{x:1310,y:33,th:'frost'},{x:1700,y:33,th:'mush'},{x:1964,y:31,th:'tea'}];
const LB={i:0,t:0},HOLD=600,FADE=100,tmpC=Object.assign(document.createElement('canvas'),{width:480,height:270});
const lobStep=()=>{LB.t++;if(LB.t===200)need(SCENES[(LB.i+1)%SCENES.length].x*T,SCENES[(LB.i+1)%SCENES.length].y*T,120);if(LB.t>=HOLD+FADE){LB.i=(LB.i+1)%SCENES.length;LB.t=FADE}};
const need=(x,y,m)=>{for(const c of chunks)if(!c.rq&&c.cx<x+VW+m&&c.cx+960>x-m&&c.cy<y+VH+m&&c.cy+704>y-m){c.rq=1;c.onerror=()=>{c.rq=0};c.src=c.nm}};
function scene(s,t){const cx=Math.round(s.x*T+t*.16),cy=s.y*T;if(!CAVY(s.th))backdrop(s.th,cx,cy,false);else{g.fillStyle='#050b12';g.fillRect(0,0,VW,VH)}
 buildings(cx,cy);
 for(const c of chunks)if(c.complete&&c.naturalWidth&&c.cx<cx+VW&&c.cx+960>cx&&c.cy<cy+VH&&c.cy+704>cy)g.drawImage(c,c.cx-cx,c.cy-cy);drawGim(v=>Math.round(v)-cx,v=>Math.round(v)-cy,cx,cy);const d=dim;dim=CAVY(s.th)?1:0;caveLight(cx,cy,true);dim=d;
 if(s.th==='winter')snowfall(cx,cy,g.globalAlpha);else for(const f of flies){f.a+=.01;f.x+=Math.cos(f.a)*f.s*.5+.1;f.y+=Math.sin(f.a*1.3)*f.s*.4+(CAVY(s.th)?0:.12);const x=((f.x-cx*.5)%VW+VW)%VW|0,y=(f.y%VH+VH)%VH|0;g.fillStyle=s.th==='cave'?'#8ff0d8':s.th==='forest'?'#f4ffb0':'#f59a42';g.globalAlpha=.35+.35*Math.sin(f.a*3);g.fillRect(x,y,2,2)}g.globalAlpha=1}
function lobby(){const k=(LB.t-HOLD)/FADE;scene(SCENES[LB.i],LB.t);if(k>0){const x=tmpC.getContext('2d');x.drawImage(cv,0,0);scene(SCENES[(LB.i+1)%SCENES.length],LB.t-HOLD);g.globalAlpha=clamp(1-k,0,1);g.drawImage(tmpC,0,0);g.globalAlpha=1}}
function step(){if(stop>0){stop--;return}if(!sit&&wis.on){wis.on=false;for(let i=0;i<(calm?6:22);i++)fx.push({x:p.x+rnd(-14,14),y:p.y-rnd(2,40),vx:rnd(-1,1),vy:rnd(-1.4,-.2),l:rnd(24,46),c:(wis.k==='city'?['#fff','#d8f8ff','#b4c9e0']:['#e6c8fa','#fff','#c79ae8'])[i%3],up:1})}if(sit){const c=orgOn&&song?.k==='orgel'&&!song.wait&&room.id==='bell';if(c&&!wis.on&&wis.e<=0){wis.on=true;wis.k='city';p.face=1}else if(!c&&wis.on&&wis.k==='city')wis.on=false}wis.e=clamp(wis.e+(wis.on?1:-1)/80,0,1);tick++;save.time++;{const n=NPCS[NPCS.length-1];if(!!n.gone!==fl('al:gone'))placeAlice()}{const k=inMaze()?MZ.n/(MZ.len-1):0;MZ.f+=clamp(k-MZ.f,-.02,.012)}gimmicks();player();if(mode!=='play')return;if(tick%10===0||p.wl)achCheck();follow(.12);if(shake>0)shake--;calmDown();sayStep();if(fade>0)fade=Math.max(0,fade-.05);if(skyT<1)skyT=Math.min(1,skyT+.02);dim+=((CAVY(room.theme)&&!(wis.on&&wis.k==='city')?1:0)-dim)*.04;
 for(const f of fx){f.l--;if(!f.ghost){f.x+=f.vx;f.y+=f.vy;if(!f.up)f.vy+=.08}}fx=fx.filter(f=>f.l>0)}

/* ---------- 인트로 ----------
   out: 제목 화면이 어두워짐 → talk: 나레이션 → wake: 몸을 일으킴 → fall: 낮게 떠 있다가 내려옴 */
const I={ph:'out',t:0,n:-1,c:0,z:2,zt:2,dark:1,dt:1,a:0,eyes:0,ox:0,oy:0};
let LN=INTRO;const lids=()=>I.ph==='close'?Math.min(1,I.t/80):0;
function startSleep(){LN=SLEEP;Object.assign(I,{ph:'close',t:0,n:-1,c:0,z:2,zt:2,dark:1,dt:1,a:0,eyes:0,sleep:1});show('intro');[392,330,262].forEach((f,i)=>tone(f,1.8,'sine',.05,f,i*.35))}
function startIntro(){LN=INTRO;I.sleep=0;Object.assign(I,{ph:'out',t:0,n:-1,c:0,z:2,zt:2,dark:1,dt:1,a:0,eyes:0});show('intro')}
function startLine(n){I.n=n;I.c=0;I.w=0;const f=LN[n].fx;if(f==='dim')I.dt=.7;if(f==='eyes')I.eyes=tick;if(f==='dark'){I.dt=1}if(f==='light'){I.zt=1;I.dt=.12}if(f==='close'){I.zt=2;I.dt=.4}
 $('nar').hidden=false;$('nar').classList.toggle('say',!!LN[n].say);$('nart').textContent='';$('narh').textContent=LN[n].t}
function nextLine(){if(I.ph!=='talk'||I.n<0)return;const L=LN[I.n].t.length;if(I.c<L){I.c=L;return}if(I.n+1<LN.length)startLine(I.n+1);else if(I.sleep)sleepEnd();else wakeUp()}
function sleepEnd(){$('nar').hidden=true;$('skip').hidden=true;I.done=1;win('sleep');$('endt').textContent='히든엔딩';$('endd').textContent='잤어...';$('endb').textContent='처음 화면으로';show('end')}
function wakeUp(){$('nar').hidden=true;I.ph='wake';I.t=0;I.eyes=I.eyes||tick;tone(294,1.4,'sine',.05);tone(440,1.8,'sine',.04,440,.25)}
/* 처음 시작할 때 한 번 보여 주는 게임 방법. 인트로에서 누르던 키에 바로 닫히지 않게 잠깐 기다린다 */
let gdOk=false,gdT=0;
function openGuide(){drawHow('guidel');const e=$('guide'),k=$('guidek');gdOk=false;e.className='panel';k.className='';k.textContent=touch?'화면을 누르면 시작합니다':'아무 키나 누르면 시작합니다';show('guide');void e.offsetWidth;e.classList.add('on');clearTimeout(gdT);gdT=setTimeout(()=>{gdOk=true;k.classList.add('on')},calm?1000:2000)}
function guideEnd(){if(!gdOk||mode!=='guide')return;gdOk=false;start();sfx.ok();$('guide').classList.add('bye');gdT=setTimeout(()=>{if(mode!=='guide')return;show('play');banner(room.name)},calm?0:700)}
$('guide').addEventListener('click',guideEnd);
function beginPlay(){$('nar').hidden=true;$('skip').hidden=true;p.x=I.landX;p.y=settle(p.x,START.py-30);p.vy=0;p.ground=true;store();openGuide()}
function skipIntro(){if(mode!=='intro')return;if(I.sleep){sleepEnd();return}if(!room||I.ph==='out')respawn();I.landX=BED.x+62;fade=1;beginPlay();follow(1)}
$('skip').onclick=skipIntro;
$('stage').addEventListener('pointerdown',e=>{if(mode==='intro'&&!e.target.closest('button'))nextLine()});
function stepIntro(){I.t++;
 if(I.ph==='close'){if(I.t<120)return;sit=false;p.nap=-1;fx=[];I.ph='talk';I.t=0;p.x=BED.x;p.y=BED.y;p.face=1;cam.x=p.x-VW/2;cam.y=p.y-VH/2-18;lookY=0;$('skip').hidden=false;return}
 if(I.ph==='out'){if(I.t<75)return;respawn();clearTimeout(areaT);$('area').classList.remove('on');sit=false;fade=0;I.ph='talk';I.t=0;p.x=BED.x;p.y=BED.y;cam.x=p.x-VW/2;cam.y=p.y-VH/2-18;$('skip').hidden=false;return}
 I.a=Math.min(1,I.a+.012);I.z+=(I.zt-I.z)*.035;if(Math.abs(I.zt-I.z)<.004)I.z=I.zt;I.dark+=(I.dt-I.dark)*.025;
 if(I.ph==='talk'){if(I.n<0){if(I.t>110)startLine(0);return}
  const L=LN[I.n].t;if(I.c<L.length){if(I.t%3===0){I.c++;if(I.c%3===0&&L[I.c-1]!==' ')tone(LN[I.n].say?520:300,.05,'sine',.018)}}
  const v=L.slice(0,I.c);if($('nart').textContent!==v)$('nart').textContent=v;$('narn').hidden=I.c<L.length;return}
 if(I.ph==='wake'){if(I.t===95)I.dt=0;if(I.t===120)I.zt=1;if(I.t>230&&I.z===1){I.ph='fall';I.t=0;p.vy=0}return}
 if(I.ph==='fall'||I.ph==='land')follow(.04);
 if(I.ph==='fall'){if(I.t===1){p.vy=-2.3;tone(330,.3,'sine',.04,560)}p.vy=Math.min(2,p.vy+.075);p.y+=p.vy;p.x+=.92;const g=settle(p.x,START.py-30);if(I.t%5===0)fx.push({x:p.x+rnd(-14,14),y:p.y-rnd(0,40),vx:0,vy:-.4,l:26,c:'#8ff0d8'});if(p.vy>0&&p.y>=g){p.y=g;I.landX=p.x;I.ph='land';I.t=0;burst(p.x,p.y,16,['#5fd8bc','#8ff0d8'],1.6);sfx.bell()}}
 if(I.ph==='land'&&I.t>42)beginPlay();
 for(const f of fx){f.l--;f.x+=f.vx;f.y+=f.vy}fx=fx.filter(f=>f.l>0)}
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function drawIntro(){const x=p.x-Math.round(cam.x),y=p.y-Math.round(cam.y),q=I.t;
 g.fillStyle=`rgba(2,3,10,${I.dark})`;g.fillRect(-VW,-VH,VW*3,VH*3);
 const G=g.createRadialGradient(x,y-22,4,x,y-22,84);G.addColorStop(0,`rgba(96,170,224,${.26*I.a})`);G.addColorStop(1,'rgba(40,90,160,0)');g.fillStyle=G;g.fillRect(x-90,y-112,180,180);
 for(const f of fx){g.fillStyle=f.c;g.fillRect(f.x-cam.x|0,f.y-cam.y|0,1,1)}
 g.globalAlpha=I.a;g.drawImage(bed,Math.round(BED.x-cam.x)-50,Math.round(BED.y-cam.y)-12);g.globalAlpha=1;
 for(let i=0;i<14;i++){const u=(tick*.12+i*37)%120,m=Math.sin(i*2.4+tick*.008)*70;g.globalAlpha=I.a*.5*Math.sin(u/120*Math.PI);g.fillStyle='#8fe6f2';g.fillRect(x+m|0,y+26-u|0,1,1)}
 let c=0,r=4,oy=0;
 if(I.ph==='talk'){const b=tick-I.eyes;if(I.eyes)c=b<26?6:b%210<8&&b>60?6:7;else c=(tick/18|0)%6}
 else if(I.ph==='wake'){if(q<30)c=7;else if(q<75){r=5;c=0}else if(q<135){r=5;c=1;oy=5}else if(q<185){r=5;c=7}else{r=0;c=(tick/14|0)%4}}
 else if(I.ph==='fall'){r=5;c=p.vy<0?3:4+(tick/8|0)%2}
 else{r=q<26?5:0;c=q<26?6:0}
 g.globalAlpha=I.a;g.drawImage(I.sleep?heroC:hero,c*64,r*48,64,48,Math.round(x-32),Math.round(y-47+oy),64,48);g.globalAlpha=1;
 g.setTransform(1,0,0,1,0,0)}
/* 동굴의 어둠: 어둠에 빛 모양의 구멍을 낸다 */
const lc=mk(VW,VH),lg=lc.getContext('2d'),glow=mk(128,128),tint=['60,200,190','130,210,90','240,150,80'].map(c=>{const k=mk(64,64),x=k.getContext('2d'),G=x.createRadialGradient(32,32,0,32,32,32);G.addColorStop(0,`rgba(${c},.34)`);G.addColorStop(1,`rgba(${c},0)`);x.fillStyle=G;x.fillRect(0,0,64,64);return k});
{const x=glow.getContext('2d'),G=x.createRadialGradient(64,64,0,64,64,64);G.addColorStop(0,'rgba(0,0,0,.95)');G.addColorStop(.5,'rgba(0,0,0,.5)');G.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=G;x.fillRect(0,0,128,128)}
function caveLight(cx,cy,cut){if(dim<.02)return;lg.globalCompositeOperation='source-over';lg.clearRect(0,0,VW,VH);lg.fillStyle=`rgba(3,7,18,${.62*dim})`;lg.fillRect(0,0,VW,VH);lg.globalCompositeOperation='destination-out';
 const put=(x,y,R)=>lg.drawImage(glow,x-R,y-R,R*2,R*2);if(!cut)put(p.x-cx,p.y-24-cy,88);put(231*T-cx,55*T-cy,260);for(const k of[50,112,174])put(MURAL[0]+k-cx,MURAL[1]+56-cy,74);for(const s of SIGNS)if(s.wall){put(s.px-40-cx,s.py-s.up+16-cy,62);put(s.px+40-cx,s.py-s.up+16-cy,62)}for(const b of BENCHES)put(b.px+10-cx,b.py-18-cy,save.bench===b.id?70:44);for(const f of GIM)if(f.t==='f'){const R=bellT[f.id]>0?120:46;put(f.x-cx,f.y-24-cy,R)}else if(f.t==='m')put(f.x+f.w/2-cx,f.y+8-cy,54);else if(f.t==='l'&&bellT[f.id]>0)put(f.x+24-cx,f.y-cy,60);else if(f.t==='i'&&f.st<3)put(f.x-cx,f.y+14-cy,26);else if(f.t==='b'||f.t==='c')put(f.x+(f.w||0)/2-cx,f.y-8-cy,36);
 const V=LIGHTS.filter(l=>l[2]>4&&l[0]>cx-l[2]*1.5&&l[0]<cx+VW+l[2]*1.5&&l[1]>cy-l[2]*1.5&&l[1]<cy+VH+l[2]*1.5);
 for(const l of V)put(l[0]-cx,l[1]-cy,l[2]*(1.5+.08*Math.sin(tick*.03+l[0])));
 g.drawImage(lc,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=dim;
 for(const l of V){const R=l[2]*(.7+.08*Math.sin(tick*.03+l[0]));g.drawImage(tint[l[3]],l[0]-cx-R,l[1]-cy-R,R*2,R*2)}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'}

/* ---------- 그리기 ---------- */
function spr(im,cx,cy,s,x,y,face,white){g.save();g.translate(Math.round(x),Math.round(y));if(face<0)g.scale(-1,1);if(white)g.filter='brightness(4)';g.drawImage(im,cx*64,cy*48,64,48,-32,-48,64,48);g.restore()}
function frame(){if(CE.on&&CE.up>2)return[CE.ph==='out'?1:0,2];if(p.eq)return[p.eq.t>60&&p.eq.t<76?2:3,7];if(sit)return[4,2];if(p.dead||p.hurt>0)return[3,2];if(p.dash>0)return[2,2];if(p.atk>0)return[p.atk>14?0:p.atk>7?1:2,3];if(p.wl)return[p.wl.t<CLING?4:5,7];if(!p.ground&&!(p.snow>0&&p.vy>=0))return[p.vy<0?0:1,2];if(p.cr)return Math.abs(p.vx)>.25?[2+(tick/7|0)%6,6]:[(tick/22|0)%2,6];if(p.look>4)return[(tick/18|0)%2,7];if(!p.skid&&Math.abs(p.vx)>(p.wet||p.snow>0?.2:.4))return[(tick/(p.wet?7:4)|0)%8,1];return[(tick/14|0)%4,0]}
const HEART=['.xx.xx.','xrrxrrx','xrwrrrx','xrrrrrx','.xrrrx.','..xrx..','...x...'];
function icon(a,x,y,m,s=1){a.forEach((r,j)=>[...r].forEach((c,i)=>{if(m[c]){g.fillStyle=m[c];g.fillRect(x+i*s,y+j*s,s,s)}}))}
const BELL=['...x...','..xyx..','.xywyx.','.xyyyx.','xyyyyyx','xxxxxxx','...x...'];
function draw(){if(mode==='fin'||FIN.on){finDraw();return}const shut=mode==='intro'&&I.ph==='close',cut=mode==='intro'&&!shut,title=!room&&mode!=='intro'||cut&&I.ph==='out',z=cut&&!title?I.z:1;CE.on?ceCam():g.setTransform(z,0,0,z,240*(1-z),135*(1-z));if(title){lobby();if(cut){g.fillStyle=`rgba(2,3,10,${Math.min(1,I.t/55)})`;g.fillRect(0,0,VW,VH)}return}need(cam.x,cam.y,420);const sx=(shake?rnd(-2,2)|0:0)+Math.round(rnd(-quake,quake)),cx=Math.round(cam.x)+sx,cy=Math.round(cam.y)+(shake?rnd(-1,2)|0:0)+Math.round(rnd(-quake,quake)*.6);
 if(title||dim<.98||p.x>222*T){if(!title&&skyT<1){backdrop(skyOld,cx,cy,false);g.globalAlpha=skyT}backdrop(title?'forest':sky,cx,cy,title);g.globalAlpha=1;if(wis.e>0&&wis.k==='wis')wisBack()}
 const X=v=>Math.round(v)-cx,Y=v=>Math.round(v)-cy,vis=o=>o.px>cx-60&&o.px<cx+VW+60&&o.py>cy-40&&o.py<cy+VH+60;
 if(!title){
 buildings(cx,cy);
 for(const c of chunks)if(c.complete&&c.naturalWidth&&c.cx<cx+VW&&c.cx+960>cx&&c.cy<cy+VH&&c.cy+704>cy)g.drawImage(c,c.cx-cx,c.cy-cy);
 if(wis.e>0&&wis.k==='wis')wisGround(cx,cy);
 g.drawImage(muralC||mural,X(MURAL[0]),Y(MURAL[1]));
 if(!cut)g.drawImage(bed,X(BED.x)-50,Y(BED.y)-12);
 for(const s of SIGNS)if(s.wall&&s.cv){const x=X(s.px)-(s.cv.width>>1),y=Y(s.py)-s.up;if(x>VW||x+s.cv.width<0||y>VH||y<-60)continue;const near=Math.hypot(s.px-p.x,s.py-30-p.y)<170;s.a=(s.a??.3)+((near?1:.3)-(s.a??.3))*.04;g.globalAlpha=s.a*(.88+.12*Math.sin(tick*.04+s.x));g.drawImage(s.cv,x,y);g.globalAlpha=1}
 drawGim(X,Y,cx,cy);hidDraw(X,Y);
 for(const s of SIGNS)if(!s.wall&&vis(s)){const x=X(s.px),y=Y(s.py)+1;g.fillStyle='#3a2430';g.fillRect(x-9,y-19,18,12);g.fillRect(x-2,y-8,4,8);g.fillStyle='#a9774e';g.fillRect(x-8,y-18,16,10);g.fillStyle='#6b4433';g.fillRect(x-5,y-15,10,1);g.fillRect(x-5,y-12,7,1)}
 for(const s of BENCHES)if(vis(s)){const x=X(s.px),y=Y(s.py)+1,on=save.bench===s.id,wild=zoneAt(s.x,s.py/T-.5)?.theme==='cave';g.fillStyle='#1c1a20';g.fillRect(x-17,y-10,34,6);g.fillRect(x-14,y-6,5,7);g.fillRect(x+9,y-6,5,7);g.fillStyle=wild?'#5c6a52':'#b8804f';g.fillRect(x-16,y-9,32,2);g.fillStyle=wild?'#8fce8a':'#d8a468';g.fillRect(x-16,y-9,32,1);
  g.fillStyle='#1c1a20';g.fillRect(x+20,y-34,2,35);g.fillRect(x+15,y-34,7,2);g.fillStyle=on?'#ffe08a':wild?'#4f8f86':'#6f7f7a';g.fillRect(x+14,y-32,5,6);if(on){g.globalAlpha=.16;g.beginPath();g.arc(x+16,y-29,20+Math.sin(tick*.06)*2,0,7);g.fill();g.globalAlpha=1}}
 for(const n of NPCS)if(n.at==='crow'&&vis(n)&&!cut){const x=X(n.px),y=Y(n.py)+2,tk=mode==='dlg'&&D.n===n,f=tk&&D.c<D.t.length?4+(tick>>3)%2:tick%190>182?3:[0,1,0,2][(tick/22|0)%4];g.drawImage(crowI,f*64,0,64,64,x-32,y-64,64,64);if(mode==='play'&&!sit){const b=y-82+(Math.sin(tick*.07)>0?0:1);g.fillStyle='#2a1420';g.fillRect(x-11,b,22,12);g.fillRect(x-2,b+12,4,2);g.fillStyle='#fff6e4';g.fillRect(x-10,b+1,20,10);g.fillStyle='#c3281c';for(let i=0;i<3;i++)g.fillRect(x-6+i*5,b+5-((tick>>4)%3===i?1:0),2,2)}}
 for(const n of NPCS)if(n.at==='alice'&&!n.gone&&vis(n)&&!cut){const x=X(n.px),y=Y(n.py)+2,tk=mode==='dlg'&&D.n===n,c=tick%460,f=tk?(D.c<D.t.length?4+(tick>>3)%2:0):c>300&&c<330||c>=390&&c<420?2:c>=330&&c<390?3:tick%190>183?6:(tick/42|0)%2;g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(aliceI,f*64,0,64,64,-32,-64,64,64);g.restore();if(!calm&&tick%16===0){const u=[-190,-150,-120,-74][(tick>>4)%4];fx.push({x:n.px+u+66+rnd(-2,2),y:n.py-38,vx:rnd(-.08,.08),vy:-.28,l:44,c:'#ffffff',up:1})}if(mode==='play'&&!sit){const b=y-81+(Math.sin(tick*.07)>0?0:1);g.fillStyle='#2a1420';g.fillRect(x-11,b,22,12);g.fillRect(x-2,b+12,4,2);g.fillStyle='#fff6e4';g.fillRect(x-10,b+1,20,10);g.fillStyle='#4f84b4';for(let i=0;i<3;i++)g.fillRect(x-6+i*5,b+5-((tick>>4)%3===i?1:0),2,2)}}
 {const n=NPCS[NPCS.length-1];if(n.gone&&!cut&&!title){const h={px:n.x*T,py:n.hy=n.hy||settle(n.x*T,40*T)};if(vis(h)){g.save();g.translate(X(h.px),Y(h.py)+2);g.scale(-1,1);g.drawImage(aliceI,448,0,64,64,-32,-64,64,64);g.restore()}
  if(vis(n)&&FIN.walk){const x=X(n.px),y=Y(n.py)+2;g.save();g.translate(x,y);if(p.x<n.px)g.scale(-1,1);g.drawImage(FIN.walk,((tick/14|0)%8)*72,416,72,104,-36,-102,72,104);g.restore()
   if(mode==='play'&&!sit){const b=y-83+(Math.sin(tick*.07)>0?0:1);g.fillStyle='#2a1420';g.fillRect(x-11,b,22,12);g.fillRect(x-2,b+12,4,2);g.fillStyle='#fff6e4';g.fillRect(x-10,b+1,20,10);g.fillStyle='#4f84b4';for(let i=0;i<3;i++)g.fillRect(x-6+i*5,b+5-((tick>>4)%3===i?1:0),2,2)}}}}
 for(const n of NPCS)if(n.at==='maker'&&vis(n)&&!cut){const x=X(n.px),y=Y(n.py)+2,tk=mode==='dlg'&&D.n===n,f=tk&&D.c<D.t.length?4+(tick>>3)%2:tick%210>202?6:(tick/20|0)%4;g.save();g.translate(x,y);if(p.x<n.px)g.scale(-1,1);g.drawImage(makerI,f*72,0,72,104,-36,-102,72,104);g.restore();
  if(mode==='play'&&!sit&&!SAY.t){const b=y-105+(Math.sin(tick*.07)>0?0:1);g.fillStyle='#2a1420';g.fillRect(x-11,b,22,12);g.fillRect(x-2,b+12,4,2);g.fillStyle='#fff6e4';g.fillRect(x-10,b+1,20,10);g.fillStyle='#c3281c';for(let i=0;i<3;i++)g.fillRect(x-6+i*5,b+5-((tick>>4)%3===i?1:0),2,2)}}
 for(const n of NPCS)if(n.at==='yuki'&&vis(n)&&!cut){const x=X(n.px),y=Y(n.py)+2,tk=mode==='dlg'&&D.n===n,f=tk&&D.c<D.t.length&&D.t[D.c]!=='.'?4+(tick>>4)%2:tick%230>222?6:(tick/20|0)%4,to=p.x<n.px?-1:1,face=fl('yk:met')||tk||Math.abs(p.x-n.px)>150?to:-to;g.save();g.translate(x,y);if(face<0)g.scale(-1,1);g.drawImage(yukiI,f*64,0,64,64,-32,-64,64,64);g.restore();if(!calm&&tick%150<18&&tick%5===0)fx.push({x:n.px+face*8,y:n.py-23,vx:face*rnd(.15,.35),vy:rnd(-.25,-.08),l:34,c:'#f4fbff',up:1});if(mode==='play'&&!sit){const b=y-64+(Math.sin(tick*.07)>0?0:1);g.fillStyle='#1c3050';g.fillRect(x-11,b,22,12);g.fillRect(x-2,b+12,4,2);g.fillStyle='#f4fbff';g.fillRect(x-10,b+1,20,10);g.fillStyle='#4a6ea8';for(let i=0;i<3;i++)g.fillRect(x-6+i*5,b+5-((tick>>5)%3===i?1:0),2,2)}}
 for(const n of NPCS)if(!['crow','yuki','alice','maker'].includes(n.at)&&vis(n)&&!cut){const x=X(n.px),y=Y(n.py)+1,tk=mode==='dlg'&&D.n===n,f=tk&&!song?(D.c<D.t.length?4+(tick>>3)%2:tick%170<161?4:6):tick%240>231?6:(tick/13|0)%4,face=Math.abs(p.x-n.px)<150&&p.x<n.px?-1:1;g.save();g.translate(x,y);if(face<0)g.scale(-1,1);g.drawImage(bard,f*64,0,64,48,-32,-48,64,48);g.restore();
  if(f<4&&tick%46===0&&!calm)fx.push({x:n.px+face*12,y:n.py-30,vx:face*.25,vy:-.45,l:60,c:'#ffd08a',up:1});
  if(mode==='play'&&!sit){const b=y-62+(Math.sin(tick*.07)>0?0:1);g.fillStyle='#2a1420';g.fillRect(x-11,b,22,12);g.fillRect(x-2,b+12,4,2);g.fillStyle='#fff6e4';g.fillRect(x-10,b+1,20,10);g.fillStyle='#c3281c';for(let i=0;i<3;i++)g.fillRect(x-6+i*5,b+5-((tick>>4)%3===i?1:0),2,2)}}
 for(const s of TRACES)if(!save.mem.includes(s.id)&&vis(s)&&!cut){const y=Y(s.py)-34+Math.round(Math.sin(tick*.05)*2);g.globalAlpha=.55+.35*Math.sin(tick*.08);g.fillStyle='#ffb09a';g.fillRect(X(s.px)-1,y-1,3,3);g.fillRect(X(s.px),y-3,1,7);g.fillRect(X(s.px)-3,y,7,1);g.globalAlpha=1}
 for(const i of GRN)if(vis(i)){const x=X(i.px),y=Y(i.py)+1,h=has(i.id);if(!h){g.globalAlpha=.16+.07*Math.sin(tick*.05+i.x);g.fillStyle='#dff8ff';g.beginPath();g.arc(x,y-24,26,0,7);g.fill();g.globalAlpha=1}for(let q=0;q<48;q+=4){const s=h||calm?0:Math.round(Math.sin(tick*.04+i.x)*2.4*((48-q)/48)**2);g.drawImage(grainI,h?32:0,q,32,4,x-16+s,y-48+q,32,4)}if(!h&&!calm&&tick%26===0)fx.push({x:i.px+rnd(-12,12),y:i.py-rnd(16,40),vx:0,vy:-.35,l:40,c:'#dff8ff',up:1})}
 for(const i of ITEMS)if(i.type!=='grain'&&!has(i.id)&&vis(i)){const x=X(i.px),y=Y(i.py)-16+Math.round(Math.sin(tick*.06+i.x)*2);g.globalAlpha=.2;g.fillStyle='#ffe9a0';g.beginPath();g.arc(x,y,i.type==='orn'||i.type==='key'?24:12,0,7);g.fill();g.globalAlpha=1;
  {const n=i.type==='orn'||i.type==='key'?INV.find(v=>v.id===i.id).icon:{bell:0,heart:1,seed:2,dew:3,sheet:12,grain:13}[i.type],z=i.type==='orn'||i.type==='key'?24:16;g.drawImage(icons,n*24,0,24,24,x-z/2,y-z/2-(z>16?6:0),z,z)}}
 for(const f of fx)if(f.ghost){g.globalAlpha=f.l/30;spr(heroC,2,2,48,X(f.x),Y(f.y)+1,f.f);g.globalAlpha=1}
 onWheat=!title&&!cut&&cx+VW>752*T&&cy<66*T;if(onWheat)wheat(X,Y,cx,false);
 if(!cut&&wis.e>0&&wis.k==='city')cityDraw(X,Y);
 if(CE.on)ceBack(X,Y);
 if(!cut&&!(p.inv>0&&!p.hurt&&(tick>>2)%2)){const[a,c]=frame();if(p.dead)g.globalAlpha=Math.max(0,1-p.dead/40);const we=wis.e;if(sit&&we>0){const x=X(p.x),y=Y(p.y)-5,A=g.globalAlpha;if(we<.75){spr(heroC,a,c,48,x,y,p.face)}g.globalAlpha=clamp(we*2-.5,0,1);if(!hanC)hanDress();spr(wis.k==='city'?coatI:hanC,0,0,48,x,y,p.face);g.globalAlpha=A}else spr(heroC,a,c,48,X(p.x),Y(p.y)+1-(sit?6:0)-Math.round(CE.up),p.face,p.eq&&p.eq.t>66&&p.eq.t<78);g.globalAlpha=1;if(CE.on)ceGlow(X,Y,a,c)}
 if(p.eq&&p.eq.t<74){const e=p.eq,k=ease((e.t-24)/46),s=SPOT[e.v.id],a=e.t*.16,R=26*(1-k),x=X(e.x+(p.x-e.x)*ease(e.t/24))+Math.cos(a)*R*(e.t>24?1:0)+s[0]*p.face*k,y=Y(e.y+(p.y-62-e.y)*ease(e.t/24))+(62+s[1])*k+Math.sin(a)*R*.3;g.globalAlpha=.25;g.fillStyle='#ffe9a0';g.beginPath();g.arc(x,y,18-6*k,0,7);g.fill();g.globalAlpha=1;const z=Math.round(24-12*k);g.drawImage(icons,e.v.icon*24,0,24,24,Math.round(x-z/2),Math.round(y-z/2),z,z)}
 if(p.atk>5&&p.atk<16){const k=(16-p.atk)/10,A=p.dirA;g.save();g.translate(X(p.x),Y(p.y)-18);if(p.face<0)g.scale(-1,1);if(A==='u')g.rotate(-Math.PI/2);if(A==='d')g.rotate(Math.PI/2);for(let i=0;i<22;i++){const t=-1.25+i/21*2.5;if(i/21>k*1.6)break;const w=Math.sin(i/21*Math.PI)*8*(1.2-k*.8);for(let q=0;q<w;q+=2){g.fillStyle=q<w*.35?'#ff9aa0':'#fff';g.fillRect(Math.round(6+Math.cos(t)*(32-w+q)),Math.round(Math.sin(t)*(26-w+q)),2,2)}}g.restore()}
 if(!(wis.e>=1&&wis.k==='city'))snowBank(X,Y);
 if(waterC){const wx=X(WATER[0][0]*T),wy=Y(WATER[0][2]*T);if(wx<VW&&wx+waterC.width>0&&wy<VH&&wy>-80){g.drawImage(waterC,wx,wy);g.fillStyle='#d8fff6';g.globalAlpha=.5;for(let i=0;i<26;i++){const u=(i*61+tick*.18)%waterC.width,v=4+(i*17)%34;if(!solid(WATER[0][0]*T+u,WATER[0][2]*T+v+3))g.fillRect(wx+u|0,wy+v,6+i%5*2,1)}g.globalAlpha=1}}
 for(const f of fx)if(!f.ghost){g.fillStyle=f.c;g.fillRect(X(f.x),Y(f.y),2,2)}
 }
 if(wis.e<.5&&room?.id!=='maker'&&!(sky==='winter'&&dim<.5))for(const f of flies){f.a+=.02;f.x+=Math.cos(f.a)*f.s;f.y+=Math.sin(f.a*1.3)*f.s*.6-(sky==='forest'?0:-.15);const x=((f.x-cx*.7)%VW+VW)%VW|0,y=((f.y-cy*.7)%VH+VH)%VH|0;g.fillStyle=!title&&dim>.5?(room.theme==='burrow'?'#ffd98a':room.theme==='frost'?'#bfe6ff':'#8ff0d8'):title||sky==='forest'?'#f4ffb0':sky==='mush'?'#b8a0ff':sky==='tea'?'#ffc4d4':'#f5a742';g.globalAlpha=.35+.35*Math.sin(f.a*3);g.fillRect(x,y,2,2)}g.globalAlpha=1;
 if(onWheat)wheat(X,Y,cx,true);if(!title&&!cut)snowfall(cx,cy,clamp((cx+VW/2-1070*T)/(26*T),0,1)*(sky==='winter'?1-dim:0)*(wis.k==='city'?1-wis.e:1));
 if(wis.e>0)wis.k==='wis'?wisFront():cityFront(X,Y,cx,cy);
 if(!room||room.id!=='maker'||cut){if(CE.on)g.globalAlpha=1-.85*ease(CE.k);caveLight(cx,cy,cut);g.globalAlpha=1}if(!title&&!cut)fogDraw(X,Y);
 if(cut){drawIntro();return}
 if(shut){const h=Math.round((VH/2+2)*ease(lids()));g.fillStyle='#02030a';g.fillRect(0,0,VW,h);g.fillRect(0,VH-h,VW,h);return}
 if(CE.on){g.setTransform(1,0,0,1,0,0);ceUi();g.globalAlpha=1-ease(CE.k)}
 for(let i=0;i<save.max;i++)icon(HEART,10+i*17,10,i<p.hp?{x:'#2b1220',r:'#e23a40',w:'#fff'}:{x:'#2b1220',r:'#4a3a48',w:'#4a3a48'},2);
 icon(BELL,10,28,{x:'#2b1220',y:'#f3c53c',w:'#fff7c8'},2);g.font='11px Galmuri11,sans-serif';g.fillStyle='#10262a';const n=count('bell')+' / '+total('bell');g.fillText(n,30,40);g.fillStyle='#fff3df';g.fillText(n,29,39);
 if(room.id==='red'&&p.x>372*T&&count('sheet')&&!gifted()){g.drawImage(icons,288,0,24,24,8,46,20,20);const n=count('sheet')+(save.flags.includes('told')?' / 4':'');g.fillStyle='#10262a';g.fillText(n,30,60);g.fillStyle='#fff3df';g.fillText(n,29,59)}
 if(room.id==='wheat'&&(count('grain')||fl('sc:told'))&&!fl('sc:gift')){g.drawImage(icons,312,0,24,24,8,46,20,20);const n=count('grain')+(fl('sc:told')?' / '+total('grain'):'');g.fillStyle='#10262a';g.fillText(n,30,60);g.fillStyle='#fff3df';g.fillText(n,29,59)}
 if(HID.pw>0){g.fillStyle=`rgba(116,40,200,${HID.pw*.9})`;g.fillRect(0,0,VW,VH)}
 if(fade>0){g.fillStyle=`rgba(11,26,30,${fade})`;g.fillRect(0,0,VW,VH)}g.globalAlpha=1}
function drawGim(X,Y,cx,cy){const row=g_=>g_.th==='winter'||g_.th==='frost'?120:g_.th==='cave'?0:g_.th==='forest'?40:80;
 for(const q of GIM){const x=X(q.x),y=Y(q.y);if(x<-140||x>VW+90||y<-560||y>VH+60)continue;const o=row(q);
  if(q.t==='i'){if(q.st===3)continue;const n=(q.x>>4)%3,j=q.st===1&&!calm?(q.k%4<2?1:-1):0,u=q.gr>0?1-q.gr/40:1,h=q.l*u|0;g.drawImage(iceI,n*16,0,16,[38,30,34][n],x-8+j,q.st===2?y+Math.round(q.yy-q.y):y,16,h);continue}
  if(q.t==='q'){const k=q.sw>0?Math.sin(q.sw*.13)*q.sw/160*.32:calm?0:Math.sin(tick*.012)*.012;if(q.sw>0)q.sw--;g.save();g.translate(x,y);g.rotate(k);g.fillStyle='#2a1a14';g.fillRect(-2,38+0,4,46);g.beginPath();g.arc(-k*30,86,6,0,7);g.fill();g.drawImage(wbellI,-40,0);g.restore();continue}
  if(q.t==='c'){if(q.st&&q.k>=34)continue;const j=q.st&&!calm?(q.k%4<2?1:-1):0;g.drawImage(props,0,o,48,16,x+j-1,y-2+(q.st?1:0),q.w+2,16)}
  else if(q.t==='m')g.drawImage(props,48,o,64,20,x-1,y-3,q.w+2,20);
  else if(q.t==='b')g.drawImage(props,q.sq>7?144:112,o,32,32,x-16,y-30,32,32);
  else if(q.t==='f'){const on=bellT[q.id]>0;if(q.sw>0)q.sw--;g.drawImage(props,on?200:176,o,24,40,x-12+(q.sw>0?Math.round(Math.sin(q.sw)*2):0),y-37,24,40);if(on){g.fillStyle='#ffec96';g.fillRect(x-10,y-44,20*bellT[q.id]/q.dur,2)}}
  else if(q.t==='l'){const t=bellT[q.id];if(t>0&&(t>100||t%16<10))g.drawImage(props,224,o,48,9,x,y-1,q.w,9);else{g.globalAlpha=.16;g.fillStyle='#ffec96';for(let i=2;i<q.w;i+=6)g.fillRect(x+i,y+1,3,1);g.globalAlpha=1}}
  else if(q.t==='t'){const k=pulse(q),h=k<0?(tick%4<2?3:2):Math.round(k*20);g.fillStyle='#3a1420';for(let i=2;i<q.w;i+=8)g.fillRect(x+i,y-1,4,3);if(h>0)for(let i=0;i<q.w;i+=32)g.drawImage(props,320,o,Math.min(32,q.w-i),h+2,x+i,y-h,Math.min(32,q.w-i),h+2)}
  else if(q.t==='k'||q.t==='g'){if(q.open){if(q.fd>0){q.fd--;g.globalAlpha=q.fd/90;if(q.cv)g.drawImage(q.cv,X(q.rx),Y(q.ry)-Math.round((90-q.fd)*.5));g.globalAlpha=1}continue}const j=q.hit>0?(q.hit--%2*2-1):0;if(q.item==='bell'){g.drawImage(q.cv,X(q.rx),Y(q.ry));continue}for(let i=0;i<q.h;i+=24){const h=Math.min(24,q.h-i);g.drawImage(props,q.t==='k'?272:296,o,24,h,x+j-1,y+i,q.w+2,h)}
   if(q.t==='g'){const n=count(q.item),B=y+q.h-54;for(let i=0;i<q.need;i++){const u=x-14-(i%2)*11,v=B-(i>>1)*13+(i%2)*6;g.fillStyle='#0c1c1a';g.fillRect(u-4,v-4,9,9);g.fillStyle=i<n?(q.item==='seed'?'#a8f07a':q.item==='dew'?'#7fd8ff':'#ffd05a'):'#34504a';g.fillRect(u-3,v-3,7,7);if(i<n){g.fillStyle='#fff';g.fillRect(u-1,v-1,3,3)}}}}
  else if(q.t==='w'){const M=22;if(!q.cv){const W=q.w+M*2,H=q.h+M*2+30,c=mk(W,H),k=c.getContext('2d'),d=k.createImageData(W,H),R=seeded(q.x*7+q.y|0),sm=t=>{t=clamp(t,0,1);return t*t*t*(t*(t*6-15)+10)};
    const ph=[R()*6,R()*6,R()*6];for(let b=0;b<H;b++){const sw=Math.sin(b*.045+ph[0])*4+Math.sin(b*.017+ph[1])*5,fy=sm(b/(H*.34))*sm((H-b)/46);for(let a=0;a<W;a++){const t=1-Math.abs(a-W/2-sw)/(W/2-8),n=.82+.18*Math.sin((a+sw)*.35+b*.03+ph[2]);d.data.set([255,220,128,118*sm(t)*fy*n],(b*W+a)*4)}}k.putImageData(d,0,0);q.cv=c}
   g.drawImage(q.cv,x-M,y-M-30);
   for(let i=0;i<Math.max(6,q.h/30|0);i++){const sp=calm?0:tick*(2.2+i%3*.5),v=q.h+20-((sp+i*71)%(q.h+40)),f=clamp((v+26)/(q.h*.36),0,1)*clamp((q.h+20-v)/40,0,1),u=((i*.618+.2)%1)*(q.w-4)+Math.sin(v*.045+i)*4;if(f<.04)continue;const L=9+i%3*5;g.fillStyle=i%3?'#ffe48a':'#fffbe2';for(let j=0;j<L;j++){g.globalAlpha=f*(1-j/L)*.95;g.fillRect(x+u+Math.sin((v+j)*.045+i)*2|0,y+v+j|0,j<2?2:1,1)}}g.globalAlpha=1}}
}
// 푹 꺼지는 눈더미: 소녀의 앞을 덮는다. 밟은 자리는 조금 패인다
let SNC=null;function snowBank(X,Y){if(!SNC)SNC=SNOW.map(([x,y,w,h])=>{const c=mk(w+28,h+14),k=c.getContext('2d'),R=seeded(x);for(let q=0;q<w+28;q++){const a=q-14,o=a<0?-a:a>=w?a-w+1:0,t=7+Math.round(Math.sin(a*.09+x)*2+Math.sin(a*.23)*1.2)-(o?Math.round(o*-.35):0);for(let b=t;b<(o?Math.max(t+1,14-(o>>2)):h+14);b++){const d=b-t+((a+b)%2)*2;k.fillStyle=d<3?'#ffffff':d<10?'#eef6fc':d<22?'#d3e4f4':d<38?'#b4cbe4':'#93afd0';k.fillRect(q,b,1,1)}}k.fillStyle='#ffffff';for(let i=0;i<w*h/90;i++)k.fillRect(14+R()*w|0,16+R()*(h-8)|0,2,1);return c});
 SNOW.forEach(([x,y,w,h],i)=>{const sx=X(x),sy=Y(y)-8;if(sx>VW||sx+w<0||sy>VH||sy+h+14<0)return;for(let a=-14;a<w+14;a+=2){const d=p.snow>0?Math.abs(x+a-p.x):99,e=d<14?Math.round((14-d)*.42):0;g.drawImage(SNC[i],a+14,0,2,h+14-e,sx+a,sy+e,2,h+14-e)}if(!calm)for(let a=9;a<w;a+=27)if((tick+a*7)%120<16){g.fillStyle='#fff';g.fillRect(sx+a,sy+13+a%9,2,2)}})}
const FLK=Array.from({length:90},(_,i)=>({x:rnd(0,VW),y:rnd(0,VH),s:rnd(.5,1.5),a:rnd(0,6.3),z:i%3}));
// 내리는 눈. 가까운 눈송이일수록 크고 빠르다
function snowfall(cx,cy,k){if(k<.02)return;const t=calm?0:tick;for(const f of FLK){const z=[.35,.7,1.15][f.z],x=((f.x-cx*z-t*(.35+f.s*.5)*z+Math.sin(t*.012+f.a)*14)%VW+VW)%VW,y=((f.y-cy*z+t*f.s*z*1.1)%VH+VH)%VH;g.globalAlpha=k*[.5,.75,.95][f.z];g.fillStyle='#fff';g.fillRect(x|0,y|0,f.z>1?3:2,f.z>1?3:2)}g.globalAlpha=1}
let WH=null,onWheat=false,BLD=null;
// 온통 흙뿐이라 그림을 따로 두지 않은 곳은 흙빛으로 채운다
const CKS=new Set(CHUNKS.map(c=>c+''));function deepFill(cx,cy){for(let j=cy/704|0;j<=(cy+VH)/704;j++)for(let i=cx/960|0;i<=(cx+VW)/960;i++)if(j>=0&&j<4&&!CKS.has(i+','+j)){g.fillStyle=i>=31||i===30&&j===0?'#1c1210':i>=28?'#0c0a1c':i>=18?'#0a0f1c':i>=12?'#0e0a0c':i>=8?'#0a0c16':'#050b12';g.fillRect(i*960-cx,j*704-cy,960,704)}}
function buildings(cx,cy){deepFill(cx,cy);if(cx+VW<800*T||cx>902*T)return;if(!BLD)BLD={m:settle(892.5*T,31*T)+6,b:settle(824*T,49*T)+8};g.drawImage(barnI,Math.round(803.4*T)-cx,BLD.b-152-cy);const x=Math.round(892.5*T)-cx,y=BLD.m-272-cy;g.drawImage(millI,x-56,y);g.drawImage(bladeI,((calm?1:tick/7|0)%12)*176,0,176,176,x-88,y+50-88,176,176)}

function wheat(X,Y,cx,front){if(!WH){WH=[];const R=seeded(77);for(let x=753*T;x<1076*T;x+=3+(R()*3|0)){let air=false;for(let y=12*T;y<66*T;y++){const q=solid(x,y);if(q&&air){air=false;const d=Math.sin(x*.011+y*.004)+.7*Math.sin(x*.027+2);if(x>997*T&&y>50*T||inThorn(x,y-2,6)||d<-.5||BENCHES.some(b=>Math.abs(b.px-x)<30&&Math.abs(b.py-y)<20)||SIGNS.some(s=>Math.abs(s.px-x)<14)||NPCS.some(n=>Math.abs(n.px-x)<16)||GRN.some(n=>Math.abs(n.px-x)<18&&Math.abs(n.py-y)<20))continue;WH.push([x,y+1,10+R()*(9+d*7),R()*6.3,R()<.42,R()*3|0])}else if(!q)air=true}}}
 for(const w of WH){if(w[0]<cx-20||w[0]>cx+VW+20||w[4]!==front)continue;if(Y(w[1])<-4||Y(w[1])>VH+30)continue;const d=w[0]-p.x,b=Math.abs(d)<18&&Math.abs(w[1]-p.y)<16?Math.sign(d||1)*(18-Math.abs(d))*.4:0,s=calm?0:Math.sin(tick*.035+w[0]*.013+w[3]*.3)*2.6,h=w[2]|0,x=X(w[0]),y=Y(w[1]);g.fillStyle=front?['#c08a2c','#dba63c','#a87428'][w[5]]:['#a87830','#c0913f','#94682a'][w[5]];for(let q=0;q<h;q+=2)g.fillRect(Math.round(x+(s+b)*(q/h)*(q/h)),y-q-2,1,2);const u=Math.round(x+s+b);g.fillStyle=front?'#f6cf62':'#deb14e';g.fillRect(u-1,y-h-6,2,6);g.fillStyle='#ffecac';g.fillRect(u,y-h-7,1,2)}}
/* ---------- 등꽃 풍경 (wis.py 로 새로 그린 그림) ---------- */
const wis={on:false,e:0,k:'wis'},WC=[[0,38,108],[38,34,86],[72,32,70],[104,28,56],[132,36,96],[168,26,44]],
 WF=[[-8,-18,1],[16,-6,0],[42,-22,4],[64,-2,2],[90,-14,1],[114,-26,0],[140,-10,3],[166,-20,5],[194,-24,3],[262,-26,5],[288,-22,5],[314,-10,3],[336,-24,4],[362,-6,1],[386,-18,0],[412,-2,2],[434,-12,4],[458,-24,1]],
 WP=Array.from({length:34},(_,i)=>({x:rnd(0,560),y:rnd(0,300),s:rnd(.25,.6),a:rnd(0,6.3),k:i%3}));let wA=null,wB=null;
const wease=()=>{const e=wis.e;return e*e*(3-2*e)};
// 얕게 밀려 들어오며 겹쳐진다. 멀리 있는 것일수록 조금만 움직인다
function wisBack(){const k=wease();g.globalAlpha=k;const o=1-k;g.drawImage(wisA[0],Math.round(-40+o*14),0);g.globalAlpha=k*.5;g.fillStyle='#fff8f0';for(let i=0;i<4;i++){const x=70+i*118+(calm?0:Math.sin(tick*.006+i)*8)+o*18;g.globalAlpha=k*.09;g.beginPath();g.moveTo(x+50,0);g.lineTo(x+84,0);g.lineTo(x-10,VH);g.lineTo(x-70,VH);g.fill()}g.globalAlpha=k;g.drawImage(wisA[1],Math.round(-86+o*30),0);g.globalAlpha=1}
// 땅과 풀도 연보라 빛으로 물든다
function wisGround(cx,cy){const k=wease();if(!wA){wA=mk(VW,VH);wB=mk(VW,VH)}const a=wA.getContext('2d'),b=wB.getContext('2d');a.clearRect(0,0,VW,VH);for(const c of chunks)if(c.complete&&c.naturalWidth&&c.cx<cx+VW&&c.cx+960>cx&&c.cy<cy+VH&&c.cy+704>cy)a.drawImage(c,c.cx-cx,c.cy-cy);
 b.globalCompositeOperation='source-over';b.clearRect(0,0,VW,VH);b.drawImage(wA,0,0);b.globalCompositeOperation='color';b.fillStyle='#94829f';b.fillRect(0,0,VW,VH);b.globalCompositeOperation='soft-light';b.fillStyle='#c9b4dc';b.fillRect(0,0,VW,VH);b.globalCompositeOperation='destination-in';b.drawImage(wA,0,0);g.globalAlpha=k*.92;g.drawImage(wB,0,0);g.globalAlpha=1}
function wisFront(){const k=wease(),o=1-k;g.globalAlpha=k;WF.forEach(([x,y,i],n)=>{const[a,w,h]=WC[i],s=calm?0:tick*.018+n*1.7,X=Math.round(x+o*(26+n%3*8)),Y=Math.round(y-o*22);for(let q=0;q<h;q+=6)g.drawImage(wisA[2],a,q,w,Math.min(6,h-q),X+Math.round(Math.sin(s-q*.018)*3*(q/h)*(q/h)*1.4),Y+q,w,Math.min(6,h-q))});
 for(const f of WP){const t=calm?0:tick,x=((f.x-t*f.s*.6+Math.sin(t*.02+f.a)*10)%560+560)%560-40,y=(f.y+t*f.s)%190-10;g.globalAlpha=k*.9*clamp((168-y)/14,0,1);g.fillStyle=['#e6c8fa','#fbeaff','#c79ae8'][f.k];g.fillRect(x|0,y|0,2+(Math.sin(t*.05+f.a)>0?1:0),2)}
 for(let i=0;i<9;i++){const x=(i*61+Math.sin(tick*.008+i*2)*16+20)|0,y=(50+i*37%96+Math.sin(tick*.011+i)*9)|0;g.globalAlpha=k*(.16+.08*Math.sin(tick*.03+i));g.fillStyle='#fff';g.beginPath();g.arc(x,y,4,0,7);g.fill();g.globalAlpha=k*.75;g.fillRect(x-1,y-1,2,2)}g.globalAlpha=1}
/* ---------- 눈 내리는 번화가 (city.py) ---------- */
const WALKER=[[0,20,.34,0],[1,190,-.28,2],[2,330,.42,4],[3,470,-.36,1],[0,560,-.24,3],[1,90,.3,5]];
function cityDraw(X,Y){const k=wease(),o=1-k,x=X(p.x),y=Y(p.y),gx=clamp(Math.round(x-256+o*26),-80,0),gy=clamp(y-212,VH-340,0);g.globalAlpha=k;g.drawImage(cityI,gx,gy);
 const t=calm?0:tick;for(let i=0;i<26;i++)if((t>>4)*7%11!==i%11&&i%2===(t>>5)%2){const a=i*37%60-30,b=i*53%78;if(Math.abs(a)<34-b*.36){g.fillStyle=['#fff6c8','#ffd0d0','#d8f4ff'][i%3];g.fillRect(gx+345+a|0,gy+202-b|0,2,2)}}
 const by=y+1;g.fillStyle='#2c2440';g.fillRect(x-22,by-11,44,6);g.fillRect(x-18,by-6,4,7);g.fillRect(x+14,by-6,4,7);g.fillStyle='#8a6070';g.fillRect(x-21,by-10,42,3);g.fillStyle='#fbf7ff';g.fillRect(x-22,by-12,10,2);g.fillRect(x+12,by-12,10,2);g.globalAlpha=1}
// 입김과 가까이 떨어지는 눈
function cityFront(X,Y,cx,cy){const k=wease(),b=tick%170,t=calm?0:tick,gx=clamp(Math.round(X(p.x)-256+(1-k)*26),-80,0),gy=clamp(Y(p.y)-212,VH-340,0)+7;g.globalAlpha=k;for(const[n,s,v,d]of WALKER){const u=((s+t*v)%640+640)%640-40,f=(t/11+d*3|0)%4;g.save();g.translate(Math.round(gx+u),gy+168+d);if(v<0){g.translate(28,0);g.scale(-1,1)}g.drawImage(walkI,f*28,n*52,28,52,0,0,28,52);g.restore()}g.globalAlpha=1;if(b<60&&sit){const u=b/60,x=X(p.x)+15*p.face+u*12*p.face,y=Y(p.y)-26-u*6;g.fillStyle='#fff';for(const[a,c,r]of[[0,0,3],[4,-2,4],[8,1,3]]){g.globalAlpha=k*.5*(1-u);g.beginPath();g.arc(x+a*p.face*(.4+u),y+c,r*(.5+u),0,7);g.fill()}g.globalAlpha=1}snowfall(cx,cy,k)}
function backdrop(th,cx,cy,title){const b=bgOf(th);g.drawImage(b[0],0,0);
 for(let l=1;l<4;l++){const k=[.12,.28,.5][l-1],o=-((cx*k+(title?tick*.8*l:0))%BW),yy=title||th==='wheat'||th==='winter'||th==='mush'||th==='tea'?0:Math.round(clamp((790-cy)*k*.12,0,60));for(let x=o;x<VW;x+=BW)g.drawImage(b[l],Math.round(x),yy);if(yy>0){g.fillStyle=TH[th].leaf[l-1];g.fillRect(0,0,VW,yy)}
  if(l===2&&th!=='winter'&&th!=='mush'){const a=g.globalAlpha;g.fillStyle='#fff6c8';g.globalAlpha=.07*a;for(let i=0;i<4;i++){const x=((i*170-cx*.2)%680+680)%680-100;g.beginPath();g.moveTo(x+60,0);g.lineTo(x+100,0);g.lineTo(x+10,VH);g.lineTo(x-70,VH);g.fill()}g.globalAlpha=a}}}
let last=0,acc=0;
function loop(t){requestAnimationFrame(loop);acc+=Math.min(80,t-last);last=t;while(acc>=16.6){acc-=16.667;if(mode==='play'){step();if(window.DEV?.fast&&mode==='play')step()}else if(mode==='title'||!room&&mode!=='intro'&&mode!=='fin'){tick++;lobStep()}else if(mode==='dlg')dlgStep();else if(mode==='lid')tick++;else if(mode==='cheat'){tick++;ceStep()}else if(mode==='fin'){tick++;finStep()}else if(mode==='intro'){tick++;stepIntro()}}
 draw();const s=mode!=='play'?'':!sit?talk:save.rest.length>1?keyed('{up} 다른 쉼터로 이동'):'';if($('sign').dataset.t!==s&&($('sign').dataset.t=s,true)){$('sign').textContent=s;$('sign').style.color=s===talk&&talkC||'';if(s&&talkN){const b=document.createElement('b');b.textContent=talkN;$('sign').prepend(b)}}$('sign').hidden=!s}
// 게임을 열면 안내 글이 천천히 나온다. '아마도?' 까지 나온 뒤에 점프 키(Z)로 넘어간다
{const n=$('note'),[a,b,h]=n.children;let ok=false;h.textContent=touch?'화면을 눌러 넘어가기':`${keyName(cfg.keys.jump)} 키를 눌러 넘어가기`;const go=()=>{if(!ok)return;ok=false;start();n.classList.add('off');setTimeout(()=>n.remove(),1500);$(focus.title).focus({preventScroll:true})};noteKey=e=>{if(e.metaKey||e.ctrlKey||/^F\d/.test(e.key))return;e.preventDefault();if(!e.repeat&&(actOf(e.code)==='jump'||e.code==='KeyZ'||e.code==='Enter'||e.code==='Space'))go()};
 n.onpointerdown=go;setTimeout(()=>a.classList.add('on'),400);setTimeout(()=>b.classList.add('on'),4600);setTimeout(()=>{ok=true;h.classList.add('on')},7000)}
function boot(d){if(d&&Array.isArray(d.got)){save={...fresh(),...d};if(d.v<7){save.vis=wide(save.vis,d.v<5?216:d.v<6?276:336);save.v=7}}else{const s=load();if(s)save=s}titleMenu();LB.t=0;cam={x:SCENES[0].x*T,y:SCENES[0].y*T};$(focus.title).focus({preventScroll:true});requestAnimationFrame(t=>{last=t;loop(t)})}
window.claude?.hot?.snapshot?.(()=>save);
/* ---------- 힘 ---------- */
// ph: in 떠오름 → say 글 → code 숫자 → bad 또는 good → glow 빛남 → burst → out
const CE={on:0,k:0,up:0,ph:'',t:0,i:0,a:0,w:0,txt:'',L:[],d:[],cur:0,slow:0};
const CEL=[['힘을 원하는가?','힘을 원한다면'],['뻔뻔하게 치트를\n쓰는 녀석 치고는','기특하구나','힘을 주도록 하지']];
function ceOpen(){if(p.dead||p.eq||p.hurt>0||fl('j3')||!room||CE.on)return false;sit=false;wis.on=false;Object.assign(p,{vx:0,inv:0,dash:0,atk:0,cr:0,nap:-1,idle:0,look:0});if(!hits({...p,h:36},p.x,p.y))p.h=36;Object.assign(CE,{on:1,k:0,up:0,ph:'in',t:0,i:0,a:0,w:0,txt:'',d:['','','',''],cur:0,slow:0});show('cheat');tone(55,2.6,'sawtooth',.035,82);tone(110,2.4,'sine',.07,165);return true}
const ceTo=(ph,txt='')=>{CE.ph=ph;CE.t=0;CE.txt=txt;CE.a=0;CE.o=0},ceSay=L=>{CE.L=L;CE.i=0;ceTo('say',L[0]);ceTone()},ceTone=()=>{tone(98,1.1,'sawtooth',.022,92);tone(196,1.3,'triangle',.05,185)};
function ceStep(){if(CE.o)CE.o++;const c=CE,t=++c.t,fa=n=>c.o?Math.max(0,1-c.o/18):Math.min(1,t/n),bob=Math.sin(tick*.05)*1.6;
 if(c.ph==='out'){c.k=Math.max(0,c.k-1/(c.slow?120:60));c.a=0}else c.k=Math.min(1,c.k+1/55);c.up=ease(c.k)*(16+bob);c.w=c.ph==='glow'?ease(t/170):c.ph==='burst'?Math.max(0,1-t/130):0;
 if(!calm||t%4===0)if(c.ph!=='out'&&t%3===0){const good=c.ph==='glow'||c.ph==='burst',a=rnd(0,6.3),R=rnd(24,62);c.ph==='glow'?fx.push({x:p.x+Math.cos(a)*R,y:p.y-38+Math.sin(a)*R,vx:-Math.cos(a)*R/26,vy:-Math.sin(a)*R/26,l:24,c:t%2?'#fff0c0':'#ff8a70',up:1}):fx.push({x:p.x+rnd(-40,40),y:p.y+rnd(-10,8),vx:rnd(-.1,.1),vy:-rnd(.4,1.1),l:rnd(30,60),c:good?'#ffe9a0':t%2?'#ff3a30':'#a01424',up:1})}
 for(const f of fx){f.l--;if(!f.ghost){f.x+=f.vx;f.y+=f.vy;if(!f.up)f.vy+=.08}}fx=fx.filter(f=>f.l>0);if(shake>0)shake--;
 if(c.ph==='in'){if(t>58)ceSay(CEL[0])}
 else if(c.ph==='say'){c.a=fa(20);if(c.o>24){if(++c.i<c.L.length){ceTo('say',c.L[c.i]);ceTone()}else if(c.L===CEL[0]){ceTo('code','내 생일을 맞춰라.');ceTone()}else{ceTo('glow');for(let i=0;i<8;i++)tone(131*2**(i*3/12),.9,'triangle',.035,undefined,i*.34)}}}
 else if(c.ph==='code')c.a=Math.min(1,t/20);
 else if(c.ph==='bad'){c.a=fa(10);if(c.o>18)ceTo('out')}
 else if(c.ph==='glow'){if(t>=180){ceTo('burst','3단 점프 활성화!');flagOn('j3');p.air=AIR();store();try{const b=rd(KEY+'-b');if(b&&!b.flags.includes('j3')){b.flags.push('j3');wr(KEY+'-b',b)}}catch(e){}shake=calm?0:10;sfx.gate();sfx.chime();tone(65,1,'square',.07,30);for(let i=0;i<(calm?14:70);i++){const a=rnd(0,6.3),v=rnd(1,5);fx.push({x:p.x,y:p.y-40,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(30,80),c:['#fff','#ffe9a0','#ff8a70','#ff3a30'][i%4],up:1})}}}
 else if(c.ph==='burst'){c.a=c.o?Math.max(0,1-c.o/50):Math.min(1,t/6);if(c.o>52){c.slow=1;ceTo('out')}}
 else if(c.ph==='out'&&c.k<=0){c.on=0;c.up=0;p.vy=0;show('play')}}
const ceOk=()=>!CE.o&&(CE.ph==='say'||CE.ph==='bad'?CE.t>24:CE.ph==='burst'&&CE.t>110),ceNext=()=>{if(ceOk()){CE.o=1;sfx.nav()}};
$('stage').addEventListener('pointerdown',()=>{if(mode==='cheat')ceNext()});
function ceKey(e){if(e.metaKey||e.ctrlKey||e.altKey||/^F\d/.test(e.key))return;e.preventDefault();const c=CE,n=/^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1],ok=actOf(e.code)==='jump'||e.code==='Enter'||e.code==='NumpadEnter'||e.code==='Space';
 if(c.ph!=='code'){if(ok&&!e.repeat)ceNext();return}
 if(n!=null){if(e.repeat)return;c.d[c.cur]=n;if(c.cur<3)c.cur++;sfx.nav();return}
 if(e.code==='Backspace'||e.code==='Delete'){if(!c.d[c.cur]&&c.cur)c.cur--;c.d[c.cur]='';sfx.nav();return}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){c.cur=clamp(c.cur+(e.code==='ArrowLeft'?-1:1),0,3);sfx.nav();return}
 if(e.code==='ArrowUp'||e.code==='ArrowDown'){const v=c.d[c.cur];c.d[c.cur]=String(v===''?0:(+v+(e.code==='ArrowUp'?1:9))%10);sfx.nav();return}
 if(e.repeat)return;if(e.code==='Escape'){sfx.no();ceTo('out');return}
 if(ok){if(c.d.includes('')){c.cur=c.d.indexOf('');sfx.no();return}if(+c.d.join('')*7919%10007===KEYV){sfx.ok();ceSay(CEL[1])}else{ceTo('bad','힝 이거 아닌뎅');tone(330,.25,'triangle',.07,247);tone(247,.5,'triangle',.07,150,.24)}}}
const KEYV=3819;
// 화면을 얕게 당긴다. 세상 끝에서도 바깥이 보이지 않는다
function ceCam(){const z=1+.24*ease(CE.k),x=p.x-cam.x,y=p.y-cam.y-20,X=clamp(240-x*z,VW*(1-z),0),Y=clamp(158-y*z,VH*(1-z),0);CE.m=[z,X,Y,x*z+X,(y+20)*z+Y];g.setTransform(z,0,0,z,X,Y)}
function ceRad(x,y,R,c,a){const G=g.createRadialGradient(x,y,2,x,y,R);G.addColorStop(0,`rgba(${c},${a})`);G.addColorStop(.45,`rgba(${c},${a*.42})`);G.addColorStop(1,`rgba(${c},0)`);g.fillStyle=G;g.fillRect(x-R,y-R,R*2,R*2)}
function ceBack(X,Y){const k=ease(CE.k),x=X(p.x),y=Y(p.y)-22-CE.up,w=CE.w;g.save();g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(14,2,8,${.78*k})`;g.fillRect(0,0,VW,VH);g.restore();g.save();g.globalCompositeOperation='lighter';ceRad(x,y,120+Math.sin(tick*.06)*8,'255,36,28',.62*k*(1-w*.6));ceRad(x,y,54,'255,90,60',.5*k*(1-w*.5));if(w>0)ceRad(x,y,60+110*w,'255,226,160',.9*w);g.restore();
 if(CE.a>0&&CE.txt){const[,,,sx,sy]=CE.m,L=CE.txt.split('\n'),gold=CE.ph==='burst';g.save();g.setTransform(1,0,0,1,0,0);g.textAlign='center';g.textBaseline='alphabetic';g.globalAlpha=CE.a;g.font='33px Galmuri11,sans-serif';const B=clamp(Math.round(sy-CE.up*CE.m[0]-46),38+(L.length-1)*40,VH-60);
  L.forEach((t,i)=>{const W=g.measureText(t).width/2,x=clamp(Math.round(sx),W+10,VW-W-10)|0,y=B-(L.length-1-i)*40;g.fillStyle=gold?'#6a2410':'#1a0206';for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3],[3,3],[-3,3],[3,-3],[-3,-3],[3,6],[-3,6],[0,6]])g.fillText(t,x+a,y+b);g.fillStyle=gold?'#ffe9a0':'#ff4a3c';g.fillText(t,x,y)});g.restore()}}
function ceGlow(X,Y,a,c){const w=CE.w,x=X(p.x),y=Y(p.y)+1-Math.round(CE.up);if(w>0){g.globalAlpha=w;spr(heroC,a,c,48,x,y,p.face,1);g.globalAlpha=1}if(CE.ph==='burst'&&CE.t<46){const u=CE.t/46;g.globalAlpha=1-u;g.strokeStyle='#fff0c0';for(const[R,l]of[[170,4],[110,2]]){g.lineWidth=l*(1-u)+1;g.beginPath();g.arc(x,y-22,10+ease(u)*R,0,7);g.stroke()}g.globalAlpha=1}}
function ceUi(){const c=CE;if(c.ph==='burst'&&c.t<40){g.fillStyle=`rgba(255,246,222,${(calm?.25:.85)*(1-c.t/40)})`;g.fillRect(0,0,VW,VH)}if(ceOk()&&(tick>>5)%2){const y=clamp(Math.round(c.m[4]+20),150,VH-20);g.fillStyle=c.ph==='burst'?'#ffe9a0':'#ff8a70';for(let i=0;i<6;i++)g.fillRect(234+i,y+i,12-i*2,1)}if(c.ph!=='code')return;const y=clamp(Math.round(c.m[4]+12),150,VH-58),x=240-74;g.save();g.globalAlpha=c.a;g.textAlign='center';for(let i=0;i<4;i++){const X=x+i*38,on=i===c.cur;g.fillStyle=on?'#ffd05a':'#8c2a2a';g.fillRect(X,y,34,34);g.fillStyle='#1a0206';g.fillRect(X+2,y+2,30,30);if(c.d[i]!==''){g.fillStyle='#fff3df';g.font='22px Galmuri11,sans-serif';g.fillText(c.d[i],X+17,y+26)}else if(on&&(tick>>4)%2){g.fillStyle='#ffd05a';g.fillRect(X+10,y+25,14,2)}}
 const t=`숫자 입력   ${keyName(cfg.keys.jump)} 확인   Esc 그만두기`;g.font='11px Galmuri11,sans-serif';g.fillStyle='#1a0206';for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])g.fillText(t,240+a,y+49+b);g.fillStyle='#ffc9b8';g.fillText(t,240,y+49);g.restore()}
/* ---------- 엔딩 ---------- (문장은 ending.js) */
const FIN={on:0,i:0,t:0,c:0,w:0,tr:1,sc:0,ph:'',fast:0,img:{},gx:0,walk:null};
function finLoad(){if(FIN.rdy)return FIN.rdy;const L=[...Array(10).keys()].map(i=>'fin'+i).concat('cg1','cg2','cg3','chat7','chat9','emo','grow','walkers','credits');
 return FIN.rdy=Promise.all(L.map(k=>{const i=FIN.img[k]=new Image;i.src=k+'.png';return i.decode().then(()=>{if(k==='walkers')FIN.walk=i}).catch(()=>{})})).then(()=>{FIN.ok=1;finDress()})}
// 지금 걸친 장신구 그대로 자란 모습을 만든다
function finDress(){const c=FIN.girl=document.createElement('canvas');c.width=576;c.height=728;const x=c.getContext('2d');x.drawImage(FIN.img.grow,0,0,576,728,0,0,576,728);['cardi','dash','jump','garter','pin1','pin2','heart','cheese'].forEach((o,i)=>{if(has(o))x.drawImage(FIN.img.grow,0,728*(i+1),576,728,0,0,576,728)})}
function finStart(at=0){$('cskip').hidden=true;finLoad();if(FIN.ok)finDress();stopSong();orgOn=false;Object.assign(FIN,{on:1,i:0,t:0,c:0,w:0,tr:1,a:0,sc:0,sp:0,ph:'text',fast:0,gx:0,fx:[]});FIN.tmp=FIN.tmp||Object.assign(document.createElement('canvas'),{width:VW,height:VH});
 show('fin');$('pz').hidden=true;$('sign').hidden=true;$('area').classList.remove('on');$('cred').hidden=$('thx').hidden=true;if(at>=17)finCred();else{finLine(at);playSong('fin',{px:p.x})}}
function finLine(i){const d=FTXT[i],b=$('fint');FIN.pi=i&&i!==FIN.i?FIN.i:-1;FIN.i=i;FIN.c=0;FIN.w=0;FIN.lt=0;FIN.tr=FIN.pi>=0&&FTXT[FIN.pi][1]!==d[1]?0:1;b.hidden=false;b.style.opacity=1;b.className=typeof d[1]==='string'?'cg':'';finText()}
function finText(){const t=FTXT[FIN.i][0],q=$('fint').firstElementChild,h=document.createElement('span');h.textContent=t.slice(FIN.c);q.replaceChildren(t.slice(0,FIN.c),h);$('fint').lastElementChild.hidden=FIN.c<t.length}
function finKey(k){if(k!=='jump'&&k!=='atk')return;if(FIN.ph==='cred'){FIN.fast=1;return}if(FIN.ph==='thx'){if(FIN.t>50&&!FIN.o){FIN.o=1;sfx.nav()}return}if(FIN.ph!=='text'||FIN.tr<.6||!FIN.ok)return;const t=FTXT[FIN.i][0];if(FIN.c<t.length){FIN.c=t.length;finText()}else finNext()}
function finNext(){if(FIN.i+1<FTXT.length)finLine(FIN.i+1);else{FIN.ph='out';FIN.t=0}}
{const s=$('stage');s.addEventListener('pointerdown',()=>{if(mode==='fin')finKey('jump')});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{FIN.fast=0})}
function finStep(){if(!FIN.ok)return;const d=FTXT[FIN.i];
 if(FIN.ph==='text'){FIN.lt++;FIN.a=Math.min(1,FIN.a+.02);if(FIN.tr<1)FIN.tr=Math.min(1,FIN.tr+1/80);
  if(typeof d[1]==='number'){const w=d[3]<0?0:34;FIN.gx+=(w-FIN.gx)*.03;FIN.sc+=[.52,.52,.6,.7,.82,.94,1.06][d[2]]}
  if(FIN.tr>.6&&FIN.c<d[0].length&&tick%3===0){FIN.c++;finText()}}
 else if(FIN.ph==='out'){FIN.t++;FIN.a=Math.max(0,1-FIN.t/260);$('fint').style.opacity=FIN.a;if(FIN.t===200)stopSong();if(FIN.t>330)finCred()}
 else if(FIN.ph==='cred'){FIN.t++;FIN.sp+=(FIN.fast?5:1)/60/CR_SEC;finRoll();if(FIN.sp>CRED.length+1/CR_GAP+.1){FIN.ph='thx';FIN.t=FIN.n=FIN.o=0;$('cred').hidden=true}}
 else if(FIN.ph==='thx'){const e=$('thx');if(!FIN.t++){e.hidden=false;e.replaceChildren(['Thanks for Playing','Thanks for you'][FIN.n],el('i','','▼'))}e.classList.toggle('ok',FIN.t>90&&!FIN.o);e.style.opacity=FIN.o?Math.max(0,1-FIN.o/60):Math.min(1,FIN.t/70);
  if(FIN.o&&++FIN.o>62){if(!FIN.n){FIN.n=1;FIN.t=FIN.o=0}else{stopSong();FIN.ph='end';$('cskip').hidden=true;e.hidden=true;lidRun(finEnd)}}}}
function finSkip(){if(FIN.ph==='cred')FIN.sp=1e3;else if(FIN.ph==='thx'){FIN.n=1;FIN.o=FIN.o||1}}
$('cskip').onpointerdown=e=>e.stopPropagation();$('cskip').onclick=finSkip;if(touch)$('cskip').textContent='건너뛰기';
function finCred(){$('cskip').hidden=false;FIN.ph='cred';FIN.t=0;FIN.sp=0;FIN.a=0;FIN.i=16;$('fint').hidden=true;$('cred').hidden=false;$('crl').replaceChildren(...CRED.map((t,i)=>{const r=document.createElement('div'),m=document.createElement('i'),q=document.createElement('p');r.className='cr';r.style.top=(CR_DOWN?-(i+1)*CR_GAP:1+i*CR_GAP)*100+'%';m.style.backgroundPosition=`${i%4/3*100}% ${(i>>2)/3*100}%`;q.textContent=t;r.append(m,q);return r}));finRoll();playSong('cred',{px:p.x})}
function finRoll(){const y=FIN.sp*CR_GAP*$('stage').clientHeight;$('crl').style.transform=`translate3d(0,${CR_DOWN?y:-y}px,0)`}
// 끝: 다도회의 마지막 쉼터에 저장하고 로비로 돌아간다
function finEnd(){$('cskip').hidden=true;FIN.on=0;$('cred').hidden=$('thx').hidden=$('fint').hidden=true;stopSong();const first=!trOn();flagOn('end');save.bench=36;if(!save.rest.includes(36))save.rest.push(36);storeRest();goTitle();win('five');trShow();if(first){TQ.push({n:'숨겨진 요소의 단서가 해방되었습니다!',k:'진리의 서',h:1});toast()}}
/* ---------- 그리기 ---------- */
const FPT={0:[14,.16,-.02,['#fff2c0','#ffd0a0'],2],1:[0],2:[46,-.7,.42,['#ffd0de','#f6a8c0','#fff4f8'],2],3:[20,-.35,-.12,['#ffffff','#f4ffe0'],2],4:[34,-.8,.5,['#e0502c','#fcb040','#ffd868'],3],5:[24,.1,-.08,['#d8ff9c','#fff8b0'],2],6:[70,-.5,.6,['#ffffff','#e0f0ff'],2],7:[16,.06,-.16,['#ffb060','#ffe0a0'],2],8:[16,-.12,-.1,['#ffffff','#ffe8d0'],1],9:[10,.1,-.05,['#ffd0e0','#ffe8b0'],1]};
function finScene(c,i){const[,b,gr,co]=FTXT[i],m=FIN.img['fin'+b],dy=-28,s=FIN.sc,t=tick;c.drawImage(m,0,0,480,270,0,dy,480,270);
 if(b===1&&t%260<34){const k=t%260,x=380-k*7,y=20+k*2.6+(t/260|0)%3*14;c.fillStyle='#ffffff';for(let q=0;q<9;q++){c.globalAlpha=1-q/9;c.fillRect(x+q*4|0,y-q*1.5|0,3,1)}c.globalAlpha=1}
 if(b===7)for(let q=0;q<3;q++){const u=(t+q*110)%330,x=[92,360,250][q],y=[62,48,30][q];if(u<26){c.fillStyle='#ffe8b0';c.fillRect(x,190-u*(190-y)/26|0,1,5)}else if(u<90){const k=(u-26)/64;c.globalAlpha=1-k;for(let a=0;a<26;a++){const r=(a%2?34:20)*(1-(1-k)**3),z=a/26*6.283;c.fillStyle=[['#ff8ca0','#ffe0a0'],['#8ce0ff','#ffffff'],['#c8a0ff','#ffb0d8']][q][a%2];c.fillRect(x+Math.cos(z)*r|0,y+Math.sin(z)*r+k*k*12|0,2,2)}c.globalAlpha=1}}
 for(const[k,v]of[[1,.18],[2,.5],[3,1]]){const o=Math.floor(s*v+(k-1)*170)%960;for(const q of[0,960])if(q-o<480&&q-o+960>0)c.drawImage(m,0,270*k,960,270,q-o,dy,960,270);if(k===2)finBits(c,b,0)}
 const f=(t/7|0)%8,x=240-Math.round(FIN.gx),y=199;
 c.fillStyle='#0a0818';c.globalAlpha=.24;for(const q of co<0?[x]:[x,x+68]){c.fillRect(q-15,y-1,30,3);c.fillRect(q-11,y-2,22,5)}c.globalAlpha=1;
 if(co>=0)c.drawImage(FIN.walk,((f+3)%8)*72,co*104,72,104,x+68-36,y-101,72,104);
 c.drawImage(FIN.girl,f*72,gr*104,72,104,x-36,y-101,72,104);finBits(c,b,1)}

function finBits(c,b,front){const[n,vx,vy,cs,z]=FPT[b];for(let i=front?0:1;i<n;i+=2){const h=(i*7919%997)/997,k=(i*4637%991)/991,x=((h*520+(vx-(b===2||b===4||b===6?.25:0))*tick*(.6+k)+Math.sin(tick*.02+i)*9)%520+520)%520-20,y=((k*230+vy*tick*(.6+h))%230+230)%230;c.globalAlpha=b===5||b===7||b===0?.35+.6*Math.abs(Math.sin(tick*.03+i)):.95;c.fillStyle=cs[i%cs.length];c.fillRect(x|0,y|0,z,z===3&&(tick>>3)+i&1?1:z===3?2:z)}c.globalAlpha=1}
function finCG(c,k,z=1,zx=240,zy=135){c.save();if(z!==1){c.translate(zx,zy);c.scale(z,z);c.translate(-zx,-zy)}const t=tick,I=FIN.img;
 if(k==='cg1'){c.drawImage(I.cg1,0,0);c.fillStyle='#8cffd8';c.globalAlpha=.05+.05*Math.sin(t*.05);c.fillRect(229,103,98,57);c.globalAlpha=1;for(let i=0;i<20;i++){const x=203+i*14.2|0;if(((t>>5)+i)%3===0){c.fillStyle='#fff4c0';c.fillRect(x,22+(i%5===2?6:3),1,1)}}for(let i=0;i<16;i++){const x=170+(i*53%200),y=230-((t*.12*(1+i%3*.3)+i*37)%190);c.globalAlpha=.25+.25*Math.sin(t*.04+i);c.fillStyle=i%2?'#a0ffe0':'#ffd0e0';c.fillRect(x|0,y|0,1,1)}c.globalAlpha=1}
 else if(k==='cg2'){c.drawImage(I.cg2,0,0);finChat(c,I.chat7,282,50,150,156,13);finEmo(c,199,40);if((t>>5)&1){c.fillStyle='#e8344c';c.fillRect(53,42,1,1)}}
 else{const f=[0,1,3,1,0,2][(t/22|0)%6];c.fillStyle='#1a1c1e';c.fillRect(0,0,480,270);const y=Math.sin(t*.06)>.4?1:0;c.drawImage(I.cg3,f*282,0,282,270,0,y-1,282,271);c.fillStyle='#2e3033';c.fillRect(282,0,1,270);finEmo(c,214,20);finChat(c,I.chat9,282,8,198,221,17);
  for(let i=0;i<12;i++){const q=(t*.5+i*47)%300,x=258+(i*31%20)+Math.sin(q*.05+i)*8|0,yy=262-q|0;if(q>210)continue;c.globalAlpha=clamp((210-q)/60,0,1)*.95;c.fillStyle=['#ff6c8c','#ffb0c8','#00ffa3'][i%3];for(const[a,b,w]of[[1,0,2],[4,0,2],[0,1,7],[0,2,7],[1,3,5],[2,4,3],[3,5,1]])c.fillRect(x+a,yy+b,w,1)}c.globalAlpha=1}c.restore()}
// 말풍선 이모티콘으로 시청자와 이야기한다: 톡 튀어나왔다가 사라지고, 다음 것으로 바뀐다
function finEmo(c,x,y){const L=128,u=tick%L,n=(tick/L|0)%8;if(u>L-14)return;const d=u<4?5:u<8?-2:u<12?1:Math.sin(u*.09)>.5?-1:0;c.globalAlpha=u<3?.5:1;c.drawImage(FIN.img.emo,n*72,0,72,40,x,y+d,72,40);c.globalAlpha=1}
function finChat(c,m,x,y,w,h,row){const H=m.height,n=(tick/95|0),e=Math.min(1,(tick%95)/12),o=((n+e)*row|0)%H;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(const q of[0,H])c.drawImage(m,x,y-o+q);c.restore()}
function finOne(c,i,k){const b=FTXT[i][1];if(typeof b==='number'){finScene(c,i);c.fillStyle='#02030a';c.fillRect(0,0,480,12);c.fillRect(0,228,480,42)}else finCG(c,b,...(k||[]))}
function finDraw(){g.setTransform(1,0,0,1,0,0);g.fillStyle='#02030a';g.fillRect(0,0,VW,VH);if(!FIN.ok)return;
 if(FIN.ph==='text'||FIN.ph==='out'){const k=FIN.tr,e=k*k*(3-2*k),b=FTXT[FIN.i][1],a=FIN.pi>=0?FTXT[FIN.pi][1]:0;
  if(k<1){const z=1+e*2.2;finOne(g,FIN.pi,b==='cg2'?[z,278,132]:b==='cg3'?[1+e*.9,163,103]:null);const x=FIN.tmp.getContext('2d');x.clearRect(0,0,VW,VH);finOne(x,FIN.i);g.globalAlpha=e;g.drawImage(FIN.tmp,0,0);g.globalAlpha=1}else finOne(g,FIN.i);
  if(FIN.a<1){g.fillStyle=`rgba(2,3,10,${1-FIN.a})`;g.fillRect(0,0,VW,VH)}return}
 for(let i=0;i<60;i++){const y=(i*89+(FIN.sp||0)*24*(CR_DOWN?1:-1)*(.4+i%3*.3))%270;g.globalAlpha=.2+.5*Math.abs(Math.sin(tick*.012+i));g.fillStyle=['#fff6e4','#ffd0e0','#8cf0d0'][i%3];g.fillRect(i*137%480,(y+270)%270|0,1,1)}g.globalAlpha=1}
window.game={CE,mapPts:()=>MPT,bgm:()=>[bg?.id,!!bg?.src,song?.k,!!song?.src,bg?.src?+((ac.currentTime-bg.t).toFixed(1)):0,bufs.size],SAY,quake:()=>quake,HID,inCave,inMaker,mapz:()=>[mz,mapX,mapY],FIN,placeAlice,finStart,finLine,finCred,MZ,inMaze,orgel:()=>orgOn,ICS,BGL,GRN,reap,win,won:()=>won,ring,achAll:f=>{won=new Set(f?ACH.map(a=>a.id):[]);keepWon()},wis,saveNow:store,setSave:v=>{save={...fresh(),...v};store();wr(KEY+'-b',save)},unsit:()=>{sit=false},openTravel,goSpot,song:()=>song,tv:()=>tv,vine,NPCS,CHUNKS,dlg:()=>D,dlgOpen,LB,setEZ:v=>{EZ=v},steep,resetWalls,inWater,startSleep,dress,p,I,GIM,bellT,cfg,platRef,PLAT_ALL,WALLS,flag,setTick:t=>{tick=t},wakeUp,startLine,held,buf,step,draw,press,get:()=>({mode,room,save,cam,tick}),hits,settle,solid,BED,resume,enter,respawn,ROOMS,ITEMS,TRACES,setMode:m=>show(m)};// 콘솔에서 확인할 때 사용
// 그림이 다 온 뒤에 시작한다
$('go').disabled=true;$('go').textContent='불러오는 중';
{const at=[SCENES[0].x*T+240,SCENES[0].y*T+135],D=c=>Math.hypot(c.cx+480-at[0],c.cy+352-at[1]);chunks.sort((a,b)=>D(a)-D(b));const s=load(),b=s&&BENCHES.find(b=>b.id===s.bench);if(b){const q=c=>Math.hypot(c.cx+480-b.x*T,c.cy+352-b.y*T);const z=[...chunks].sort((x,y)=>q(x)-q(y)).slice(0,4);chunks.sort((x,y)=>z.includes(y)-z.includes(x))}}
const get=c=>new Promise((k,n)=>{if(c.complete&&c.naturalWidth){k();return}c.rq=1;c.onload=k;c.onerror=e=>{c.rq=0;n(e)};c.src=c.nm});
const first=chunks.slice(0,8),rest=chunks.slice(8);
Promise.all([fetch('mask.json').then(r=>r.json()),...[hero,props,bed,icons,bigroot,bard,mural,crowI,grainI,millI,bladeI,barnI,hanbok,yukiI,iceI,wbellI,cityI,walkI,coatI,watchI,aliceI,...wisA,...Object.values(OV)].map(i=>i.decode()),...first.map(get)]).then(([rows])=>{loadMask(rows);{muralC=mk0(214,112);const m=muralC.getContext('2d');m.drawImage(mural,0,0);for(let y=0;y<112;y++)for(let x=0;x<214;x++)if(solid(MURAL[0]+x,MURAL[1]+y+3))m.clearRect(x,y,1,1)}wear(heroF,()=>true);dress();carve();document.fonts?.load?.('11px Galmuri11','가나다 ←→').then(carve).catch(()=>{});$('go').disabled=false;$('go').textContent='새로 시작';(async()=>{for(const c of rest)await get(c).catch(()=>get(c).catch(()=>{}))})();if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data)}).catch(()=>{$('go').textContent='그림을 불러오지 못했습니다. 새로고침해 주세요'});
}
