'use strict';
// 8 bars of call and response; frequencies are relative to each scene's tonic.
function createScore(){
 const tracks=[
  ['洪荒·溪谷',74,196,'0..2.4..7.4.2...4.7..9..c...9.7.',[0,5,9,7,0,5,2,7]],
  ['文明·田歌',86,220,'4.79c.9.7.4.2.0.2.47.9..7.42.4..',[0,9,5,7,4,9,5,0]],
  ['蒸汽·远行',106,174.614,'0.47.7.9c.97.4..2.24.7.49.74.2..',[0,5,2,7,9,5,7,0]],
  ['电气·星灯',112,246.942,'7..4.2.07.9..c.9.47.9.74.2.4..0.',[9,5,0,7,9,2,5,7]],
  ['信息·回声',118,207.652,'4.7.2..9.7.4c.7.9..4.0.2.47.2.0.',[2,9,5,0,2,5,9,7]],
  ['星际·远岸',64,164.814,'9...c..7..4...2.0...4...7..9..c.',[9,5,0,4,9,2,5,0]]
 ].map(([name,bpm,root,line,bass])=>({name,bpm,root,line,bass}));
 let ac,fx,bus,timer=null,track=0,step=0,next=0,enabled=true,noise,night=false;
 function unlock(){
  try{
   if(!ac){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ac=new Audio();fx=ac.createGain();fx.gain.value=+enabled;fx.connect(ac.destination)}
   if(!document.hidden&&['suspended','interrupted'].includes(ac.state))ac.resume().catch(()=>{});
   return ac;
  }catch{return null}
 }
 function voice(output,f,t,d,v,w='sine',end=f,attack=.014){
  const o=ac.createOscillator(),g=ac.createGain();o.type=w;o.frequency.setValueAtTime(f,t);if(end!==f)o.frequency.exponentialRampToValueAtTime(end,t+d);
  g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(d*.4,attack));g.gain.exponentialRampToValueAtTime(.00001,t+d);
  o.connect(g).connect(output);o.start(t);o.stop(t+d+.01);
 }
 function note(f,delay,d,v,w,end){if(enabled&&!document.hidden&&unlock())voice(fx,f,ac.currentTime+delay,d,v,w,end)}
 function air(delay,d,cut,v){
  if(!enabled||document.hidden||!unlock())return;
  if(!noise){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const samples=noise.getChannelData(0);for(let n=0;n<samples.length;n++)samples[n]=Math.random()*2-1}
  const b=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+delay;
  b.buffer=noise;filter.type='bandpass';filter.frequency.value=cut;g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(v,t+.022);g.gain.exponentialRampToValueAtTime(.00001,t+d);
  b.connect(filter).connect(g).connect(fx);b.start(t);b.stop(t+d);
 }
 function cue(key){
  switch(key){
   case 'water':air(0,.6,1700,.055);[520,740,620].forEach((f,i)=>note(f,i*.09,.17,.048,'sine',f*1.5));break;
   case 'fire':air(0,.7,700,.14);air(.18,.21,2300,.07);break;
   case 'steam':air(0,.98,2500,.092);air(.09,.87,1100,.09);break;
   case 'lock':note(290,0,.09,.08,'triangle',90);note(850,.065,.135,.032);air(.05,.09,3200,.07);break;
   case 'train':air(0,.8,1300,.1);note(438,0,.82,.065,'triangle',485);note(658,.04,.87,.046,'sine',725);break;
   case 'rail':for(const t of [0,.105]){air(t,.12,980,.1);note(130,t,.125,.065,'triangle',65)}break;
   case 'power':note(148,0,.35,.062,'triangle',592);note(888,.12,.42,.03);break;
   case 'data':[440,660,990].forEach((f,i)=>note(f,i*.055,.12,.036));break;
   case 'thrust':air(0,.9,430,.16);note(76,0,.74,.07,'sine',158);break;
   case 'win':[392,494,587.33,880,784].forEach((f,i)=>{note(f,i*.115,.78,.064,'triangle');note(f*1.5,i*.115+.025,.54,.018)});break;
   case 'retry':note(320,0,.24,.042,'triangle',164);break;
  }
 }
 function schedule(){
  if(!bus||document.hidden)return;
  const {bpm,root,line,bass}=tracks[track],beat=30/bpm*(night?1.3:1),hz=n=>root*2**(n/12);
  if(next<ac.currentTime)next=ac.currentTime+.025;
  while(next<ac.currentTime+.28){
   const i=step%8,bar=(step>>3)%8,b=bass[bar],m=parseInt(line[step%32],16),t=next;
   if(i===0){voice(bus,hz(b-12),t,beat*7,.058);voice(bus,hz(b+7),t+.02,beat*8,.019,'sine',hz(b+7),.18)}
   if(i===4&&track!==5)voice(bus,hz(b-5),t,beat*3,.027,'triangle');
   if(Number.isFinite(m)){
    const f=hz(m+(bar>=4&&i===0&&m<7?12:0)),pluck=track===1||track===2||track===4;
    voice(bus,f,t,beat*(pluck?2.35:4),.055,pluck?'triangle':'sine',f,pluck?.009:.06);
    voice(bus,f*2,t+.008,beat*1.6,.012);if(bar%2||night)voice(bus,f*2,t+beat*1.5,beat*2,.009);
   }
   if(track>=2&&track<=4&&!night){if(i%4===0)voice(bus,115,t,.18,.043,'sine',49);if(i%4===2)voice(bus,track===2?320:1250,t,.08,.017,'triangle',230)}
   next+=beat;step++;
  }
 }
 function stop(){clearInterval(timer);timer=null;if(bus){const old=bus;bus=null;old.gain.cancelScheduledValues(ac.currentTime);old.gain.setTargetAtTime(0,ac.currentTime,.045);setTimeout(()=>old.disconnect(),320)}}
 function play(index){if(!tracks[index]||!unlock())return false;if(bus&&track===index)return true;stop();track=index;step=0;next=ac.currentTime+.04;bus=ac.createGain();bus.connect(ac.destination);bus.gain.value=0;bus.gain.setTargetAtTime(.68,ac.currentTime,.12);schedule();timer=setInterval(schedule,90);return true}
 function effects(on){enabled=on;if(fx)fx.gain.setTargetAtTime(+on,ac.currentTime,.006)}
 document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else unlock()});
 for(const e of ['pointerdown','keydown'])document.addEventListener(e,()=>{if(ac&&ac.state!=='running')unlock()},{capture:true});
 return {tracks,unlock,note,cue,play,stop,effects,night:on=>night=on,get bus(){return bus},get step(){return step},get timer(){return timer}};
}

