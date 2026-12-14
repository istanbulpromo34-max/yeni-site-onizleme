// İstanbul Promo — tarayıcı tarafı: teklif listesi, arama, filtre, ürün sayfası. Bağımlılık yok.
(() => {
  'use strict';
  const TABAN = document.documentElement.dataset.taban || '/';
  const SURUM = ((document.currentScript && document.currentScript.src.match(/v=(\w+)/)) || [])[1] || '';
  const WA = '905533873833';
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const para = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sayi = n => n.toLocaleString('tr-TR');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, ' ').trim();
  const ikon = ic => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ic}</svg>`;
  const ARTI = ikon('<path d="M12 5v14M5 12h14"/>'), TIK = ikon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), KAPAT = ikon('<path d="M6 6l12 12M18 6 6 18"/>');

  /* ---------- Teklif listesi (yalnızca bu cihazda saklanır) ---------- */
  const ANAHTAR = 'ip_teklif_v1';
  const L = {
    oku() { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || []; } catch { return []; } },
    yaz(l) { try { localStorage.setItem(ANAHTAR, JSON.stringify(l)); } catch { /* gizli sekme */ } isaretle(); },
    var(s) { return this.oku().some(x => x.s === s); },
    ekle(u) { const l = this.oku(), i = l.findIndex(x => x.s === u.s); if (i >= 0) l[i] = { ...l[i], ...u }; else l.push(u); this.yaz(l); },
    cikar(s) { this.yaz(this.oku().filter(x => x.s !== s)); },
  };
  function isaretle() {
    const l = L.oku(), set = new Set(l.map(x => x.s));
    $$('[data-liste-sayi]').forEach(el => { el.textContent = l.length; el.hidden = !l.length; });
    $$('.kart').forEach(k => { const b = $('.ekle', k); if (b) b.setAttribute('aria-pressed', set.has(k.dataset.s)); });
    const urun = $('.urun');
    if (urun) { const v = set.has(JSON.parse(urun.dataset.urun).s); $$('[data-ekle-yazi]').forEach(el => { el.textContent = v ? 'Listede · güncelle' : 'Teklif listeme ekle'; }); }
  }
  let bz;
  function bildir(metin, bag) {
    const b = $('.bildirim'); if (!b) return;
    b.innerHTML = `<span>${esc(metin)}</span>` + (bag ? `<a href="${TABAN}teklif-listem/">Listeyi aç</a>` : '');
    b.hidden = false; clearTimeout(bz); bz = setTimeout(() => { b.hidden = true; }, 3400);
  }

  /* ---------- Menü sekmeleri ---------- */
  function sekme(t, odak) {
    const tl = t.closest('[role=tablist]');
    for (const x of tl.querySelectorAll('[role=tab]')) {
      const sec = x === t; x.setAttribute('aria-selected', sec); x.tabIndex = sec ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !sec;
    }
    const pn = tl.parentElement.querySelector('.menu-paneller'); if (pn) pn.scrollTop = 0;
    if (odak) t.focus();
  }
  document.addEventListener('keydown', ev => {
    const t = ev.target.closest && ev.target.closest('[role=tab]'); if (!t) return;
    const hep = [...t.closest('[role=tablist]').querySelectorAll('[role=tab]')], i = hep.indexOf(t);
    const yeni = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: hep.length - 1 }[ev.key];
    if (yeni === undefined) return;
    ev.preventDefault(); sekme(hep[(yeni + hep.length) % hep.length], true);
  });
  if (matchMedia('(hover:hover) and (min-width:900px)').matches) {
    let hz; // fare sekmenin üstünde kısa süre durunca o bölüm açılır
    document.addEventListener('mouseover', ev => { const t = ev.target.closest('[role=tab]'); clearTimeout(hz); if (t && t.getAttribute('aria-selected') !== 'true') hz = setTimeout(() => sekme(t), 140); });
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('.ekle');
    if (b) {
      const k = b.closest('.kart'), s = k.dataset.s;
      if (L.var(s)) { L.cikar(s); bildir('Listeden çıkarıldı'); }
      else { const g = $('.kart-gorsel > img', k); L.ekle({ s, a: $('.kart-ad', k).textContent.trim(), k: k.dataset.k || '', r: g ? g.getAttribute('src') : '', f: +k.dataset.f || 0, renk: '', adet: '' }); bildir('Teklif listesine eklendi', true); }
      return;
    }
    const st = ev.target.closest('[role=tab]');
    if (st) { sekme(st); return; }
    const ac = ev.target.closest('[data-ac]');
    if (ac) { const d = document.getElementById(ac.dataset.ac); if (d && !d.open) { d.showModal ? d.showModal() : d.setAttribute('open', ''); d.dispatchEvent(new Event('acildi')); } return; }
    const kp = ev.target.closest('[data-kapat]');
    if (kp) { const dk = kp.closest('dialog'); dk.close ? dk.close() : dk.removeAttribute('open'); return; }
    if (ev.target.tagName === 'DIALOG') ev.target.close(); // arka plana dokunma
  });

  /* ---------- Arama ve filtre dizini (ilk kullanımda yüklenir) ---------- */
  let dizinSoz;
  const dizin = () => dizinSoz || (dizinSoz = fetch(`${TABAN}veri/dizin.json?v=${SURUM}`).then(r => r.json()).then(d => {
    d.liste = d.u.map((x, i) => ({ i, s: 'promosyon-' + x[0], a: x[1], k: x[2], f: x[3], st: x[4], r: x[5] ? d.onek + x[5] : '', alt: x[6], kol: x[7], rn: x[8], b: x[9], fl: x[10], na: norm(x[1]), nk: norm(x[2]), n: norm(`${x[1]} ${x[2]} ${d.alt[x[6]][0]} ${d.tur[d.alt[x[6]][1]]}`) }));
    return d;
  }));
  function ara(d, q) {
    const nq = norm(q); if (!nq) return [];
    const soz = nq.split(' '), son = [];
    for (const p of d.liste) {
      let ok = true; for (const t of soz) if (!p.n.includes(t)) { ok = false; break; }
      if (!ok) continue;
      let puan = 0;
      if (p.nk && p.nk === nq) puan += 1000; else if (p.nk && p.nk.endsWith(' ' + nq)) puan += 400;
      if (p.na === nq) puan += 300; else if (p.na.startsWith(nq)) puan += 120; else if (` ${p.na} `.includes(` ${nq} `)) puan += 80; else if (p.na.includes(nq)) puan += 40;
      for (const t of soz) if (` ${p.na}`.includes(' ' + t)) puan += 10;
      if (p.r) puan += 4; if (p.st > 0) puan += 3; if (p.f) puan += 1;
      son.push([puan, p]);
    }
    return son.sort((a, b) => b[0] - a[0] || a[1].i - b[1].i).map(x => x[1]);
  }
  function kartHtml(p, d) {
    const g = p.r ? `<img src="${esc(p.r)}" alt="${esc(p.a)}" width="400" height="400" loading="lazy" decoding="async">` : `<span class="gorselsiz" aria-hidden="true"><img src="${TABAN}gorsel/simge.png" alt="" width="64" height="64" loading="lazy"></span>`;
    const stok = p.st > 0 ? `<p class="stok var">Stokta ${sayi(p.st)} adet</p>` : (p.fl & 2) ? '<p class="stok ozel">Siparişe özel üretim</p>' : '<p class="stok">Stok için sorunuz</p>';
    const nk = p.rn.length ? `<p class="noktalar" aria-label="${p.rn.length} renk">${p.rn.slice(0, 6).map(i => `<i class="nokta" style="background:${d.renk[i][1]}" title="${esc(d.renk[i][0])}"></i>`).join('')}${p.rn.length > 6 ? `<span>+${p.rn.length - 6}</span>` : ''}</p>` : '';
    const fy = p.f ? `<p class="fiyat"><b>${para(p.f)} TL</b> <span>${(p.fl & 4) ? 'KDV dahil' : '+ KDV'}</span></p>` : '<p class="fiyat sor"><b>Fiyat sorunuz</b></p>';
    return `<article class="kart" data-s="${esc(p.s)}" data-k="${esc(p.k)}" data-f="${p.f || ''}"><a class="kart-bag" href="${TABAN}${esc(p.s)}"><span class="kart-gorsel">${g}</span><h3 class="kart-ad">${esc(p.a)}</h3></a><div class="kart-govde">${p.k ? `<p class="kart-kod">${esc(p.k)}</p>` : ''}${stok}${nk}<div class="kart-alt">${fy}<button type="button" class="ekle" aria-pressed="false" aria-label="Teklif listesine ekle: ${esc(p.a)}">${ARTI}${TIK}</button></div></div></article>`;
  }

  /* ---------- Üst çubuktaki arama: yazarken öneri ---------- */
  const form = $('.ara');
  if (form) {
    const giris = $('input', form), kutu = $('.oneri', form);
    let sira = 0, zam;
    const q0 = new URLSearchParams(location.search).get('q'); if (q0 && document.documentElement.dataset.tip === 'arama') giris.value = q0;
    async function oner() {
      const q = giris.value.trim(), benim = ++sira;
      if (q.length < 2) { kutu.hidden = true; return; }
      const d = await dizin(); if (benim !== sira) return;
      const s = ara(d, q);
      kutu.innerHTML = s.length
        ? s.slice(0, 7).map(p => `<a href="${TABAN}${esc(p.s)}">${p.r ? `<img src="${esc(p.r)}" alt="" width="46" height="46" loading="lazy">` : '<span class="bos"></span>'}<span><b>${esc(p.a)}</b><small>${[p.k, p.f ? `${para(p.f)} TL ${(p.fl & 4) ? 'KDV dahil' : '+ KDV'}` : 'Fiyat sorunuz'].filter(Boolean).map(esc).join(' · ')}</small></span></a>`).join('') + (s.length > 7 ? `<a class="hepsi" href="${TABAN}arama/?q=${encodeURIComponent(q)}">${sayi(s.length)} sonucun tümünü görün</a>` : '')
        : `<p>“${esc(q)}” için ürün bulunamadı.</p>`;
      kutu.hidden = false;
    }
    giris.addEventListener('focus', () => { dizin(); if (giris.value.trim().length >= 2) oner(); });
    giris.addEventListener('input', () => { clearTimeout(zam); zam = setTimeout(oner, 90); });
    document.addEventListener('click', ev => { if (!form.contains(ev.target)) kutu.hidden = true; });
    form.addEventListener('keydown', ev => {
      if (ev.key === 'Escape') { kutu.hidden = true; return; }
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      const bag = $$('a', kutu); if (kutu.hidden || !bag.length) return;
      ev.preventDefault();
      const i = bag.indexOf(document.activeElement), j = ev.key === 'ArrowDown' ? i + 1 : i - 1;
      (j < 0 ? giris : bag[Math.min(j, bag.length - 1)]).focus();
    });
    form.addEventListener('submit', async ev => {
      const q = giris.value.trim();
      if (!q) { ev.preventDefault(); return; }
      if (!dizinSoz) return; // dizin yüklenmediyse form normal yoldan arama sayfasına gider
      ev.preventDefault();
      const d = await dizinSoz, nq = norm(q);
      const tam = /\d{3}/.test(nq) ? d.liste.filter(p => p.nk && (p.nk === nq || p.nk.endsWith(' ' + nq))) : [];
      location.href = tam.length === 1 ? TABAN + tam[0].s : `${TABAN}arama/?q=${encodeURIComponent(q)}`; // tam kod yazıldıysa doğrudan ürüne
    });
  }

  /* ---------- Liste sayfası: sıralama ve filtre ---------- */
  const arac = $('[data-liste]');
  if (arac) {
    const anahtar = arac.dataset.liste, izgara = $('[data-izgara]'), statik = $('.sayfalar'), dahaKutu = $('.daha'), sonucEl = $('[data-sonuc]'), sec = $('[data-sirala]'), fd = $('#filtre'), fic = $('[data-filtre-ic]'), bos = $('[data-bos]');
    const adres = new URLSearchParams(location.search), q = adres.get('q') || '';
    const kume = ad => new Set((adres.get(ad) || '').split(',').filter(Boolean).map(Number));
    const durum = { sirala: adres.get('sirala') || '', renk: kume('renk'), baski: kume('baski'), stok: adres.get('stok') === '1', eko: adres.get('eko') === '1', min: adres.get('min') || '', max: adres.get('max') || '' };
    const aktif = () => durum.renk.size + durum.baski.size + (durum.stok ? 1 : 0) + (durum.eko ? 1 : 0) + (durum.min || durum.max ? 1 : 0);
    const BOY = +arac.dataset.boy || 36, dugme = $('[data-daha]'), durumEl = $('[data-gosterilen]');
    const baslangic = ((+arac.dataset.sayfa || 1) - 1) * BOY;          // sayfa-2 gibi bir adresten girildiyse listenin neresindeyiz
    let d, taban, sonuc = [], gosterilen = baslangic + izgara.children.length, toplam = +arac.dataset.toplam || 0;
    let istemci = false, mesgul = false, durdu = false;                 // istemci: ızgarayı artık tarayıcı çiziyor
    const kalan = () => gosterilen < toplam;
    function durumYaz() {
      dugme.hidden = !kalan();
      dahaKutu.hidden = !kalan() && toplam <= BOY;
      durumEl.textContent = kalan() ? `${sayi(gosterilen)} / ${sayi(toplam)} ürün` : `Liste sonu · ${sayi(toplam)} ürün`;
    }
    async function hazir() {
      if (taban) return;
      d = await dizin();
      const tip = anahtar[0], no = +anahtar.slice(1);
      taban = anahtar === 'ara' ? ara(d, q) : d.liste.filter(p => tip === 't' ? d.alt[p.alt][1] === no : tip === 'a' ? p.alt === no : p.kol.includes(no));
    }
    function uygula() {
      const bs = [...durum.baski];
      sonuc = taban.filter(p => (!durum.renk.size || p.rn.some(r => durum.renk.has(r))) && (!bs.length || bs.some(b => p.b & (1 << b))) && (!durum.stok || p.st > 0) && (!durum.eko || (p.fl & 1)) && (!durum.min || (p.f && p.f >= +durum.min)) && (!durum.max || (p.f && p.f <= +durum.max)));
      const s = durum.sirala;
      if (s === 'fiyat-artan') sonuc.sort((a, b) => (a.f || 1e12) - (b.f || 1e12));
      else if (s === 'fiyat-azalan') sonuc.sort((a, b) => (b.f || -1) - (a.f || -1));
      else if (s === 'stok') sonuc.sort((a, b) => b.st - a.st);
      else if (s === 'ad') sonuc.sort((a, b) => a.a.localeCompare(b.a, 'tr'));
    }
    function ciz(sifirla) {
      if (sifirla) { izgara.innerHTML = ''; gosterilen = 0; }
      const parca = sonuc.slice(gosterilen, gosterilen + 36);
      izgara.insertAdjacentHTML('beforeend', parca.map(p => kartHtml(p, d)).join(''));
      gosterilen += parca.length; toplam = sonuc.length; istemci = true;
      durumYaz();
      if (statik) statik.hidden = true;
      sonucEl.textContent = sayi(sonuc.length);
      const n = aktif(), fs = $('[data-filtre-sayi]'), fsn = $('[data-filtre-sonuc]');
      fs.textContent = n; fs.hidden = !n;
      if (fsn) fsn.textContent = `${sayi(sonuc.length)} ürünü göster`;
      if (bos) bos.hidden = sonuc.length > 0 || (anahtar === 'ara' && !q);
      isaretle();
    }
    function adresYaz() {
      const a = new URLSearchParams();
      if (q) a.set('q', q);
      if (durum.sirala) a.set('sirala', durum.sirala);
      if (durum.renk.size) a.set('renk', [...durum.renk].join(','));
      if (durum.baski.size) a.set('baski', [...durum.baski].join(','));
      if (durum.stok) a.set('stok', '1'); if (durum.eko) a.set('eko', '1');
      if (durum.min) a.set('min', durum.min); if (durum.max) a.set('max', durum.max);
      const s = a.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
    }
    async function yenile() { await hazir(); uygula(); ciz(true); adresYaz(); }
    async function filtreCiz() {
      await hazir();
      const renkSay = new Map(), baskiSay = new Map(); let stokta = 0, eko = 0;
      for (const p of taban) {
        for (const r of p.rn) renkSay.set(r, (renkSay.get(r) || 0) + 1);
        for (let b = 0; b < d.baski.length; b++) if (p.b & (1 << b)) baskiSay.set(b, (baskiSay.get(b) || 0) + 1);
        if (p.st > 0) stokta++; if (p.fl & 1) eko++;
      }
      const cip = (ad, deger, n, secili, ic) => `<label class="cip"><input type="checkbox" name="${ad}" value="${deger}"${secili ? ' checked' : ''}>${ic} <span>${sayi(n)}</span></label>`;
      fic.innerHTML = `<section><h3>Durum</h3><div class="secenekler">${cip('stok', 1, stokta, durum.stok, 'Stokta olanlar')}${eko ? cip('eko', 1, eko, durum.eko, 'Doğa dostu') : ''}</div></section>
