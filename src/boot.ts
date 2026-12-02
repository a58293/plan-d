const fallback=document.getElementById('startup-fallback');
const message=document.getElementById('startup-message');
const show=(text:string)=>{if(message)message.textContent=text;if(fallback)fallback.hidden=false;};
let mounted=false;
const timer=window.setTimeout(()=>{if(!mounted)show('页面资源暂未载入，请重新载入页面。');},15000);
window.addEventListener('lumen:mounted',()=>{mounted=true;clearTimeout(timer);fallback?.remove();},{once:true});
void import('./main').catch(error=>{clearTimeout(timer);console.error('Site startup failed',error);show('页面启动失败，请重新载入；若仍未恢复，请将下方信息告知我们。');const detail=document.getElementById('startup-detail');if(detail)detail.textContent=String(error instanceof Error?error.message:error).slice(0,240);});
