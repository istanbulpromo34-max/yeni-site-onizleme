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
  // Ürün kartı: cam yüzeydeki ışık fareyi izler (CSS --mx/--my). Yalnız fareli cihazda ve hareket azaltma kapalıyken.
  if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
    let hedef = null, x = 0, y = 0, bekliyor = false;
    document.addEventListener('pointermove', ev => {
      const k = ev.target.closest && ev.target.closest('.kart');
      if (!k) return;
      hedef = k; x = ev.clientX; y = ev.clientY;
      if (bekliyor) return;
      bekliyor = true;
      requestAnimationFrame(() => {
        bekliyor = false;
        const b = hedef.getBoundingClientRect();
        hedef.style.setProperty('--mx', ((x - b.left) / b.width * 100).toFixed(1) + '%');
        hedef.style.setProperty('--my', ((y - b.top) / b.height * 100).toFixed(1) + '%');
      });
    }, { passive: true });
  }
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
    d.liste = d.u.map((x, i) => ({ i, s: 'promosyon-' + x[0], a: x[1], k: x[2], f: x[3], st: x[4], r: x[5] ? d.onek + x[5] : '', alt: x[6], kol: x[7], rn: x[8], b: x[9], fl: x[10], ek: x[11] || '', na: norm(x[1]), nk: norm(x[2]), n: norm(`${x[1]} ${x[11] || ''} ${x[2]} ${d.alt[x[6]][0]} ${d.tur[d.alt[x[6]][1]]}`), ns: norm(`${x[1]} ${x[11] || ''} ${x[2]} ${d.alt[x[6]][0]}`) }));
    return d;
  }));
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
    return `<article class="kart" data-s="${esc(p.s)}" data-k="${esc(p.k)}" data-f="${p.f || ''}"><a class="kart-bag" href="${TABAN}${esc(p.s)}"><span class="kart-gorsel">${g}</span><h3 class="kart-ad">${esc(p.a)}</h3></a><div class="kart-govde">${p.ek ? `<p class="kart-ek">${esc(p.ek)}</p>` : ''}${p.k ? `<p class="kart-kod">${esc(p.k)}</p>` : ''}${stok}${nk}<div class="kart-alt">${fy}<button type="button" class="ekle" aria-pressed="false" aria-label="Teklif listesine ekle: ${esc(p.a)}">${ARTI}${TIK}</button></div></div></article>`;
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
    const kolAd = adres.get('kol') || ''; let kolBaslik = ''; // cümle kartından: aramayı bir koleksiyonla daralt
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
      if (q) yenile().then(() => { oz.textContent = `“${q}” için${kolBaslik ? ` ${kolBaslik} içinde` : ''} ${sayi(sonuc.length)} ürün bulundu.`; document.title = `${q} – Arama | İstanbul Promo`; }).then(geriYukle);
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

  /* ---------- Ana sayfa: başlıkta değişen ürün türü ----------
     Başlığın iki satırlık sonu ("4.000+ çeşit / promosyon ürünü") sırayla tür ve gerçek ürün sayısıyla değişir: "713 çeşit / kalem"…
     Asıl metin ekran okuyucu ve arama motoru için yerinde kalır; değişen kopya aria-hidden. Hareket azaltma açıksa değişmez.
     Üç turun sonunda ilk ifadede durur; başlık ekranda değilken ya da sekme arkadayken bekler. */
  const donen = $('[data-donen]');
  if (donen && matchMedia('(prefers-reduced-motion:no-preference)').matches) {
    const liste = JSON.parse(donen.dataset.donen);
    const ifade = ([ust, alt]) => `<span class="donen-s">${esc(ust)}</span> <span class="donen-s">${esc(alt)}</span>`;
    donen.innerHTML = `<span class="gizli">${esc(liste[0].join(' '))}</span><span class="donen-g" aria-hidden="true"><span>${ifade(liste[0])}</span></span>`;
    const g = donen.lastElementChild;
    let sira = 0, adim = 0, gorunur = true;
    const zaman = setInterval(() => {
      if (!gorunur || document.hidden) return;
      sira = (sira + 1) % liste.length;
      const eski = g.lastElementChild, yeni = document.createElement('span');
      yeni.innerHTML = ifade(liste[sira]); yeni.className = 'gir'; g.append(yeni);
      yeni.getBoundingClientRect(); // başlangıç konumu çizilsin, sonra kayarak girsin
      yeni.className = ''; eski.className = 'cik';
      setTimeout(() => eski.remove(), 650);
      if (++adim >= liste.length * 3) clearInterval(zaman);
    }, 2600);
    if ('IntersectionObserver' in window) new IntersectionObserver(x => { gorunur = x[0].isIntersecting; }).observe(donen);
  }

  /* ---------- Ana sayfa ilk ekranı: büyük arama kutusunun örnek metni birkaç saniyede bir yumuşakça değişir
     (kutu boşken ve odakta değilken; hareket azaltma açıksa ilk metin kalır) ---------- */
  const ornekKutu = $('.hero-ara input[data-ornek]');
  if (ornekKutu && matchMedia('(prefers-reduced-motion:no-preference)').matches) {
    const ornekler = JSON.parse(ornekKutu.dataset.ornek);
    let o = 0;
    setInterval(() => {
      if (document.hidden || ornekKutu.value || document.activeElement === ornekKutu) return;
      ornekKutu.classList.add('ornek-cik');
      setTimeout(() => { o = (o + 1) % ornekler.length; ornekKutu.placeholder = ornekler[o]; ornekKutu.classList.remove('ornek-cik'); }, 260);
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
  // Fare oynadıkça akan sıralar farklı derinlikte hafifçe kayar (--px/--py), cam paneldeki parlaklık imleci izler (--mx/--my).
  const kahraman = $('.hero[data-akis]'), panel = $('.cam-panel');
  if (kahraman && matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
    let x = 0, y = 0, bekliyor = false;
    addEventListener('pointermove', ev => {
      x = ev.clientX; y = ev.clientY;
      if (bekliyor) return;
      bekliyor = true;
      requestAnimationFrame(() => {
        bekliyor = false;
        const h = kahraman.getBoundingClientRect();
        if (h.bottom < 0) return; // ilk ekran geride kaldıysa uğraşma
        kahraman.style.setProperty('--px', (x / innerWidth - .5).toFixed(3));
        kahraman.style.setProperty('--py', ((y - h.top) / h.height - .5).toFixed(3));
        if (panel) { const p = panel.getBoundingClientRect(); panel.style.setProperty('--mx', (x - p.left).toFixed(0) + 'px'); panel.style.setProperty('--my', (y - p.top).toFixed(0) + 'px'); }
      });
    }, { passive: true });
  }

  /* ---------- Sekmeler (arama kartı: Promosyon / Matbaa / Tekstil / Dijital) ----------
     Ok tuşlarıyla gezilir, Home/End uçlara gider. Adresteki #matbaa gibi bir iz o sekmeyi açar. */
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

  /* ---------- Matbaa fiyat seçici ----------
     Ürün → seçenekler (1–3 boyut: kâğıt, ebat, kapak…) → adet → toplam fiyat (+ KDV). Yalnız listedeki adet paketleri vardır.
     Bir seçenek, öbür seçimlerle birlikte fiyatı olan bir birleşim yoksa kapalıdır; seçim değişince geçersiz kalan boyut en yakın geçerli birleşime kayar.
     Ölçü, A4'e göre orantılı bir çizimle gösterilir. Matbaanın kodları veride de yoktur. */
  const cmYaz = o => o.map(v => String(+(v / 10).toFixed(1)).replace('.', ',')).join(' × ') + ' cm';
  $$('[data-matbaa]').forEach(kok => {
    const ayar = $('.mb-ayar', kok), kutular = $$('.mb-urun', kok), bas = /^h[2-4]$/.test(kok.dataset.baslik) ? kok.dataset.baslik : 'h2';
    const WA_SVG = ($('.dugme.wa svg') || {}).outerHTML || '';
    let veri = null, yuk = null, U = null, sec = [], adet = 0;
    const al = () => yuk || (yuk = fetch(kok.dataset.matbaa).then(r => r.json()).then(d => (veri = d)));
    kok.addEventListener('pointerenter', al, { once: true }); kok.addEventListener('focusin', al, { once: true });
    const uyar = (f, haric) => f[0].every((v, b) => b === haric || v === sec[b]);
    const birim = () => (U.birim === 'cilt' ? 'cilt' : 'adet');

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
    const simge = () => ($(`.mb-urun[data-urun="${U.slug}"] svg`, kok) || {}).outerHTML || '';

    function ciz() {
      const tum = U.fiyat, b_ = birim();
      const boyutlar = U.boyutlar.map((b, bi) => {
        if (b.secenekler.length < 2) return '';
        const olculu = b.secenekler.filter(o => o.olcu), en = olculu.length ? [Math.max(...olculu.map(o => o.olcu[0])), Math.max(...olculu.map(o => o.olcu[1]))] : null;
        return `<fieldset class="mb-boyut"><legend>${esc(b.ad)}</legend><div class="mb-secenekler">${b.secenekler.map((o, oi) => {
          const on = sec[bi] === oi, var_ = on || tum.some(f => f[0][bi] === oi && uyar(f, bi));
          return `<button type="button" class="mb-sec" data-b="${bi}" data-o="${oi}" aria-pressed="${on}"${var_ ? '' : ' disabled'}>${o.olcu && en ? mini(o.olcu, en) : ''}<span><b>${esc(o.ad)}</b>${o.alt ? `<small>${esc(o.alt)}</small>` : ''}</span></button>`;
        }).join('')}</div></fieldset>`;
      }).join('');
      const adetler = U.adetler.filter(a => tum.some(f => f[1] === a && uyar(f, -1)));
      const f = tum.find(x => uyar(x, -1) && x[1] === adet);
      const secilen = U.boyutlar.map((b, bi) => b.secenekler[sec[bi]]);
      const olc = (secilen.find(o => o.olcu) || {}).olcu;
      const rozet = [...new Set(secilen.flatMap(o => o.rozet || []))];
      const tarif = secilen.map(o => o.ad + (o.alt ? ` (${o.alt})` : '')).join(', ');
      const mesaj = `Merhaba, matbaa fiyat listenizden sipariş vermek istiyorum:\n${U.ad}: ${tarif}\n${sayi(adet)} ${b_}: ${sayi(f[2])} TL + KDV`;
      ayar.innerHTML = `<div class="mb-ust">${simge()}<div><${bas} class="mb-ad">${esc(U.ad)}</${bas}><p>${esc(U.not)}</p></div></div>
${boyutlar}
<fieldset class="mb-boyut"><legend>Adet <small>· yalnız bu paketlerde üretilir</small></legend><div class="mb-secenekler">${adetler.map(a => `<button type="button" class="mb-sec mb-adet" data-adet="${a}" aria-pressed="${a === adet}">${sayi(a)} ${b_}</button>`).join('')}</div></fieldset>
<div class="mb-sonuc">
 ${olc ? `<figure class="mb-onizleme">${onizleme(olc, U.simge === 'canta')}<figcaption><b>${cmYaz(olc)}</b><span>kesik çizgi: A4 kâğıt</span></figcaption></figure>` : `<div class="mb-onizleme simge" aria-hidden="true">${simge()}</div>`}
 <div class="mb-fiyat-kap">
  <p class="mb-fiyat"><b>${sayi(f[2])} TL</b> <span>+ KDV</span></p>
  <p class="mb-tane">${sayi(adet)} ${b_} toplamı, baskı dahil · tanesi ${para(f[2] / adet)} TL + KDV</p>
  ${rozet.length ? `<ul class="mb-rozet">${rozet.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
  <p class="mb-teslim">Kargoyla teslim edilir.</p>
  <a class="dugme wa" href="https://wa.me/${WA}?text=${encodeURIComponent(mesaj)}" rel="noopener">${WA_SVG}<span>WhatsApp'tan sipariş verin</span></a>
 </div>
</div>`;
    }
    // Değişen boyut sabit kalır; geçerli birleşim yoksa en az boyutu değiştiren birleşime geçilir. Adet, olmayan pakette kalırsa en yakın pakete kayar.
    function duzelt(bi) {
      if (!U.fiyat.some(f => uyar(f, -1))) {
        const aday = U.fiyat.filter(f => f[0][bi] === sec[bi]);
        aday.sort((x, y) => x[0].filter((v, b) => v !== sec[b]).length - y[0].filter((v, b) => v !== sec[b]).length);
        if (aday[0]) sec = aday[0][0].slice();
      }
      const var_ = U.fiyat.filter(f => uyar(f, -1)).map(f => f[1]);
      if (!var_.includes(adet)) adet = var_.reduce((a, b) => (Math.abs(Math.log(b / adet)) < Math.abs(Math.log(a / adet)) ? b : a), var_[0]);
    }
    async function urunSec(slug, kaydir) {
      await al();
      U = veri.urunler.find(x => x.slug === slug); if (!U) return;
      sec = U.fiyat[0][0].slice(); adet = U.fiyat[0][1];
      kutular.forEach(k => k.setAttribute('aria-pressed', k.dataset.urun === slug));
      ayar.hidden = false; ciz();
      if (kok.hasAttribute('data-adres-yaz')) history.replaceState(null, '', '#' + slug);
      if (kaydir) { const r = ayar.getBoundingClientRect(); if (r.top > innerHeight * .6) ayar.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
    }
    kutular.forEach(k => k.addEventListener('click', () => urunSec(k.dataset.urun, true)));
    ayar.addEventListener('click', ev => {
      const b = ev.target.closest('.mb-sec'); if (!b || b.disabled || !U) return;
      if (b.dataset.adet) adet = +b.dataset.adet;
      else { sec[+b.dataset.b] = +b.dataset.o; duzelt(+b.dataset.b); }
      const sec_ = b.dataset.adet ? `[data-adet="${b.dataset.adet}"]` : `[data-b="${b.dataset.b}"][data-o="${b.dataset.o}"]`;
      ciz(); const yeni = $('.mb-sec' + sec_, ayar); if (yeni) yeni.focus({ preventScroll: true });
    });
    if (kok.hasAttribute('data-adres-yaz')) { const iz = location.hash.slice(1); if (kutular.some(k => k.dataset.urun === iz)) urunSec(iz, false); }
  });

  /* ---------- Deneme: cümleyle arama kartı ----------
     "[kime] verilecek, kişi başı [ne kadarlık] [ne] arıyorum." Boşluğa dokununca seçenekler kartın içinde açılır.
     Her seçenekte o anki seçimle kaç ürün kaldığı yazar; altta uyan ürünlerden önizleme ve sonuç düğmesi.
     Sonuç adresi: ürün yazıldıysa arama (kol, min, max süzgeciyle); yoksa koleksiyon sayfası (min, max ile) ya da bütçe sayfası. */
  const ck = $('[data-cumle]');
  if (ck) {
    const V = JSON.parse(ck.dataset.cumle), form = $('form', ck), secim = $('#cumle-secim', ck), giris = $('input[name=q]', form);
    const onizEl = $('[data-onizleme]', ck), sayiEl = $('[data-sayi]', ck), gitEl = $('[data-git]', ck);
    const dugme = alan => $(`.bosluk[data-alan="${alan}"]`, form);
    const ilkYazi = { kime: 'Kime', butce: 'ne kadarlık' };
    const S = { kime: null, butce: null, q: '' };
    let d = null, acik = null, zam;
    // Fiyat: yalnız bütçe seçiliyse bütçe koleksiyonunun kendisi (sayfadaki sayıyla aynı); başka seçim varsa min–max süzgeci (liste sayfasındakiyle aynı).
    const butceUyar = (p, b, yalniz) => !b || (yalniz ? p.kol.includes(b.no) : (p.f > 0 && (!b.min || p.f >= b.min) && (!b.max || p.f <= b.max)));
    const taban = q => q ? ara(d, q) : d.liste;
    const say = (liste, k, b, q) => { const y = !k && !q; let n = 0; for (const p of liste) if ((!k || p.kol.includes(k.no)) && butceUyar(p, b, y)) n++; return n; };
    function hedef() {
      const { kime: k, butce: b, q } = S, a = new URLSearchParams();
      if (q) { a.set('q', q); if (k) a.set('kol', d.kol[k.no][0]); }
      if (b && (q || k)) { if (b.min) a.set('min', b.min); if (b.max) a.set('max', b.max); }
      const ek = a.toString() ? '?' + a : '';
      if (q) return `${TABAN}arama/${ek}`;
      if (k) return TABAN + k.yol + ek;
      return b ? TABAN + b.yol : '';
    }
    function yaziGuncelle() {
      for (const alan of ['kime', 'butce']) {
        const b = dugme(alan), o = S[alan];
        $('.bosluk-yazi', b).textContent = o ? o.cumle : ilkYazi[alan];
        b.classList.toggle('dolu', !!o);
        b.setAttribute('aria-label', alan === 'kime' ? (o ? `Kime: ${o.ad}. Değiştirin` : 'Kime ya da hangi vesileyle, seçin') : (o ? `Kişi başı bütçe: ${o.ad}. Değiştirin` : 'Kişi başı bütçe, seçin'));
      }
      giris.style.width = Math.max(1.7, (giris.value || giris.placeholder).length * .53 + .35) + 'em';
      giris.parentElement.classList.toggle('dolu', !!S.q);
    }
    function sonucCiz() {
      if (!d) return;
      const { kime: k, butce: b, q } = S, secili = k || b || q;
      if (!secili) { onizEl.innerHTML = ''; sayiEl.textContent = 'Boşluklara dokunun; seçtikçe uyan ürünler burada belirir.'; gitEl.hidden = true; return; }
      const y = !k && !q, l = taban(q).filter(p => (!k || p.kol.includes(k.no)) && butceUyar(p, b, y));
      const resimli = l.filter(p => p.r).slice(0, 5);
      onizEl.innerHTML = resimli.map(p => `<span><img src="${esc(p.r)}" alt="" width="56" height="56" loading="lazy" decoding="async"></span>`).join('');
      sayiEl.innerHTML = l.length ? `<b>${sayi(l.length)}</b> ürün uyuyor` : 'Bu seçimle ürün çıkmadı; bütçeyi ya da ürünü değiştirin.';
      gitEl.hidden = !l.length; gitEl.href = hedef(); gitEl.textContent = `${sayi(l.length)} ürünü görün`;
    }
    // Seçenek cümledeki hâliyle yazılır ("Öğretmenlere", "Kandilde", "100–250 TL'lik"); yanında o anki seçimle kalan ürün sayısı.
    const secenek = (o, i, secili, n, tur) => `<button type="button" class="secenek" data-tur="${tur}" data-i="${i}" aria-pressed="${secili}" title="${esc(o.ad)}"${n || secili ? '' : ' disabled'}>${esc(o.cumle)} <span>${sayi(n)}</span></button>`;
    function panelCiz() {
      if (!acik) return;
      const { kime: k, butce: b, q } = S;
      if (!d) { secim.innerHTML = '<p class="secim-not">Yükleniyor…</p>'; return; }
      const t = taban(q);
      if (acik === 'kime') {
        const grup = (bas, liste, tur) => `<div class="secim-grup"><h3>${bas}</h3><div class="secim-cipler">${liste.map((o, i) => secenek(o, i, o === k, say(t, o, b, q), tur)).join('')}</div></div>`;
        secim.innerHTML = grup('Kime', V.kime, 'kime') + grup('Hangi vesileyle', V.vesile, 'vesile') + (k ? '<button type="button" class="secim-temizle" data-temizle="kime">Kime seçimini kaldırın</button>' : '');
      } else if (acik === 'butce') {
        secim.innerHTML = `<div class="secim-grup"><h3>Kişi başı bütçe <small>KDV hariç, baskısız birim fiyat</small></h3><div class="secim-cipler">${V.butce.map((o, i) => secenek(o, i, o === b, say(t, k, o, q), 'butce')).join('')}</div></div>` + (b ? '<button type="button" class="secim-temizle" data-temizle="butce">Bütçe fark etmez</button>' : '');
      } else {
        const nq = norm(giris.value);
        let oner = V.urun;
        if (nq.length >= 2) {
          const adlar = [...new Set([...d.tur, ...d.alt.map(a => a[0])])].filter(ad => norm(ad).includes(nq));
          oner = [...new Set([...V.urun.filter(ad => norm(ad).includes(nq)), ...adlar])].slice(0, 10);
        }
        secim.innerHTML = `<div class="secim-grup"><h3>Hangi ürün? <small>Yazın ya da seçin</small></h3><div class="secim-cipler">${oner.map((ad, i) => { const n = say(ara(d, ad), k, b, ad); return `<button type="button" class="secenek" data-tur="urun" data-ad="${esc(ad)}" aria-pressed="${norm(ad) === norm(S.q)}"${n ? '' : ' disabled'}>${esc(ad)} <span>${sayi(n)}</span></button>`; }).join('') || '<p class="secim-not">Bu yazıyla eşleşen ürün türü yok; yine de arayabilirsiniz.</p>'}</div></div>`;
      }
    }
    async function yukle() { if (!d) { d = await dizin(); panelCiz(); sonucCiz(); } }
    function ac(alan) {
      acik = alan; secim.hidden = false;
      for (const b of $$('button.bosluk', form)) b.setAttribute('aria-expanded', b.dataset.alan === alan);
      panelCiz(); yukle();
    }
    function kapat(odak) {
      if (!acik) return;
      const onceki = acik; acik = null; secim.hidden = true; secim.innerHTML = '';
      for (const b of $$('button.bosluk', form)) b.setAttribute('aria-expanded', 'false');
      if (odak && onceki !== 'urun') dugme(onceki).focus();
    }
    function degisti() { yaziGuncelle(); sonucCiz(); }
    form.addEventListener('click', ev => {
      const bos = ev.target.closest('button.bosluk');
      if (bos) { acik === bos.dataset.alan ? kapat() : ac(bos.dataset.alan); return; }
      const sc = ev.target.closest('.secenek');
      if (sc && !sc.disabled) {
        const tur = sc.dataset.tur, i = +sc.dataset.i;
        // Seçilen bir sonraki boşluğa geçer; seçili olana yeniden dokunmak seçimi kaldırır ve aynı panelde kalır.
        if (tur === 'kime' || tur === 'vesile') { const o = (tur === 'kime' ? V.kime : V.vesile)[i]; S.kime = S.kime === o ? null : o; degisti(); if (S.kime) { ac('butce'); dugme('butce').focus(); } else panelCiz(); }
        else if (tur === 'butce') { const o = V.butce[i]; S.butce = S.butce === o ? null : o; degisti(); if (S.butce) { kapat(); giris.focus(); } else panelCiz(); }
        else { giris.value = S.q = sc.dataset.ad; degisti(); kapat(); gitEl.hidden || gitEl.focus(); }
        return;
      }
      const tm = ev.target.closest('[data-temizle]');
      if (tm) { S[tm.dataset.temizle] = null; degisti(); panelCiz(); }
    });
    giris.addEventListener('focus', () => ac('urun'));
    giris.addEventListener('input', () => { yaziGuncelle(); clearTimeout(zam); zam = setTimeout(() => { S.q = giris.value.trim(); sonucCiz(); panelCiz(); }, 120); });
    form.addEventListener('keydown', ev => { if (ev.key === 'Escape' && acik) { ev.preventDefault(); kapat(true); } });
    // Dışarı tıklanınca kapanır. Yol tıklama anında alınır: seçenek düğmesi panel yeniden çizilince DOM'dan çıkmış olabilir.
    document.addEventListener('click', ev => { if (acik && !ev.composedPath().includes(form)) kapat(); });
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      S.q = giris.value.trim(); await yukle();
      const h = hedef(); if (h) location.href = h; else ac('kime');
    });
    ck.addEventListener('pointerenter', yukle, { once: true });
    ck.addEventListener('focusin', yukle, { once: true });
    yaziGuncelle();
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
