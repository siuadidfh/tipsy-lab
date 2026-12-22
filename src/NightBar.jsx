import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, ArrowRight, Check, ChevronRight, Dices, Heart, Headphones, LockKeyhole, Martini, Pause, Play, Plus, RotateCcw, SkipForward, Volume2, X } from 'lucide-react';
import { cocktails } from './data';
import CocktailVisual from './components/CocktailVisual';

const menu = ['negroni', 'old-fashioned', 'dry-martini'].map(id => cocktails.find(d => d.id === id));
const edits = {
  negroni: { image: '/images/after-hours-hero.png', word: 'BITTER IS BETTER.', label: '苦甜 · 草本 · 柑橘', note: '金巴利的苦，甜味美思的圆润，最后是金酒的草本尾调。第一口有棱角，下一口就懂了。', strength: '饱满', tag: 'HOUSE FAVORITE' },
  'old-fashioned': { image: '/images/old-fashioned.jpg', word: 'KEEP IT OLD SCHOOL.', label: '橡木 · 焦糖 · 苦精', note: '威士忌站在正中央。一点糖，几滴苦精，一大块冰。好东西，不需要太多解释。', strength: '醇厚', tag: 'THE CLASSIC' },
  'dry-martini': { image: '/images/dry-martini.jpg', word: 'LESS, BUT BETTER.', label: '杜松 · 干爽 · 橄榄', note: '足够冷，足够干，足够直接。金酒与干味美思，在杯中达成一个漂亮的平衡。', strength: '利落', tag: 'FOR THE PURIST' },
};
const tracks = [
  {name:'Midnight, Side A',style:'午夜慢拍',bpm:72,chords:[[130.81,155.56,196,233.08],[116.54,146.83,174.61,220],[103.83,130.81,155.56,196],[98,123.47,146.83,185]],color:'#aa5d3c'},
  {name:'The Last Train',style:'雨夜电钢',bpm:84,chords:[[110,138.59,164.81,207.65],[130.81,164.81,196,246.94],[87.31,110,130.81,164.81],[98,123.47,146.83,196]],color:'#6c8074'},
  {name:'One More Story',style:'低频爵士',bpm:60,chords:[[123.47,146.83,185,220],[110,130.81,164.81,207.65],[98,123.47,146.83,185],[92.5,116.54,138.59,174.61]],color:'#9b6c78'},
];
function stored(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function diceHand(values) {
  const counts=Object.values(values.reduce((a,v)=>({...a,[v]:(a[v]||0)+1}),{})).sort((a,b)=>b-a);
  const unique=[...new Set(values)].sort().join('');
  if(counts[0]===5)return ['五同',50];
  if(counts[0]===4)return ['四同',40];
  if(counts[0]===3&&counts[1]===2)return ['葫芦',35];
  if(unique==='12345'||unique==='23456')return ['大顺',30];
  if(['1234','2345','3456'].some(s=>unique.includes(s)))return ['小顺',25];
  if(counts[0]===3)return ['三同',20];
  if(counts[0]===2&&counts[1]===2)return ['两对',15];
  if(counts[0]===2)return ['一对',10];
  return ['散点',0];
}
const pips={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};

function Modal({children,onClose,className=''}) {
  const ref=useRef(null);
  useEffect(()=>{
    const before=document.activeElement; const old=document.body.style.overflow; document.body.style.overflow='hidden';
    ref.current?.querySelector('button')?.focus();
    const keys=e=>{
      if(e.key==='Escape')onClose();
      if(e.key==='Tab') { const items=[...ref.current.querySelectorAll('button:not(:disabled),select,input,a[href]')]; const first=items[0],last=items.at(-1); if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();} }
    };
    document.addEventListener('keydown',keys);
    return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',keys);before?.focus();};
  },[]);
  return <div className="nb-overlay" onClick={onClose}><section className={`nb-modal ${className}`} role="dialog" aria-modal="true" aria-labelledby="nb-modal-title" ref={ref} onClick={e=>e.stopPropagation()}><button className="nb-close" onClick={onClose} aria-label="关闭弹窗"><X size={19}/></button>{children}</section></div>;
}