<section><h3>Fiyat (TL, KDV hariç)</h3><div class="aralik"><input type="number" name="min" min="0" inputmode="decimal" placeholder="En az" value="${esc(durum.min)}" aria-label="En az fiyat"><span>–</span><input type="number" name="max" min="0" inputmode="decimal" placeholder="En çok" value="${esc(durum.max)}" aria-label="En çok fiyat"></div></section>
${renkSay.size ? `<section><h3>Renk</h3><div class="secenekler">${[...renkSay].sort((a, b) => b[1] - a[1]).map(([r, n]) => cip('renk', r, n, durum.renk.has(r), `<i class="nokta" style="background:${d.renk[r][1]}"></i>${esc(d.renk[r][0])}`)).join('')}</div></section>` : ''}
${baskiSay.size ? `<section><h3>Baskı yöntemi</h3><div class="secenekler">${[...baskiSay].sort((a, b) => b[1] - a[1]).map(([b, n]) => cip('baski', b, n, durum.baski.has(b), esc(d.baski[b]))).join('')}</div></section>` : ''}`;
      const fsn = $('[data-filtre-sonuc]'); if (fsn) fsn.textContent = `${sayi(aktif() || durum.sirala ? sonuc.length : taban.length)} ürünü göster`;
    }
    fd.addEventListener('acildi', filtreCiz);
    fic.addEventListener('input', () => {
      durum.stok = !!($('[name=stok]', fic) || {}).checked; durum.eko = !!($('[name=eko]', fic) || {}).checked;
      durum.min = $('[name=min]', fic).value; durum.max = $('[name=max]', fic).value;
      durum.renk = new Set($$('[name=renk]:checked', fic).map(i => +i.value)); durum.baski = new Set($$('[name=baski]:checked', fic).map(i => +i.value));
      yenile();
    });
    $('[data-temizle]').addEventListener('click', async () => { durum.renk.clear(); durum.baski.clear(); durum.stok = durum.eko = false; durum.min = durum.max = ''; await yenile(); filtreCiz(); });
    sec.addEventListener('change', () => { durum.sirala = sec.value; yenile(); });
    // Aşağı indikçe devamını yükle. Statik sayfada ilk tetiklemede dizin iner, liste kaldığı üründen sürer.
    async function devam() {
      if (mesgul || !kalan()) return false;
      mesgul = true; dahaKutu.setAttribute('aria-busy', 'true');
      try {
        if (!istemci) { await hazir(); uygula(); }
        ciz(false);
        return true;
      } catch { durdu = true; dugme.hidden = true; if (statik) statik.hidden = false; return false; }   // dizin gelmezse sayfa numaraları geri gelir
      finally { mesgul = false; dahaKutu.removeAttribute('aria-busy'); }
    }
    async function doldur() { while (!durdu && kalan() && dahaKutu.getBoundingClientRect().top < innerHeight + 900) if (!await devam()) break; }
    dugme.addEventListener('click', () => devam().then(doldur));
    if ('IntersectionObserver' in window) new IntersectionObserver(g => { if (g.some(x => x.isIntersecting)) doldur(); }, { rootMargin: '900px 0px' }).observe(dahaKutu);
    if (baslangic) izgara.insertAdjacentHTML('beforebegin', `<p class="bastan"><a class="dugme cizgi kucuk" href="${location.pathname.replace(/sayfa-\d+\/?$/, '')}">‹ Baştaki ürünleri göster</a></p>`);

    // Ürüne girip geri dönünce kaldığı yere dön: yüklenen ürün sayısı ve kaydırma konumu bu sekmede saklanır.
    const kayitAd = () => 'ip_liste:' + location.pathname + location.search;
    addEventListener('pagehide', () => { try { sessionStorage.setItem(kayitAd(), JSON.stringify({ n: gosterilen, y: Math.round(scrollY) })); } catch { /* gizli sekme */ } });
    const gez = performance.getEntriesByType('navigation')[0];
    let eski = null;
    if (gez && gez.type === 'back_forward') try { eski = JSON.parse(sessionStorage.getItem(kayitAd())); } catch { /* yok */ }
    async function geriYukle() {
      if (!eski || !(eski.n > gosterilen)) return;
      history.scrollRestoration = 'manual';
      while (!durdu && kalan() && gosterilen < eski.n) if (!await devam()) break;
      scrollTo(0, eski.y);
    }
    if (anahtar === 'ara') {
      const oz = $('[data-arama-ozet]');
      if (q) yenile().then(() => { oz.textContent = `“${q}” için ${sayi(sonuc.length)} ürün bulundu.`; document.title = `${q} – Arama | İstanbul Promo`; }).then(geriYukle);
    } else if (durum.sirala || aktif()) { sec.value = durum.sirala; yenile().then(geriYukle); }
    else { durumYaz(); if (statik && kalan() && 'IntersectionObserver' in window) statik.hidden = true; geriYukle(); }
  }

  /* ---------- Ürün sayfası ---------- */
  const urunEl = $('.urun');
  if (urunEl) {
    const u = JSON.parse(urunEl.dataset.urun), f = $('#teklif');
    const waGuncelle = () => {
      const renk = f.renk ? f.renk.value : '', adet = f.adet.value;
      const ek = [renk && 'Renk: ' + renk, adet && 'Adet: ' + adet].filter(Boolean).join(', ');
      const m = ek ? f.dataset.wa.replace('\n', `\n${ek}\n`) : f.dataset.wa;
      $$('[data-wa-bag]').forEach(a => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(m)}`; });
    };
    f.addEventListener('input', waGuncelle);
    f.addEventListener('submit', ev => { ev.preventDefault(); L.ekle({ ...u, renk: f.renk ? f.renk.value : '', adet: f.adet.value || '' }); bildir('Teklif listesine eklendi', true); });
    const kayit = L.oku().find(x => x.s === u.s);
    if (kayit) { if (f.renk && kayit.renk) f.renk.value = kayit.renk; if (kayit.adet) f.adet.value = kayit.adet; waGuncelle(); }
    const ana = $('#ana-gorsel');
    $$('.kucukler button').forEach(b => b.addEventListener('click', () => { ana.src = b.dataset.gorsel; $$('.kucukler button').forEach(x => x.setAttribute('aria-current', x === b)); }));
  }

  /* ---------- Teklif listesi sayfası ---------- */
  const tl = $('[data-teklif-liste]');
  if (tl) {
    const bos = $('[data-bos]'), frm = $('[data-gonder]');
    const ciz = () => {
      const l = L.oku(); bos.hidden = l.length > 0; frm.hidden = !l.length;
      tl.innerHTML = l.map(x => `<article class="satir" data-s="${esc(x.s)}">${x.r ? `<img class="kucuk-gorsel" src="${esc(x.r)}" alt="" width="76" height="76">` : '<span class="kucuk-gorsel"></span>'}<div><h2><a href="${TABAN}${esc(x.s)}">${esc(x.a)}</a></h2>${x.k ? `<p class="kart-kod">${esc(x.k)}</p>` : ''}${x.f ? `<p class="fiyat"><span>${para(x.f)} TL / adet</span></p>` : ''}</div><button type="button" class="yuvarlak" data-sil aria-label="Listeden çıkar: ${esc(x.a)}">${KAPAT}</button><div class="alanlar"><label>Adet<input type="number" min="1" inputmode="numeric" data-alan="adet" value="${esc(x.adet || '')}" placeholder="Örn. 250"></label><label>Renk<input data-alan="renk" value="${esc(x.renk || '')}" placeholder="İsteğe bağlı"></label></div></article>`).join('');
    };
    tl.addEventListener('input', ev => {
      const alan = ev.target.dataset.alan; if (!alan) return;
      const s = ev.target.closest('.satir').dataset.s, l = L.oku(), x = l.find(y => y.s === s);
      if (x) { x[alan] = ev.target.value; L.yaz(l); }
    });
    tl.addEventListener('click', ev => { const b = ev.target.closest('[data-sil]'); if (b) { L.cikar(b.closest('.satir').dataset.s); ciz(); } });
    const metin = () => {
      const fd = new FormData(frm), satir = ['Merhaba, aşağıdaki ürünler için teklif almak istiyorum:', ''];
      L.oku().forEach((x, i) => { satir.push(`${i + 1}) ${x.a}${x.k ? ` (${x.k})` : ''}${x.renk ? ` – ${x.renk}` : ''}${x.adet ? ` – ${x.adet} adet` : ''}`, `${location.origin}${TABAN}${x.s}`); });
      const ek = [['Firma', fd.get('firma')], ['Yetkili', fd.get('ad')], ['Not', fd.get('not')]].filter(([, v]) => v && String(v).trim());
      if (ek.length) { satir.push(''); ek.forEach(([k, v]) => satir.push(`${k}: ${String(v).trim()}`)); }
      return satir.join('\n');
    };
    frm.addEventListener('submit', ev => { ev.preventDefault(); window.open(`https://wa.me/${WA}?text=${encodeURIComponent(metin())}`, '_blank', 'noopener'); });
    $('[data-kopyala]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(metin()); bildir('Liste panoya kopyalandı'); } catch { bildir('Kopyalanamadı; metni elle seçin'); } });
    $('[data-bosalt]').addEventListener('click', () => { if (confirm('Listedeki bütün ürünler çıkarılsın mı?')) { L.yaz([]); ciz(); } });
    ciz();
  }

  /* ---------- Ana sayfa: dönen kategori halkası ----------
     Kartlar CSS ile halkaya dizilir; burada yalnız --aci (halkanın dönüş açısı) güncellenir. Halka kendiliğinden yavaşça döner;
     fare üstündeyken, bir kart klavyeyle seçiliyken ya da durdur düğmesine basılınca durur. Sürüklenince atılarak döner.
     Arkada kalan karta dokunulursa sayfa açılmaz, önce o kart öne gelir. Halka ekran dışındayken çizim yapılmaz. */
  const halkaKap = $('[data-halka]');
  if (halkaKap && matchMedia('(prefers-reduced-motion:no-preference)').matches && CSS.supports('transform-style', 'preserve-3d')) {
    const halka = $('.halka', halkaKap), nav = $('.hero-turler', halka), dur = $('.halka-dur', halkaKap);
    const adim = 360 / $$('.hk', nav).length, HIZ = -8; // derece/saniye: yaklaşık 45 saniyede bir tur
    let aci = 0, hedef = null, atalet = 0, surukle = null, surukleBitti = false, uzerinde = false, odakta = false, durdu = false, gorunur = true, son = 0, kare = 0;
    const yaricap = () => parseFloat(getComputedStyle(halka).getPropertyValue('--r')) || 300;
    const yakin = a => ((a % 360) + 540) % 360 - 180;
    const kartAci = k => +k.style.getPropertyValue('--i') * adim + aci;
    const kendi = () => !surukle && !uzerinde && !odakta && !durdu;
    const oneGetir = k => { hedef = aci - yakin(kartAci(k)); atalet = 0; calis(); };
    const adimAt = t => {
      kare = 0;
      const dt = son ? Math.min(.05, (t - son) / 1000) : 0;
      if (hedef !== null) { const f = hedef - aci; aci += f * Math.min(1, dt * 7); if (Math.abs(f) < .05) { aci = hedef; hedef = null; } }
      else if (!surukle && Math.abs(atalet) > 1) { aci += atalet * dt; atalet *= Math.pow(.06, dt); }
      else if (kendi()) aci += HIZ * dt;
      nav.style.setProperty('--aci', aci.toFixed(2) + 'deg');
      if (gorunur && !document.hidden && (hedef !== null || (!surukle && Math.abs(atalet) > 1) || kendi())) { son = t; calis(); } else son = 0;
    };
    function calis() { if (!kare) kare = requestAnimationFrame(adimAt); }

    halka.addEventListener('pointerdown', ev => {
      if (ev.button) return;
      surukle = { id: ev.pointerId, x: ev.clientX, onceki: ev.clientX, t: ev.timeStamp, hiz: 0, oynadi: false };
      surukleBitti = false; hedef = null; atalet = 0;
    });
    halka.addEventListener('pointermove', ev => {
      if (!surukle || ev.pointerId !== surukle.id) return;
      if (!surukle.oynadi) { if (Math.abs(ev.clientX - surukle.x) < 6) return; surukle.oynadi = true; halka.setPointerCapture(ev.pointerId); halka.classList.add('surukle'); }
      const d = (ev.clientX - surukle.onceki) * 52 / yaricap(), dt = Math.max(8, ev.timeStamp - surukle.t) / 1000;
      aci += d; surukle.hiz = surukle.hiz * .5 + (d / dt) * .5; surukle.onceki = ev.clientX; surukle.t = ev.timeStamp; calis();
    });
    const birak = ev => {
      if (!surukle || ev.pointerId !== surukle.id) return;
      if (surukle.oynadi) { atalet = ev.timeStamp - surukle.t < 90 ? Math.max(-480, Math.min(480, surukle.hiz)) : 0; surukleBitti = true; halka.classList.remove('surukle'); }
      surukle = null; calis();
    };
    halka.addEventListener('pointerup', birak);
    halka.addEventListener('pointercancel', birak);
    halka.addEventListener('click', ev => {
      if (surukleBitti) { surukleBitti = false; ev.preventDefault(); ev.stopPropagation(); return; }
      const k = ev.target.closest('.hk');
      if (k && Math.cos(kartAci(k) * Math.PI / 180) < .35) { ev.preventDefault(); oneGetir(k); }
    }, true);
    halka.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') uzerinde = true; });
    halka.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') { uzerinde = false; calis(); } });
    // Klavyeyle (Tab) gelinen kart öne döner; fareyle basılan kart için dönmez (sürükleme başlarken zıplamasın).
    let klavye = false;
    document.addEventListener('keydown', ev => { if (ev.key === 'Tab' || ev.key.startsWith('Arrow')) klavye = true; }, true);
    document.addEventListener('pointerdown', () => { klavye = false; }, true);
    nav.addEventListener('focusin', ev => { const k = ev.target.closest('.hk'); if (k && klavye) { odakta = true; oneGetir(k); } });
    nav.addEventListener('focusout', ev => { if (!nav.contains(ev.relatedTarget)) { odakta = false; calis(); } });
    dur.hidden = false;
    dur.addEventListener('click', () => { durdu = !durdu; dur.setAttribute('aria-pressed', durdu); calis(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(g => { gorunur = g[0].isIntersecting; if (gorunur) calis(); }).observe(halka);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) calis(); });
    calis();
  }

  isaretle();
  window.addEventListener('pageshow', isaretle);
  window.addEventListener('storage', ev => { if (ev.key === ANAHTAR) isaretle(); });
})();
