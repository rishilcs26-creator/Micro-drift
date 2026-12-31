/** Captures effective garage UI visibility, including CSS, hidden attributes and menu-view state. */
export function createGarageVisibilityDiagnostics({studio=null,menu=null,documentRef=globalThis.document,getComputedStyleRef=globalThis.getComputedStyle,now=()=>globalThis.performance?.now?.()??Date.now(),MutationObserverRef=globalThis.MutationObserver}={}){
 const history=[];
 const viewNames=['maps','garage','mods','settings'];
 const getView=name=>menu?.querySelector?.('[data-menu-view="'+name+'"]')??documentRef?.querySelector?.('[data-menu-view="'+name+'"]')??null;
 const describe=node=>{
  if(!node)return {exists:false,visible:false};
  let computed=null,rect=null;
  try{const s=typeof getComputedStyleRef==='function'?getComputedStyleRef(node):null;computed=s?{display:s.display??null,visibility:s.visibility??null,opacity:s.opacity??null}:null;}catch{}
  try{const r=node.getBoundingClientRect?.();if(r)rect={x:Number(r.x)||0,y:Number(r.y)||0,width:Number(r.width)||0,height:Number(r.height)||0};}catch{}
  const style=node.style??{},hiddenClass=!!node.classList?.contains?.('hidden'),hiddenAttribute=!!node.hasAttribute?.('hidden');
  const inlineDisplay=style.display||null,inlineVisibility=style.visibility||null,inlineOpacity=style.opacity||null;
  const cssHidden=computed?.display==='none'||computed?.visibility==='hidden'||computed?.visibility==='collapse'||Number(computed?.opacity)===0;
  const rectHidden=!!rect&&(rect.width<=0||rect.height<=0);
  const ancestors=[];let ancestorHidden=false;for(let p=node.parentElement;p&&ancestors.length<8;p=p.parentElement){const ps=p.style??{};let cs=null;try{cs=typeof getComputedStyleRef==='function'?getComputedStyleRef(p):null;}catch{}const state={id:p.id||null,tag:p.tagName||null,hiddenClass:!!p.classList?.contains?.('hidden'),hiddenAttribute:!!p.hasAttribute?.('hidden'),inlineDisplay:ps.display||null,computedDisplay:cs?.display??null,computedVisibility:cs?.visibility??null};ancestors.push(state);if(state.hiddenClass||state.hiddenAttribute||state.inlineDisplay==='none'||state.computedDisplay==='none'||state.computedVisibility==='hidden'||state.computedVisibility==='collapse')ancestorHidden=true;}
  const visible=!hiddenClass&&!hiddenAttribute&&inlineDisplay!=='none'&&inlineVisibility!=='hidden'&&inlineVisibility!=='collapse'&&inlineOpacity!=='0'&&!cssHidden&&!rectHidden&&!ancestorHidden;
  return {exists:true,visible,ancestorHidden,hiddenClass,hiddenAttribute,inlineDisplay,inlineVisibility,inlineOpacity,computed,rect,ancestors};
 };
 const read=()=>{
  const views=Object.fromEntries(viewNames.map(name=>{const node=getView(name);return [name,{...describe(node),active:!!node?.classList?.contains?.('active')}];}));
  const studioState=describe(studio),menuState=describe(menu);
  return {studio:studioState,menu:menuState,views,studioVisible:studioState.visible,menuVisible:menuState.visible,garageMenuVisible:menuState.visible&&views.garage.visible&&views.garage.active,modsMenuVisible:menuState.visible&&views.mods.visible&&views.mods.active,activeMenuView:viewNames.find(name=>views[name].active)||null};
 };
 const record=source=>{const state=read(),signature=JSON.stringify({studio:state.studioVisible,menu:state.menuVisible,garage:state.garageMenuVisible,mods:state.modsMenuVisible,active:state.activeMenuView,studioClass:state.studio.hiddenClass,studioDisplay:state.studio.computed?.display});if(history.at(-1)?.signature===signature)return;history.push({at:Number(now())||0,source,signature,...state});if(history.length>32)history.shift();};
 record('initial');let observer=null;
 if(typeof MutationObserverRef==='function'){try{observer=new MutationObserverRef(()=>record('dom-visibility-mutation'));const nodes=[studio,menu,...viewNames.map(getView)].filter(Boolean);for(const node of nodes)observer.observe(node,{attributes:true,attributeFilter:['class','style','hidden']});}catch{observer?.disconnect?.();observer=null;}}
 return {record,snapshot(){record('snapshot');const current=read();return {current,history:history.map(({signature,...entry})=>entry),observerActive:!!observer};},disconnect(){observer?.disconnect?.();observer=null;}};
}
