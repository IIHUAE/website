document.querySelectorAll('[data-capital-flow]').forEach(root=>{
 const map=root.querySelector('.flow-map');
 const buttons=[...root.querySelectorAll('[data-flow-stage]')];
 const panels=[...root.querySelectorAll('.flow-panel')];
 const controls=root.querySelector('.flow-controls');
 const status=root.querySelector('[data-flow-status]');
 const expand=root.querySelector('.flow-expand');
 let active=0,showAll=false;
 function render(index){
  active=(index+buttons.length)%buttons.length;
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
  panels.forEach((panel,i)=>panel.hidden=!showAll&&i!==active);
  status.textContent=buttons[active].querySelector('strong').textContent;
 }
 buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>render(i));
  button.addEventListener('keydown',event=>{
   const next=event.key==='ArrowRight'||event.key==='ArrowDown'?i+1:event.key==='ArrowLeft'||event.key==='ArrowUp'?i-1:event.key==='Home'?0:event.key==='End'?buttons.length-1:null;
   if(next===null)return;
   event.preventDefault();render(next);buttons[active].focus();
  });
 });
 root.querySelector('[data-flow-prev]').addEventListener('click',()=>render(active-1));
 root.querySelector('[data-flow-next]').addEventListener('click',()=>render(active+1));
 expand.addEventListener('click',()=>{
  showAll=!showAll;expand.setAttribute('aria-expanded',String(showAll));
  expand.innerHTML=showAll?'Explore one stage <span aria-hidden="true">↗</span>':'Read all stages <span aria-hidden="true">↙</span>';
  root.classList.toggle('shows-all',showAll);render(active);
 });
 root.classList.add('is-interactive');map.hidden=false;controls.hidden=false;expand.hidden=false;render(0);
});
