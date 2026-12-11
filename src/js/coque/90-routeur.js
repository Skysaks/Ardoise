/* Ardoise shell: hash router. #app or #app-param (for example #lab-433-442, #matchday-laliga). */
{
 let prev=null;
 const show=()=>{const r=ARDOISE.route();
  ARDOISE.apps.forEach(k=>{const el=document.getElementById('app-'+k);if(el)el.hidden=k!==r.app});
  document.querySelectorAll('.topnav a[data-app]').forEach(a=>{if(a.dataset.app===r.app)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  window.dispatchEvent(new CustomEvent('ardoise:route',{detail:r}));
  if(prev!==r.app){window.scrollTo(0,0);prev=r.app}
  document.title=r.app==='home'?'Ardoise':`Ardoise · ${{matchday:'Forecasts',coach:'Tactics',lab:'Movement',studio:'Studio',notes:'Notebook',academy:'Academy'}[r.app]}`};
 const rm=matchMedia('(prefers-reduced-motion: reduce)');
 addEventListener('hashchange',()=>{if(document.startViewTransition&&!rm.matches)document.startViewTransition(show);else show()});show();
}
