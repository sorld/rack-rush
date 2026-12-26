'use strict';

// Вся сцена рисуется на целочисленной сетке 384 x 284 без внешних спрайтов.
const Arcade = (() => {
  const keys=['1','2','3','4','Q','W','E','R','A','S','D','F'];
  function draw(ctx,g,time,hover=-1,effects=[]) {
    const ink='#090f23',cyan='#5cf1ff', mint='#68f3bc', gold='#ffcc59',red='#ff4e62';
    const box=(x,y,w,h,c)=>{
      ctx.fillStyle=c;
      ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    };
    function label(str,x,y,c,size=9) {
      ctx.fillStyle=c;
      ctx.font='bold '+size+'px monospace';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillText(str,Math.round(x),Math.round(y));
    }
    function corners(x,y,w,h,c) {
      for (const i of [0,1]) for (const j of [0,1]) {
        box(x+i*(w-8),y+j*(h-2),8,2,c);
        box(x+i*(w-2),y+j*(h-8),2,8,c);
      }
    }
    function bolt(x,y) {
      box(x,y,3,3,ink);
      box(x+1,y,1,2,'#8293ab');
    }
    // Кабельные короба, верхний свет и тень между полками.
    box(0,0,384,284,'#12162e');
    for(let i=0;i<384;i+=32) {
      box(i,0,31,284,'#1c2740'); box(i+1,0,1,284,'#2e3b5b');
    }
    for (let i=0;i<=4;i++) {
      const x=20+i*86;
      box(x-6,0,12,272,'#070e22');
      box(x-4,0,2,271,'#3f5782');
      box(x-1,0,2,271,'#842d60');
      box(x+2,0,2,271,'#398695');
      for(let j=12;j<268;j+=36) {
        box(x-7,j,14,5,ink); box(x-6,j,12,2,'#536080');
      }
    }
    for(let j=0;j<3;j++) {
      const y=j*83;
      box(0,y,384,9,'#0a0f26');
      box(0,y+1,384,4,'#3a4465');
      box(0,y+2,384,1,'#66749b');
      for(let x=36;x<384;x+=86) {
        box(x,y+3,54,6,'#1b243e');
        box(x+3,y+4,48,3,'#377799');
        box(x+7,y+4,40,2,'#a4f5ff');
        box(x+1,y+7,52,3,'#357b9e36');
      }
    }
    box(0,258,384,26,ink);
    box(0,259,384,22,'#202940');
    for (let i=0;i<385;i+=12) {
      box(i,267,9,9,'#0e142b');
      for(let y=0;y<5;y++) box(i-y,260+y,6,1,i%72<36?'#ed9f3c':'#af7941');
      box(i,276,9,1,'#455477');
    }

    function fan(x,y,phase,c) {
      box(x-6,y-5,13,11,ink); box(x-5,y-6,11,13,ink);
      for(let i=0;i<4;i++) {
        const a=phase+i*Math.PI/2;
        const u=Math.cos(a), v=Math.sin(a);
        box(x+u*3-1,y+v*3-1,3,3,c);
        box(x+u*4-v,y+v*4+u,2,2,c);
      }
      box(x-1,y-1,3,3,'#8ba4c9');
    }

    for (const r of g.racks) {
      const x=r.x-34,y=r.y-72,id=r.id;
      const urgent=r.hp>0 && r.hp<2;
      const alert=r.hp>0, broken=r.lock>0;
      const active=g.bot.target===id;
      const pulse=Math.sin(time*(urgent?16:7))>0;
      const accent=alert ? (urgent?red:'#ff9b4b') : broken ? '#717087' : r.flash ? mint : cyan;
      const metal=broken?'#343346':alert?'#904354':'#42547a';
      const face=alert?'#48243a':'#25365a';
      box(x+2,y+2,68,66,'#060b1e');
      box(x,y,68,66,ink);
      box(x+1,y+1,66,63,metal);
      box(x+1,y+1,66,2,alert?'#ff9673':'#7083a6');
      box(x+3,y+4,62,58,face);
      box(x+6,y+5,56,55,ink);
      for (const a of [2,63]) {
        bolt(x+a,y+5); bolt(x+a,y+56);
        box(x+a,y+13,3,36,'#0e1c32');
        box(x+a,y+14,1,32,alert?accent:'#506997');
      }
      for(let k=0;k<4;k++) {
        const ty=y+7+k*9;
        box(x+8,ty,52,7,alert?'#602b3e':'#334365');
        box(x+8,ty,52,1,alert?'#9a4555':'#51678a');
        for(let l=0;l<10;l++) {
          box(x+11+2*l,ty+2,1,4,ink);
        }
        box(x+33,ty+2,13,3,ink);
        box(x+34,ty+3,4+(id+k)%7,1,broken?metal:accent);
        const flicker=(Math.floor(time*4)+k+id*3)%7;
        box(x+49,ty+2,3,3,broken?ink:alert?accent:flicker<3?'#3289ac':cyan);
        box(x+55,ty+2,2,3,broken?ink:alert?red:flicker<2?gold:mint);
      }
      box(x+8,y+43,52,15,face);
      fan(x+16,y+50,broken?0:time*3+id,metal);
      fan(x+32,y+50,broken?0:time*3+id,metal);
      box(x+43,y+44,16,13,ink);
      box(x+44,y+45,14,11,alert?accent:'#425779');
      label(keys[id],x+51,y+51,alert?ink:'#eaf4ff',10);
      if (alert) {
        // Предупреждение видно и по форме, и по длине таймера.
        box(x+6,y+6,56,36,'#210f25e6');
        for(let k=0;k<20;k++) {
          const w=Math.floor(k*0.68);
          box(x+34-w,y+9+k,w*2+1,1,pulse?accent:'#ffd06f');
        }
        box(x+33,y+15,3,7,ink); box(x+33,y+24,3,2,ink);
        box(x+10,y+32,48,6,ink);
        box(x+11,y+33,Math.max(1,46*r.hp/r.ttl),4,accent);
        if (pulse) {
          box(x-1,y+13,2,25,accent); box(x+67,y+13,2,25,accent);
        }
        if (r.repair>0) box(x+9,y+40,50*r.repair,2,mint);
      }
      if (broken || r.flash) {
        box(x+7,y+10,54,29,broken?'#170f25ee':'#0a252dee');
        label(broken?'OFFLINE':'FIXED',x+34,y+25,broken?red:mint,10);
      }
      if (active || hover===id || r.flash>0) corners(x-3,y-3,74,72,active?gold:mint);
    }

    for (const e of effects) {
      const t=e.age;
      if (e.kind==='fixed') label('+'+e.points,e.x,e.y-42-t*15,mint,12);
      for (let i=0;i<9;i++) {
        const x=e.x+Math.cos(i*2.7)*t*54, y=e.y-22-Math.sin(i*2.7)*t*42+t*t*16;
        box(x,y,2,2,e.kind==='fixed'?mint:red);
      }
    }
    const bx=Math.round(g.bot.x), by=Math.round(g.bot.y + Math.sin(time*5)*1.5);
    if (g.bot.target>=0) {
      const dest=g.racks[g.bot.target], dx=dest.x-bx, dy=dest.y-by;
      const dots=Math.hypot(dx,dy)/9;
      for(let k=1;k<dots;k++) box(bx+dx*k/dots,by+dy*k/dots,2,2,gold);
    }
    // Небольшой летающий ремонтник. Пламя и антенна реагируют на ускорение.
    const flame=g.boost>0?12:5;
    box(bx-11,by+6,23,3,'#0a102995');
    for (const s of [-1,1]) {
      box(bx+s*6-2,by,5,flame+(Math.floor(time*20)%3),'#25bced');
      box(bx+s*6-1,by,3,flame*0.65,'#cafffc');
      box(bx+s*13-2,by-11,5,10,ink);
      box(bx+s*13-1,by-10,3,7,gold);
    }
    box(bx-10,by-5,21,8,ink);
    box(bx-8,by-4,17,5,'#dc7635');
    box(bx-2,by-3,5,3,'#fff6b8');
    box(bx-1,by-24,3,6,ink); box(bx-1,by-25,3,3,g.boost>0?cyan:red);
    box(bx-12,by-16,25,13,ink); box(bx-9,by-20,19,17,ink);
    box(bx-10,by-15,21,10,gold); box(bx-8,by-18,17,12,gold);
    box(bx-6,by-18,11,2,'#fff2ad');
    box(bx-8,by-14,17,9,'#15223b'); box(bx-7,by-13,15,7,'#162c46');
    const blink=time%4<0.12;
    for(const i of [-4,4]) box(bx+i-1,by-12+(blink?2:0),3,blink?1:5,cyan);
  }
  return {draw};
})();
if (typeof module!=='undefined') module.exports=Arcade;
