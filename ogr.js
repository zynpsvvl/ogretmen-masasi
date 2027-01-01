/* Öğrenci tarafı: hangi öğrencinin oynadığını tutar, oyun sonuçlarını öğretmenin masasına yollar.
   İnternet yoksa sonuçlar cihazda bekler, sonra kendiliğinden gider. */
(function () {
  const A = 'om_', LS = { al(k, d) { try { const v = localStorage.getItem(A + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, koy(k, v) { try { v === null ? localStorage.removeItem(A + k) : localStorage.setItem(A + k, JSON.stringify(v)); } catch (e) {} } };
  const cagir = async v => { const c = new AbortController(), z = setTimeout(() => c.abort(), 30000); try { const r = await fetch(MASA_API, { method: 'POST', body: JSON.stringify(v), signal: c.signal }); return await r.json(); } catch (e) { return { ok: false, hata: 'net' }; } finally { clearTimeout(z); } };
  const kimlik = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  let yolda = null, tek = 0, dnm = 0;
  const OM = {
    LS, cagir,
    /* oturum: { s, sinif, tahta, th, l:[[h, ad]], h, ad, k, oyun } */
    get o() { return LS.al('ogr', null); }, set o(v) { LS.koy('ogr', v); },
    get tahta() { return !!(this.o && this.o.tahta); },
    adlar() { const o = this.o; return !o ? [] : o.tahta ? o.l.map(x => x[1]) : [o.ad]; },
    /* Tahtada isimle, evde giriş yapan öğrenciyle eşleşir. */
    async anahtar(ad) {
      const o = this.o; if (!o) return null; if (!o.tahta) return o.k ? { s: o.s, h: o.h, k: o.k } : null;
      const x = o.l.find(q => q[1] === ad); if (!x) return null; const v = LS.al('ank', {}); if (v[x[0]]) return { s: o.s, h: x[0], k: v[x[0]] };
      const r = await cagir({ is: 'ogr', s: o.s, h: x[0], th: o.th }); if (!r.ok) return null; v[x[0]] = r.k; LS.koy('ank', v); return { s: o.s, h: x[0], k: r.k };
    },
    ekle(kayit, ad) { const o = this.o; if (!o) return; const q = LS.al('q', []); q.push({ z: Date.now(), s: o.s, ad: ad || o.ad, h: o.h, yer: o.tahta ? 'Okul' : 'Ev', v: { id: kimlik(), t: Date.now(), ...kayit } }); LS.koy('q', q.slice(-300)); },
    /* Yıldızlar gibi oyun ilerlemesi: bir sonraki sonuçla birlikte gider; sonuç yoksa tek başına gider. Başka cihazda da görünür. */
    ilerle(g, v) { const o = this.o; if (!o || o.tahta) return; const e = LS.al('iler', null), b = e && e.h === o.h ? e : { v: {} }; if (JSON.stringify(b.v[g]) !== JSON.stringify(v)) LS.koy('iler', { h: o.h, v: { ...b.v, [g]: v }, y: 1 }); },
    bekleyen() { return LS.al('q', []).length; },
    async gonder(kayit, ad) { if (!this.o) return 'yerel'; this.ekle(kayit, ad); return this.yolla(); },
    /* Sistem o an doluysa ya da internet takıldıysa kısa süre sonra kendisi yeniden dener. */
    yolla() { return yolda || (yolda = this._yolla().then(s => { clearTimeout(tek); if (s === 'bekliyor' && navigator.onLine && dnm < 8) { dnm++; tek = setTimeout(() => this.yolla(), 4000 + Math.random() * 12000); } if (s === 'tamam') dnm = 0; return s; }).finally(() => { yolda = null; })); },
    async _yolla() {
      for (let i = 0; i < 20; i++) {
        const o = this.o, q = LS.al('q', []).filter(x => Date.now() - x.z < 21 * 864e5); LS.koy('q', q); if (!o) return 'tamam'; const il = LS.al('iler', null), ily = il && il.y && !o.tahta && il.h === o.h; if (!q.length && !ily) return 'tamam'; if (!navigator.onLine) return 'bekliyor';
        const b = q.find(x => x.s === o.s && (o.tahta || x.h === o.h)) || (ily ? { s: o.s, ad: o.ad, yer: 'Ev' } : null); if (!b) return 'tamam';
        const g = q.filter(x => x.s === b.s && x.ad === b.ad && x.yer === b.yer).slice(0, 15), a = await this.anahtar(b.ad); if (!a) return 'bekliyor';
        const r = await cagir({ is: 'yaz', ...a, yer: b.yer, l: g.map(x => x.v), ...(ily ? { iler: il.v } : {}) });
        if (r.ok && ily) { const e = LS.al('iler', null); if (e && JSON.stringify(e.v) === JSON.stringify(il.v)) LS.koy('iler', { ...e, y: 0 }); }
        if (!r.ok && r.hata !== 'ogr' && r.hata !== 'link') return 'bekliyor';
        const gid = new Set(g.map(x => x.v.id)); LS.koy('q', LS.al('q', []).filter(x => !gid.has(x.v.id)));
        if (!r.ok) { LS.koy('ank', null); return 'bekliyor'; }
      }
      return 'bekliyor';
    },
    async durum() { const o = this.o; if (!o || o.tahta) return null; const r = await cagir({ is: 'durum', s: o.s, h: o.h, k: o.k }); if (r.ok) LS.koy('durum', r); return r.ok ? r : r.hata === 'net' ? LS.al('durum', null) : r; }
  };
  window.OM = OM;
  addEventListener('online', () => OM.yolla()); addEventListener('load', () => { if (OM.o) OM.yolla(); });
})();
