'use strict';
(() => {
  const ui = id => document.getElementById(id);
  const canvas = ui('board'), ctx = canvas.getContext('2d');
  const boost = ui('boost'), action = ui('action');
  let game = Shift.create(), best = 0, hover = -1, last = 0, lastPaint = 0;
  let audio, sound = false, effects = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { best = Math.max(0,Number(localStorage.getItem('rack-rush-best')) || 0); } catch {}
  game.state='ready';
  Object.assign(game.racks[1],{hp:4.2,ttl:6});
  Object.assign(game.racks[7],{hp:1.5,ttl:6});
  Object.assign(game.bot,{x:187,y:168});

  // Короткие сигналы для отдельных событий. Звук включается только кнопкой.
  function beep(kind) {
    if (!sound || !audio) return;
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    const t = audio.currentTime;
    const f = {alarm:480,miss:115,fixed:820,boost:250}[kind];
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(f,t);
    oscillator.frequency.exponentialRampToValueAtTime(kind==='boost'?1100:f*0.68,t+0.12);
    gain.gain.setValueAtTime(0.13,t);
    gain.gain.exponentialRampToValueAtTime(0.001,t+0.14);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(t); oscillator.stop(t+0.15);
  }
  ui('fx').onclick = () => {
    try {
      if (!audio) audio = new AudioContext();
      sound = !sound;
      if (sound) { audio.resume(); beep('fixed'); }
      ui('fx').textContent = sound ? 'Sound on' : 'Sound off';
      ui('fx').setAttribute('aria-pressed',String(sound));
    } catch { ui('fx').textContent='No audio'; ui('fx').disabled=true; }
  };

  function updateHUD() {
    const left = Math.ceil(Shift.duration-game.t);
    const clock = left===60?'01:00':'00:'+String(left).padStart(2,'0');
    ui('clock').textContent=clock;
    ui('score').textContent=String(game.score).padStart(6,'0');
    ui('streak').textContent=game.streak;
    ui('repairs').textContent=game.repairs;
    ui('best').textContent=best;
    [...ui('fuses').children].forEach((el,i)=>el.classList.toggle('dead',i>=game.lives));
    ui('fuses').setAttribute('aria-label',game.lives+' fuses left');
    const on = game.state==='running';
    boost.disabled = !on || game.ready>0;
    ui('charge').textContent = game.boost>0 ? 'ACTIVE' : game.ready>0 ? Math.ceil(game.ready)+'s' : 'SPACE';
    action.textContent = ({ready:'Start shift',running:'Pause',paused:'Resume',won:'Play again',lost:'Retry'})[game.state];
    ui('status').textContent = ({ready:'Keep the lights on.',running:'Hold for 60 seconds.',paused:'On break.',won:'Shift complete!',lost:'Try another shift.'})[game.state];
    ui('overlay').hidden = on || game.state==='ready';
    if (!ui('overlay').hidden) {
      ui('message').textContent=({won:'SHIFT COMPLETE',lost:'LIGHTS OUT',paused:'PAUSED'})[game.state];
      ui('result').textContent=game.state==='paused'?'Press Resume to continue':
        game.score+' points · '+game.repairs+' repairs · '+game.bestStreak+' best streak';
    }
  }
  function toggle() {
    if (game.state==='running' || game.state==='paused') {
      Shift.pause(game);
    } else {
      game=Shift.create(); effects=[];
      Shift.advance(game,0.001);
    }
    last=performance.now(); hover=-1;
    updateHUD();
    Arcade.draw(ctx,game,game.t,hover,effects);
  }
  action.onclick = toggle;
  boost.onclick = () => { Shift.boost(game); updateHUD(); };
  const cell = event => {
    const rect=canvas.getBoundingClientRect();
    return Shift.pick((event.clientX-rect.left)*384/rect.width,(event.clientY-rect.top)*284/rect.height);
  };
  canvas.onpointermove = event => {
    const id=cell(event);
    hover=game.state==='running' && game.racks[id]?.hp ? id : -1;
    canvas.style.cursor=hover>=0?'pointer':'default';
  };
  canvas.onpointerleave=()=>{hover=-1;};
  canvas.onpointerdown = event => {
    if (event.isPrimary && event.button===0) Shift.dispatch(game,cell(event));
  };
  const codes = Shift.keys.map(k => (/\d/.test(k)?'Digit':'Key')+k);
  window.addEventListener('keydown',e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.code==='KeyP' || e.code==='Escape') {
      if (['running','paused'].includes(game.state)) toggle();
    } else if (e.code==='Space' && game.state==='running') {
      e.preventDefault(); Shift.boost(game);
    } else if (e.code==='Enter' && e.target.tagName!=='BUTTON' && game.state!=='running') {
      toggle();
    } else if (codes.includes(e.code)) {
      Shift.dispatch(game,codes.indexOf(e.code));
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && game.state==='running') toggle();
  });

  function animate(now) {
    const dt = Math.min(0.15,Math.max(0,(now-last)/1000));
    last=now;
    if (game.state==='running') {
      Shift.advance(game,dt);
      for (const fx of effects) fx.age+=dt;
      effects=effects.filter(fx=>fx.age<0.7);
      for(const event of game.events.splice(0)) {
        beep(event.kind);
        if (event.kind==='alarm') ui('live').textContent='Alarm on '+Shift.keys[event.id];
        if (!reduced && ['miss','fixed'].includes(event.kind)) {
          effects.push({...event,...Shift.coords(event.id),age:0});
        }
      }
      if (game.state!=='running') {
        best=Math.max(best,game.score);
        try { localStorage.setItem('rack-rush-best',String(best)); } catch {}
        ui('live').textContent=game.state==='won'?'Shift complete':'Lights out';
        updateHUD();
      }
    }
    if (now-lastPaint>1000/48) {
      const idle=game.state==='ready';
      if (game.state==='running' || idle && !reduced) {
        Arcade.draw(ctx,game,reduced?1:idle?now/1000:game.t,hover,effects);
      }
      if (!idle) updateHUD();
      lastPaint=now;
    }
    requestAnimationFrame(animate);
  }
  updateHUD();
  Arcade.draw(ctx,game,1);
  requestAnimationFrame(animate);
})();
