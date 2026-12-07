(() => {
  const DEFAULTS = PB.defaults;
  const isTop = window.top === window;
  let settings = {...DEFAULTS}, hovered = false, leaveTimer = 0;
  let myTabId = null, activeTabId = null, panic = false, overlay = null, pickerStop = null;
  let chatCSS = '', chatMatched = false, observerTimer = 0;
  if (!isTop) {
    let inside = false;
    const send = k => chrome.runtime.sendMessage({type:'pb-frame-hover',k}).catch(()=>{});
    document.addEventListener('mousemove',e=>{if(e.isTrusted&&!inside){inside=true;send('enter');}},true);
    document.addEventListener('mouseout',e=>{if(e.isTrusted&&!e.relatedTarget){inside=false;send('leave');}},true);
    window.addEventListener('blur',()=>{inside=false;send('leave');});
    return;
  }
  const active = () => myTabId !== null && myTabId === activeTabId && document.visibilityState === 'visible' && document.hasFocus();
  const fa = () => settings.language !== 'en';
  // ---------- فقط فریم اصلی: بلور ----------
  function hostMatches() {
    const h = location.hostname.toLowerCase();
    return (settings.domains || []).some((d) => {
      d = String(d).trim().toLowerCase();
      return d && (h === d || h.endsWith('.' + d));
    });
  }

  function shouldBlur() {
    if (panic) return true;
    if (!settings.enabled) return false;
    if (settings.mode === 'all') return !active();
    if (!hostMatches()) return false;
    return !active() || (settings.reveal === 'hover' && !hovered);
  }

  function ensureOverlay() {
    if (overlay && overlay.isConnected) return overlay;
    overlay = document.createElement('div');
    overlay.id = '__privacy_blur_overlay__';
    const root = document.documentElement || document;
    root.appendChild(overlay);
    return overlay;
  }

  // ---------- حالت چت: فقط ناحیهٔ پیام‌ها بلور، با هاور شفاف ----------
  // انتخابگرهای پیش‌فرض (ممکن است با آپدیت سایت‌ها عوض شوند؛ از «انتخاب ناحیه» استفاده کنید)
  const PRESETS = {
    'web.telegram.org': ['.bubbles', '.chatlist-container', '.MessageList', '.chat-list'],
    'web.whatsapp.com': ['#pane-side', '#main [role="application"]'],
    'discord.com': ['[class*="messagesWrapper"]']
  };
  const STYLE_ID = '__privacy_blur_chat_style__';

  function selectorsFor() {
    const h = location.hostname.toLowerCase();
    const out = [];
    const add = (map) => {
      for (const [d, list] of Object.entries(map || {})) {
        const dd = d.trim().toLowerCase();
        if (dd && (h === dd || h.endsWith('.' + dd))) out.push(...list);
      }
    };
    add(PRESETS); add(settings.customRules);
    return [...new Set(out)];
  }

  function chatActive() {
    return !panic && settings.enabled && settings.chatMode && settings.mask !== 'solid' && settings.mode === 'domains' && hostMatches();
  }
  function validSelectors() {
    return selectorsFor().filter(s=>{try {return typeof s==='string' && !/[{};]/.test(s) && !!document.querySelector(s);}catch{return false;}});
  }
  function applyChatStyle() {
    let st = document.getElementById(STYLE_ID);
    const sels = chatActive() ? validSelectors() : [];
    chatMatched = sels.length > 0;
    if (!chatMatched) {if(st)st.remove();chatCSS='';return false;}
    if (!st) {st=document.createElement('style');st.id=STYLE_ID;(document.head||document.documentElement).appendChild(st);}
    const px = Number(settings.blurPx), d = Number(settings.delayMs);
    const css = sels.map(s=>`${s}{filter:blur(${px}px)!important;transition:filter .12s ease ${d}ms!important;}` +
      (active() ? (settings.reveal==='focus'?`${s}{filter:none!important;transition-delay:0ms!important;}`:`${s}:hover{filter:none!important;transition-delay:0ms!important;}`) : `${s}{transition:none!important;}`)).join('\n');
    if(css!==chatCSS || st.textContent!==css){st.textContent=css;chatCSS=css;}
    return true;
  }

  // ---------- انتخابگر ناحیه با موس ----------
  function uniqueSelector(el) {
    const seg = (e) => {
      if (e.id) return '#' + CSS.escape(e.id);
      let s = e.tagName.toLowerCase();
      [...e.classList].slice(0, 2).forEach((x) => (s += '.' + CSS.escape(x)));
      return s;
    };
    const path = [];
    let cur = el;
    while (cur && cur.nodeType === 1 && cur !== document.documentElement) {
      path.unshift(seg(cur));
      const sel = path.join(' > ');
      try { if (document.querySelectorAll(sel).length === 1) return sel; } catch {}
      if (cur.id) break;
      cur = cur.parentElement;
    }
    return path.join(' > ');
  }

  function startPicker() {
    if(panic) return;
    if(pickerStop) pickerStop();
    const hl = document.createElement('div');
    hl.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;outline:3px solid #4f8cff;background:rgba(79,140,255,.15);';
    const tip = document.createElement('div');
    tip.textContent = fa() ? 'ناحیه را انتخاب کنید  •  ↑ انتخاب والد  •  Esc لغو' : 'Click a region  •  ↑ parent  •  Esc cancel';
    tip.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483647;pointer-events:none;background:#111;color:#fff;padding:8px 14px;border-radius:8px;font:13px Tahoma,sans-serif;direction:rtl;';
    (document.documentElement).append(hl, tip);
    let cur = null;
    const draw = () => {
      if (!cur) return;
      const r = cur.getBoundingClientRect();
      Object.assign(hl.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    };
    const move = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || el === overlay) return;
      cur = el; draw();
    };
    const stop = (msg) => {
      pickerStop = null;
      document.removeEventListener('mousemove', move, true);
      document.removeEventListener('click', click, true);
      document.removeEventListener('keydown', key, true);
      hl.remove();
      if (msg) tip.textContent = msg; else tip.remove();
      if (msg) setTimeout(() => tip.remove(), 2500);
    };
    const click = async (e) => {
      e.preventDefault(); e.stopPropagation();
      if (!cur) cur = document.elementFromPoint(e.clientX,e.clientY);
      if (!cur || cur === document.documentElement || cur === document.body) return stop();
      const sel = uniqueSelector(cur);
      try {
        const {customRules, domains} = await chrome.storage.sync.get(DEFAULTS);
        const host = location.hostname.toLowerCase();
        customRules[host] = [...new Set([...(customRules[host] || []), sel])];
        await chrome.storage.sync.set({customRules, domains:[...new Set([...domains,host])],chatMode:true,mode:'domains',mask:'blur',enabled:true});
        stop(fa()?'ناحیه ذخیره شد ✓':'Region saved ✓');
      } catch(e) {stop(e.message);}
    };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); stop(); }
      else if (e.key === 'ArrowUp' && cur && cur.parentElement) { e.preventDefault(); cur = cur.parentElement; draw(); }
    };
    pickerStop = stop;
    document.addEventListener('mousemove', move, true);
    document.addEventListener('click', click, true);
    document.addEventListener('keydown', key, true);
  }

  function apply() {
    if(!document.documentElement)return;
    const chat = applyChatStyle();
    const on = !chat && shouldBlur();
    if(!on){if(overlay)overlay.remove();return;}
    const el = ensureOverlay(), solid = panic || settings.mask==='solid';
    const css = ['all:initial','position:fixed','inset:0','width:100vw','height:100vh','z-index:2147483647','pointer-events:none',
      `background:${solid?'#101827':'transparent'}`,`backdrop-filter:${solid?'none':`blur(${Number(settings.blurPx)}px)`}`,
      `-webkit-backdrop-filter:${solid?'none':`blur(${Number(settings.blurPx)}px)`}`].map(s=>s+' !important').join(';');
    if(el.getAttribute('style')!==css)el.setAttribute('style',css);
  }
  function onEnter(e) {
    if(e && !e.isTrusted)return;
    clearTimeout(leaveTimer);
    if(!hovered){hovered=true;apply();}
  }
  function onLeave(){clearTimeout(leaveTimer);leaveTimer=setTimeout(()=>{hovered=false;apply();},Number(settings.delayMs));}
  function loseFocus(){clearTimeout(leaveTimer);hovered=false;apply();}
  document.addEventListener('mousemove',onEnter,{capture:true,passive:true});
  document.addEventListener('mouseover',onEnter,{capture:true,passive:true});
  document.addEventListener('mouseout',e=>{if(!e.relatedTarget)onLeave();},true);
  document.addEventListener('mouseleave',onLeave);
  window.addEventListener('blur',loseFocus);
  window.addEventListener('focus',apply);
  document.addEventListener('visibilitychange',loseFocus);
  chrome.storage.sync.get(DEFAULTS).then(s=>{settings={...DEFAULTS,...s};apply();}).catch(()=>{});
  chrome.storage.onChanged.addListener((changes,area)=>{if(area!=='sync')return;for(const k in changes)settings[k]=changes[k].newValue??DEFAULTS[k];apply();});
  chrome.runtime.sendMessage({type:'pb-hello'}).then(r=>{if(r&&!r.error){myTabId=r.tabId;activeTabId=r.activeTabId;panic=r.panic;apply();}}).catch(()=>{});
  chrome.runtime.onMessage.addListener((msg,_,reply)=>{
    if(msg?.type==='pb-active'){activeTabId=msg.activeTabId;panic=msg.panic;if(panic&&pickerStop)pickerStop();if(!active())hovered=false;apply();}
    if(msg?.type==='pb-frame-hover'){msg.k==='enter'?onEnter():onLeave();}
    if(msg?.type==='pb-pick'){if(panic){reply({ok:false});return;}startPicker();reply({ok:true});}
    if(msg?.type==='pb-status')reply({ok:true});
  });
  // Re-evaluate SPA chat selectors and restore a removed overlay, coalescing mutations.
  const observer = new MutationObserver(()=>{
    if(observerTimer)return;
    if(chatActive() || (shouldBlur() && !overlay?.isConnected)) observerTimer=setTimeout(()=>{observerTimer=0;apply();},180);
  });
  observer.observe(document,{childList:true,subtree:true});
  apply();
})();
