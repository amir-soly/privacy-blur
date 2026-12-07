importScripts('settings.js');
let queue = Promise.resolve();
function refreshActive() {
  queue = queue.catch(()=>{}).then(async()=>{
    const w=await chrome.windows.getLastFocused().catch(()=>null);
    const [t]=w?.focused ? await chrome.tabs.query({active:true,windowId:w.id}) : [];
    await chrome.storage.session.set({activeTabId:t?.id ?? null});
    await broadcast();
  });
  return queue;
}
async function broadcast(){
  const {activeTabId=null,panic=false}=await chrome.storage.session.get(['activeTabId','panic']);
  const tabs=await chrome.tabs.query({});
  await Promise.all(tabs.map(t=>chrome.tabs.sendMessage(t.id,{type:'pb-active',activeTabId,panic},{frameId:0}).catch(()=>{})));
  await badge();
}
async function badge(){
  const {enabled}=await chrome.storage.sync.get(PB.defaults);
  const {panic=false}=await chrome.storage.session.get('panic');
  await chrome.action.setBadgeText({text:panic?'!':enabled?'':'OFF'});
  await chrome.action.setBadgeBackgroundColor({color:panic?'#dc2626':'#64748b'});
}
chrome.tabs.onActivated.addListener(refreshActive);
chrome.windows.onFocusChanged.addListener(refreshActive);
chrome.tabs.onRemoved.addListener(refreshActive);
chrome.runtime.onStartup.addListener(refreshActive);
chrome.runtime.onInstalled.addListener(refreshActive);
chrome.storage.onChanged.addListener((_,area)=>{if(area==='sync') badge().catch(()=>{});});
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(msg?.type==='pb-frame-hover' && sender.tab && sender.frameId>0 && ['enter','leave'].includes(msg.k)){chrome.tabs.sendMessage(sender.tab.id,{type:'pb-frame-hover',k:msg.k},{frameId:0}).catch(()=>{});return;}
  if(msg?.type==='pb-hello'){
    (async()=>{let s=await chrome.storage.session.get(['activeTabId','panic']); if(s.activeTabId===undefined){await refreshActive();s=await chrome.storage.session.get(['activeTabId','panic']);} reply({tabId:sender.tab?.id??null,activeTabId:s.activeTabId??null,panic:!!s.panic});})().catch(()=>reply({error:'Unavailable'})); return true;
  }
  if(msg?.type==='pb-panic' && !sender.tab){
    (async()=>{await chrome.storage.session.set({panic:!!msg.value});await broadcast();reply({ok:true});})().catch(e=>reply({error:e.message}));return true;
  }
});
chrome.commands.onCommand.addListener(async(cmd)=>{
  const s=await chrome.storage.sync.get(PB.defaults);
  if(cmd==='toggle-all-mode') await chrome.storage.sync.set({mode:s.mode==='all'?'domains':'all'});
  else if(cmd==='toggle-enabled') await chrome.storage.sync.set({enabled:!s.enabled});
  else if(cmd==='panic-lock'){const {panic=false}=await chrome.storage.session.get('panic');await chrome.storage.session.set({panic:!panic});await broadcast();}
  else {const [t]=await chrome.tabs.query({active:true,currentWindow:true});if(!t)return;
    if(cmd==='pin-tab') await chrome.windows.create({url:chrome.runtime.getURL('pip.html?tab='+t.id),type:'popup',width:390,height:270,focused:true});
    if(cmd==='compact-window') await chrome.windows.create({tabId:t.id,type:'popup',width:460,height:640,focused:true});
  }
});
