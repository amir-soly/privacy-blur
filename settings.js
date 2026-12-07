(() => {
  const defaults = {enabled:true, mode:'domains', domains:['web.telegram.org'], blurPx:10, delayMs:120, chatMode:true, customRules:{}, reveal:'hover', mask:'blur', language:'fa'};
  function host(value) {
    try {const u = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value.trim()) ? value.trim() : 'https://' + value.trim()); return ['http:','https:'].includes(u.protocol) ? u.hostname.toLowerCase().replace(/\.$/,'') : ''; } catch {return '';}
  }
  function matches(h, domains) {return domains.some(d => h === d || h.endsWith('.'+d));}
  globalThis.PB = {defaults, host, matches};
})();
