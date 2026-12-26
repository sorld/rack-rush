'use strict';

// Игровое время идет только при вызове advance(). Логика не зависит от браузера.
const Shift = (() => {
  const duration = 60, columns = 4, count = 12;
  const keys = ['1','2','3','4','Q','W','E','R','A','S','D','F'];
  const coords = i => ({x:63+86*(i%columns), y:86+83*Math.floor(i/columns)});
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));

  function create(random = Math.random) {
    return {
      t:0, state:'running', score:0, repairs:0, lives:3, streak:0, bestStreak:0,
      boost:0, ready:0, spawnAt:0, random, events:[],
      bot:{x:192,y:267,target:-1},
      racks:Array.from({length:count}, (_,i) => ({
        ...coords(i), id:i, hp:0, ttl:0, repair:0, flash:0, lock:0
      }))
    };
  }
  function alarm(g) {
    const available = g.racks.filter(r=>!r.hp && !r.lock && !r.flash);
    if (!available.length) return;
    const r = available[Math.floor(g.random()*available.length)];
    r.ttl = 6.7 - 2.45*g.t/duration + g.random()*0.8;
    r.hp = r.ttl;
    g.events.push({kind:'alarm',id:r.id});
  }
  function dispatch(g, id) {
    if (g.state!=='running' || !Number.isInteger(id) || !g.racks[id]?.hp) return false;
    g.bot.target=id;
    return true;
  }
  function boost(g) {
    if (g.state!=='running' || g.ready>0) return false;
    g.boost=2.4;
    g.ready=10;
    g.events.push({kind:'boost'});
    return true;
  }
  function pause(g) {
    if (g.state==='running') g.state='paused';
    else if (g.state==='paused') g.state='running';
  }
  function fail(g,r) {
    r.hp=0; r.repair=0; r.lock=2;
    if (g.bot.target===r.id) g.bot.target=-1;
    g.streak=0; g.lives--;
    g.events.push({kind:'miss',id:r.id});
    if (g.lives===0) g.state='lost';
  }
  function fix(g,r) {
    r.hp=0; r.repair=0; r.flash=0.86;
    g.bot.target=-1;
    g.streak++; g.repairs++; g.bestStreak=Math.max(g.bestStreak,g.streak);
    const points=100+Math.min(10,g.streak-1)*15;
    g.score+=points;
    g.events.push({kind:'fixed',id:r.id,points});
  }
  function update(g,dt) {
    g.t=Math.min(duration,g.t+dt);
    g.boost=Math.max(0,g.boost-dt);
    g.ready=Math.max(0,g.ready-dt);
    for (const r of g.racks) {
      r.flash=Math.max(0,r.flash-dt);
      r.lock=Math.max(0,r.lock-dt);
      if (r.hp>0) {
        r.hp-=dt;
        if (r.hp<=0) fail(g,r);
        if (g.state==='lost') return;
      }
    }
    const bot=g.bot, rack=g.racks[bot.target];
    if (rack && rack.hp) {
      const dx=rack.x-bot.x, dy=rack.y-bot.y, distance=Math.hypot(dx,dy);
      const speed=g.boost>0 ? 640 : 293;
      // При переключении цели уже сделанная часть ремонта сохраняется.
      if (distance>0.01) {
        const part=Math.min(1,speed*dt/distance);
        bot.x+=dx*part; bot.y+=dy*part;
      } else {
        rack.repair+=dt*(g.boost>0 ? 4.8 : 2);
        if (rack.repair>=1) fix(g,rack);
      }
    }
    if (g.t>=duration) {
      g.state='won'; g.score+=g.lives*300;
      return;
    }
    if (g.t>=g.spawnAt && g.t<duration-2.7) {
      alarm(g);
      // Интервалы уменьшаются к концу смены. Последние секунды оставляем на ремонт.
      const period=2.64-1.6*g.t/duration;
      g.spawnAt=g.t+period*(0.9+g.random()*0.2);
    }
  }

  function advance(g, seconds) {
    if (!Number.isFinite(seconds) || seconds<0) return;
    // Короткие подшаги нужны для одинаковой скорости на 30, 60 и 120 Гц.
    while (seconds>1e-8 && g.state==='running') {
      const step=Math.min(seconds,1/120);
      update(g,step);
      seconds-=step;
    }
  }
  function pick(x,y) {
    const col=Math.round((x-63)/86), row=Math.round((y-53)/83);
    if (col<0 || row<0 || col>=columns || row>=3) return -1;
    const id=col+row*columns, p=coords(id);
    return Math.abs(x-p.x)<=40 && Math.abs(y-(p.y-33))<=40 ? id : -1;
  }
  return {create,dispatch,boost,pause,advance,coords,keys,pick,duration,clamp};
})();
if (typeof module!=='undefined') module.exports=Shift;
