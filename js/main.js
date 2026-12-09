/* Fisio Omen — interações */
(() => {
  const WA_NUMBER = '5561993830404';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const isMobile = () => window.matchMedia('(max-width:860px)').matches;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- entrada ---------- */
  requestAnimationFrame(() => setTimeout(() => document.body.classList.add('is-ready'), 120));

  /* ---------- hero rotating word ---------- */
  const words = $$('#rot em'); let wi = 0;
  words[0].classList.add('on');
  setInterval(() => {
    const cur = words[wi]; cur.classList.remove('on'); cur.classList.add('out');
    setTimeout(() => cur.classList.remove('out'), 900);
    wi = (wi + 1) % words.length; words[wi].classList.add('on');
  }, 2600);

  /* ---------- dial ticks ---------- */
  const ticks = $('#ticks'), NS = 'http://www.w3.org/2000/svg';
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2, major = i % 10 === 0;
    const r1 = 236, r2 = major ? 252 : 244;
    const l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', 300 + r1 * Math.sin(a)); l.setAttribute('y1', 300 - r1 * Math.cos(a));
    l.setAttribute('x2', 300 + r2 * Math.sin(a)); l.setAttribute('y2', 300 - r2 * Math.cos(a));
    if (major) l.setAttribute('class', 'major');
    ticks.appendChild(l);
  }

  /* ---------- header / menu ---------- */
  const hdr = $('#hdr'), burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
    document.body.style.overflow = o ? 'hidden' : '';
  });
  $$('#nav a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); document.body.style.overflow = '';
  }));

  /* ---------- spotlight ---------- */
  const spot = $('#spot');
  window.addEventListener('pointermove', e => { spot.style.left = e.clientX + 'px'; spot.style.top = e.clientY + 'px'; }, { passive: true });

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .18, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .mrow, .sig__row, .creds').forEach(el => io.observe(el));

  // stagger cards
  $$('.qa__card').forEach((c, i) => c.style.transitionDelay = (i % 4) * 80 + 'ms');

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, start = end > 1000 ? end - 40 : 0, t0 = performance.now(), d = 1600;
    const step = t => { const k = Math.min(1, (t - t0) / d), v = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); cio.unobserve(el);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Q&A cards ---------- */
  $$('.qa__card:not(.qa__card--cta)').forEach(c => {
    const t = () => c.classList.toggle('open');
    c.addEventListener('click', t);
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
  });

  /* ---------- accordion process ---------- */
  const accItems = $$('.acc__item');
  accItems.forEach(it => {
    const on = () => { accItems.forEach(x => x.classList.remove('is-on')); it.classList.add('is-on'); };
    it.addEventListener('mouseenter', () => !isMobile() && on());
    it.addEventListener('click', on);
    it.addEventListener('focus', on);
  });

  /* ---------- symptom map ---------- */
  const chips = $$('.chip'), bars = $$('#bars li'), gaugeP = $('#gaugeP'), gaugeN = $('#gaugeN'), best = $('#best');
  const impact = $('#impact'), impactV = $('#impactV');
  const names = {};
  bars.forEach(b => names[b.dataset.k] = b.querySelector('span').textContent);
  function readMap() {
    const sel = chips.filter(c => c.classList.contains('on'));
    const score = {}; bars.forEach(b => score[b.dataset.k] = 0);
    sel.forEach(c => c.dataset.t.split(',').forEach((k, i) => score[k] += i === 0 ? 2 : 1));
    const max = Math.max(1, ...Object.values(score));
    let topK = null, topV = 0;
    bars.forEach(b => {
      const v = score[b.dataset.k];
      b.querySelector('b').style.width = (v / max) * 100 + '%';
      b.classList.toggle('hit', v > 0);
      if (v > topV) { topV = v; topK = b.dataset.k; }
    });
    bars.forEach(b => b.classList.toggle('top', b.dataset.k === topK && topV > 0));
    gaugeN.textContent = sel.length;
    gaugeP.style.strokeDashoffset = 314.2 - 314.2 * Math.min(1, sel.length / 6);
    best.innerHTML = topK ? `Linha mais relacionada: <b>${names[topK]}</b>` : 'Marque ao lado para iniciar a leitura.';
    return { sel: sel.map(c => c.textContent), topK };
  }
  chips.forEach(c => c.addEventListener('click', () => { c.classList.toggle('on'); readMap(); }));
  const setRange = () => { impactV.textContent = impact.value; impact.style.setProperty('--v', ((impact.value - 1) / 9) * 100 + '%'); };
  impact.addEventListener('input', setRange); setRange();

  const topicMap = {
    prost: 'Vou operar a próstata (pré-operatório)', incont: 'Incontinência urinária', bexiga: 'Urgência / noctúria',
    sexual: 'Disfunção sexual', dor: 'Dor pélvica', intest: 'Função intestinal', prev: 'Prevenção / outro'
  };
  let mapContext = null;
  $('#mapCta').addEventListener('click', () => {
    const r = readMap();
    mapContext = r.sel.length ? { sel: r.sel, impact: impact.value } : null;
    openForm(r.topK ? topicMap[r.topK] : null);
  });

  /* ---------- scroll-driven ---------- */
  const hz = $('#tratamentos'), track = $('#hzTrack'), hzBar = $('#hzBar');
  const jr = $('#jrSteps'), jrLis = $$('#jrSteps li'), jmP = $('#jmP'), jmPhase = $('#jmPhase'), jmN = $('#jmN');
  const bezel = $('#bezel'), bezelP = $('#bezelP'), bezelN = $('#bezelN');
  const tickG = $('#ticks'), dialArc = $('#dialArc');
  const pars = $$('[data-par]');
  const sections = $$('main > section');

  function sizeHz() {
    if (isMobile()) { hz.style.height = ''; track.style.transform = ''; return; }
    const dist = track.scrollWidth - window.innerWidth + window.innerWidth * .08;
    hz.style.height = (window.innerHeight + Math.max(0, dist)) + 'px';
    hz.dataset.dist = Math.max(0, dist);
  }
  function onScroll() {
    const y = window.scrollY, vh = window.innerHeight, H = document.documentElement.scrollHeight - vh;
    hdr.classList.toggle('is-solid', y > 40);

    // bezel
    const k = H > 0 ? y / H : 0;
    bezelP.style.strokeDashoffset = 163.4 - 163.4 * k;
    bezel.classList.toggle('is-on', y > vh * .6);
    let idx = 0; sections.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * .5) idx = i; });
    bezelN.textContent = String(idx).padStart(2, '0');

    // dial rotates with scroll
    if (y < vh * 1.2) tickG.style.transform = `rotate(${y * .08}deg)`;

    // horizontal
    if (!isMobile()) {
      const r = hz.getBoundingClientRect(), dist = +hz.dataset.dist || 0;
      const prog = Math.min(1, Math.max(0, -r.top / (hz.offsetHeight - vh)));
      track.style.transform = `translate3d(${-prog * dist}px,0,0)`;
      hzBar.style.width = prog * 100 + '%';
    }

    // journey
    const jrR = jr.getBoundingClientRect();
    const jp = Math.min(1, Math.max(0, (vh * .55 - jrR.top) / jrR.height));
    jr.style.setProperty('--jh', jp * 100 + '%');
    let act = 0;
    jrLis.forEach((li, i) => { const on = li.getBoundingClientRect().top < vh * .6; li.classList.toggle('on', on); if (on) act = i; });
    jmPhase.textContent = jrLis[act].dataset.ph;
    jmN.textContent = `${act + 1} de ${jrLis.length}`;
    jmP.style.strokeDashoffset = 527.8 - 527.8 * ((act + 1) / jrLis.length) * Math.min(1, jp * 1.4 + .05);

    // parallax
    if (!reduce) pars.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) el.style.transform = `translate3d(0,${(r.top + r.height / 2 - vh / 2) * -.12}px,0)`;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { sizeHz(); onScroll(); });
  window.addEventListener('load', () => { sizeHz(); onScroll(); });
  sizeHz(); onScroll();

  /* ---------- testimonials ---------- */
  const slides = $$('.rel__s'), dotsBox = $('#relDots');
  let ri = 0, rt;
  slides.forEach((_, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Relato ' + (i + 1)); b.innerHTML = '<i></i>'; b.onclick = () => go(i); dotsBox.appendChild(b); });
  const dots = $$('button', dotsBox);
  function go(i) {
    ri = (i + slides.length) % slides.length;
    slides.forEach((s, j) => s.classList.toggle('is-on', j === ri));
    dots.forEach((d, j) => { d.classList.remove('is-on'); d.classList.toggle('done', j < ri); void d.offsetWidth; if (j === ri) d.classList.add('is-on'); });
    clearTimeout(rt); rt = setTimeout(() => go(ri + 1), 6000);
  }
  $('#relPrev').onclick = () => go(ri - 1);
  $('#relNext').onclick = () => go(ri + 1);
  go(0);

  /* ---------- discreet mode ---------- */
  const dBtn = $('#discreetBtn'), fav = $('#favicon'), toast = $('#toast');
  const realTitle = document.title, realFav = fav.href;
  const blankFav = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="6" width="24" height="22" rx="2" fill="#5f6b73"/><rect x="4" y="6" width="24" height="6" fill="#3d474e"/></svg>');
  function showToast(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('on'), 2600); }
  function setDiscreet(on) {
    document.body.classList.toggle('discreto', on);
    dBtn.setAttribute('aria-pressed', on);
    document.title = on ? 'Agenda · Compromissos' : realTitle;
    fav.href = on ? blankFav : realFav;
    showToast(on ? 'Modo discreto ativado · passe o mouse para ler' : 'Modo discreto desativado');
  }
  dBtn.addEventListener('click', () => setDiscreet(!document.body.classList.contains('discreto')));

  /* =========================================================
     FORM MODAL
     ========================================================= */
  const modal = $('#modal'), form = $('#leadForm'), stEls = $$('.st', form), bar = $$('#stepsBar i');
  const prevBtn = $('#prevBtn'), nextBtn = $('#nextBtn'), err = $('#formErr'), done = $('#done');
  let step = 1, lastFocus = null;

  function openForm(topic) {
    lastFocus = document.activeElement;
    modal.classList.add('on'); modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (topic) {
      const opt = $(`.opts[data-name="motivo"] .opt[data-v="${topic}"]`);
      if (opt) pick(opt);
    }
    setTimeout(() => { const f = $('.st.is-on input:not([type=hidden]), .st.is-on .opt', form); if (f && !isMobile()) f.focus(); }, 350);
  }
  function closeForm() {
    modal.classList.remove('on'); modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  $$('[data-open-form]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openForm(); }));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeForm));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) closeForm(); });

  function pick(opt) {
    const box = opt.closest('.opts');
    $$('.opt', box).forEach(o => o.classList.remove('on'));
    opt.classList.add('on');
    form.elements[box.dataset.name].value = opt.dataset.v;
    err.textContent = '';
  }
  $$('.opt', form).forEach(o => o.addEventListener('click', () => {
    pick(o);
    // auto-avança no passo 2 (escolha única)
    if (step === 2) setTimeout(() => next(), 320);
  }));

  // máscara de telefone
  const tel = form.elements.tel;
  tel.addEventListener('input', () => {
    let d = tel.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 6) tel.value = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    else if (d.length > 2) tel.value = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else tel.value = d;
  });

  function showStep(n) {
    step = n;
    stEls.forEach(s => s.classList.toggle('is-on', +s.dataset.st === n));
    bar.forEach((b, i) => b.classList.toggle('on', i < n));
    prevBtn.hidden = n === 1;
    nextBtn.textContent = n === 4 ? 'Enviar e abrir WhatsApp' : 'Continuar';
    err.textContent = '';
  }
  function validate(n) {
    const s = $(`.st[data-st="${n}"]`, form);
    const fields = $$('input, select', s).filter(f => f.required);
    for (const f of fields) {
      const v = f.value.trim();
      const bad = !v || (f.name === 'tel' && v.replace(/\D/g, '').length < 10) || (f.name === 'nome' && v.length < 2);
      if (f.type !== 'hidden') f.classList.toggle('bad', bad);
      if (bad) {
        err.textContent = f.type === 'hidden' ? 'Escolha uma das opções para continuar.' :
          f.name === 'tel' ? 'Informe um WhatsApp válido, com DDD.' : 'Preencha este campo para continuar.';
        if (f.type !== 'hidden') f.focus();
        return false;
      }
    }
    return true;
  }
  function buildMsg() {
    const v = n => form.elements[n].value.trim();
    let m = `Olá, Dr. Lucas! Vim pelo site da Fisio Omen e gostaria de agendar uma avaliação.\n\n` +
      `*Nome:* ${v('nome')}\n*WhatsApp:* ${v('tel')}\n*Faixa etária:* ${v('idade')}\n` +
      `*Motivo:* ${v('motivo')}\n*Há quanto tempo:* ${v('tempo')}\n*Acompanhamento com urologista:* ${v('uro')}\n` +
      `*Melhor período:* ${v('periodo')}`;
    if (mapContext) m += `\n*Sinais marcados no site:* ${mapContext.sel.join('; ')}\n*Impacto na rotina:* ${mapContext.impact}/10`;
    if (v('msg')) m += `\n\n${v('msg')}`;
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(m)}`;
  }
  function next() {
    if (!validate(step)) return;
    if (step < 4) return showStep(step + 1);
    const url = buildMsg();
    $('#waAgain').href = url;
    $('#doneName').textContent = form.elements.nome.value.trim().split(' ')[0];
    form.hidden = true; $('#stepsBar').hidden = true; done.hidden = false;
    // reinicia animação do check
    done.querySelectorAll('circle,path').forEach(el => { el.style.animation = 'none'; void el.getBoundingClientRect(); el.style.animation = ''; });
    window.open(url, '_blank', 'noopener');
  }
  nextBtn.addEventListener('click', next);
  prevBtn.addEventListener('click', () => showStep(Math.max(1, step - 1)));
  form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); next(); } });

  $('#redo').addEventListener('click', () => {
    form.reset(); $$('.opt', form).forEach(o => o.classList.remove('on')); $$('.bad', form).forEach(f => f.classList.remove('bad'));
    mapContext = null;
    done.hidden = true; form.hidden = false; $('#stepsBar').hidden = false; showStep(1);
    setTimeout(() => form.elements.nome.focus(), 100);
  });
  showStep(1);
})();
