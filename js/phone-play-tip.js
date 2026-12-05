/* The notice shares a session dismissal across the menu and standalone previews. */
"use strict";
(() => {
  const key="house17:phone-play-tip-dismissed";
  let dismissed=false;
  try { dismissed=sessionStorage.getItem(key)==="yes"; } catch (_) { /* Private storage may be off. */ }
  if(dismissed)return;
  for(const host of document.querySelectorAll("[data-phone-play-tip]")) {
    if(host.hasAttribute("data-standalone")&&window.top!==window)continue;
    host.innerHTML=`
      <svg class="phone-play-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" style="fill:none">
        <rect x="2.5" y="10" width="15" height="10" rx="1.8"/><path d="M5.2 14.1v2M8 6.5c4.5-3 10-.8 11.5 3.3M20.7 6.3l-.4 4.2-4.2-.5"/>
      </svg>
      <span>Turn your phone sideways for a wider view. Portrait works too.</span>
      <button type="button" aria-label="Dismiss landscape tip" title="Dismiss landscape tip">
        <svg viewBox="0 0 16 16" aria-hidden="true" style="fill:none"><path d="M4 4l8 8m0-8-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>`;
    host.hidden=false;
    host.querySelector("button").addEventListener("click",event=>{
      host.hidden=true;
      try { sessionStorage.setItem(key,"yes"); } catch (_) { /* Still dismissed on this page. */ }
      if(event.detail===0)document.querySelector(host.dataset.phonePlayTip)?.focus({preventScroll:true});
    });
  }
})();
