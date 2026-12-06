const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-sector-switcher]').forEach(root=>{
 const buttons=[...root.querySelectorAll('[data-sector]')],panels=[...root.querySelectorAll('.sector-preview')];
 let animation;
 function select(index){animation?.cancel();buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));panels.forEach((p,i)=>p.hidden=i!==index);if(!reduceMotion.matches)animation=panels[index].animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'});}
 buttons.forEach((b,i)=>{b.addEventListener('click',()=>select(i));b.addEventListener('keydown',ev=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(ev.key))return;ev.preventDefault();const next=ev.key==='Home'?0:ev.key==='End'?buttons.length-1:(i+(ev.key==='ArrowRight'?1:buttons.length-1))%buttons.length;select(next);buttons[next].focus();});});
 root.querySelector('.sector-selectors').hidden=false;select(0);reduceMotion.addEventListener('change',()=>animation?.cancel());
});
const filter=document.querySelector('[data-project-filter]');
if(filter){
 const select=filter.querySelector('select'),items=[...document.querySelectorAll('[data-project-sector]')],count=filter.querySelector('[data-result-count]');
 function apply(){let shown=0;items.forEach(item=>{item.hidden=select.value!=='all'&&item.dataset.projectSector!==select.value;if(!item.hidden)shown++;});count.textContent=`${shown} ${shown===1?'project':'projects'}`;}
 const initial=new URLSearchParams(location.search).get('sector');if([...select.options].some(o=>o.value===initial))select.value=initial;
 select.addEventListener('change',()=>{apply();const url=new URL(location.href);if(select.value==='all')url.searchParams.delete('sector');else url.searchParams.set('sector',select.value);history.replaceState(null,'',url);});
 filter.hidden=false;apply();
 function revealLinkedProject(scroll=false){
  let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
  const project=items.find(item=>item.id===id&&item.matches('details'));
  if(!project)return;
  if(project.hidden){select.value=project.dataset.projectSector;apply();const url=new URL(location.href);url.searchParams.set('sector',select.value);history.replaceState(null,'',url);}
  project.open=true;
  if(scroll)project.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth',block:'start'});
 }
 revealLinkedProject();
 addEventListener('hashchange',()=>revealLinkedProject(true));
}
