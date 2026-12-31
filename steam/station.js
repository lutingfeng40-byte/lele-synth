'use strict';
const $=id=>document.getElementById(id), show=(id,on=true)=>$(id).hidden=!on;
const work=$('work'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const key='lele_steam_station_v1';
const names=['水','火','金属','车轮','蒸汽','蒸汽机','蒸汽机车'];
const pairs=[[0,1],[2,4],[3,5]], stations=['市集','工厂'], goods=['粮食','零件'];
const recipes=pairs.map(([a,b],i)=>`${names[a]}＋${names[b]} → ${names[i+4]}`);
const clues=['看看水塔和炉门。水受热沸腾后，冒出来的水蒸气能推动机器。','蒸汽有了！找一种坚硬的材料，造一台能把蒸汽的力量变成运动的机器。','机器能动了，还需要什么，才能让它沿着铁轨往前走？','把蒸汽机车拖到虚线框里，也可以先点机车，再点车头空位。','市集等着粮食，工厂缺少零件。扳道岔可以换方向，点货车可以换货物。'];
let save={level:0,routes:0,seen:false,mute:false};
try{
 const data=JSON.parse(localStorage.getItem(key));
 if(data&&[0,1,2,3].includes(data.level)&&[0,1,2,3].includes(data.routes))save={level:data.level,routes:data.routes,seen:!!data.seen,mute:!!data.mute};
}catch{}
function store(){try{localStorage.setItem(key,JSON.stringify(save))}catch{tell('本次进度只能保留到关闭页面。')}}
let math,level,selected,installed,dispatch,route,cargo,count,phase,noticeTimer,timer,audio;
const asset=name=>window.STEAM_ASSETS?.[name]??`assets/${name}.webp`;
function picture(name,cls=''){return `<img class="${cls}" src="${asset(name)}" alt="">`}
const wheel=picture('wheel','wheel');
$('wheels').innerHTML=wheel.repeat(4);
$('steam').innerHTML=Array.from({length:6},(_,i)=>`<i style="animation-delay:-${i/4}s"></i>`).join('');
function tone(hz=170,duration=.09,end=80){
 if(save.mute||!window.AudioContext)return;
 audio??=new AudioContext();
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain();
 o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(.14,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+duration);
 o.connect(v).connect(audio.destination);o.start();o.stop(t+duration);
}
function whistle(){tone(460,.85,570);tone(685,.92,850);burst($('hook'),true)}
function muteIcon(){const b=$('sound');b.title=save.mute?'打开声音':'静音';b.setAttribute('aria-label',b.title);$('waves').style.display=save.mute?'none':''}
$('sound').onclick=()=>{save.mute=!save.mute;muteIcon();store();tone()};muteIcon();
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
 clearTimeout(timer);tell('');phase='home';show('opening',false);show('work',false);show('era',false);show('sound');show('home');
 $('dial').classList.toggle('won',!!save.routes);modes(false);
}
function modes(on){show('modes',on);show('start',!on);$(on?'free':'start').focus({preventScroll:true})}
$('skip').onclick=home;$('start').onclick=()=>{tone();modes(true)};$('cancel').onclick=()=>modes(false);$('back').onclick=home;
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
 tell('');tone();
 if(i===6||selected===6||selected===null){selected=i}
 else if(i===selected){selected=null}
 else{
  const k=pairs.findIndex(pair=>pair.includes(i)&&pair.includes(selected));
  if(k===-1){tell(`没合成，${names[selected]}还在。换一种材料试试！`);bob($('slot'));return}
  selected=k+4;level=Math.max(level,k+1);save.level=Math.max(save.level,level);store();
  $('pose').src=asset('pose5');bob($('driver'));burst($('slot'),k===0);tone(260,.36,640);
 }
 render();bob($('slot'));
}
$('choices').onclick=e=>{const b=e.target.closest('button');if(b)choose(Number(b.dataset.id))};
$('tank').onclick=()=>choose(0);$('stove').onclick=()=>choose(1);
function hook(){
 if(phase!=='station')return;
 if(!installed&&selected!==6){bob($('hook'));return tell(level===3?'先点蒸汽机车，再点车头。':'缺一台能拉车的机器，先合成蒸汽机车。')}
 installed=dispatch=true;selected=null;show('sign');$('pose').src=asset('pose4');tell('');guide(false);render();$('lever').focus();bob($('train'));burst($('hook'));tone(220,.23,50);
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
function swap(){cargo=1-cargo;render();tone();bob($('cars'))}
function switchRoute(){route=1-route;render();tone();bob($('driver'));bob($('route'))}
$('lever').onclick=switchRoute;$('cargo').onclick=swap;
$('driver').onclick=()=>dispatch?switchRoute():tell(clues[level]);
$('craft').onclick=()=>{dispatch=false;selected=null;show('sign',false);render();tell('点车头，回到发车任务。')};
$('minus').onclick=()=>{count--;render();tone()};$('add').onclick=()=>{count++;render();tone()};
function travel(night){
 if(phase!=='station'||!installed)return;
 if(!night&&route!==cargo){bob($('cargo'));return tell(`${stations[route]}要${goods[route]}。换货或扳道岔吧！`)}
 if(!night&&math&&count!==3){bob($('count'));return tell(count<3?`还差 ${18-count*6} 箱，试试加车厢。`:'多了 6 箱，试试摘一节。')}
 guide(false);tell('');phase=night?'night':'running';work.className=phase;$('driver').disabled=true;$('train').inert=true;
 show('dispatch',false);show('nightControls',night);show('fast',!night);whistle();
 if(night)$('horn').focus();else{$('fast').focus();later(arrive,3600)}
}
$('go').onclick=()=>travel(false);$('tour').onclick=()=>travel(true);$('horn').onclick=whistle;$('stop').onclick=station;
function arrive(){
 if(phase!=='running')return;clearTimeout(timer);phase='arrived';work.className='arrived '+(route?'factory':'market');
 save.routes|=1<<route;store();show('fast',false);$('pose').src=asset(route?'pose5':'pose2');
 $('glints').innerHTML=[12,24,66,78].map((x,i)=>`<i style="left:${x}%;top:${route?58-i%2*12:i%2?26:14}%;animation-delay:${i*.14}s"></i>`).join('');
 $('earned').textContent=route?'工厂开工了！':'市集开张了！';$('result').textContent=save.routes===3?'两站送达 · 夜游已开启':`${goods[cargo]}送到了 · 还有一站`;
 $('again').textContent=save.routes===3?'回到车站':`再去${stations[1-route]}`;tone(830,.44,750);
 later(()=>{show('end');burst($('earned'));$('again').focus()},1050);
}
$('fast').onclick=arrive;$('again').onclick=()=>{route=cargo=1-route;station()};
$('next').onclick=()=>{phase='electric';work.className='electric';show('end',false);show('bulb');$('glints').replaceChildren();$('pose').src=asset('pose7');$('light').disabled=false;$('light').textContent='点亮第一盏灯';$('light').focus()};
$('light').onclick=()=>{work.classList.add('lit');$('light').textContent='电气时代 · 灯亮了！';$('light').disabled=true;burst($('driver'));tone(500,.55,1060)};
$('return').onclick=station;
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(phase==='arrived'&&$('end').hidden)return;if(phase==='intro')enterStation();else if(phase==='running')arrive();else if(phase==='night'||phase==='electric')station();else if(phase==='station'&&!$('guide').hidden)guide(false);else home()});
document.addEventListener('visibilitychange',()=>{$('game').classList.toggle('paused',document.hidden);if(document.hidden&&phase==='running')arrive()});
phase='opening';$('skip').focus();later(home,6000);
const cover=new Image();cover.src=asset('era-2-steam');cover.decode().then(()=>{if(phase==='opening'){$('opening').classList.add('ready');later(home,3550)}}).catch(()=>{if(phase==='opening')home()});
for(const name of ['grain','parts','pose2','pose5','pose7','era-1-civilization-b','era-3-electric'])new Image().src=asset(name);
