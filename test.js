'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const S=require('./game');

test('Keyboard and pointer agree on the twelve bays', () => {
  for (let id=0;id<12;id++) {
    const p=S.coords(id);
    assert.equal(S.pick(p.x,p.y-33),id);
  }
  assert.equal(S.pick(400,-2),-1);
  assert.equal(S.pick(1,270),-1);
});

test('Idle shift ends after exactly three misses', () => {
  const g=S.create(()=>0.5);
  S.advance(g,60);
  assert.equal(g.state,'lost');
  assert.equal(g.lives,0);
  assert.equal(g.events.filter(e=>e.kind==='miss').length,3);
  assert.equal(S.boost(g),false);
  assert.equal(S.dispatch(g,0),false);
});

test('Pause freezes travel, alarms and ability timers', () => {
  const g=S.create(()=>0);
  S.advance(g,0.2);
  assert.equal(S.dispatch(g,0),true);
  S.boost(g);
  S.pause(g);
  const old=JSON.stringify(g);
  S.advance(g,100);
  assert.equal(JSON.stringify(g),old);
  S.pause(g);
  S.advance(g,1);
  assert.equal(g.repairs,1);
});

test('A boost cannot be reused before the cooldown', () => {
  const g=S.create(()=>0.1);
  assert.equal(S.boost(g),true);
  assert.equal(S.boost(g),false);
  S.advance(g,10.05);
  assert.equal(S.boost(g),true);
});

test('Switch targets without losing partial work', () => {
  const g=S.create(()=>0);
  S.advance(g,2.52);
  Object.assign(g.bot,S.coords(0));
  S.dispatch(g,0);
  S.advance(g,0.25);
  S.dispatch(g,1);
  S.advance(g,0.4);
  assert.equal(g.bot.target,1);
  assert.ok(Math.abs(g.racks[0].repair-0.5)<1e-6);
  assert.equal(S.dispatch(g,12),false);
});

test('Finish a shift and award one bonus for spare fuses', () => {
  for (let seed=1;seed<=25;seed++) {
    let n=seed;
    const g=S.create(()=> (n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<1300 && g.state==='running';i++) {
      S.advance(g,0.05);
      const hot=g.racks.filter(r=>r.hp).sort((a,b)=>a.hp-b.hp);
      if (g.bot.target<0 && hot.length) S.dispatch(g,hot[0].id);
      if (hot.length>1) S.boost(g);
    }
    assert.equal(g.state,'won');
    assert.ok(g.repairs>=25);
    const final=g.score;
    const earned=g.events.reduce((s,e)=>s+(e.points || 0),0);
    assert.equal(final,earned+g.lives*300);
    S.advance(g,180);
    assert.equal(g.score,final);
  }
});
