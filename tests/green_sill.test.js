"use strict";
const assert=require("node:assert/strict");
const {test}=require("node:test");
const HouseDirector=require("../src/engine/HouseDirector");
const Sill=require("../src/engine/GreenSill");

test("1,000 Green Sill layouts preserve the slate, the return and the occupied recess",()=>{
  for(let n=-500;n<500;n++){
    const s={}, initial=Sill.side(n,s);
    const before=Sill.plan(n,s,HouseDirector);
    assert.equal(before.edges.has(Sill.door(initial)),true);
    // The game refuses to move the watched jamb from the main court.
    assert.equal(Sill.turn(n,s,Sill.court,HouseDirector),null);
    assert.equal(before.tryShift({remove:[Sill.door(initial)],add:[{id:Sill.door(1-initial),from:Sill.court,to:Sill.witness}]},
      {playerRoom:Sill.court,visibleDoors:[Sill.door(initial)]}).reason,"door-still-observed");
    assert.equal(Sill.dog(n,s,initial),null);
    const after=Sill.turn(n,s,Sill.bay,HouseDirector);
    assert.equal(Sill.side(n,after),1-initial);
    assert.equal(Sill.turn(n,after,Sill.bay,HouseDirector),null);
    assert.equal(Sill.dog(n,after,initial),null);
    const braced=Sill.dog(n,after,1-initial);
    const graph=Sill.plan(n,braced,HouseDirector);
    assert.equal(graph.edges.has(Sill.door(initial)),false);
    for(const id of [Sill.home,Sill.court,Sill.bay,Sill.witness]){
      assert.equal(graph.reachable(id).size,4);
    }
    assert.equal(graph.tryShift({deleteRooms:[Sill.bay]}, {playerRoom:Sill.bay}).reason,"protected-room");
    assert.equal(graph.tryShift({deleteRooms:[Sill.witness]}, {playerRoom:Sill.bay}).reason,"protected-room");
    assert.equal(graph.tryShift({remove:["way-home"]}, {playerRoom:Sill.bay}).reason,"severed-future-route");
    assert.equal(Sill.dog(n,braced,1-initial),null);
  }
});

test("Green Sill entry is optional, locked behind no ordinary key, and can always be left",()=>{
  const {home,court,bay,witness}=Sill;
  assert.equal(Sill.linked(home,court,{},false),false);
  assert.equal(Sill.linked(home,court,{},true),true);
  assert.equal(Sill.linked(court,witness,{shifted:true},true),false);
  assert.equal(Sill.linked(court,witness,{shifted:true,braced:true},true),true);
  assert.equal(Sill.linked(witness,court,{},false),true);
  assert.equal(Sill.linked(bay,court,{},false),true);
  assert.equal(Sill.linked(court,home,{},false),true);
  assert.equal(Sill.linked(home,witness,{},true),false);
});
