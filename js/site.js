{
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const day = (d) => new Date(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' });
  const mb = (n) => `${Math.round(n / 1e6)} מ״ב`;
  const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  const page = $('page');
  let open = null; // { app, server, latest } of the page on screen

  const icon = (app, size) => `<img class="icon" src="${esc(app.icon)}" alt="" width="${size}" height="${size}">`;
  const svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const DOWNLOAD = svg('<path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>');
  const NEXT = svg('<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>');
  const BACK = svg('<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>');
  const eyebrow = (num, text) => `<div class="eyebrow" data-reveal><span class="num">${esc(num)}</span>${esc(text)}</div>`;

  // Headlines rise word by word, as on the main site. Never letter by letter:
  // that breaks Hebrew.
  const words = (text) => text.split(' ').map((w) =>
    `<span class="w"><span class="wi">${esc(w)}</span></span>`).join(' ');

  function show(html) {
    page.innerHTML = html;
    animate(page);
    playing.disconnect();
    if (!still) page.querySelectorAll('video').forEach((v) => playing.observe(v));
  }
  const playing = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) target.play().catch(() => {}); // Saving battery: the still stays.
      else target.pause();
    }
  }, { threshold: 0.25 });

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Plays only while it is on the screen (see show).
  const film = (path, label) => `<div class="iphone"><video src="${esc(path)}.mp4" poster="${esc(path)}.jpg" width="590" height="1282"
    preload="none" muted loop playsinline ${still ? 'controls' : ''} aria-label="${esc(label)}"></video></div>`;

  // The app and how it is used. An app without a film shows no phone.
  const phone = (app) => !app.film ? '' : `
    <div class="hero-visual" data-reveal><div class="hv">
      <div class="ph">${film(app.film, `סרטון קצר: כך משתמשים באפליקציה ${app.name}`)}</div></div></div>`;

  // Every file that is published today is Android's.
  const phonesOf = (release) => (release.path ? ['אנדרואיד'] : []);

  async function home() {
    const shown = APPS.filter((app) => !app.hidden);
    open = null;
    document.title = 'האפליקציות של Levy Platform';
    const filmed = shown.find((app) => app.film);
    show(`
      <header class="hero"><div class="wrap hero-grid"><div>
        ${eyebrow('00', 'האפליקציות שלנו')}
        <h1 data-split>${words('האפליקציה שלכם,')}<br><em>${words('תמיד בגרסה האחרונה.')}</em></h1>
        <p class="lead" data-reveal>בוחרים אפליקציה, רואים מה חדש ומורידים לטלפון.</p></div>
        ${filmed ? phone(filmed) : ''}</div></header>
      <section class="apps"><div class="wrap"><ol class="index">${shown.map((app, i) => `
        <li data-reveal><a class="row" href="#${esc(app.slug)}">
          <span class="rn">${String(i + 1).padStart(2, '0')}</span>${icon(app, 76)}
          <h2>${esc(app.name)}</h2><p>${esc(app.about)}</p>
          <span class="now" id="now-${esc(app.slug)}"></span><span class="ra">${NEXT}</span></a></li>`).join('')}</ol></div></section>`);
    for (const app of shown) {
      new AppServer(app).releases().then(([latest]) => {
        const now = $(`now-${app.slug}`);
        if (now && latest) now.textContent = latest.version;
      }).catch(() => {}); // The app's own page says what went wrong.
    }
  }

  async function appPage(app) {
    const server = new AppServer(app);
    const mine = open = { app, server, latest: null };
    document.title = `${app.name} · הורדה`;
    page.innerHTML = '<p class="wrap loading">טוען את הגרסאות…</p>';
    const hero = (num, label, body) => `
      <header class="hero"><div class="wrap hero-grid"><div>
        <a class="back" href="#home">${BACK}כל האפליקציות</a>
        <div class="app-id">${icon(app, 76)}${eyebrow(num, label)}</div>
        <h1 data-split>${words(app.name)}</h1><p class="lead" data-reveal>${esc(app.about)}</p>${body}</div>
        ${phone(app)}</div></header>`;
    let releases;
    try { releases = await server.releases(); } catch (error) { releases = error.status === 404 ? [] : null; }
    if (open !== mine) return;
    const entry = (name, about, phones, notes, path) => `
          <li data-reveal><div><div class="n">${esc(name)}</div><div class="d">${about}</div>${phones.map((p) => `<span class="for">${esc(p)}</span>`).join(' ')}</div>
          <ul>${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
          ${path ? film(path, `סרטון קצר: מה חדש בגרסה ${name}`) : ''}</li>`;
    const versions = (out) => (!out.length && !app.history ? '' : `
      <section class="versions"><div class="wrap"><div class="sec-head">${eyebrow('01', 'גרסאות')}<h2 data-split>${words('מה')} <em>${words('חדש')}</em></h2></div>
        ${out.length ? `<ol class="rel">${out.map((r) => entry(r.version, day(r.date), phonesOf(r), r.notes, app.news?.[r.version])).join('')}</ol>` : ''}
        ${app.history ? `<div class="before" data-reveal><h3>הגרסאות הקודמות</h3><p>לגרסאות האלה עוד לא היה מספר, ולכן הן מסומנות בתאריך. אי אפשר להוריד אותן.</p></div>
        <ol class="rel old">${app.history.map((h) => entry(h.date.split('-').reverse().map(Number).join('.'), 'לפני גרסה 1.0.0', h.phones, h.notes, h.film)).join('')}</ol>` : ''}</div></section>`);
    if (!releases?.length) {
      return show(hero('00', app.phones, `<p class="stop" data-reveal>${releases
        ? 'עוד לא יצאה גרסה להורדה. כשתצא, היא תופיע כאן.'
        : 'הגרסאות לא נטענו. בדקו את החיבור לאינטרנט ורעננו את העמוד.'}</p>`) + versions([]));
    }
    const [latest] = releases;
    mine.latest = latest;
    show(hero(latest.version, app.phones, (isApple
      ? '<p class="stop" data-reveal>הקובץ שכאן הוא לאנדרואיד. באייפון עוד אי אפשר להתקין מהאתר.</p>'
      : `<div class="hero-actions" data-reveal><button class="btn btn-ink" id="get"><span class="ico">${DOWNLOAD}</span>הורדת גרסה ${esc(latest.version)}</button></div>`) + `
        <div class="hero-trust" data-reveal><span>קובץ לאנדרואיד</span><span class="sep"></span><span>${mb(latest.size)}</span><span class="sep"></span><span>${day(latest.date)}</span>
          ${isApple || isAndroid ? '' : '<span class="sep"></span><span>להתקנה פותחים את העמוד בטלפון</span>'}</div>
        <p id="account"></p>`) + versions(releases) + `
      <section class="story dark"><div class="wrap"><div class="sec-head">${eyebrow('02', 'התקנה')}<h2 data-split>${words('איך')} <em>${words('מתקינים')}</em></h2></div>
        <div class="story-grid"><div class="story-steps">${[
          ['מורידים', 'לוחצים על כפתור ההורדה ונכנסים עם המשתמש של האפליקציה.'],
          ['מאשרים', 'פותחים את הקובץ ומאשרים. בפעם הראשונה אנדרואיד מבקש לאשר התקנה מהדפדפן.'],
          ['ממשיכים לעבוד', 'הגרסה החדשה נפתחת עם אותו משתמש ואותם נתונים. את האפליקציה הקיימת לא מוחקים.'],
        ].map(([title, text], i) => `
          <div class="sstep${i ? '' : ' is-on'}"><span class="ssn">0${i + 1}</span><h3>${title}</h3><p>${text}</p></div>`).join('')}</div>
        <div class="story-stage" aria-hidden="true"><div class="device"><div class="iphone">
          <div class="scr is-on">${icon(app, 84)}<b>${esc(app.name)}</b><small>${mb(latest.size)} · ${day(latest.date)}</small><span class="go">הורדת גרסה ${esc(latest.version)}</span></div>
          <div class="scr ask"><div>${icon(app, 48)}<b>${esc(app.name)}</b><span>לעדכן את האפליקציה?</span><p><span>ביטול</span><span>עדכון</span></p></div></div>
          <div class="scr shot-of"><img src="${esc(app.day)}" alt="" width="590" height="1282"></div>
        </div></div></div></div></div></section>`);
    showAccount();
    $('get')?.addEventListener('click', download);
  }

  function showAccount() {
    if (!$('account')) return;
    const email = open?.server.session?.email;
    $('account').innerHTML = email ? `<bdi>${esc(email)}</bdi> <button id="out">יציאה</button>` : '';
    $('out')?.addEventListener('click', () => { open.server.signOut(); showAccount(); });
  }

  function toast(text) {
    $('toast').textContent = text;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { $('toast').textContent = ''; }, 6000);
  }

  async function download() {
    const { server, latest } = open;
    const button = $('get');
    button.disabled = true;
    try {
      location.href = await server.downloadLink(latest);
      toast('ההורדה התחילה. בסיומה פתחו את הקובץ.');
    } catch (error) {
      if (error.status === 401) { showAccount(); askLogin(); }
      else toast('ההורדה לא התחילה. בדקו את החיבור ונסו שוב.');
    } finally { button.disabled = false; }
  }

  function askLogin() {
    const { app } = open;
    $('login-title').textContent = `כניסה ל${app.name}`;
    $('login-help').textContent = 'אותם אימייל וסיסמה שאיתם נכנסים לאפליקציה.';
    $('login-error').textContent = '';
    $('login').showModal();
    animate.hold(true);
  }

  $('login').addEventListener('close', () => animate.hold(false));
  $('login-close').addEventListener('click', () => $('login').close());
  $('login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const { server } = open;
    $('login-send').disabled = true;
    $('login-error').textContent = '';
    try {
      await server.signIn($('email').value.trim(), $('password').value);
      $('password').value = '';
      $('login').close();
      showAccount();
      await download();
    } catch (error) {
      $('login-error').textContent = error.status === 400
        ? 'האימייל או הסיסמה לא נכונים.'
        : error.status === 429 ? 'יותר מדי ניסיונות. נסו שוב בעוד כמה דקות.'
        : 'הכניסה לא הצליחה. בדקו את החיבור ונסו שוב.';
    } finally { $('login-send').disabled = false; }
  });

  function route() {
    if ($('login').open) $('login').close();
    const app = APPS.find((a) => a.slug === location.hash.slice(1));
    animate.toTop();
    return app ? appPage(app) : home();
  }
  addEventListener('hashchange', route);
  route();
}
