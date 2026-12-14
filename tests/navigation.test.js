import {test} from 'node:test';
import assert from 'node:assert/strict';
import {routeFor,nextRoute,writeRoute} from '../src/core/navigation.js';

test('direct links start at the app boundary, and known tabs keep separate history entries',()=>{
 const home=routeFor('',null);
 assert.deepEqual(routeFor('#duelos',null),{page:'duels',id:'',depth:0});
 const friends=nextRoute(home,'friends'),duels=nextRoute(friends,'duels');
 assert.equal(friends.depth,1);
 assert.equal(duels.prevPage,'friends');
 assert.equal(nextRoute(duels,'duels'),duels);
 const room=nextRoute(duels,'duels','abc-match');
 assert.equal(room.depth,3);assert.equal(room.id,'abc-match');assert.equal(room.prevId,'');
 assert.equal(routeFor('#duelos',{pathomaster:room}).id,'abc-match');
 assert.equal(routeFor('#biblioteca',{pathomaster:room}).page,'library');
 assert.equal(routeFor('#biblioteca',{pathomaster:room}).depth,0);
});

test('history keeps match IDs private and preserves base paths and query strings',()=>{
 const calls=[];
 const win={location:{pathname:'/context/',search:'?demo=ana'},history:{state:{preserve:'x'},pushState(...args){calls.push(args);},replaceState(...args){calls.push(args);}}};
 const current=nextRoute(routeFor('#amigos',null),'duels','private-match');
 writeRoute(win,current);
 assert.equal(calls[0][2],'/context/?demo=ana#duelos');
 assert.equal(calls[0][0].pathomaster.id,'private-match');
 assert.equal(calls[0][0].preserve,'x');
 const publicLobby=nextRoute(current,'duels','',true);
 assert.equal(publicLobby.depth,current.depth);assert.equal(publicLobby.prevPage,'friends');
 assert.equal(nextRoute(publicLobby,'duels','unsafe/url'),publicLobby);
});

test('Pase de visita is discoverable and respects internal back navigation',()=>{
 const page=nextRoute(routeFor('',null),'ward-round');
 assert.equal(page.prevPage,'home');
 assert.equal(routeFor('#pase-de-visita',{pathomaster:page}).page,'ward-round');
});

test('Simulacro ENAM opens a dedicated route for starting and reviewing history',()=>{
 const page=nextRoute(routeFor('',null),'simulation-hub');
 assert.equal(page.prevPage,'home');
 assert.equal(routeFor('#simulacros-enam',{pathomaster:page}).page,'simulation-hub');
});