function Mixer({drink,onClose,onServe}) {
  const [step,setStep]=useState(0),[done,setDone]=useState(false),[busy,setBusy]=useState(false),[progress,setProgress]=useState(0);
  const interval=useRef(null);
  useEffect(()=>()=>clearInterval(interval.current),[]);
  const actions=[['冰镇杯身','先让杯子安静下来。','冰杯'],['量取酒液','按配方倒入，比例决定风味。','倒入原料'],['搅拌融合','让冰与酒液充分接触。','开始搅拌'],['完成装饰','最后一点香气，留在杯口。','完成这一杯']];
  const start=()=>{if(busy)return;setBusy(true);setProgress(0);let p=0;interval.current=setInterval(()=>{p+=5;setProgress(p);if(p>=100){clearInterval(interval.current);setBusy(false);if(step===3)setDone(true);else setStep(s=>s+1);setProgress(0);}},55);};
  const liquids=drink.ingredients.filter(i=>i.amount.includes('ml'));
  return <Modal onClose={onClose} className="nb-mix-modal"><div className="nb-mix-stage"><span className="nb-kicker">BEHIND THE BAR / 01</span><div className={`nb-mix-glass ${busy&&step===2?'stirring':''}`}><CocktailVisual id="night-mixer" drinkId={drink.id} glass={drink.glass} color={drink.color} ice={step>0} fill={step>1||done?68:step===1&&busy?progress*.68:0} garnish={done} pouring={step===1&&busy}/></div><span className="nb-mix-stage-label">{done?'READY TO SERVE':busy?'IN THE MAKING':`STEP 0${step+1} / 04`}</span><h3>{drink.en}</h3><p>{edits[drink.id].label}</p></div><div className="nb-mix-instructions"><span className="nb-kicker">THE RITUAL</span><h2 id="nb-modal-title">{done?'这一杯，到位。':actions[step][0]}</h2><p>{done?'你的吧位已经留好。端上去，让唱片继续转。':actions[step][1]}</p><div className="nb-step-track">{actions.map((a,i)=><span key={i} className={i===step?'active':i<step||done?'done':''}>{i<step||done?<Check size={14}/>:i+1}<small>{a[0]}</small></span>)}</div><div className="nb-recipe-list">{liquids.map(i=><div key={i.name}><span>{i.name}</span><b>{i.amount}</b></div>)}<div><span>装饰</span><b>{drink.id==='dry-martini'?'橄榄':'橙皮'}</b></div></div><div className="nb-progress"><i style={{width:`${progress}%`}}/></div><button className="nb-button copper" disabled={busy} onClick={done?()=>onServe(drink):start}>{done?'端上我的吧台':busy?'正在'+actions[step][2]+'…':actions[step][2]}{done?<ArrowUpRight size={17}/>:<ArrowRight size={17}/>}</button><small className="nb-simulation">互动调酒演示 · 在真实吧台，冰镇与搅拌需要更久。</small></div></Modal>;
}

