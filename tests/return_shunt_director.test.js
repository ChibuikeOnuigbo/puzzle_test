"use strict";
const {test}=require("node:test"),a=require("node:assert/strict"),H=require("../src/engine/HouseDirector");
const route={id:"return",from:"entry",to:"exit"};
const bay=id=>({id:"door-"+id,from:"entry",to:id});
function scene(){return new H({rooms:["entry","exit","east","west"],edges:[route,bay("east"),bay("west")],
 start:"entry",exit:"exit",critical:[{id:"witness-record",room:"east"}]});}
test("a dropped witness record cannot be erased by a reciprocal swap",()=>{
 const h=scene(),outside={collected:["witness-record"]};
 a.ok(h.tryShift({deleteRooms:["west"]},outside).ok);
 const change={deleteRooms:["east"],restoreRooms:["west"],add:[bay("west")]};
 a.equal(h.tryShift(change,{...outside,itemLocations:{"witness-record":"east"}}).reason,"protected-room");
 a.equal(h.revision,1);a.deepEqual([...h.voids.keys()],["door-west"]);
 a.ok(!h.rooms.has("west")&&h.rooms.has("east"));
 const restored=h.tryShift(change,outside);a.ok(restored.ok);a.deepEqual(restored.restoredRooms,["west"]);
 a.deepEqual([...h.voids.keys()],["door-east"]);
 a.ok(h.reachable("entry",[]).has("exit"));
});
test("restoration must be authored, inactive and reachable from the player",()=>{
 const h=scene(),o={collected:["witness-record"]};
 a.ok(h.tryShift({deleteRooms:["west"]},o).ok);
 for(const [change,reason] of [
  [{restoreRooms:["elsewhere"]},"invalid-restored-room"],
  [{restoreRooms:["east"]},"invalid-restored-room"],
  [{restoreRooms:["west","west"]},"duplicate-restored-room"],
  [{restoreRooms:["west"]},"stranded-restored-room"],
  [{restoreRooms:["west"],add:[{...bay("west"),oneWay:true}]},"stranded-restored-room"],
  [{restoreRooms:["west"],add:[{...bay("west"),requires:["missing-key"]}]},"stranded-restored-room"],
  [{restoreRooms:["west"],remove:["return"],add:[bay("west")]},"severed-future-route"],
  [{restoreRooms:["west"],deleteRooms:["east"],add:[bay("west")]},"door-still-observed"],
 ])a.equal(h.tryShift(change,{...o,visibleDoors:["door-east"],solved:[]}).reason,reason);
 a.equal(h.revision,1);a.deepEqual([...h.voids.keys()],["door-west"]);
});
test("1000 seeded swaps retain both an open exit and the room occupied by the player",()=>{
 let state=983,accepted=0,protectedCount=0;
 const next=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)>>>24);
 for(let i=0;i<1000;i++){
  const h=scene(),held={collected:["witness-record"]};
  const home=next()%2?"east":"west",gone=home==="east"?"west":"east";
  a.ok(h.tryShift({deleteRooms:[gone]},held).ok);
  const occupied=next()%2===0,from=occupied?home:"entry";
  const swap=h.tryShift({deleteRooms:[home],restoreRooms:[gone],add:[bay(gone)]},{...held,playerRoom:from});
  a.ok(h.reachable(from,[]).has("exit"));
  a.equal(swap.ok,!occupied);
  if(swap.ok){accepted++;a.ok(h.rooms.has(gone));}else{protectedCount++;a.equal(swap.reason,"protected-room");}
 }
 a.ok(accepted>400&&protectedCount>400);
});

test("restoration can recover a critical drop recorded in a formerly missing chamber",()=>{
 const h=scene(),taken={collected:["witness-record"]};
 a.ok(h.tryShift({deleteRooms:["east"]},taken).ok);
 const mustRecover={...taken,solved:[],itemLocations:{"witness-record":"east"}};
 a.equal(h.tryShift({deleteRooms:["west"]},mustRecover).reason,"unknown-critical-location");
 a.equal(h.revision,1);
 const back=h.tryShift({restoreRooms:["east"],add:[bay("east")],deleteRooms:["west"]},mustRecover);
 a.ok(back.ok);a.ok(h.reachable("entry",[]).has("east"));
 a.equal(h.tryShift({deleteRooms:["east"]},mustRecover).reason,"protected-room");
});
