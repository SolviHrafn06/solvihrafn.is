// The vector from the holding finger to the second finger is measured clockwise.
const quarter=Math.PI/2;
const snap=52*Math.PI/180;
export const opposite=dir=>(dir+2)%4;
export const contactAngle=(x,y,otherX,otherY)=>Math.hypot(otherX-x,otherY-y)>=14?Math.atan2(otherY-y,otherX-x):null;

export function turnStep(previous,angle,remainder,dir){
 if(previous===null||angle===null)return {angle,remainder,dir};
 const difference=angle-previous;
 remainder+=Math.atan2(Math.sin(difference),Math.cos(difference));
 while(remainder>=snap){dir=(dir+1)%4;remainder-=quarter;}
 while(remainder<=-snap){dir=(dir+3)%4;remainder+=quarter;}
 return {angle,remainder,dir};
}