function DiceTable({onClose}) {
  const [values,setValues]=useState([1,3,5,2,6]),[held,setHeld]=useState([]),[round,setRound]=useState(0),[rolling,setRolling]=useState(false),[best,setBest]=useState(()=>stored('afterhours-dice-best',0));
  const timer=useRef(null);useEffect(()=>()=>clearInterval(timer.current),[]);
  const [hand,bonus]=diceHand(values); const score=values.reduce((a,b)=>a+b,0)+bonus;
  function roll(){if(rolling||round>=3)return;setRolling(true);let turns=0;timer.current=setInterval(()=>{const next=values.map((v,i)=>held.includes(i)?v:1+Math.floor(Math.random()*6));setValues(next);if(++turns===10){clearInterval(timer.current);setRolling(false);setRound(r=>r+1);const total=next.reduce((a,b)=>a+b,0)+diceHand(next)[1];if(round===2&&total>best){setBest(total);try{localStorage.setItem('afterhours-dice-best',JSON.stringify(total));}catch{}}}},75);}
  return <Modal onClose={onClose} className="nb-dice-modal"><span className="nb-kicker">TABLE GAME NO. 01</span><h2 id="nb-modal-title">今晚，手气怎么样？</h2><p>三次机会。点骰子留住点数，再掷剩下的。</p><div className="nb-felt"><span className="nb-felt-logo">THE AFTER HOURS CLUB</span><div className="nb-dice-row">{values.map((v,i)=><button key={i} className={`nb-die ${held.includes(i)?'held':''} ${rolling&&!held.includes(i)?'rolling':''}`} disabled={round===0||rolling||round===3} onClick={()=>setHeld(h=>h.includes(i)?h.filter(x=>x!==i):[...h,i])} aria-label={`骰子${i+1}：${v}点${held.includes(i)?'，已锁定':''}`} aria-pressed={held.includes(i)}>{Array.from({length:9},(_,n)=><i key={n} className={pips[v].includes(n)?'pip':''}/>)}{held.includes(i)&&<LockKeyhole size={12}/>}</button>)}</div><div className="nb-dice-result"><span>{round===0?'开局见真章':rolling?'…':hand}</span><strong>{round===0?'—':score}<small>POINTS</small></strong></div></div><div className="nb-dice-meta"><span>回合 <b>{round} / 3</b></span><span>本机最佳 <b>{best||'—'}</b></span></div><button className="nb-button copper" onClick={round===3?()=>{setRound(0);setHeld([]);}:roll} disabled={rolling||round>0&&round<3&&held.length===5}>{round===3?<RotateCcw size={17}/>:<Dices size={17}/>} {round===3?'再来一局':rolling?'骰盅落定中…':round===0?'开局，掷骰':'再掷一次'}</button>{held.length===5&&round<3&&<p className="nb-hint">松开至少一颗骰子，即可继续。</p>}<details className="nb-rules"><summary>怎么看牌型？<Plus size={13}/></summary><p>总分 = 五骰点数之和 + 牌型分。五同 50 · 四同 40 · 葫芦 35 · 大顺 30 · 小顺 25 · 三同 20 · 两对 15 · 一对 10。只比手气，不设喝酒惩罚。</p></details></Modal>;
}

