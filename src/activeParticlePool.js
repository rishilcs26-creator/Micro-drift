/** Bounded active-index set for fixed-capacity particle arrays. */
export function createActiveParticleIndexPool(capacity){
 const limit=Math.max(1,Math.floor(Number(capacity)||1));
 const indices=new Int32Array(limit),positions=new Int32Array(limit);
 positions.fill(-1);
 let count=0;
 function activate(index){
  if(!Number.isInteger(index)||index<0||index>=limit)return false;
  if(positions[index]>=0)return false;
  positions[index]=count;indices[count++]=index;return true;
 }
 function removeAt(activeIndex){
  if(!Number.isInteger(activeIndex)||activeIndex<0||activeIndex>=count)return false;
  const removed=indices[activeIndex],last=indices[--count];
  if(activeIndex<count){indices[activeIndex]=last;positions[last]=activeIndex;}
  positions[removed]=-1;return true;
 }
 function remove(index){return Number.isInteger(index)&&index>=0&&index<limit&&positions[index]>=0?removeAt(positions[index]):false;}
 return {activate,remove,removeAt,indexAt(activeIndex){return activeIndex>=0&&activeIndex<count?indices[activeIndex]:-1;},isActive(index){return Number.isInteger(index)&&index>=0&&index<limit&&positions[index]>=0;},get activeCount(){return count;},get capacity(){return limit;}};
}
