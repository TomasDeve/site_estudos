
const I=(c,s='')=>`<i class=ic style="${s}">&#x${c};</i>`, N=n=>`<span class=n>${n}</span>`, P=(s='')=>`<span class=pasta style="${s}"></span>`, PP=`<span style="width:19px;height:16px;flex:none;position:relative"><span style="position:absolute;left:0;top:-4px">${P("transform:scale(.52);transform-origin:left center")}</span></span>`;
const D=(e,c,s='')=>`<span class=doc style="${s}"><b style="background:${c}">${e}</b></span>`;
const L=(a,t,x='',c='')=>`<div class="i ${c}">${a?I(a):'<i class=ic></i>'}<span>${t}</span>${x?`<span class=ar>${x}</span>`:''}</div>`;
const S=(id,h,st='')=>document.write(`<section id=${id} style="${st}">${h}</section>`);
const T=(ic,t)=>`<div class=tit>${ic||''}<span>${t}</span><span class=bt>${I('E921')}${I('E922')}${I('E8BB')}</span></div>`;
const WIN=(s='')=>`<svg viewBox="0 0 16 16" width=20 height=20 style="${s}"><g fill="#4cc2ff"><path d="M0 0h7.4v7.4H0zM8.6 0H16v7.4H8.6zM0 8.6h7.4V16H0zM8.6 8.6H16V16H8.6z"/></g></svg>`;
const LIX=(cheia,z=1)=>`<svg viewBox="0 0 40 46" width=${40*z} height=${46*z}>${cheia?'<path d="M9 10l5-7 6 4 5-6 6 9z" fill="#fff" stroke="#aebfcc"/>':''}<path d="M5 9h30l-4 34H9z" fill="#d8e8f3" fill-opacity=".85" stroke="#8fb0c8" stroke-width="1.5"/><path d="M14 30a7 7 0 0 1 3-8l-2-2h7v7l-2-2a4 4 0 0 0-2 5zM27 22a7 7 0 0 1 0 8M17 34h8l-3 3" fill="none" stroke="#1677c7" stroke-width="2"/></svg>`;
const ICO=(g,t,s='')=>`<div style="width:74px;text-align:center;font-size:11.5px;line-height:1.2;${s}"><div style="height:46px;display:flex;align-items:flex-end;justify-content:center;margin-bottom:4px">${g}</div>${t}</div>`;
const BAR=(ab,w=460)=>`<div style="height:44px;width:${w}px;background:#1c1c1c;display:flex;align-items:center;justify-content:center;gap:7px;position:relative">${ab}</div>`;
const APP=(c,b,l,ex='')=>`<span style="position:relative;display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:5px;${ex}"><b style="width:23px;height:23px;border-radius:5px;background:${c};font-size:13px;display:flex;align-items:center;justify-content:center">${b}</b>${l?`<i style="position:absolute;bottom:0;height:3px;border-radius:2px;background:${l>1?'#4cc2ff':'#a8a8a8'};width:${l>1?14:6}px"></i>`:''}</span>`;
const PESQ=`<span style="display:inline-flex;align-items:center;gap:7px;background:#333;border:1px solid #474747;border-radius:15px;height:28px;padding:0 14px;color:#ccc;font-size:12px">${I('E721')} Pesquisar</span>`, VT=I('E7C4','font-size:19px'), EXP=`<span style="position:relative;display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center">${P('transform:scale(.75)')}</span>`;
const NOT=`<span class=abs style="right:10px;top:7px;display:flex;align-items:center;gap:8px;font-size:11px;line-height:1.25;text-align:right">${I('E70E','font-size:10px')}${I('E701','font-size:14px')}${I('E767','font-size:14px')}<span>14:30<br>24/12/2026</span></span>`;

const E=(x,z=26,s='')=>`<i class=e style="font-size:${z}px;${s}">${x}</i>`, SETA=(c='#9ab',s='')=>`<span style="color:${c};font-size:20px;line-height:1;${s}">➜</span>`;
const B0=(id,w,h,p='12px')=>S(id,`<div style="width:${w}px;padding:${p}">${h}</div>`);
const MG=(a,b)=>`<div class=mig style="font-size:17px;padding:12px 14px 8px">${a?`<span>${a} ›</span> `:''}${b}</div>`;