export default function NightBar(){
  const [filter,setFilter]=useState('全部'),[savedOnly,setSavedOnly]=useState(false),[saved,setSaved]=useState(()=>stored('afterhours-saved',[]));
  const [modal,setModal]=useState(null),[selected,setSelected]=useState(menu[0]),[served,setServed]=useState(null),[toast,setToast]=useState(''),[clinking,setClinking]=useState(false);
  const [playing,setPlaying]=useState(false),[track,setTrack]=useState(0),[audioReady,setAudioReady]=useState(false);
  const audio=useRef(null),audioTimer=useRef(null),toastTimer=useRef(null),clinkTimer=useRef(null),musicIntent=useRef(false);
  const shown=menu.filter(d=>(filter==='全部'||filter==='苦感'&&d.id==='negroni'||filter==='威士忌'&&d.base==='威士忌'||filter==='金酒'&&d.base==='金酒')&&(!savedOnly||saved.includes(d.id)));
  const notify=text=>{setToast(text);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),3500);};
  useEffect(()=>{try{localStorage.setItem('afterhours-saved',JSON.stringify(saved));}catch{}},[saved]);
  useEffect(()=>()=>{clearInterval(audioTimer.current);clearTimeout(toastTimer.current);clearTimeout(clinkTimer.current);audio.current?.close();},[]);
  function toggleSave(id){setSaved(s=>s.includes(id)?s.filter(x=>x!==id):[...s,id]);}
  function openDrink(d){setSelected(d);setModal('drink');}
  function mixDrink(d){setSelected(d);setModal('mix');}
  function serve(d){setServed(d);setModal(null);notify(`${d.en} 已上吧台。今晚按你的节奏。`);}
  function scrollTo(id){document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});}
  async function playMusic(index=track){
    const nextIntent=!(playing&&index===track);musicIntent.current=nextIntent;
    if(!nextIntent){clearInterval(audioTimer.current);await audio.current?.suspend();setPlaying(false);return;}
    try{
      const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext){notify('当前环境暂不支持声音播放');return;}
      if(!audio.current)audio.current=new AudioContext();
      const ctx=audio.current;await ctx.resume();if(!musicIntent.current)return;
      clearInterval(audioTimer.current);setTrack(index);setPlaying(true);setAudioReady(true);let beat=0;const t=tracks[index];
      const tick=()=>{const chord=t.chords[Math.floor(beat/4)%4];const now=ctx.currentTime;
        const note=(hz,offset,length,volume,type='sine')=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type;osc.frequency.value=hz;gain.gain.setValueAtTime(0,now+offset);gain.gain.linearRampToValueAtTime(volume,now+offset+.018);gain.gain.exponentialRampToValueAtTime(.001,now+offset+length);osc.connect(gain);gain.connect(ctx.destination);osc.start(now+offset);osc.stop(now+offset+length+.03);};
        if(beat%4===0)chord.forEach((hz,i)=>note(hz,i*.04,2.5,.023));
        if(beat%2===0)note(chord[beat%4]/2,0,.6,.065);
        if(beat%2===1)note(chord[(beat+1)%4]*2,0,.8,.019);
        beat++;};tick();audioTimer.current=setInterval(tick,60000/t.bpm);
    }catch{setPlaying(false);musicIntent.current=false;notify('声音暂时无法播放，请再试一次');}
  }
  function nextTrack(){const next=(track+1)%tracks.length;if(playing)playMusic(next);else setTrack(next);}
  function clink(){setClinking(true);notify('叮。敬今晚。');clearTimeout(clinkTimer.current);clinkTimer.current=setTimeout(()=>setClinking(false),700);if(audio.current&&audio.current.state==='running'){const ctx=audio.current,osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=2100;gain.gain.setValueAtTime(.035,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.7);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.7);}}
  return <div className="nightbar">
    <header className="nb-header"><a className="nb-brand" href="#" onClick={e=>{e.preventDefault();scrollTo('nb-top');}}><span className="nb-brand-cn">微醺<span>®</span></span><span className="nb-brand-divider"/><span className="nb-brand-en">AFTER<br/>HOURS CLUB</span></a><nav aria-label="小酒馆导航"><button onClick={()=>scrollTo('nb-menu')}>今晚酒单</button><button onClick={()=>mixDrink(served||selected)}>调酒台</button><button onClick={()=>setModal('dice')}>玩点什么 <span>↗</span></button><button onClick={()=>scrollTo('nb-listening')}>留声机</button></nav><button className="nb-seat" onClick={()=>served?openDrink(served):scrollTo('nb-menu')}><span className="nb-live"/> {served?'已入座 · 01':'吧台为你留座'}<ArrowUpRight size={14}/></button></header>
    <main id="nb-top">
      <section className="nb-hero"><img className="nb-hero-photo" src="/images/after-hours-hero.png" alt="深夜吧台上的内格罗尼，冰块与酒液泛着琥珀光"/><div className="nb-hero-shade"/><div className="nb-hero-top"><span><i/> THE NIGHT IS STILL YOUNG</span><span>COCKTAILS & GOOD COMPANY</span></div><div className="nb-hero-copy"><span className="nb-kicker">你的夜晚，现在开始。</span><h1>夜还长。<br/>先来<span>一杯。</span></h1><p>冰块落杯，唱片转起来。<br/>白天的事，留给白天。</p><div className="nb-hero-actions"><button className="nb-button copper" onClick={()=>scrollTo('nb-menu')}>入座，选杯酒 <ArrowUpRight size={18}/></button><button className="nb-link" onClick={()=>openDrink(menu[Math.floor(Math.random()*menu.length)])}>交给酒保 <ArrowRight size={16}/></button></div><div className="nb-hero-foot"><span>01 — 03</span><i/><em>Good spirits. After hours.</em></div></div><button className="nb-hero-feature" onClick={()=>openDrink(menu[0])}><span className="nb-kicker">TONIGHT'S SIGNATURE</span><strong>Negroni<span>↗</span></strong><small>苦得漂亮。刚好是今晚。</small></button><span className="nb-vertical">SLOW SIPS. LONG NIGHTS.</span><button className="nb-scroll" onClick={()=>scrollTo('nb-menu')} aria-label="向下浏览酒单"><ArrowDown size={17}/></button></section>
      <div className="nb-marquee"><span>GOOD DRINKS</span><i>✳</i><span>GOOD MUSIC</span><i>✳</i><span>NO SMALL TALK REQUIRED</span><i>✳</i><span>YOUR KIND OF NIGHT</span><i>✳</i></div>
      <section className="nb-menu nb-section" id="nb-menu"><div className="nb-section-title"><div><span className="nb-kicker">01 / THE DRINKS</span><h2>喝什么，你说了算<span>。</span></h2></div><p>从一杯经典开始。<br/>有些味道，值得反复回味。</p></div><div className="nb-filter"><div>{['全部','苦感','威士忌','金酒'].map(f=><button key={f} className={f===filter?'active':''} onClick={()=>setFilter(f)} aria-pressed={f===filter}>{f}{f==='全部'&&<small>03</small>}</button>)}</div><button className={savedOnly?'nb-saved active':'nb-saved'} onClick={()=>setSavedOnly(v=>!v)} aria-pressed={savedOnly}><Heart size={14} fill={savedOnly?'currentColor':'none'}/> 我的酒单 <span>{saved.length}</span></button></div><div className="nb-drink-grid">{shown.map((d,i)=><article className={`nb-drink-card drink-${d.id}`} key={d.id}><button className="nb-drink-open" onClick={()=>openDrink(d)}><div className="nb-drink-photo"><img src={edits[d.id].image} alt={d.name} loading="lazy"/><div/><span className="nb-photo-tag">{edits[d.id].tag}</span><span className="nb-photo-index">0{menu.indexOf(d)+1}</span><strong>{d.en}</strong><span className="nb-photo-arrow"><ArrowUpRight size={21}/></span></div><div className="nb-drink-info"><div><h3>{d.name}</h3><span>{edits[d.id].strength}</span></div><p>{edits[d.id].label}</p><span className="nb-drink-base">{d.base} <i/> {d.method}<span>查看配方 <ChevronRight size={13}/></span></span></div></button><button className={`nb-favorite ${saved.includes(d.id)?'saved':''}`} onClick={()=>toggleSave(d.id)} aria-label={`${saved.includes(d.id)?'取消收藏':'收藏'}${d.name}`}><Heart size={15} fill={saved.includes(d.id)?'currentColor':'none'}/></button></article>)}</div>{shown.length===0&&<div className="nb-empty"><span>这页酒单还是空的。</span><button className="nb-link" onClick={()=>{setFilter('全部');setSavedOnly(false);}}>去挑一杯 <ArrowRight size={15}/></button></div>}</section>
      <section className="nb-afterparty nb-section" id="nb-listening"><div className="nb-section-title"><div><span className="nb-kicker">02 / STAY A LITTLE LONGER</span><h2>酒之外，还有夜晚<span>。</span></h2></div><span className="nb-script">Stay for another story.</span></div><div className="nb-night-grid"><button className="nb-game-card" onClick={()=>setModal('dice')}><div className="nb-game-copy"><span className="nb-kicker">ROLL WITH IT</span><h3>少点客套。<br/>掷一把？</h3><p>五颗骰子，三次机会。<br/>今晚的好手气，归谁。</p><span>开一局 <ArrowUpRight size={17}/></span></div><div className="nb-dice-art" aria-hidden="true"><div className="art-die one">{Array.from({length:9},(_,i)=><i key={i} className={pips[5].includes(i)?'pip':''}/>)}</div><div className="art-die two">{Array.from({length:9},(_,i)=><i key={i} className={pips[3].includes(i)?'pip':''}/>)}</div><span>LET THE GOOD TIMES ROLL</span></div></button><div className="nb-record-card"><div className="nb-record-copy"><span className="nb-kicker">ON THE TURNTABLE</span><h3>听点有味道的。</h3><span className="nb-track-name">{tracks[track].name}</span><p>{tracks[track].style} · {tracks[track].bpm} BPM<br/><small>原创氛围循环</small></p><div className="nb-player-controls"><button onClick={()=>playMusic()} aria-label={playing?'暂停唱片':'播放唱片'}>{playing?<Pause size={16} fill="currentColor"/>:<Play size={16} fill="currentColor"/>}</button><button onClick={nextTrack} aria-label="下一张唱片"><SkipForward size={17}/></button><span className={`nb-equalizer ${playing?'playing':''}`}>{[0,1,2,3,4,5,6,7].map(i=><i key={i} style={{'--i':i}}/>)}</span></div></div><button className={`nb-vinyl ${playing?'spinning':''}`} onClick={()=>playMusic()} aria-label={playing?'暂停旋转唱片':'播放旋转唱片'} style={{'--record-color':tracks[track].color}}><span><small>AFTER HOURS</small><b>VOL. 0{track+1}</b><i/><small>33⅓ RPM · STEREO</small></span></button></div></div></section>
      <section className="nb-last-call"><span>有些话，第二次见面再说。</span><button onClick={()=>mixDrink(served||menu[0])}>今晚先认识这杯酒 <ArrowUpRight size={17}/></button></section>
    </main><footer className="nb-footer"><a className="nb-footer-logo" href="#nb-top">微醺 <span>AFTER HOURS CLUB</span></a><span>A PLACE TO LOSE TRACK OF TIME.</span><span>18+ <i/> SIP SLOW. STAY AWHILE.</span></footer>
    {served&&<div className={`nb-bar-dock ${clinking?'clinking':''}`}><span className="nb-dock-label">YOUR SEAT <b>01</b></span><div><strong>{served.en}</strong><small>你的吧台 · 已上酒</small></div><button className="nb-clink" onClick={clink}><Martini size={18}/> 碰一下</button><button className="nb-dock-close" aria-label="收起吧台酒杯" onClick={()=>setServed(null)}><X size={15}/></button></div>}
    {toast&&<div className="nb-toast" role="status"><Check size={15}/>{toast}<button onClick={()=>setToast('')} aria-label="关闭提示"><X size={13}/></button></div>}
    {modal==='drink'&&<Modal onClose={()=>setModal(null)} className="nb-detail"><div className={`nb-detail-image detail-${selected.id}`}><img src={edits[selected.id].image} alt={selected.name}/><div/><span className="nb-kicker">{edits[selected.id].word}</span><strong>{selected.en}</strong></div><div className="nb-detail-content"><span className="nb-kicker">THE CLASSIC / 0{menu.indexOf(selected)+1}</span><h2 id="nb-modal-title">{selected.name}</h2><p>{edits[selected.id].note}</p><div className="nb-detail-tags"><span>{selected.base}</span><span>{selected.method}</span><span>{edits[selected.id].strength}</span></div><div className="nb-recipe-list">{selected.ingredients.map(i=><div key={i.name}><span>{i.name}</span><b>{i.amount}</b></div>)}</div><button className="nb-button copper" onClick={()=>mixDrink(selected)}>我来调这一杯 <ArrowUpRight size={16}/></button><button className="nb-detail-serve" onClick={()=>serve(selected)}>直接上酒 <ArrowRight size={14}/></button><small className="nb-simulation">云端吧台体验 · 无需买单</small></div></Modal>}
    {modal==='mix'&&<Mixer key={selected.id} drink={selected} onClose={()=>setModal(null)} onServe={serve}/>}
    {modal==='dice'&&<DiceTable onClose={()=>setModal(null)}/>}
  </div>;
}
