{
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const day = (d) => new Date(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' });
  const mb = (n) => `${Math.round(n / 1e6)} מ״ב`;
  const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  const page = $('page');
  let open = null; // { app, server, latest } of the page on screen

  const icon = (app) => app.icon
    ? `<img class="icon" src="${esc(app.icon)}" alt="" width="180" height="180">`
    : `<span class="icon blank" aria-hidden="true">+</span>`;
  const colors = (app) => `--app:${esc(app.color)};--deep:${esc(app.deep)}`;

  // The app itself, filmed on an invented day. An app without a film shows no phone.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = (app) => !app.film ? '' : `
    <div class="phone"><video src="${esc(app.film)}.mp4" poster="${esc(app.film)}.jpg" width="540" height="1200"
      ${still ? 'controls preload="none"' : 'autoplay'} muted loop playsinline
      aria-label="סרטון קצר מתוך האפליקציה ${esc(app.name)}"></video></div>`;

  async function home() {
    const shown = APPS.filter((app) => !app.hidden);
    open = null;
    document.title = 'האפליקציות של Levy Platform';
    $('account').textContent = '';
    page.innerHTML = `
      <section class="intro"><h1>האפליקציה שלכם, תמיד בגרסה האחרונה.</h1>
      <p>בוחרים אפליקציה, רואים מה חדש ומורידים לטלפון.</p></section>
      <nav class="apps" aria-label="אפליקציות">${shown.map((app) => `
        <a href="#${esc(app.slug)}" style="${colors(app)}">${icon(app)}
          <span class="what"><strong>${esc(app.name)}</strong><span>${esc(app.about)}</span></span>
          <span class="now" id="now-${esc(app.slug)}"></span></a>`).join('')}</nav>`;
    for (const app of shown) {
      new AppServer(app).releases().then(([latest]) => {
        const now = $(`now-${app.slug}`);
        if (now && latest) now.innerHTML = `<b>${esc(latest.version)}</b><span>${day(latest.date)}</span>`;
      }).catch(() => {}); // The app's own page says what went wrong.
    }
  }

  async function appPage(app) {
    const server = new AppServer(app);
    const mine = open = { app, server, latest: null };
    document.title = `${app.name} · הורדה`;
    showAccount();
    page.innerHTML = `<section class="hero" style="${colors(app)}"><div class="in"><div class="words">${icon(app)}<h1>${esc(app.name)}</h1><p>טוען את הגרסאות…</p></div></div></section>`;
    let releases;
    try { releases = await server.releases(); } catch { releases = null; }
    if (open !== mine) return;
    if (!releases?.length) {
      page.querySelector('.words p').textContent = releases
        ? 'עוד לא יצאה גרסה להורדה.'
        : 'הגרסאות לא נטענו. בדקו את החיבור לאינטרנט ורעננו את העמוד.';
      return;
    }
    const [latest] = releases;
    mine.latest = latest;
    page.innerHTML = `
      <section class="hero" style="${colors(app)}"><div class="in">
        <div class="words">${icon(app)}<h1>${esc(app.name)}</h1><p>${esc(app.about)}</p>
          ${isApple
            ? '<p class="stop">ההורדה היא לטלפוני אנדרואיד בלבד. באייפון אי אפשר להתקין מכאן.</p>'
            : `<button class="btn light" id="get">הורדת גרסה ${esc(latest.version)}</button>
               <p class="small">לאנדרואיד · ${mb(latest.size)} · ${day(latest.date)}${isAndroid ? '' : '<br>פתחו את העמוד בטלפון כדי להתקין.'}</p>`}
        </div>${phone(app)}</div></section>
      <section class="versions"><h2>מה חדש</h2><ol>${releases.map((r, i) => `
        <li${i ? '' : ' class="latest"'} style="${colors(app)}"><div class="ver"><b>${esc(r.version)}</b><span>${day(r.date)}</span>${i ? '' : '<em>הגרסה האחרונה</em>'}</div>
        <ul>${r.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></li>`).join('')}</ol></section>
      <section class="how"><div class="in"><h2>איך מתקינים</h2><ol>
        <li><b>מורידים</b>לוחצים על כפתור ההורדה ונכנסים עם המשתמש של האפליקציה.</li>
        <li><b>מאשרים</b>פותחים את הקובץ. בפעם הראשונה אנדרואיד מבקש לאשר התקנה מהדפדפן.</li>
        <li><b>מעדכנים</b>לוחצים «עדכון». לא מוחקים את האפליקציה הקיימת, והנתונים נשארים.</li>
      </ol></div></section>`;
    $('get')?.addEventListener('click', download);
  }

  function showAccount() {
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
  }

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
    scrollTo(0, 0);
    return app ? appPage(app) : home();
  }
  addEventListener('hashchange', route);
  route();
}
