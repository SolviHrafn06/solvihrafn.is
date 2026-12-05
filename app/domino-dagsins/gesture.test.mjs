import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contactAngle,turnStep} from './gesture.mjs';
const rad=deg=>deg*Math.PI/180;
test('twist needs two separated contacts and keeps rotation when fingers come too close',()=>{
 assert.equal(contactAngle(0,0,5,5),null);
 assert.equal(contactAngle(1,2,1,23),Math.PI/2);
 assert.deepEqual(turnStep(0,null,.2,2),{angle:null,remainder:.2,dir:2});
 assert.deepEqual(turnStep(null,2,.2,2),{angle:2,remainder:.2,dir:2});
});
test('two contacts can turn clockwise, counterclockwise, and flip 180 degrees',()=>{
 assert.equal(turnStep(0,Math.PI/2,0,0).dir,1);
 assert.equal(turnStep(0,-Math.PI/2,0,0).dir,3);
 assert.equal(turnStep(0,Math.PI,0,0).dir,2);
 assert.equal(turnStep(0,Math.PI/2,0,3).dir,0);
});
test('crossing the angle seam or wiggling near the snap point does not cause extra turns',()=>{
 const seam=turnStep(rad(175),rad(-175),0,0);
 assert.equal(seam.dir,0);
 assert.ok(Math.abs(seam.remainder-rad(10))<1e-10);
 const over=turnStep(0,rad(54),0,0);
 assert.equal(over.dir,1);
 assert.equal(turnStep(over.angle,rad(49),over.remainder,over.dir).dir,1);
});
