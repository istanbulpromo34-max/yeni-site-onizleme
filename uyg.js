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
    if (urun) { const v = set.has(JSON.parse(urun.dataset.urun).s); $$('[data-ekle-yazi]').forEach(el => { el.textContent = v ? 'Listede · güncelle' : (el.dataset.bos || 'Teklif listeme ekle'); }); }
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
    const t = ev.target.closest && ev.target.closest('.menu-sekmeler [role=tab]'); if (!t) return; // ana sayfa kartının sekmeleri aşağıda kendi işleyicisiyle
    const hep = [...t.closest('[role=tablist]').querySelectorAll('[role=tab]')], i = hep.indexOf(t);
    const yeni = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: hep.length - 1 }[ev.key];
    if (yeni === undefined) return;
    ev.preventDefault(); sekme(hep[(yeni + hep.length) % hep.length], true);
  });
  if (matchMedia('(hover:hover) and (min-width:900px)').matches) {
    let hz; // fare sekmenin üstünde kısa süre durunca o bölüm açılır
    document.addEventListener('mouseover', ev => { const t = ev.target.closest('.menu-sekmeler [role=tab]'); clearTimeout(hz); if (t && t.getAttribute('aria-selected') !== 'true') hz = setTimeout(() => sekme(t), 140); });
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('.ekle');
    if (b) {
      const k = b.closest('.kart'), s = k.dataset.s;
      if (L.var(s)) { L.cikar(s); bildir('Listeden çıkarıldı'); }
      else { const g = $('.kart-gorsel > img', k); L.ekle({ s, a: $('.kart-ad', k).textContent.trim(), k: k.dataset.k || '', r: g ? g.getAttribute('src') : '', f: +k.dataset.f || 0, renk: '', adet: '' }); bildir('Teklif listesine eklendi', true); }
      return;
    }
    const st = ev.target.closest('.menu-sekmeler [role=tab]');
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
    // x[0]: 'promosyon-' öneki atılmış adres; '/' ile başlıyorsa önek yoktur (hediyelik ürünleri)
    d.liste = d.u.map((x, i) => ({ i, s: x[0][0] === '/' ? x[0].slice(1) : 'promosyon-' + x[0], a: x[1], k: x[2], f: x[3], st: x[4], r: x[5] ? (x[5][0] === '/' ? x[5] : d.onek + x[5]) : '', alt: x[6], kol: x[7], rn: x[8], b: x[9], fl: x[10], ek: x[11] || '', na: norm(x[1]), nk: norm(x[2]), n: norm(`${x[1]} ${x[11] || ''} ${x[2]} ${d.alt[x[6]][0]} ${d.tur[d.alt[x[6]][1]]}`), ns: norm(`${x[1]} ${x[11] || ''} ${x[2]} ${d.alt[x[6]][0]}`) }));
    const BT = { 'Hediyelik Eşya': 'hediyelik', 'Tekstil': 'tekstil', 'Matbaa': 'matbaa', 'Hizmetler': 'hizmet' };
    for (const p of d.liste) p.bo = BT[d.tur[d.alt[p.alt][1]]] || 'promosyon';
    d.mbl = (d.mb || []).map(x => ({ a: x[0], s: x[1], f: x[2], na: norm(x[0]) }));
    return d;
  }));
  /* Arama kapsamı (17.12.2026, kullanıcı: "hiçbir kategori seçimi yapılmadan aranıyorsa sadece promosyon gösterilsin"):
     ana sayfada açık bölüm (kutudaki gizli b alanı), öbür sayfalarda sayfanın bölümü (html data-bolum), yoksa promosyon.
     Tam ürün kodu her bölümde aranır. Öbür bölümlerde de sonuç varsa öneri kutusu ve arama sayfası oraya geçişi gösterir. */
  const BOLUM_AD = { promosyon: 'Kurumsal Promosyon', hediyelik: 'Hediyelik Eşya', matbaa: 'Matbaa Ürünleri', tekstil: 'İş Elbiseleri ve Tekstil' };
  const ARA_IPUCU = { hediyelik: 'Hediyelik eşyada arayın: saat, ibrik, vazo…', tekstil: 'İş elbiselerinde arayın: polo, polar, şapka…', matbaa: 'Matbaa ürünlerinde arayın: kartvizit, broşür…' };
  const formBolum = form => (form.elements.b && form.elements.b.value) || document.documentElement.dataset.bolum || 'promosyon';
  const mbAra = (d, q) => { const soz = norm(q).split(' ').filter(Boolean); return soz.length ? d.mbl.filter(x => soz.every(t => x.na.includes(t))) : []; };
  const bolumSay = (d, q, tum) => Object.fromEntries(Object.keys(BOLUM_AD).map(b => [b, tum.filter(p => p.bo === b).length + (b === 'matbaa' ? mbAra(d, q).length : 0)]));
  const aramaAdres = (q, b) => `${TABAN}arama/?q=${encodeURIComponent(q)}${b && b !== 'promosyon' ? '&b=' + b : ''}`;
  function ara(d, q) {
    const nq = norm(q); if (!nq) return [];
    // Yazılan sözcük bir alt türün adındaysa (termos → Termoslar) üst tür adı sayılmaz: "termos" yazınca "Termos ve Kupa"
    // türündeki kupalar gelmez. Alt tür adında yoksa (teknoloji) üst tür adı da sayılır, tür yine bulunur.
    const soz = nq.split(' '), son = [];
    const uyar = alan => d.liste.filter(p => soz.every(t => p[alan].includes(t)));
    const altta = d.alt.some(a => { const n = norm(a[0]); return !n.startsWith('diger ') && soz.every(t => n.includes(t)); }); // "Diğer Teknoloji" gibi artık alt türler sayılmaz
    let aday = altta ? uyar('ns') : uyar('n'); if (!aday.length) aday = uyar('n');
    for (const p of aday) {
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
    const g = p.r ? `<img src="${esc(p.r)}" alt="${esc(p.a + (p.ek ? ' – ' + p.ek : ''))}" width="400" height="400" loading="lazy" decoding="async">` : `<span class="gorselsiz" aria-hidden="true"><img src="${TABAN}gorsel/simge.png" alt="" width="64" height="64" loading="lazy"></span>`;
    const stok = p.st > 0 ? `<p class="stok var">Stokta ${sayi(p.st)} adet</p>` : (p.fl & 2) ? '<p class="stok ozel">Siparişe özel üretim</p>' : '<p class="stok">Stok için sorunuz</p>';
    const nk = p.rn.length ? `<p class="noktalar" aria-label="${p.rn.length} renk">${p.rn.slice(0, 6).map(i => `<i class="nokta" style="background:${d.renk[i][1]}" title="${esc(d.renk[i][0])}"></i>`).join('')}${p.rn.length > 6 ? `<span>+${p.rn.length - 6}</span>` : ''}</p>` : '';
    const fy = p.f ? `<p class="fiyat"><b>${para(p.f)} TL</b> <span>${(p.fl & 4) ? 'KDV dahil' : '+ KDV'}</span></p>` : '<p class="fiyat sor"><b>Fiyat sorunuz</b></p>';
    return `<article class="kart" data-s="${esc(p.s)}" data-k="${esc(p.k)}" data-f="${p.f || ''}"><a class="kart-bag" href="${TABAN}${esc(p.s)}"><span class="kart-gorsel">${g}${(p.fl & 8) && p.f ? '<span class="sabit-rozet">Sabit fiyat</span>' : ''}</span><h3 class="kart-ad">${esc(p.a).replace(/(\d) (?=(?:cm|mm|ml|lt|gr|kg|mAh|W|GB|adet|li|lı|lu|lü)(?!\p{L}))/gu, '$1&nbsp;')}</h3></a><div class="kart-govde">${p.ek ? `<p class="kart-ek">${esc(p.ek)}</p>` : ''}<p class="kart-kod"${p.k ? '' : ' aria-hidden="true"'}>${p.k ? esc(p.k) : '&nbsp;'}</p>${stok}${nk}<div class="kart-alt">${fy}<button type="button" class="ekle" aria-pressed="false" aria-label="Teklif listesine ekle: ${esc(p.a)}">${ARTI}${TIK}</button></div></div></article>`;
  }

  /* ---------- Arama kutuları (üst çubuk ve ana sayfadaki büyük kutu): yazarken öneri ---------- */
  for (const form of $$('.ara')) {
    const giris = $('input', form), kutu = $('.oneri', form);
    let sira = 0, zam;
    const q0 = new URLSearchParams(location.search).get('q'); if (q0 && document.documentElement.dataset.tip === 'arama') giris.value = q0;
    async function oner() {
      const q = giris.value.trim(), benim = ++sira;
      if (q.length < 2) { kutu.hidden = true; return; }
      const d = await dizin(); if (benim !== sira) return;
      const b = formBolum(form), tum = ara(d, q), s = tum.filter(p => p.bo === b), mbs = b === 'matbaa' ? mbAra(d, q).slice(0, 4) : [];
      const say = bolumSay(d, q, tum), diger = Object.keys(BOLUM_AD).filter(x => x !== b && say[x]);
      const satir = p => `<a href="${TABAN}${esc(p.s)}">${p.r ? `<img src="${esc(p.r)}" alt="" width="46" height="46" loading="lazy">` : '<span class="bos"></span>'}<span><b>${esc(p.a)}</b><small>${[p.k, p.f ? `${para(p.f)} TL ${(p.fl & 4) ? 'KDV dahil' : '+ KDV'}` : 'Fiyat sorunuz', (p.fl & 8) && p.f ? 'Sabit fiyat' : ''].filter(Boolean).map(esc).join(' · ')}</small></span></a>`;
      const mbSatir = x => `<a href="${TABAN}${esc(x.s)}"><span class="bos mb-bos" aria-hidden="true"></span><span><b>${esc(x.a)}</b><small>${sayi(x.f)} TL'den · baskı dahil, + KDV</small></span></a>`;
      const ust = `<p class="oneri-bas">${esc(BOLUM_AD[b])} içinde</p>`;
      const digerHtml = diger.length ? `<div class="oneri-diger"><span>${s.length || mbs.length ? 'Öbür bölümlerde de var:' : 'Öbür bölümlerde:'}</span>${diger.map(x => `<a href="${aramaAdres(q, x)}">${esc(BOLUM_AD[x])} <b>${sayi(say[x])}</b></a>`).join('')}</div>` : '';
      const n = s.length + mbs.length, ilk = s.slice(0, 7 - mbs.length);
      kutu.innerHTML = n
        ? ust + mbs.map(mbSatir).join('') + ilk.map(satir).join('') + (s.length > ilk.length ? `<a class="hepsi" href="${aramaAdres(q, b)}">${sayi(s.length)} sonucun tümünü görün</a>` : '') + digerHtml
        : `<p>“${esc(q)}” ${esc(BOLUM_AD[b])} içinde bulunamadı.</p>` + digerHtml;
      kutu.hidden = false;
    }
    giris.addEventListener('focus', () => { dizin(); if (giris.value.trim().length >= 2) oner(); });
    giris.addEventListener('input', () => { clearTimeout(zam); zam = setTimeout(oner, 90); });
    form.addEventListener('bolum', () => { if (!kutu.hidden && giris.value.trim().length >= 2) oner(); });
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
      location.href = tam.length === 1 ? TABAN + tam[0].s : aramaAdres(q, formBolum(form)); // tam kod yazıldıysa (hangi bölümde olursa) doğrudan ürüne
    });
  }

  /* ---------- Liste sayfası: sıralama ve filtre ---------- */
  const arac = $('[data-liste]');
  if (arac) {
    const anahtar = arac.dataset.liste, izgara = $('[data-izgara]'), statik = $('.sayfalar'), dahaKutu = $('.daha'), sonucEl = $('[data-sonuc]'), sec = $('[data-sirala]'), fd = $('#filtre'), fic = $('[data-filtre-ic]'), bos = $('[data-bos]');
    const adres = new URLSearchParams(location.search), q = adres.get('q') || '';
    const kolAd = adres.get('kol') || ''; let kolBaslik = ''; // cümle kartından: aramayı bir koleksiyonla daralt
    const araB = anahtar === 'ara' ? (BOLUM_AD[adres.get('b')] || adres.get('b') === 'tumu' ? adres.get('b') : 'promosyon') : ''; let araTum = [];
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
      taban = anahtar === 'ara' ? (araTum = ara(d, q), araB === 'tumu' ? araTum : araTum.filter(p => p.bo === araB)) : d.liste.filter(p => tip === 't' ? d.alt[p.alt][1] === no : tip === 'a' ? p.alt === no : p.kol.includes(no));
      if (anahtar === 'ara' && kolAd) { const k = d.kol.findIndex(x => x[0] === kolAd); kolBaslik = k >= 0 ? d.kol[k][1] : ''; if (k >= 0) taban = taban.filter(p => p.kol.includes(k)); }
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
      if (araB && araB !== 'promosyon') a.set('b', araB);
      if (kolAd) a.set('kol', kolAd);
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
    // Kendiliğinden en çok iki parti yüklenir, sonra düğme beklenir: alt bilgiye (iletişim, kategoriler) inilebilsin (17.12.2026, denetim)
    let oto = 0;
    async function doldur() { while (!durdu && kalan() && oto < 2 && dahaKutu.getBoundingClientRect().top < innerHeight + 900) { if (!await devam()) break; oto++; } }
    dugme.addEventListener('click', () => { oto = 0; devam().then(doldur); });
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
      if (q) yenile().then(() => {
        oz.textContent = `“${q}” araması: ${araB === 'tumu' ? 'bütün bölümler' : BOLUM_AD[araB]}${kolBaslik ? ` (${kolBaslik})` : ''}.`; document.title = `${q} – Arama | İstanbul Promo`;
        const sec = $('[data-bolum-sec]'), say = bolumSay(d, q, araTum), mbs = mbAra(d, q), hepsi = Object.values(say).reduce((a, b) => a + b, 0);
        const cip = (b, ad, n) => `<a class="cip${b === araB ? ' secili' : ''}" href="${b === 'tumu' ? `${TABAN}arama/?q=${encodeURIComponent(q)}&b=tumu` : aramaAdres(q, b)}"${b === araB ? ' aria-current="page"' : ''}>${esc(ad)} <span>${sayi(n)}</span></a>`;
        if (sec && hepsi) {
          sec.innerHTML = `<div class="bolum-cipler">${cip('tumu', 'Tümü', hepsi)}${Object.keys(BOLUM_AD).filter(b => say[b] || b === araB).map(b => cip(b, BOLUM_AD[b], say[b])).join('')}</div>`
            + (araB === 'matbaa' && mbs.length ? `<ul class="mb-sonuc">${mbs.map(x => `<li><a href="${TABAN}${esc(x.s)}"><b>${esc(x.a)}</b><span>${sayi(x.f)} TL'den · baskı dahil, + KDV</span></a></li>`).join('')}</ul>` : '');
          sec.hidden = false;
          if (araB === 'matbaa' && mbs.length && !sonuc.length) bos.hidden = true;
        }
      }).then(geriYukle);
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

    /* Büyüteç: ana fotoğrafa tıklanınca tam ekran açılır (sablon.mjs #buyutec). Yakınlaştırma: + / − düğmesi, fotoğrafa
       tıklama/dokunma, iki parmak, fare tekerleği ve + / − / 0 tuşları; yakındayken sürükleyerek gezilir. Birden çok
       fotoğrafta oklar, ← → tuşları ve (yakın değilken) parmakla kaydırma. Kapanınca sayfadaki fotoğraf aynı kareye geçer. */
    const bd = $('#buyutec');
    if (bd && ana) {
      const sahne = $('.buyutec-sahne', bd), im = $('img', sahne), sayac = $('.buyutec-sayac', bd);
      const liste = () => { const k = $$('.kucukler button').map(b => b.dataset.gorsel); return k.length ? k : [ana.getAttribute('src')]; };
      let sira = 0, s = 1, tx = 0, ty = 0;
      // Fotoğrafın ekranda görünen ölçüsü (object-fit: contain) ve en çok yakınlık: kaynağın iki katı kadar, 2,5–4 arası
      const kat = () => im.naturalWidth ? Math.min(im.offsetWidth / im.naturalWidth, im.offsetHeight / im.naturalHeight) : 1;
      const enCok = () => Math.min(4, Math.max(2.5, im.naturalWidth ? 2 / kat() : 4));
      const uygula = () => {
        const r = sahne.getBoundingClientRect(), k = kat();
        const gw = (im.naturalWidth ? im.naturalWidth * k : im.offsetWidth) * s, gh = (im.naturalHeight ? im.naturalHeight * k : im.offsetHeight) * s;
        const mx = Math.max(0, (gw - r.width) / 2), my = Math.max(0, (gh - r.height) / 2);
        tx = Math.min(mx, Math.max(-mx, tx)); ty = Math.min(my, Math.max(-my, ty));
        im.style.transform = s === 1 ? '' : `translate(${tx}px, ${ty}px) scale(${s})`;
        bd.classList.toggle('yakin', s > 1);
        $('[data-yakin="-1"]', bd).disabled = s <= 1;
        $('[data-yakin="1"]', bd).disabled = s >= enCok() - 0.01;
      };
      // (px, py): sahnenin ortasına göre ekrandaki nokta; ölçek değişirken o noktadaki ayrıntı yerinde kalır
      const olcekle = (yeni, px = 0, py = 0) => {
        yeni = Math.min(enCok(), Math.max(1, yeni)); if (yeni < 1.02) yeni = 1;
        tx = px - (px - tx) * yeni / s; ty = py - (py - ty) * yeni / s; s = yeni;
        if (s === 1) tx = ty = 0;
        uygula();
      };
      const merkezGore = (x, y) => { const r = sahne.getBoundingClientRect(); return [x - r.left - r.width / 2, y - r.top - r.height / 2]; };
      const goster = i => {
        const l = liste(); sira = (i + l.length) % l.length; s = 1; tx = ty = 0;
        if (im.getAttribute('src') !== l[sira]) im.src = l[sira];
        uygula(); if (sayac) sayac.textContent = `${sira + 1} / ${l.length}`;
      };
      bd.addEventListener('acildi', () => { const i = liste().indexOf(ana.getAttribute('src')); goster(i < 0 ? 0 : i); });
      bd.addEventListener('close', () => {
        const l = liste(); if (ana.getAttribute('src') !== l[sira]) ana.src = l[sira];
        $$('.kucukler button').forEach((x, i) => x.setAttribute('aria-current', i === sira));
      });
      im.addEventListener('load', uygula);
      addEventListener('resize', () => { if (bd.open) uygula(); });
      // Parmak/fare hareketi: tek parmakla (yakındayken) sürükleme, iki parmakla yakınlaştırma; hareketten sonra gelen tıklama sayılmaz
      const dokunus = new Map(); let bas = null, coklu = false, oynadi = false;
      const basla = () => {
        const n = [...dokunus.values()]; bas = { s, tx, ty, x: n[0].x, y: n[0].y };
        if (n.length > 1) { coklu = true; bas.d = Math.hypot(n[0].x - n[1].x, n[0].y - n[1].y) || 1; [bas.mx, bas.my] = merkezGore((n[0].x + n[1].x) / 2, (n[0].y + n[1].y) / 2); }
      };
      sahne.addEventListener('pointerdown', ev => {
        if (ev.button > 0) return;
        if (!dokunus.size) { coklu = false; oynadi = false; }
        dokunus.set(ev.pointerId, { x: ev.clientX, y: ev.clientY }); basla();
      });
      bd.addEventListener('pointermove', ev => {
        if (!bas || !dokunus.has(ev.pointerId)) return;
        dokunus.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        const n = [...dokunus.values()];
        if (n.length > 1 && bas.d) {
          const d = Math.hypot(n[0].x - n[1].x, n[0].y - n[1].y), [mx, my] = merkezGore((n[0].x + n[1].x) / 2, (n[0].y + n[1].y) / 2);
          const yeni = Math.min(enCok(), Math.max(1, bas.s * d / bas.d));
          tx = mx - (bas.mx - bas.tx) * yeni / bas.s; ty = my - (bas.my - bas.ty) * yeni / bas.s; s = yeni;
          oynadi = true; sahne.classList.add('surukle'); uygula();
        } else if (n.length === 1) {
          const dx = n[0].x - bas.x, dy = n[0].y - bas.y;
          if (Math.hypot(dx, dy) > 8) oynadi = true;
          if (s > 1 && oynadi) { tx = bas.tx + dx; ty = bas.ty + dy; sahne.classList.add('surukle'); uygula(); }
        }
      });
      const birak = ev => {
        if (!dokunus.has(ev.pointerId)) return;
        const p = dokunus.get(ev.pointerId); dokunus.delete(ev.pointerId);
        if (dokunus.size) { basla(); return; } // iki parmaktan biri kalktı: kalanla sürükleme sürer
        sahne.classList.remove('surukle');
        const b = bas; bas = null;
        if (s !== 1 && s < 1.02) olcekle(1);
        // Yakın değilken yana kaydırma: sonraki / önceki fotoğraf
        if (!b || coklu || s !== 1 || ev.type === 'pointercancel' || liste().length < 2) return;
        const dx = p.x - b.x, dy = p.y - b.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) goster(sira + (dx < 0 ? 1 : -1));
      };
      bd.addEventListener('pointerup', birak);
      bd.addEventListener('pointercancel', birak);
      sahne.addEventListener('click', ev => {
        if (oynadi || coklu) { oynadi = coklu = false; return; }
        if (s > 1) olcekle(1);
        else if (ev.target === im) { const [px, py] = merkezGore(ev.clientX, ev.clientY); olcekle(2.5, px, py); }
        else bd.close(); // fotoğrafın dışındaki boşluğa tıklamak kapatır
      });
      sahne.addEventListener('wheel', ev => {
        ev.preventDefault();
        const [px, py] = merkezGore(ev.clientX, ev.clientY);
        olcekle(s * Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.01 : 0.002)), px, py);
      }, { passive: false });
      bd.addEventListener('click', ev => {
        const y = ev.target.closest('[data-yakin]'), g = ev.target.closest('[data-git]');
        if (y) olcekle(+y.dataset.yakin > 0 ? s * 1.6 : s / 1.6);
        else if (g) goster(sira + +g.dataset.git);
      });
      bd.addEventListener('keydown', ev => {
        const k = ev.key;
        if ((k === 'ArrowRight' || k === 'ArrowLeft') && liste().length > 1) { ev.preventDefault(); goster(sira + (k === 'ArrowRight' ? 1 : -1)); }
        else if (k === '+' || k === '=') olcekle(s * 1.6);
        else if (k === '-') olcekle(s / 1.6);
        else if (k === '0') olcekle(1);
      });
    }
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

  /* ---------- Ana sayfa: başlık açık bölümü söyler (17.12.2026) ----------
     Başlığın iki satırlık sonu açık bölüme göre değişir: "10.968 çeşit / promosyon ürünü", "1.975 çeşit / hediyelik eşya"…
     Kendi kendine dönmez: eski dönen başlık hazır şablon izlenimi veriyordu ve açık bölümle çelişiyordu. Asıl metin ekran okuyucu için yerinde. */
  const donen = $('[data-donen]');
  let baslikBolum = () => {};
  if (donen) {
    const liste = JSON.parse(donen.dataset.donen), az = matchMedia('(prefers-reduced-motion:reduce)');
    const ifade = ([ust, alt]) => `<span class="donen-s">${esc(ust)}</span> <span class="donen-s">${esc(alt)}</span>`;
    donen.innerHTML = `<span class="gizli">${esc(liste.promosyon.join(' '))}</span><span class="donen-g" aria-hidden="true"><span>${ifade(liste.promosyon)}</span></span>`;
    const gizli = donen.firstElementChild, g = donen.lastElementChild;
    let simdi = 'promosyon';
    baslikBolum = b => {
      b = liste[b] ? b : 'promosyon'; if (b === simdi) return; simdi = b;
      gizli.textContent = liste[b].join(' ');
      if (az.matches) { g.innerHTML = `<span>${ifade(liste[b])}</span>`; return; }
      const eski = g.lastElementChild, yeni = document.createElement('span');
      yeni.innerHTML = ifade(liste[b]); yeni.className = 'gir'; g.append(yeni);
      yeni.getBoundingClientRect(); // başlangıç konumu çizilsin, sonra kayarak girsin
      yeni.className = ''; eski.className = 'cik';
      setTimeout(() => eski.remove(), 650);
    };
  }

  // Telefonda yatay kayan alt başlık satırında seçili çip ekrana gelsin (denetim: seçili çip görünmüyordu)
  $$('.secici').forEach(sc => { const c = $('.secili', sc); if (c && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = c.offsetLeft - (sc.clientWidth - c.offsetWidth) / 2; });

  /* ---------- Dönen vitrin (17.12.2026, kullanıcı: "hep aynı ürünler olmasın, filtreye uyan bir havuz olsun, kurala bağlı değişsin") ----------
     Havuz (veri/vitrin.json) derlemede seçilir: her türün gösterişli (puanı eşik üstü), stokta hazır, zemini beyaz fotoğraflı modelleri.
     Kural: türler karışık sırayla, önce her türden bir ürün; 20'ye tamamlanana dek büyük türlerden ikinci, ama aynı nesneden
     (iki lamba, iki termos) ikinci olmaz; aynı ad bir kez. Bir önceki ziyarette gösterilenler mümkünse yine gösterilmez.
     Sayfa varsayılan seçimle gelir (arama motoru ve betiksiz ziyaretçi için); vitrin ekrandaysa kartlar gözün önünde değişmesin diye dokunulmaz. */
  const vIzgara = $('[data-vitrin]');
  if (vIzgara) fetch(`${TABAN}veri/vitrin.json?v=${SURUM}`).then(r => r.ok ? r.json() : null).then(v => {
    if (!v || vIzgara.getBoundingClientRect().top < innerHeight) return;
    let son; try { son = new Set(JSON.parse(localStorage.getItem('vitrin_son') || '[]')); } catch { son = new Set(); }
    const karis = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const turlar = new Map();
    for (const [x, t, kv, an] of v.u) {
      const p = { s: x[0][0] === '/' ? x[0].slice(1) : 'promosyon-' + x[0], a: x[1], k: x[2], f: x[3], st: x[4], r: x[5] ? (x[5][0] === '/' ? x[5] : v.onek + x[5]) : '', rn: x[8], fl: x[10], ek: x[11] || '', kv, an };
      if (!turlar.has(t)) turlar.set(t, []); turlar.get(t).push(p);
    }
    const secilen = [], kavram = new Set(), adlar = new Set();
    const sec = (l, kati) => {
      const uy = l.filter(p => !adlar.has(p.an) && !secilen.includes(p) && !(kati && p.kv.some(k => kavram.has(k)))); if (!uy.length) return false;
      const taze = uy.filter(p => !son.has(p.s)), p = karis(taze.length ? taze : uy)[0];
      secilen.push(p); adlar.add(p.an); p.kv.forEach(k => kavram.add(k)); return true;
    };
    const sira = karis([...turlar.keys()]);
    for (const t of sira) if (secilen.length < 20 && !sec(turlar.get(t), true)) sec(turlar.get(t), false);
    for (const t of sira) if (secilen.length < 20) sec(turlar.get(t), true);
    // Izgara hep tam dolsun (20 = 5 × 4, 4 × 5, 2 × 10): nesne kuralı yüzünden eksik kalırsa kural gevşetilerek tamamlanır
    for (let tur = 0; secilen.length < 20 && tur < 3; tur++) for (const t of sira) if (secilen.length < 20) sec(turlar.get(t), false);
    if (secilen.length < 20) return;
    vIzgara.innerHTML = secilen.slice(0, 20).map(p => kartHtml(p, v)).join('');
    try { localStorage.setItem('vitrin_son', JSON.stringify(secilen.map(p => p.s))); } catch { /* gizli sekme */ }
    isaretle();
  }).catch(() => {});

  /* ---------- Ana sayfa ilk ekranı: büyük arama kutusunun örnek metni birkaç saniyede bir yumuşakça değişir
     (kutu boşken ve odakta değilken; hareket azaltma açıksa ilk metin kalır) ---------- */
  const ornekKutu = $('.hero-ara input[data-ornek]');
  if (ornekKutu && matchMedia('(prefers-reduced-motion:no-preference)').matches) {
    const ornekler = JSON.parse(ornekKutu.dataset.ornek);
    let o = 0;
    setInterval(() => {
      if (document.hidden || ornekKutu.value || ornekKutu.dataset.kilit || document.activeElement === ornekKutu) return;
      ornekKutu.classList.add('ornek-cik');
      setTimeout(() => { if (!ornekKutu.dataset.kilit) { o = (o + 1) % ornekler.length; ornekKutu.placeholder = ornekler[o]; } ornekKutu.classList.remove('ornek-cik'); }, 260);
    }, 3200);
  }

  /* ---------- Ana sayfa ilk ekranı: büyük arama ekrandayken üst çubuktaki arama gizlenir; akan sıralar fareye tepki verir ---------- */
  const buyukAra = $('.hero-ara'), ustCubuk = $('.ust');
  if (buyukAra && ustCubuk && 'IntersectionObserver' in window) {
    new IntersectionObserver(([g]) => {
      const gizle = g.isIntersecting;
      if (!gizle && ustCubuk.contains(document.activeElement)) return;
      ustCubuk.classList.toggle('ara-gizli', gizle);
    }, { rootMargin: '-64px 0px 0px 0px' }).observe(buyukAra);
  }
  // 17.12.2026: duvarın fareyle kayması ve cam paneldeki imleç ışığı kaldırıldı (gösteriş efekti; sıralar kendi akışıyla kayar).

  /* ---------- Sekmeler (ürünler menüsü gibi gerçek sekme listeleri) ----------
     Ok tuşlarıyla gezilir, Home/End uçlara gider. Adresteki bir iz (#ad) o sekmeyi açar. */
  $$('[role=tablist]').forEach(liste => {
    const sekmeler = $$('[role=tab]', liste);
    const sec = (t, odak) => {
      sekmeler.forEach(x => {
        const on = x === t, p = document.getElementById(x.getAttribute('aria-controls'));
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; if (p) p.hidden = !on;
      });
      if (odak) t.focus();
    };
    sekmeler.forEach((t, i) => {
      t.addEventListener('click', () => sec(t));
      t.addEventListener('keydown', ev => {
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: sekmeler.length - 1 }[ev.key];
        if (n === undefined) return;
        ev.preventDefault(); sec(sekmeler[(n + sekmeler.length) % sekmeler.length], true);
      });
    });
    const iz = location.hash.slice(1), hedef = iz && sekmeler.find(t => t.id === 'sekme-' + iz);
    if (hedef) sec(hedef);
  });

  /* ---------- Ana sayfa kartının bölümleri (17.12.2026: dört bölüm aynı davranır) ----------
     Arama hep üstte. Dört düğmenin hepsi aynı: tıklanınca altındaki panel açılır, yeniden tıklanınca kapanır; birini açmak öbürünü kapatır.
     Esc kapatır; masaüstünde kart duvarın üstüne açıldığı için kartın dışına tıklamak da kapatır.
     Panel açıkken arkadaki kayan kartlar durur ve bulanıklaşır (.hero.panel-acik): hareket göz ucunda dikkati dağıtmasın, odak panelde kalsın.
     Adresteki #hediyelik, #matbaa gibi bir iz o paneli açar. */
  const bolum = $('[data-bolumler]');
  if (bolum) {
    const dugmeler = $$('.sekme[aria-controls]', bolum), kahramanB = bolum.closest('.hero');
    const ust = matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)');
    /* Sıvı cam seçici (17.12.2026, kullanıcı: "butonlar ve seçim animasyonları tam bir likit cam olsun"):
       açık bölümün altında tek bir koyu cam mercek durur ve bölümden bölüme yayla kayar; giderken hızına göre hareket yönünde
       uzar, dikine incelir, varınca hafifçe sallanıp oturur (sıvı damla). Fareyle gezinirken açık renkli ikinci bir mercek
       üzerine gelinen bölüme süzülür; rayın camında imlecin olduğu yer parlar. Kütüphanesiz: yay hesabı burada yapılır,
       kareler Web Animations API ile oynatılır. Hareket azaltma açıksa yalnız yer değiştirir. */
    const ray = $('.sekmeler', bolum), az = matchMedia('(prefers-reduced-motion: reduce)');
    const cam = Object.assign(document.createElement('span'), { className: 'sekme-cam' }), isik = Object.assign(document.createElement('span'), { className: 'sekme-isik' });
    cam.setAttribute('aria-hidden', 'true'); isik.setAttribute('aria-hidden', 'true');
    ray.prepend(isik, cam); ray.classList.add('camli');
    const kutuOl = el => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    const yer = (b, sx = 1, sy = 1) => `translate(${b.x}px, ${b.y}px) scale(${sx}, ${sy})`;
    // Yay (kütle 1, sertlik k, sönüm c), saniyede 60 kare. İlerleme hızı px/ms'ye çevrilip uzamaya dönüşür.
    const yay = (a, b, { k = 360, c = 25, uzama = 1 } = {}) => {
      const kare = [], dx = b.x - a.x, dy = b.y - a.y, yatay = Math.abs(dx) >= Math.abs(dy), yol = Math.hypot(dx, dy) || 1;
      let x = 0, v = 0, t = 0;
      while (t < 1.4) {
        v += (-k * (x - 1) - c * v) / 60; x += v / 60; t += 1 / 60;
        const u = Math.min(.2, Math.abs(v) * yol / 1000 * .055) * uzama;
        kare.push({ transform: yer({ x: a.x + dx * x, y: a.y + dy * x }, yatay ? 1 + u : 1 - u * .5, yatay ? 1 - u * .5 : 1 + u) });
        if (t > .2 && Math.abs(x - 1) < .002 && Math.abs(v) < .03) break;
      }
      kare.push({ transform: yer(b) });
      return [kare, { duration: kare.length * 1000 / 60, easing: 'linear' }];
    };
    let camB = null, camA = null;
    // Kart genişlerken (masaüstünde açılınca) düğmelerin yeri değişir: hareket bitince ve kartın genişleme geçişi bitince yeniden hizalanır.
    const hizala = () => { const d = dugmeler.find(x => x.getAttribute('aria-expanded') === 'true'); if (!d) return; const b = boyut(cam, d); if (camB && b.x === camB.x && b.y === camB.y && b.w === camB.w) return; camA?.cancel(); camB = b; cam.style.transform = yer(b); };
    bolum.addEventListener('transitionend', ev => { if (ev.target === bolum) { hizala(); diz(document.getElementById(bolum.dataset.acik ? 'panel-' + bolum.dataset.acik : '')); } });
    const boyut = (el, d) => { const b = kutuOl(d); el.style.width = b.w + 'px'; el.style.height = b.h + 'px'; el.style.borderRadius = getComputedStyle(d).borderRadius; return b; };
    function gosterge(d) {
      camA?.cancel();
      if (!d) {
        if (camB && !az.matches) { camA = cam.animate([{ transform: yer(camB), opacity: 1 }, { transform: yer(camB, .82, .82), opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,.6,1)' }); }
        cam.classList.remove('gorunur'); camB = null; return;
      }
      const b = boyut(cam, d);
      cam.style.transform = yer(b); cam.classList.add('gorunur');
      if (az.matches) { camB = b; return; }
      camA = camB ? cam.animate(...yay(camB, b))
        : cam.animate([{ transform: yer(b, .55, .55), opacity: 0 }, { transform: yer(b, 1.07, .93), opacity: 1, offset: .5 }, { transform: yer(b, .97, 1.03), offset: .75 }, { transform: yer(b) }], { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)' });
      camB = b; camA.onfinish = hizala;
    }
    new ResizeObserver(() => { const d = dugmeler.find(x => x.getAttribute('aria-expanded') === 'true'); if (d) { camA?.cancel(); camB = boyut(cam, d); cam.style.transform = yer(camB); } isik.classList.remove('gorunur'); }).observe(ray);
    /* Karolar her genişlikte tam satır (17.12.2026, simetri): sütun sayısı panelin gerçek genişliğinden çıkar (karo en az KARO_EN px);
       en çok sütundan üç aşağıya kadar, artan karoyu en aza indiren sayı seçilir; artanlar ("Tümü" karosundan hemen öncekiler) gizlenir,
       "Tümü" hep görünür ve gizlenen türler onun içinde. Böylece yarım satır, kesik ad ya da yan yana yapışan adlar kalmaz. */
    const KARO_EN = 86, KARO_ARA = 10;
    function diz(panel) {
      const ul = panel && !panel.hidden && $('.panel-karolar', panel); if (!ul || !ul.clientWidth) return;
      const li = [...ul.children], N = li.length, enCok = Math.min(N, Math.max(3, Math.floor((ul.clientWidth + KARO_ARA) / (KARO_EN + KARO_ARA))));
      let en = null;
      for (let s = enCok; s >= Math.max(3, enCok - 1); s--) { const art = N % s; if (!en || art < en.art) en = { s, art }; } // sık düzen: en çok iki aday
      ul.style.setProperty('--s', en.s);
      li.forEach((x, i) => { x.hidden = i >= N - 1 - en.art && i < N - 1; });
    }
    new ResizeObserver(() => { const d = dugmeler.find(x => x.getAttribute('aria-expanded') === 'true'); if (d) diz(document.getElementById(d.getAttribute('aria-controls'))); }).observe(bolum);
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      let isikB = null, isikA = null;
      dugmeler.forEach(d => d.addEventListener('pointerenter', () => {
        if (d.getAttribute('aria-expanded') === 'true') { isik.classList.remove('gorunur'); return; }
        const b = boyut(isik, d), gorunur = isik.classList.contains('gorunur');
        isikA?.cancel(); isik.style.transform = yer(b);
        if (gorunur && isikB && !az.matches) isikA = isik.animate(...yay(isikB, b, { k: 520, c: 34, uzama: .6 }));
        isik.classList.add('gorunur'); isikB = b;
      }));
      dugmeler.forEach(d => d.addEventListener('click', () => isik.classList.remove('gorunur')));
      ray.addEventListener('pointerleave', () => isik.classList.remove('gorunur'));
      ray.addEventListener('pointermove', ev => { const r = ray.getBoundingClientRect(); ray.style.setProperty('--mx', `${ev.clientX - r.left}px`); ray.style.setProperty('--my', `${ev.clientY - r.top}px`); });
    }
    const ac = (d, odak) => {
      dugmeler.forEach(x => {
        const on = x === d, p = document.getElementById(x.getAttribute('aria-controls'));
        x.setAttribute('aria-expanded', on); if (p) p.hidden = !on;
      });
      if (d) bolum.dataset.acik = d.id.replace(/^sekme-/, ''); else delete bolum.dataset.acik;
      if (kahramanB) kahramanB.classList.toggle('panel-acik', !!d);
      // Arama kapsamı açık bölüm olur; bölüm yoksa promosyon (gizli alan boş)
      const yeni = d ? d.id.replace(/^sekme-/, '') : '', bAlan = $('input[name=b]', bolum), giris = $('.hero-ara input[type=search]', bolum);
      if (bAlan) bAlan.value = yeni === 'promosyon' ? '' : yeni;
      if (giris) {
        if (ARA_IPUCU[yeni]) { giris.dataset.kilit = '1'; giris.placeholder = ARA_IPUCU[yeni]; }
        else if (giris.dataset.kilit) { delete giris.dataset.kilit; giris.placeholder = JSON.parse(giris.dataset.ornek || '["Ürün adı ya da kodu"]')[0]; }
        giris.form.dispatchEvent(new Event('bolum'));
      }
      gosterge(d); baslikBolum(yeni || 'promosyon');
      if (d) diz(document.getElementById(d.getAttribute('aria-controls')));
      if (odak) odak.focus();
    };
    dugmeler.forEach(d => d.addEventListener('click', () => ac(d.getAttribute('aria-expanded') === 'true' ? null : d)));
    document.addEventListener('keydown', ev => {
      if (ev.key !== 'Escape' || !bolum.dataset.acik) return;
      ac(null, bolum.contains(document.activeElement) ? $('#sekme-' + bolum.dataset.acik) : null);
    });
    document.addEventListener('click', ev => { if (bolum.dataset.acik && ust.matches && !ev.composedPath().includes(bolum)) ac(null); });
    const izdenAc = () => { const iz = location.hash.slice(1), d = iz && dugmeler.find(x => x.id === 'sekme-' + iz); if (d) ac(d); };
    izdenAc(); addEventListener('hashchange', izdenAc);
  }

  /* ---------- Matbaa ürün sayfası (/matbaa/<ad>/): seçenek → adet → toplam fiyat ----------
     Veri sayfanın içindedir (script.mb-veri); matbaanın kodları veride de yoktur. Yalnız listedeki adet paketleri vardır.
     Her seçenek tıklanabilir (yalnız hiçbir fiyatı olmayan kapalıdır): seçim öbür seçimlere uymazsa onlar en yakın geçerli birleşime kayar ve değişen adımda
     kısa bir not çıkar. (Eski seçicide uymayan seçenek kapalıydı; bloknotta küp notan kapaklı/spiralli bloknota hiç geçilemiyordu.)
     Seçim simgeli kutularla anlatılır (kullanıcı: "infografik çok önemli, her şey belirgin"): ölçü A4'e göre çizimle, kâğıt kalınlığı bilinen kâğıtlarla
     karşılaştırmalı, baskı yüzleri ön/arka kartla, öbür özellikler simgeli etiketlerle; adet satırlarındaki çubuk bir tanenin fiyatını gösterir. */
  const mbKok = $('[data-matbaa-urun]');
  if (mbKok) {
    const U = JSON.parse($('script.mb-veri', mbKok).textContent);
    const adimEl = $('.mb-adimlar', mbKok), canliEl = $('.mbs-canli', mbKok), eylem = $('.mbs-eylem');
    const WA_SVG = ($('.dugme.wa svg') || {}).outerHTML || '';
    const b_ = U.birim, taneAd = b_ === 'cilt' ? 'cildi' : 'tanesi';
    const cmYaz = o => o.map(v => String(+(v / 10).toFixed(1)).replace('.', ',')).join(' × ') + ' cm';
    let sec = U.fiyat[0][0].slice(), adet = U.fiyat[0][1], degisen = new Set();
    const DEGISTI = '<p class="mb-degisti" role="status">Seçiminize uyacak şekilde değişti.</p>';
    const uyar = (f, haric) => f[0].every((v, b) => b === haric || v === sec[b]);
    // Seçenek düğmesindeki küçük ölçü işareti: boyuttaki en büyük ölçüye göre orantılı dikdörtgen.
    const mini = (o, en) => {
      const k = 20 / Math.max(en[0], en[1]), w = Math.max(5, o[0] * k), h = Math.max(5, o[1] * k);
      return `<svg class="mb-mini" viewBox="0 0 24 24" aria-hidden="true"><rect x="${(12 - w / 2).toFixed(1)}" y="${(22 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="1.2"/></svg>`;
    };
    // Sonuçtaki ölçü çizimi: iş (kırmızı) ve A4 (kesik çizgi), alt-sol köşeden hizalı.
    const onizleme = (o, canta) => {
      const W = 150, H = 120, A4 = [210, 297], ust = canta ? 34 : 14;
      const k = Math.min((W - 20) / Math.max(o[0], A4[0]), (H - ust - 10) / Math.max(o[1], A4[1]));
      const x0 = 10, y0 = H - 10, d = (ww, hh, sinif) => `<rect class="${sinif}" x="${x0}" y="${(y0 - hh * k).toFixed(1)}" width="${(ww * k).toFixed(1)}" height="${(hh * k).toFixed(1)}" rx="2"/>`;
      let ip = '';
      if (canta) { const w = o[0] * k, r = Math.max(4, w * .2), x = x0 + w / 2 - r, y = y0 - o[1] * k; ip = `<path class="mb-o-ip" d="M${x.toFixed(1)} ${y.toFixed(1)}v-${(r * .6).toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(2 * r).toFixed(1)} 0v${(r * .6).toFixed(1)}"/>`; }
      return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${d(A4[0], A4[1], 'mb-o-a4')}<text class="mb-o-a4y" x="${(x0 + A4[0] * k - 4).toFixed(1)}" y="${(y0 - A4[1] * k + 11).toFixed(1)}" text-anchor="end">A4</text>${d(o[0], o[1], 'mb-o-is')}${ip}</svg>`;
    };
    // Terimlerin simgesi ve adı sayfadaki "Bu üründe geçen terimler" listesinden alınır (tek kaynak)
    const terim = k => $(`.mbs-terim [data-terim="${k}"]`);
    const tSvg = k => { const s = terim(k) && $('svg', terim(k)); return s ? s.outerHTML : ''; };
    const tAd = k => { const s = terim(k) && $('b', terim(k)); return s ? s.textContent : ''; };
    const SIRA = $$('.mbs-terim [data-terim]').map(li => li.dataset.terim);
    const CETVEL = ikon('<path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="M7.5 12l2 2M10.5 9l2 2M13.5 6l2 2"/>');
    const KARGO = ikon('<path d="M2.5 6h11.5v10H2.5zM14 9h4l3 3.2V16h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>');
    // Kâğıt kalınlığı: seçilen kâğıt, bilinen iki kâğıtla yan yana (çubuk boyu gramajla orantılı)
    const REF = [[80, 'Fotokopi kâğıdı'], [350, 'Mat kartvizit'], [700, 'Kalın kartvizit']];
    const kalinlik = gr => {
      const alt = REF.filter(r => r[0] < gr), ust = REF.filter(r => r[0] > gr);
      const ref = !ust.length ? alt.slice(-2) : !alt.length ? ust.slice(0, 2) : [alt[alt.length - 1], ust[0]];
      const satir = [...ref.map(([g, ad]) => ({ g, ad })), { g: gr, ad: 'Seçtiğiniz kâğıt', sen: true }].sort((a, b) => a.g - b.g);
      const enCok = Math.max(...satir.map(s => s.g));
      return `<div class="mb-kutu"><p class="mb-kutu-bas">${tSvg('gr')}Kâğıt kalınlığı</p><ul class="mb-kalin">${satir.map(s => `<li${s.sen ? ' class="sen"' : ''}><span>${s.ad}</span><b>${s.g} gr</b><i style="width:${Math.max(5, s.g / enCok * 100).toFixed(1)}%"></i></li>`).join('')}</ul></div>`;
    };
    // Baskı yüzleri: ön ve arka kart; renkli (üç renk), siyah/baskılı (çizgiler), boş (kesik çerçeve)
    const yuzKart = d => `<svg viewBox="0 0 64 44" width="64" height="44" aria-hidden="true" class="mb-yuz ${d === 'renkli' ? 'r' : d === 'boş' ? 'b' : 's'}"><rect x="2" y="2" width="60" height="40" rx="5"/>${d === 'renkli' ? '<circle cx="25" cy="18" r="9" fill="#00a0e3"/><circle cx="39" cy="18" r="9" fill="#e5007e"/><circle cx="32" cy="29" r="9" fill="#ffd400"/>' : d === 'boş' ? '' : '<path d="M14 15h36M14 22h28M14 29h20"/>'}</svg>`;
    const yuzler = t => {
      const renk = t.includes('renkli') ? 'renkli' : 'baskılı';
      const k = ['cift', 'onarka', 'tek'].find(x => t.includes(x)); if (!k) return '';
      const [on, arka] = k === 'cift' ? [renk, renk] : k === 'onarka' ? ['renkli', 'siyah'] : [renk, 'boş'];
      return `<div class="mb-kutu"><p class="mb-kutu-bas">${tSvg(k)}Baskı yüzü</p><div class="mb-yuzler"><figure>${yuzKart(on)}<figcaption><b>Ön yüz</b>${on}</figcaption></figure><figure>${yuzKart(arka)}<figcaption><b>Arka yüz</b>${arka}</figcaption></figure></div></div>`;
    };

    function ciz() {
      const tum = U.fiyat;
      let no = 0;
      const boyutlar = U.boyutlar.map((b, bi) => {
        if (b.secenekler.length < 2) return '';
        const olculu = b.secenekler.filter(o => o.olcu), en = olculu.length ? [Math.max(...olculu.map(o => o.olcu[0])), Math.max(...olculu.map(o => o.olcu[1]))] : null;
        return `<fieldset class="mb-boyut"><legend><span class="mb-no">${++no}</span>${esc(b.ad)}</legend>${degisen.has(bi) ? DEGISTI : ''}<div class="mb-secenekler">${b.secenekler.map((o, oi) => {
          const on = sec[bi] === oi, var_ = on || tum.some(f => f[0][bi] === oi);
          return `<button type="button" class="mb-sec" data-b="${bi}" data-o="${oi}" aria-pressed="${on}"${var_ ? '' : ' disabled'}>${o.olcu && en ? mini(o.olcu, en) : ''}<span><b>${esc(o.ad)}</b>${o.alt ? `<small>${esc(o.alt)}</small>` : ''}</span></button>`;
        }).join('')}</div></fieldset>`;
      }).join('');
      const satirlar = U.adetler.map(a => tum.find(f => f[1] === a && uyar(f, -1))).filter(Boolean);
      const f = satirlar.find(x => x[1] === adet) || satirlar[0];
      const enTane = Math.max(...satirlar.map(x => x[2] / x[1]));
      const adetHtml = satirlar.length > 1
        ? `<div class="mb-adetler">${satirlar.map(x => `<button type="button" class="mb-adet" data-adet="${x[1]}" aria-pressed="${x[1] === adet}"><span class="mb-adet-ad">${sayi(x[1])} ${b_}</span><span class="mb-adet-cubuk" aria-hidden="true"><i style="width:${Math.max(6, x[2] / x[1] / enTane * 100).toFixed(1)}%"></i></span><span class="mb-adet-tane">${taneAd} ${para(x[2] / x[1])} TL</span><b class="mb-adet-top">${sayi(x[2])} TL</b></button>`).join('')}</div><p class="mb-ipucu">Çubuk bir ${b_ === 'cilt' ? 'cildin' : 'tanenin'} fiyatını gösterir; çubuk kısaldıkça ${taneAd} ucuzlar. Fiyatlar toplam, + KDV.</p>`
        : `<p class="mb-tek-paket"><b>${sayi(adet)} ${b_}</b> tek paket hâlinde üretilir: <b>${sayi(f[2])} TL</b> + KDV</p>`;
      adimEl.innerHTML = `${boyutlar}<fieldset class="mb-boyut"><legend><span class="mb-no">${++no}</span>${b_ === 'cilt' ? 'Cilt sayısı' : 'Adet'} <small>· yalnız bu paketlerde üretilir</small></legend>${degisen.has('adet') ? DEGISTI : ''}${adetHtml}</fieldset>`;
      degisen = new Set();

      const secilen = U.boyutlar.map((b, bi) => b.secenekler[sec[bi]]);
      const olc = (secilen.find(o => o.olcu) || {}).olcu;
      const t = [...new Set([...U.t, ...secilen.flatMap(o => o.t)])];
      const gr = (secilen.find(o => o.gr) || {}).gr || U.gr;
      let kutular = [
        olc ? `<div class="mb-kutu"><p class="mb-kutu-bas">${CETVEL}Ölçü</p><figure class="mb-onizleme">${onizleme(olc, U.canta)}<figcaption><b>${cmYaz(olc)}</b><span>kesik çizgi: A4 kâğıt</span></figcaption></figure></div>` : '',
        gr ? kalinlik(gr) : '',
        yuzler(t),
      ].filter(Boolean);
      // Tek sayıda kutu kalırsa sonuncusu satırı tam kaplar (boş göz kalmasın)
      if (kutular.length % 2) kutular[kutular.length - 1] = kutular[kutular.length - 1].replace('<div class="mb-kutu">', '<div class="mb-kutu genis">');
      const ozellik = SIRA.filter(k => t.includes(k) && !['gr', 'tek', 'cift', 'onarka'].includes(k));
      const tarif = secilen.map(o => o.ad + (o.alt ? ` (${o.alt})` : '')).join(', ');
      const mesaj = `Merhaba, matbaa sayfanızdan sipariş vermek istiyorum:\n${U.ad}: ${tarif}\n${sayi(adet)} ${b_}: ${sayi(f[2])} TL + KDV`;
      const waHref = `https://wa.me/${WA}?text=${encodeURIComponent(mesaj)}`;
      canliEl.innerHTML = `<h2 class="mb-canli-bas">Seçiminiz</h2>
<ul class="mb-secim">${U.boyutlar.map((b, bi) => `<li><span>${esc(b.ad)}</span><b>${esc(secilen[bi].ad)}</b></li>`).join('')}<li><span>${b_ === 'cilt' ? 'Cilt sayısı' : 'Adet'}</span><b>${sayi(adet)} ${b_}</b></li></ul>
<div class="mb-fiyat-kutu">
 <p class="mb-fiyat"><b>${sayi(f[2])} TL</b> <span>+ KDV</span></p>
 <p class="mb-tane">Toplam fiyat, baskı dahil · ${taneAd} ${para(f[2] / adet)} TL + KDV</p>
 <a class="dugme wa" href="${waHref}" rel="noopener">${WA_SVG}<span>WhatsApp'tan sipariş verin</span></a>
 <p class="mb-teslim">${KARGO}Kargoyla teslim edilir.</p>
</div>
${kutular.length || ozellik.length ? `<div class="mb-kutular">${kutular.join('')}${ozellik.length ? `<div class="mb-kutu genis"><p class="mb-kutu-bas">Özellikler</p><ul class="mb-ozellik">${ozellik.map(k => `<li>${tSvg(k)}${esc(tAd(k))}</li>`).join('')}</ul></div>` : ''}</div>` : ''}`;
      if (eylem) { $('[data-mb-toplam]', eylem).textContent = `${sayi(f[2])} TL`; $('[data-mb-adet]', eylem).textContent = `+ KDV · ${sayi(adet)} ${b_}`; $('[data-mb-wa]', eylem).href = waHref; }
      $$('.mbs-terim [data-terim]').forEach(li => li.classList.toggle('secimde', t.includes(li.dataset.terim)));
    }
    // Değişen boyut sabit kalır; geçerli birleşim yoksa en az boyutu değiştiren birleşime geçilir. Adet, olmayan pakette kalırsa en yakın pakete kayar.
    function duzelt(bi) {
      if (!U.fiyat.some(f => uyar(f, -1))) {
        const aday = U.fiyat.filter(f => f[0][bi] === sec[bi]);
        aday.sort((x, y) => x[0].filter((v, b) => v !== sec[b]).length - y[0].filter((v, b) => v !== sec[b]).length);
        if (aday[0]) { aday[0][0].forEach((v, b) => { if (v !== sec[b]) degisen.add(b); }); sec = aday[0][0].slice(); }
      }
      const var_ = U.fiyat.filter(f => uyar(f, -1)).map(f => f[1]);
      if (!var_.includes(adet)) { adet = var_.reduce((a, b) => (Math.abs(Math.log(b / adet)) < Math.abs(Math.log(a / adet)) ? b : a), var_[0]); degisen.add('adet'); }
    }
    adimEl.addEventListener('click', ev => {
      const b = ev.target.closest('.mb-sec, .mb-adet'); if (!b || b.disabled) return;
      if (b.dataset.adet) adet = +b.dataset.adet;
      else { sec[+b.dataset.b] = +b.dataset.o; duzelt(+b.dataset.b); }
      const hedef = b.dataset.adet ? `.mb-adet[data-adet="${b.dataset.adet}"]` : `.mb-sec[data-b="${b.dataset.b}"][data-o="${b.dataset.o}"]`;
      ciz(); const yeni = $(hedef, adimEl); if (yeni) yeni.focus({ preventScroll: true });
    });
    ciz();
  }

  /* ---------- Ana sayfa: akan kategori şeridi ----------
     Akış CSS ile yapılır (fare bir sıranın üstündeyken o sıra durur); burada yalnız durdur/sürdür düğmesi var
     (kendiliğinden hareket eden içerik durdurulabilmeli). */
  const akis = $('[data-akis]');
  if (akis) {
    const dur = $('.akis-dur', akis);
    dur.hidden = false;
    dur.addEventListener('click', () => { const d = akis.classList.toggle('durdu'); dur.setAttribute('aria-pressed', d); akis.closest('.hero')?.classList.toggle('durdu', d); });
  }

  isaretle();
  window.addEventListener('pageshow', isaretle);
  window.addEventListener('storage', ev => { if (ev.key === ANAHTAR) isaretle(); });
})();
