"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const G=require("../src/engine/UnderShelfGeometry");
const K=require("../src/engine/UnderShelf");
const {person,crawler}=G.profiles;
const ray=(x,y)=>[{x,y,z:-1.1},{x,y,z:1.1}];

test("one low bay fits crawler but not adult; open arch fits both",()=>{
  for(let seed=0;seed<60;seed++){
    const room=G.layout(seed);
    for(const [i,x] of G.bays.entries()){
      assert.equal(G.march(room,crawler,{x,z:-1},{x,z:1}),i===room.live);
      assert.equal(G.march(room,person,{x,z:-1},{x,z:1}),false);
      assert.equal(G.visible(room,...ray(x,crawler.eye)),i===room.live);
      assert.equal(G.visible(room,...ray(x,person.eye)),false);
    }
    for(const body of [person,crawler]){
      assert.ok(G.march(room,body,{x:room.archX,z:-1},{x:room.archX,z:1}));
      assert.ok(G.visible(room,...ray(room.archX,body.eye)));
    }
  }
});
test("the cloth trolley occludes the crawler without blocking the adult route",()=>{
  for(let seed=0;seed<60;seed++){
    const room=G.layout(seed);
    const cart=G.trolley(room.slot,1.4);
    assert.equal(G.visible(room,{x:room.slot,y:.24,z:0},{x:room.slot,y:.24,z:2.5},cart),false);
    assert.ok(G.visible(room,{x:room.slot,y:.9,z:.65},{x:room.slot,y:.9,z:2.5},cart));
    assert.equal(G.fits(room,person,room.slot,1.4,cart),false);
    assert.ok(G.march(room,person,{x:room.archX,z:-1},{x:room.archX,z:2.5},cart));
  }
});
test("walls and room boundary cannot be bypassed by a large step",()=>{
  const room=G.layout(0);
  assert.equal(G.fits(room,person,Infinity,0),false);
  assert.equal(G.march(room,person,{x:0,z:-2.2},{x:Infinity,z:0}),false);
  assert.equal(G.fits(room,crawler,0,-3.2),false);
  assert.equal(G.march(room,person,{x:0,z:-2.7},{x:0,z:2.7}),false);
  assert.ok(G.march(room,crawler,{x:room.slot,z:-2.7},{x:room.slot,z:2.7}));
});

test("neither cart position nor initial room side makes the exit unreachable",()=>{
  for(let seed=0;seed<60;seed++){
    const room=G.layout(seed);
    for(const x of G.rails){
      const cart=G.trolley(x,1.4);
      for(const z of [-2.3,2.3]){
        assert.ok(G.march(room,person,{x:-3.65,z},{x:room.archX,z},cart));
        assert.ok(G.march(room,person,{x:room.archX,z},{x:room.archX,z:-2.3},cart));
      }
    }
  }
});

test("low creature can round the cloth while a person can make a sheltered approach at ankle height",()=>{
  for(let seed=0;seed<60;seed++){
    const room=G.layout(seed), x=room.slot;
    const cart=G.trolley(x,1.4);
    const vent={x,y:crawler.eye,z:.64},open={x:x+2.70,y:.24,z:2.3},shade={x,y:.24,z:2.3};
    assert.ok(G.visible(room,vent,open,cart));
    assert.equal(G.visible(room,vent,shade,cart),false);
    const corner={x:x+2.70,z:.64};
    assert.ok(G.march(room,crawler,vent,corner,cart));
    assert.ok(G.march(room,crawler,corner,open,cart));
    assert.ok(G.march(room,crawler,open,shade,cart),"the trolley delays the crawler; it does not trap it");
    assert.ok(G.march(room,person,shade,{x:room.archX,z:2.3},cart),"shaded corner has an unobstructed retreat");
  }
});

const Run=require("../src/engine/UnderShelf");
test("filing needs a real cover line, pressure, and an approach; each setback keeps the cart",()=>{
  for(let seed=0;seed<150;seed++){
    const d=G.layout(seed);
    const choices=G.rails.map((_,i)=>Run.sheltered(d,i));
    assert.equal(choices.filter(Boolean).length,1);
    const s=Run.fresh(), play=(k,n)=>Run.act(s,d,Run.room,k,n);
    const correct=choices.indexOf(true),wrong=(correct+1)%3;
    assert.equal(play("take"),"ignore");
    assert.equal(Run.act(s,d,Run.returnRoom,"plate"),"ignore");
    assert.equal(play("cart",wrong),"rolled");assert.equal(play("plate"),"clang");
    assert.equal(play("approach"),"flinch");assert.deepEqual(s,{cart:wrong,phase:"quiet"});
    assert.equal(play("cart",correct),"rolled");assert.equal(play("approach"),"ignore");
    assert.equal(play("plate"),"clang");assert.equal(play("approach"),"covered");
    assert.equal(play("retreat"),"retreated");assert.equal(play("approach"),"covered");
    assert.equal(play("cart",wrong),"ignore");assert.equal(play("take"),"kept");
    assert.deepEqual(Run.restore(s,d),s);assert.equal(play("retreat"),"ignore");
    assert.equal(Run.restore({cart:wrong,phase:"filed"},d).phase,"quiet");
  }
});

test("the spacing of the low opening does not give the answer on its own",()=>{
  for(let i=0;i<G.bays.length;i++){
    const a=G.layout(i),b=G.layout(i+3);
    assert.equal(a.slot,b.slot);
    assert.notEqual(a.tray,b.tray);
    const position=l=>G.rails.findIndex((_,j)=>Run.sheltered(l,j));
    assert.notEqual(position(a),position(b));
  }
});

test("the visual entry stays in the live slot and never animates through a wall or the trolley",()=>{
  for(let seed=0;seed<1000;seed++){
    const d=G.layout(seed),near=K.entrance(d),there=K.listener(d);
    assert.equal(near.x,there.x);
    assert.ok(near.z>G.wallFar && near.z<there.z);
    for(const cart of [-1,0,1,2])
      assert.equal(G.march(d,G.profiles.crawler,near,there,K.carton(cart)),true);
  }
  assert.equal(K.stride(-1,0),0);
  assert.ok(Math.abs(K.stride(1,0)-K.stride(-1,0)-.5)<1e-9);
  assert.ok(Math.abs((K.stride(-1,1)-K.stride(-1,0))*(Math.PI*2)-.9)<1e-9);
});
