/* Veri: cihazda saklama, Google E-Tablo'ya gönderme, çevrimdışı kuyruk */
(function(){
const ad=k=>AYAR.EK+k.replace(/^rf_/,'');
const LS={get(k,d){try{const v=localStorage.getItem(ad(k));return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(ad(k),JSON.stringify(v));}catch(e){}}};
const D={
  LS,
  hasSheet(){return !!OM.o;},
  okulCihazi(){return OM.tahta;},
  setOkul(v){LS.set('rf_okul',!!v);},
  yer(){return this.okulCihazi()?'Okul':'Ev';},
  /* sınıf listesi */
  names(){return OM.adlar();},
  async refreshNames(){return OM.adlar();},
  /* öğrenci istatistikleri (akıllı soru seçimi) */
  stats(name){return LS.get('rf_st_'+name,{});},
  saveStats(name,st){LS.set('rf_st_'+name,st);},
  recent(name){return LS.get('rf_rc_'+name,[]);},
  saveRecent(name,a){LS.set('rf_rc_'+name,a.slice(-24));},
  best(name){return LS.get('rf_best_'+name,0);},
  setBest(name,v){if(v>this.best(name))LS.set('rf_best_'+name,v);},
  /* geçmiş (veli modu, yerel rapor) */
  history(){return LS.get('rf_hist',[]);},
  addHistory(rec){const h=this.history();h.push(rec);LS.set('rf_hist',h.slice(-400));},
  /* gönderim */
  queue(){return OM.LS.al('q',[]);},
  async send(r){if(r.tip!=='oyun')return 'tamam';return OM.gonder({g:'rf',t:Date.parse(r.tarih)||Date.now(),mod:r.mod,sure:r.sure,d:r.dogru,y:r.yanlis,acele:r.acele?1:0,konular:r.konular,yanlislar:r.yanlislar,cv:r.detay||[]},r.ogrenci);},
  async flush(){return OM.o?OM.yolla():'yerel';},
  masa(){return '';}
};
window.VERI=D;
})();
