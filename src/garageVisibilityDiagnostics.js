/** Records actual garage DOM visibility transitions so repair packets identify state changes. */
export function createGarageVisibilityDiagnostics({studio=null,menu=null,now=()=>globalThis.performance?.now?.()??Date.now(),MutationObserverRef=globalThis.MutationObserver}={}){
 const history=[];
 const read=()=>({studioVisible:!!studio&&!studio.classList?.contains('hidden'),menuVisible:!!menu&&!menu.classList?.contains('hidden'),garageMenuVisible:!!menu&&!menu.classList?.contains('hidden')&&!!menu.querySelector?.('[data-menu-view="garage"]')?.classList?.contains('active')});
 const record=source=>{const state=read(),last=history[history.length-1];if(last&&last.studioVisible===state.studioVisible&&last.menuVisible===state.menuVisible&&last.garageMenuVisible===state.garageMenuVisible)return;history.push({at:Number(now())||0,source,...state});if(history.length>32)history.shift();};
 record('initial');let observer=null;
 if(typeof MutationObserverRef==='function'){try{observer=new MutationObserverRef(()=>record('dom-class-mutation'));for(const node of [studio,menu,menu?.querySelector?.('[data-menu-view="garage"]')])if(node)observer.observe(node,{attributes:true,attributeFilter:['class']});}catch{observer?.disconnect?.();observer=null;}}
 return {record,snapshot(){record('snapshot');return {current:read(),history:[...history],observerActive:!!observer};},disconnect(){observer?.disconnect?.();observer=null;}};
}
