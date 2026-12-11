/* Ardoise shell: shared helpers available to every app before it starts. */
window.ARDOISE={
 apps:['home','matchday','coach','lab','studio','notes','academy'],
 route(){const m=(location.hash||'').match(/^#([a-z]+)(?:-(.+))?$/);return m&&this.apps.includes(m[1])?{app:m[1],param:m[2]||''}:{app:'home',param:''}},
 param(app){const r=this.route();return r.app===app?r.param:''},
 /* Capacités offertes par la page hôte quand l'outil est publié chez un hébergeur d'applications (téléchargements) ; rien hors ligne. */
 host(n){try{const h=window.claude;return h&&typeof h.use==='function'?h.use(n).catch(()=>null):Promise.resolve(null)}catch(e){return Promise.resolve(null)}}
};
