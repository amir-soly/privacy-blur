const tabId = +new URLSearchParams(location.search).get('tab');
const $ = (id) => document.getElementById(id);

$('start').addEventListener('click', async () => {
  let pip, stream;
  try {
    if (!('documentPictureInPicture' in window)) {
      $('msg').textContent = 'این مرورگر Document PiP را پشتیبانی نمی‌کند (نیاز به Chrome/Edge 116+).';
      return;
    }
    // باید مستقیم داخل کلیک باشد
    pip = await documentPictureInPicture.requestWindow({ width: 420, height: 560 });

    const sid = await chrome.tabCapture.getMediaStreamId({ targetTabId: tabId });
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { mandatory: { chromeMediaSource: 'tab', chromeMediaSourceId: sid } }
    });

    const { blurPx = 10, delayMs = 120 } = await chrome.storage.sync.get({ blurPx: 10, delayMs: 120 });

    const doc = pip.document;
    doc.body.style.cssText = 'margin:0;background:#000;overflow:hidden;';
    const v = doc.createElement('video');
    v.srcObject = stream; v.autoplay = true; v.muted = true; v.playsInline = true;
    v.style.cssText = `width:100vw;height:100vh;object-fit:contain;filter:blur(${blurPx}px);transition:filter .12s;`;
    doc.body.appendChild(v);

    let t = 0;
    let locked = !!(await chrome.storage.session.get('panic')).panic;
    const cover = () => { v.style.visibility = locked ? 'hidden' : 'visible'; };
    cover();
    const onSettings = (changes, area) => { if(area === 'session' && changes.panic){ locked = !!changes.panic.newValue; cover(); } };
    chrome.storage.onChanged.addListener(onSettings);
    const clear = () => { clearTimeout(t); if(!locked && doc.hasFocus()) v.style.filter = 'none'; };
    const blur = () => { clearTimeout(t); t = setTimeout(() => (v.style.filter = `blur(${blurPx}px)`), delayMs); };
    doc.addEventListener('mousemove', clear);
    doc.addEventListener('mouseover', clear);
    doc.documentElement.addEventListener('mouseleave', blur);
    doc.addEventListener('mouseout', (e) => { if (!e.relatedTarget) blur(); });

    pip.addEventListener('blur', () => { clearTimeout(t); v.style.filter = `blur(${blurPx}px)`; });
    pip.addEventListener('pagehide', () => {
      chrome.storage.onChanged.removeListener(onSettings);
      clearTimeout(t);
      stream.getTracks().forEach((tr) => tr.stop());
      window.close();
    });

    $('msg').textContent = 'پین فعال است. این پنجره را نبندید.';
    const w = await chrome.windows.getCurrent();
    chrome.windows.update(w.id, { state: 'minimized' });
  } catch (e) {
    stream?.getTracks().forEach(tr => tr.stop());
    if(pip && !pip.closed) pip.close();
    $('msg').textContent = 'خطا: ' + e.message + ' — دوباره از پاپ‌آپ روی «پین» بزنید (روی همان تب).';
  }
});