const $=id=>document.getElementById(id), show=(id,on=true)=>$(id).hidden=!on;
const work=$('work'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const key=window.stationHost?'lele_steam_quest_v1':'lele_steam_station_v1';
const names=['水','火','金属','车轮','蒸汽','蒸汽机','蒸汽机车'];
const pairs=[[0,1],[2,4],[3,5]], stations=['市集','工厂'], goods=['粮食','零件'];
const recipes=pairs.map(([a,b],i)=>`${names[a]}＋${names[b]} → ${names[i+4]}`);
const clues=['看看水塔和炉门。水受热沸腾后，冒出来的水蒸气能推动机器。','蒸汽有了！找一种坚硬的材料，造一台能把蒸汽的力量变成运动的机器。','机器能动了，还需要什么，才能让它沿着铁轨往前走？','把蒸汽机车拖到虚线框里，也可以先点机车，再点车头空位。','市集等着粮食，工厂缺少零件。扳道岔可以换方向，点货车可以换货物。'];
let save={level:0,routes:0,seen:false,mute:false};
try{
 const data=JSON.parse(localStorage.getItem(key));
 if(data&&[0,1,2,3].includes(data.level)&&[0,1,2,3].includes(data.routes))save={level:data.level,routes:data.routes,seen:!!data.seen,mute:!!data.mute,noMusic:!!data.noMusic};
}catch{}
function store(){try{localStorage.setItem(key,JSON.stringify(save))}catch{tell('本次进度只能保留到关闭页面。')}}
let math,level,selected,installed,dispatch,route,cargo,count,phase,noticeTimer,timer,audio;
const asset=name=>window.STEAM_ASSETS?.[name]??`assets/${name}.webp`;
function picture(name,cls=''){return `<img class="${cls}" src="${asset(name)}" alt="">`}
const wheel=picture('wheel','wheel');
$('wheels').innerHTML=wheel.repeat(4);
$('steam').innerHTML=Array.from({length:6},(_,i)=>`<i style="animation-delay:-${i/4}s"></i>`).join('');
const host=window.stationHost,score=host?.score||createScore();
let railTimer;
function tone(hz=170,duration=.09,end=80){score.note(hz,0,duration,.085,'triangle',end)}
function whistle(){score.cue('train');burst($('hook'),true)}
function trackNoise(on=false,night=false){
 clearInterval(railTimer);score.night(night);
 if(on){score.cue('steam');railTimer=setInterval(()=>score.cue('rail'),night?780:470)}
}
function mixUI(){
 const muted=host?!host.fx():save.mute,playing=host?host.music():!save.noMusic;
 const b=$('sound'),m=$('bgm');b.title=muted?'打开音效':'关闭音效';b.setAttribute('aria-label',b.title);$('waves').style.display=muted?'none':'';
 m.title=playing?'关闭音乐':'打开音乐';m.setAttribute('aria-label',m.title);m.setAttribute('aria-pressed',String(playing));m.textContent=playing?'♫':'♫̸';
 if(!host)score.effects(!muted);
}
function beginScore(){if(!host&&!save.noMusic)score.play(2)}
$('sound').onclick=()=>{if(host)host.toggleFx();else{save.mute=!save.mute;store()}mixUI();tone()};
$('bgm').onclick=()=>{if(host)host.toggleMusic();else{save.noMusic=!save.noMusic;if(save.noMusic)score.stop();else beginScore();store()}mixUI()};mixUI();

function burst(el,mist=false){
 if(reduced.matches)return;
 const r=el.getBoundingClientRect();
 for(let i=0;i<16;i++){
  const spark=document.createElement('i');if(mist)spark.className='mist';
  spark.style.cssText=`left:${r.x+r.width*.5}px;top:${r.y+r.height*.4}px;--x:${Math.random()*200-100}px;--y:${-Math.random()*155}px;animation-delay:${i*9}ms`;
  $('dust').append(spark);spark.onanimationend=()=>spark.remove();
 }
}
function bob(el){if(!reduced.matches)el.animate([{transform:'scale(1)'},{transform:'scale(.89) rotate(-4deg)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:440})}
function tell(msg){clearTimeout(noticeTimer);show('notice',!!msg);$('notice').textContent=msg;if(msg)noticeTimer=setTimeout(()=>show('notice',false),2700)}
function later(fn,ms){clearTimeout(timer);timer=setTimeout(fn,reduced.matches?160:ms)}
function home(){
 trackNoise();if(host)return host.close();
 clearTimeout(timer);tell('');phase='home';show('opening',false);show('work',false);show('era',false);show('sound');show('home');
 $('dial').classList.toggle('won',!!save.routes);modes(false);
}
function modes(on){show('modes',on);show('start',!on);$(on?'free':'start').focus({preventScroll:true})}
$('skip').onclick=home;$('start').onclick=()=>{beginScore();tone();modes(true)};$('cancel').onclick=()=>modes(false);$('back').onclick=home;
function enter(isMath){
 math=isMath;show('home',false);tone();
 if(save.seen)return reset(save.level);
 phase='intro';show('era');show('sound',false);$('era').focus();later(enterStation,3600);
}
function enterStation(){if(phase!=='intro')return;clearTimeout(timer);save.seen=true;store();reset(save.level)}
$('free').onclick=()=>enter(false);$('math').onclick=()=>enter(true);$('era').onclick=enterStation;
function reset(start){
 level=start;selected=level===3?6:null;installed=dispatch=false;route=cargo=save.routes===1?1:0;count=2;
 show('sign');station();
}
function station(){
 trackNoise();
 phase='station';show('era',false);work.className='';show('work');show('sound');show('end',false);show('bulb',false);show('fast',false);show('nightControls',false);
 $('glints').replaceChildren();$('desk').inert=false;$('train').inert=false;$('driver').disabled=false;$('pose').src=asset('pose4');
 guide(false);tell('');render();$(dispatch?'lever':'tank').focus({preventScroll:true});
}
function guide(on){
 show('guide',on);work.classList.toggle('open',on);$('hint').setAttribute('aria-expanded',String(on));
 if(on){$('clue').classList.remove('expanded');measure();$('close').focus()}
}
function measure(){const span=$('clue').firstChild;span.style.setProperty('--shift',Math.min(0,$('clue').clientWidth-span.scrollWidth-24)+'px')}
window.addEventListener('resize',measure);
$('hint').onclick=()=>guide($('guide').hidden);$('close').onclick=()=>{guide(false);$('hint').focus()};
$('clue').onclick=()=>{$('clue').classList.toggle('expanded');measure()};
$('recipe').onclick=()=>{$('clue').firstChild.textContent=level<3?recipes[level]:clues[installed?4:3];$('clue').classList.add('expanded')};
$('resetRun').onclick=()=>reset(0);
$('sign').onclick=()=>{if(!math)show('sign',false);else tell(!dispatch?clues[level]:count===3?'正好 18 箱，检查货物就能发车。':count===4?'多了 6 箱，试试摘一节。':`还差 ${18-count*6} 箱，试试加车厢。`)};
function item(i){return `<span class="item icon${i}" aria-hidden="true">${['','','',wheel.replace('class="wheel"',''),'♨',picture('engine'),picture('loco')][i]}</span>${names[i]}`}
function render(){
 const index=installed?4:level;
 $('mission').textContent=dispatch?(math?'每节 6 箱，装满 18 箱':`${stations[route]}需要${goods[route]} · 车上是${goods[cargo]}`):['点水塔和炉门，造出蒸汽','给蒸汽装上金属外壳','蒸汽机还缺一组车轮','把机车放到车头空位'][level];
 $('sign').firstElementChild.textContent=dispatch?'送货到'+stations[route]:'第一班车';
 $('clue').firstChild.textContent=clues[index];measure();
 $('book').innerHTML=recipes.slice(0,save.level).map(r=>`<div>${r}</div>`).join('')||'等你合出第一件发明';
 for(let i=0;i<2;i++)if(save.routes&(1<<i))$('book').innerHTML+=`<div>✓ ${stations[i]}已送达</div>`;
 show('tank',!dispatch);show('stove',!dispatch);show('dispatch',dispatch);show('forge',!dispatch);show('route',dispatch);show('count',math);show('tour',save.routes===3);
 const ready=route===cargo&&(!math||count===3);
 $('route').lastElementChild.textContent=`${route?'→':'←'} ${stations[route]} · ${ready?'就绪':route!==cargo?'换货':'调车厢'}`;
 $('route').classList.toggle('wrong',!ready);$('route').style.left=route?'auto':'6%';$('route').style.right=route?'6%':'auto';
 $('cargo').textContent=`换货：${goods[cargo]}`;$('lever').textContent=`扳道岔 · ${stations[route]}`;
 $('count').querySelector('b').textContent=`${count}节 / ${count*6}箱`;$('minus').disabled=count<=1;$('add').disabled=count>=4;
 $('train').style.setProperty('--cars',count);$('cars').innerHTML=`<span class="car">${picture(cargo?'parts':'grain','body')}${wheel}${wheel}</span>`.repeat(count);
 $('hook').className=installed?'':'empty'+(selected===6?' target':'');$('hook').setAttribute('aria-label',installed?'查看发车任务':'车头空位');
 const active=document.activeElement?.dataset.id;
 $('choices').innerHTML=names.slice(0,4+level).map((_,i)=>`<button data-id="${i}" aria-pressed="${selected===i}">${item(i)}</button>`).join('');
 if(active!==undefined)$('choices').children[active]?.focus({preventScroll:true});
 $('slot').innerHTML=selected===null?'选两件材料':item(selected);$('slot').classList.toggle('ready',selected===6);
 $('slot').setAttribute('aria-label',selected===null?'合成台':names[selected]+(selected===6?'，点选或拖到车头':'，点击放回'));
}
function choose(i){
 if(phase!=='station'||dispatch)return;
 tell('');if(i<2)score.cue(i?'fire':'water');else tone();
 if(i===6||selected===6||selected===null){selected=i}
 else if(i===selected){selected=null}
 else{
  const k=pairs.findIndex(pair=>pair.includes(i)&&pair.includes(selected));
  if(k===-1){tell(`没合成，${names[selected]}还在。换一种材料试试！`);bob($('slot'));return}
  selected=k+4;level=Math.max(level,k+1);save.level=Math.max(save.level,level);store();
  $('pose').src=asset('pose5');bob($('driver'));burst($('slot'),k===0);score.cue(k?'lock':'steam');
 }
 render();bob($('slot'));
}
$('choices').onclick=e=>{const b=e.target.closest('button');if(b)choose(Number(b.dataset.id))};
$('tank').onclick=()=>choose(0);$('stove').onclick=()=>choose(1);
function hook(){
 if(phase!=='station')return;
 if(!installed&&selected!==6){bob($('hook'));return tell(level===3?'先点蒸汽机车，再点车头。':'缺一台能拉车的机器，先合成蒸汽机车。')}
 installed=dispatch=true;selected=null;show('sign');$('pose').src=asset('pose4');tell('');guide(false);render();$('lever').focus();bob($('train'));burst($('hook'));score.cue('lock');
}
$('hook').onclick=hook;$('cars').onclick=()=>installed&&dispatch?swap():hook();
$('slot').onclick=e=>{if(dragged&&e.detail)return;if(selected===6){if(installed)hook();else tell('点一下发光的车头空位。')}else{selected=null;render()}};
let ghost,dragged=false;
// Keep a dragged engine from starting a fling that swallows the next tap.
$('slot').addEventListener('touchmove',e=>{if(selected===6&&e.cancelable)e.preventDefault()},{passive:false});
$('slot').onpointerdown=e=>{
 if(selected!==6||e.button!==0||!e.isPrimary)return;
 dragged=false;const slot=$('slot');slot.setPointerCapture(e.pointerId);
 slot.onpointermove=p=>{
  if(!p.isPrimary||Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY)<6&&!ghost)return;
  if(!ghost){ghost=new Image();ghost.id='ghost';ghost.src=asset('loco');document.body.append(ghost)}
  ghost.style.left=p.clientX+'px';ghost.style.top=p.clientY-12+'px';
 };
 slot.onlostpointercapture=slot.onpointercancel=slot.onpointerup=p=>{
  slot.onpointermove=slot.onpointerup=slot.onpointercancel=slot.onlostpointercapture=null;
  if(!ghost)return;ghost.remove();ghost=null;
  dragged=true;
  const r=$('hook').getBoundingClientRect();
  if(p.type==='pointerup'&&p.clientX>=r.left&&p.clientX<=r.right&&p.clientY>=r.top&&p.clientY<=r.bottom)hook();
  else tell('机车已放回，拖到车头虚线框里。');
 };
};
function swap(){cargo=1-cargo;render();score.cue('lock');bob($('cars'))}
function switchRoute(){route=1-route;render();score.cue('lock');bob($('driver'));bob($('route'))}
$('lever').onclick=switchRoute;$('cargo').onclick=swap;
$('driver').onclick=()=>dispatch?switchRoute():tell(clues[level]);
$('craft').onclick=()=>{dispatch=false;selected=null;show('sign',false);render();tell('点车头，回到发车任务。')};
$('minus').onclick=()=>{count--;render();tone()};$('add').onclick=()=>{count++;render();tone()};
function travel(night){
 if(phase!=='station'||!installed)return;
 if(!night&&route!==cargo){bob($('cargo'));return tell(`${stations[route]}要${goods[route]}。换货或扳道岔吧！`)}
 if(!night&&math&&count!==3){bob($('count'));return tell(count<3?`还差 ${18-count*6} 箱，试试加车厢。`:'多了 6 箱，试试摘一节。')}
 guide(false);tell('');phase=night?'night':'running';work.className=phase;$('driver').disabled=true;$('train').inert=true;
 show('dispatch',false);show('nightControls',night);show('fast',!night);whistle();trackNoise(true,night);
 if(night)$('horn').focus();else{$('fast').focus();later(arrive,3600)}
}
$('go').onclick=()=>travel(false);$('tour').onclick=()=>travel(true);$('horn').onclick=whistle;$('stop').onclick=station;
function arrive(){
 if(phase!=='running')return;clearTimeout(timer);phase='arrived';work.className='arrived '+(route?'factory':'market');
 trackNoise();score.cue('win');host?.complete();save.routes|=1<<route;store();show('fast',false);$('pose').src=asset(route?'pose5':'pose2');
 $('glints').innerHTML=[12,24,66,78].map((x,i)=>`<i style="left:${x}%;top:${route?58-i%2*12:i%2?26:14}%;animation-delay:${i*.14}s"></i>`).join('');
 $('earned').textContent=route?'工厂开工了！':'市集开张了！';$('result').textContent=save.routes===3?'两站送达 · 夜游已开启':`${goods[cargo]}送到了 · 还有一站`;
 $('again').textContent=save.routes===3?'回到车站':`再去${stations[1-route]}`;tone(830,.44,750);
 later(()=>{show('end');burst($('earned'));$('again').focus()},1050);
}
$('fast').onclick=arrive;$('again').onclick=()=>{route=cargo=1-route;station()};
$('next').onclick=()=>{phase='electric';work.className='electric';show('end',false);show('bulb');$('glints').replaceChildren();$('pose').src=asset('pose7');$('light').disabled=false;$('light').textContent='点亮第一盏灯';$('light').focus()};
$('light').onclick=()=>{work.classList.add('lit');$('light').textContent='电气时代 · 灯亮了！';$('light').disabled=true;burst($('driver'));score.cue('power')};
$('return').onclick=station;
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(phase==='arrived'&&$('end').hidden)return;if(phase==='intro')enterStation();else if(phase==='running')arrive();else if(phase==='night'||phase==='electric')station();else if(phase==='station'&&!$('guide').hidden)guide(false);else home()});
document.addEventListener('visibilitychange',()=>{$('game').classList.toggle('paused',document.hidden);if(document.hidden&&phase==='running')arrive()});
if(host){show('opening',false);save.seen=true;if(host.loco)save.level=3;enter(host.math)}else{
phase='opening';$('skip').focus();later(home,6000);
const cover=new Image();cover.src=asset('era-2-steam');cover.decode().then(()=>{if(phase==='opening'){$('opening').classList.add('ready');later(home,3550)}}).catch(()=>{if(phase==='opening')home()});
}
for(const name of ['grain','parts','pose2','pose5','pose7','era-1-civilization-b','era-3-electric'])new Image().src=asset(name);
