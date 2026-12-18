/* Núcleo de la demo: estado, navegación, perfiles, utilidades. */
window.X = (function () {
  const KEY = 'sige-exb-demo-v1';
  const clone = o => JSON.parse(JSON.stringify(o));
  const X = { db: null, S: { user: null, sel: {}, tab: {}, f: {}, guide: false, app: null }, V: {}, A: {}, CH: {}, F: {} };

  X.load = function () {
    try { const d = localStorage.getItem(KEY); X.db = d ? JSON.parse(d) : clone(SEED); } catch (e) { X.db = clone(SEED); }
    try { const s = localStorage.getItem(KEY + '-s'); if (s) Object.assign(X.S, JSON.parse(s)); } catch (e) {}
    X.S.guide = false;
  };
  X.save = function () {
    try { localStorage.setItem(KEY, JSON.stringify(X.db)); localStorage.setItem(KEY + '-s', JSON.stringify({ user: X.S.user, sel: X.S.sel, tab: X.S.tab })); } catch (e) {}
  };
  X.reset = function () { X.db = clone(SEED); X.S.sel = {}; X.S.tab = {}; X.S.app = null; X.save(); };

  /* preferencias: tema claro/oscuro y pantalla de carga */
  const PK = 'sige-exb-prefs';
  X.P = (() => { try { return JSON.parse(localStorage.getItem(PK) || '{}'); } catch (e) { return {}; } })();
  if (X.P.loader == null) X.P.loader = true;
  X.savePrefs = () => { try { localStorage.setItem(PK, JSON.stringify(X.P)); } catch (e) {} };
  X.theme = () => document.documentElement.dataset.theme || 'light';
  X.setTheme = t => { X.P.theme = t; document.documentElement.dataset.theme = t; X.savePrefs(); };
  X.themeBtn = () => '<button class="ibtn" data-act="toggleTheme" aria-label="' + (X.theme() === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro') + '" title="' + (X.theme() === 'dark' ? 'Modo claro' : 'Modo oscuro') + '">' + X.ic(X.theme() === 'dark' ? 'sun' : 'moon') + '</button>';
  X.loader = (on, txt) => { const l = document.getElementById('loader'); if (!l) return; if (txt) l.querySelector('.ls').textContent = txt; l.classList.toggle('on', on); };

  /* iconos (Heroicons outline, MIT) */
  const IC = {
    home: 'm2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25',
    megaphone: 'M10.34 15.84c-.688-.06-1.386-.09-2.09-.09H7.5a4.5 4.5 0 1 1 0-9h.75c.704 0 1.402-.03 2.09-.09m0 9.18c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.845 20.845 0 0 1-1.44-4.282m3.102.069a18.03 18.03 0 0 1-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 0 1 8.835 2.535M10.34 6.66a23.847 23.847 0 0 0 8.835-2.535m0 0A23.74 23.74 0 0 0 18.795 3m.38 1.125a23.91 23.91 0 0 1 1.014 5.395m-1.014 8.855c-.118.38-.245.754-.38 1.125m.38-1.125a23.91 23.91 0 0 0 1.014-5.395m0-3.46c.495.413.811 1.035.811 1.73 0 .695-.316 1.317-.811 1.73m0-3.46a24.347 24.347 0 0 1 0 3.46',
    funnel: 'M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z',
    users: 'M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z',
    pin: 'M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z',
    id: 'M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Zm6-10.125a1.875 1.875 0 1 1-3.75 0 1.875 1.875 0 0 1 3.75 0Zm1.294 6.336a6.721 6.721 0 0 1-3.17.789 6.721 6.721 0 0 1-3.168-.789 3.376 3.376 0 0 1 6.338 0Z',
    cap: 'M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5',
    desktop: 'M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25',
    badge: 'M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z',
    doc: 'M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z',
    clip: 'M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z',
    phone: 'M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3',
    listb: 'M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z',
    school: 'M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75Z',
    brief: 'M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0M12 12.75h.008v.008H12v-.008Z',
    cal: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5',
    chart: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z',
    key: 'M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1 1 21.75 8.25Z',
    link: 'M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244',
    mail: 'M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75',
    clock: 'M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    shield: 'M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z',
    pencil: 'm16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10',
    search: 'm21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z',
    bell: 'M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0',
    x: 'M6 18 18 6M6 6l12 12', check: 'm4.5 12.75 6 6 9-13.5', down: 'm19.5 8.25-7.5 7.5-7.5-7.5', right: 'm8.25 4.5 7.5 7.5-7.5 7.5', left: 'M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18',
    bars: 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5', logout: 'M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9',
    info: 'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z',
    okc: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    warn: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
    help: 'M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z',
    plus: 'M12 4.5v15m7.5-7.5h-15', dl: 'M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3',
    sync: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99',
    sun: 'M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z',
    moon: 'M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z',
    chat: 'M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 0 1-.825-.242m9.345-8.334a2.126 2.126 0 0 0-.476-.095 48.64 48.64 0 0 0-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0 0 11.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155',
    play: 'M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z',
    up: 'M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941'
  };
  X.ic = (n, c) => '<svg class="ic' + (c ? ' ' + c : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (IC[n] || IC.doc) + '"/></svg>';

  /* utilidades */
  X.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  X.fd = d => { if (!d || !/^\d{4}-\d\d-\d\d$/.test(d)) return X.esc(d || '—'); const [y, m, dd] = d.split('-'); return dd + '/' + m + '/' + y; };
  X.now = () => { const d = new Date(); return 'hoy ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  X.today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  X.ini = n => String(n).split(' ').map(w => w[0]).slice(0, 2).join('');
  const CH = { 'Aprobado': 'ok', 'Válido': 'ok', 'Sincronizada': 'ok', 'Activo': 'ok', 'Cumplido': 'ok', 'Firmada': 'ok', 'Finalizada': 'ok', 'Asignada': 'ok', 'Seleccionado': 'ok', 'OK': 'ok', 'Al día': 'ok', 'Conectado': 'ok', 'Presente': 'ok', 'Abierta': 'in', 'En revisión': 'in', 'En curso': 'in', 'Cerrada': 'ne', 'Planificada': 'ne', 'Borrador': 'ne', 'Libre': 'ne', 'Reprogramada': 'ne', 'Inactivo': 'ne', 'Observado': 'wa', 'Pendiente de envío': 'wa', 'Atrasado': 'wa', 'Contrato por vencer': 'wa', 'Aviso': 'wa', 'Pendiente': 'wa', 'Rechazado': 'er', 'Anulado': 'er', 'Con alerta': 'er', 'No realizada': 'er', 'Reprobado': 'er', 'Ausente': 'er' };
  X.chip = (t, k) => '<span class="chip c-' + (k || CH[t] || (String(t).startsWith('Error') ? 'er' : 'ne')) + '">' + X.esc(t) + '</span>';
  X.bar = (p, lbl) => '<div class="barw"><div class="bar"><div style="width:' + Math.max(0, Math.min(100, p)) + '%"></div></div><span class="small b">' + (lbl != null ? lbl : p + ' %') + '</span></div>';
  X.p = id => X.db.participantes.find(p => p.id === id) || { nombre: '—' };
  X.tbl = (heads, rows, opt) => {
    opt = opt || {};
    if (!rows.length) return '<div class="card empty">' + (opt.empty || 'No hay registros con estos filtros.') + '</div>';
    return '<div class="tbl scroll"><table class="stack"><thead><tr>' + heads.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map((r, i) => '<tr' + (opt.go ? ' class="click" tabindex="0" data-go="' + opt.go + '" data-sel="' + X.esc(opt.ids[i]) + '"' : '') + '>' + r.map((c, j) => '<td data-l="' + X.esc(String(heads[j]).replace(/<[^>]*>/g, '')) + '">' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  };
  X.kpi = (l, v, s) => '<div class="card kpi"><div class="l">' + l + '</div><div class="v">' + v + '</div>' + (s ? '<div class="s">' + s + '</div>' : '') + '</div>';
  X.back = () => '';
  X.noteI = t => '<div class="note">' + X.ic('info') + '<div>' + t + '</div></div>';
  X.opts = (arr, sel) => arr.map(o => { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + X.esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + X.esc(l) + '</option>'; }).join('');
  X.log = a => { X.db.bitacora.unshift({ f: X.now(), u: X.S.user ? X.S.user.nombre : 'Público', a }); };

  /* toasts */
  X.toast = function (msg) {
    const box = document.getElementById('toasts'), t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.innerHTML = X.ic('okc', 'lg') + '<div style="padding-top:2px"><div class="b" style="font-weight:600">Listo</div><div class="mut msg"></div></div>'; t.querySelector('.msg').textContent = msg; box.appendChild(t); while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => t.remove(), 4200);
  };

  /* modal */
  X.modal = function (html, wide) {
    document.getElementById('ov-root').innerHTML = '<div class="ov" data-act="ovClose"><div class="modal' + (wide ? ' wide' : '') + '" role="dialog" aria-modal="true">' + html + '</div></div>';
    const f = document.querySelector('.modal input,.modal select,.modal textarea,.modal button'); if (f) f.focus();
  };
  X.close = () => { document.getElementById('ov-root').innerHTML = ''; clearInterval(X._pi); };
  X.mhead = (t, sub, icon) => '<div class="row between" style="align-items:flex-start;flex-wrap:nowrap"><div class="mh">' + (icon !== false ? '<div class="mi">' + X.ic(icon || 'doc') + '</div>' : '') + '<div><h2>' + t + '</h2>' + (sub ? '<p class="small mut">' + sub + '</p>' : '') + '</div></div><button class="ibtn" data-act="close" aria-label="Cerrar">' + X.ic('x') + '</button></div>';

  /* progreso simulado */
  X.progress = function (title, steps, done) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let i = 0;
    const draw = () => {
      const pct = Math.round(i / steps.length * 100);
      X.modal('<div class="mh"><div class="mi">' + X.ic('sync') + '</div><div><h2>' + title + '</h2><p class="small mut">' + pct + ' % completado</p></div></div><div class="prog"><div style="width:' + pct + '%"></div></div><div class="plist">' +
        steps.map((s, j) => '<div class="' + (j < i ? 'd' : j === i ? 'c' : '') + '">' + (j < i ? X.ic('okc') : j === i ? '<span class="spin"></span>' : '<span class="ring"></span>') + '<span>' + s + '</span></div>').join('') + '</div>');
    };
    draw();
    clearInterval(X._pi);
    X._pi = setInterval(() => { i++; if (i > steps.length) { clearInterval(X._pi); X.close(); done(); X.save(); X.render(); return; } draw(); }, reduce ? 150 : 650);
  };

  /* perfiles y menú */
  X.ROLES = {
    admin: { nombre: 'Soporte SIGE', rol: 'Administrador del sistema', desc: 'Ve todos los módulos y la configuración', keys: '*' },
    seleccion: { nombre: 'Ricardo Salinas', rol: 'Equipo de Selección', desc: 'Convocatorias, paradas, entrevistas y plazas', keys: 'inicio convocatorias embudo postulantes plazas postulante participantes participante' },
    formacion: { nombre: 'Lucía Mendoza', rol: 'Coordinación de Formación', desc: 'Diplomados, aulas Moodle, actas y certificados', keys: 'inicio participantes participante rutas ediciones edicion certificados plantillas impacto' },
    programas: { nombre: 'Teresa Gamarra', rol: 'Equipo de Programas', desc: 'Acompañamiento, escuelas, proyectos y alumni', keys: 'inicio participantes participante visitas visita rubricas escuelas aula proyectos proyecto alumni eventos impacto' },
    coach: { nombre: 'Daniel Rojas', rol: 'Coach', desc: 'Sus visitas, la app móvil y sus participantes', keys: 'inicio visitas visita appcoach participantes participante escuelas aula' },
    direccion: { nombre: 'Alejandra Ríos', rol: 'Dirección', desc: 'Tablero de impacto, reportes y consultas', keys: 'inicio impacto reportes participantes participante proyectos proyecto embudo ediciones edicion' },
    participante: { nombre: 'María Quispe', rol: 'Participante PLEC', desc: 'Su avance, cursos, aula y certificados', keys: 'p-inicio p-cursos p-aula p-certificados p-perfil', pid: 'A1' }
  };
  X.MENU = [
    ['', [['inicio', 'home', 'Inicio']]],
    ['Reclutamiento', [['convocatorias', 'megaphone', 'Convocatorias'], ['embudo', 'funnel', 'Embudo de selección'], ['postulantes', 'users', 'Postulantes'], ['plazas', 'pin', 'Plazas']]],
    ['Participantes', [['participantes', 'id', 'Participantes PLEC']]],
    ['Formación', [['rutas', 'cap', 'Diplomados y rutas'], ['ediciones', 'desktop', 'Aulas en Moodle'], ['certificados', 'badge', 'Certificados'], ['plantillas', 'pencil', 'Plantilla de certificado']]],
    ['Acompañamiento', [['visitas', 'clip', 'Visitas'], ['appcoach', 'phone', 'App del coach'], ['rubricas', 'listb', 'Rúbrica de observación']]],
    ['Escuelas', [['escuelas', 'school', 'Escuelas y aulas']]],
    ['Proyectos', [['proyectos', 'brief', 'Proyectos y alianzas']]],
    ['Alumni', [['alumni', 'users', 'Directorio alumni'], ['eventos', 'cal', 'Eventos']]],
    ['Impacto', [['impacto', 'chart', 'Tablero de impacto'], ['reportes', 'doc', 'Reportes']]],
    ['Administración', [['usuarios', 'key', 'Usuarios y roles'], ['integraciones', 'link', 'Integraciones'], ['notificaciones', 'mail', 'Correos automáticos'], ['bitacora', 'clock', 'Bitácora']]],
    ['Mi espacio', [['p-inicio', 'home', 'Mi avance'], ['p-cursos', 'cap', 'Mis cursos'], ['p-aula', 'school', 'Mi aula'], ['p-certificados', 'badge', 'Mis certificados'], ['p-perfil', 'id', 'Mi perfil']]]
  ];
  X.can = k => { const u = X.S.user; if (!u) return false; const r = X.ROLES[u.key]; if (r.keys === '*') return !k.startsWith('p-'); return r.keys.split(' ').includes(k); };
  X.TITLES = {};
  X.SEC = {};
  X.MENU.forEach(s => s[1].forEach(m => { X.TITLES[m[0]] = m[2]; X.SEC[m[0]] = s[0]; }));
  Object.assign(X.TITLES, { moodle: 'Aula virtual', 'moodle-curso': 'Aula virtual', 'moodle-act': 'Aula virtual', postulante: 'Ficha del postulante', participante: 'Ficha 360 del participante', edicion: 'Aula y acta', visita: 'Detalle de la visita', aula: 'Aula del participante', proyecto: 'Proyecto' });
  X.PUBLIC = ['login', 'postular', 'verificar'];

  X.route = () => (location.hash || '').replace('#', '') || '';
  X.go = r => { if (location.hash === '#' + r) X.render(); else location.hash = r; };
  X.login = key => { const r = X.ROLES[key]; X.S.user = { key, nombre: r.nombre, rol: r.rol, pid: r.pid || null }; X.save(); X.go(key === 'participante' ? 'p-inicio' : 'inicio'); };
  X.logout = () => { X.S.user = null; X.save(); X.go('login'); };

  /* render principal */
  X.render = function () {
    let r = X.route();
    const root = document.getElementById('app');
    if (X.PUBLIC.includes(r)) { root.innerHTML = X.V[r](); after(); return; }
    if (!X.S.user) { r = 'login'; root.innerHTML = X.V.login(); after(); return; }
    const home = X.S.user.key === 'participante' ? 'p-inicio' : 'inicio';
    if (r.startsWith('moodle') && X.V[r]) { let h; try { h = X.V[r](); } catch (e) { console.error(e); h = '<p style="padding:24px">No se pudo abrir el aula. <a href="#' + home + '">Volver</a></p>'; } root.innerHTML = h; after(); return; }
    if (!r || !X.V[r] || !X.can(r)) r = home;
    let body;
    try { body = X.V[r](); } catch (e) { console.error(e); body = '<div class="card">No se pudo mostrar esta pantalla. <button class="btn sm" data-go="' + home + '">Volver al inicio</button></div>'; }
    const parent = { postulante: 'postulantes', participante: 'participantes', edicion: 'ediciones', visita: 'visitas', aula: 'escuelas', proyecto: 'proyectos' }[r];
    const sec = X.SEC[parent || r] || '', crumbs = '<nav class="crumbs" aria-label="Ruta">' + (sec ? '<span>' + sec + '</span>' + X.ic('right') : '') + (parent ? '<a href="#' + parent + '" style="color:inherit;font-weight:500">' + X.TITLES[parent] + '</a>' + X.ic('right') : '') + '<span>' + X.esc(X.TITLES[r]) + '</span></nav>';
    root.innerHTML = '<div class="app">' + side(r) + '<div class="scrim" data-act="menu"></div><div class="main">' + top(r) +
      '<main class="content"><div class="phead"><div>' + (r === 'inicio' || r === 'p-inicio' ? '' : crumbs) + '<h1>' + X.esc(X.TITLES[r] || 'Inicio') + '</h1></div></div>' + body + '</main></div></div>' + (X.S.guide ? guide() : '') +
      '<div class="demo-pill">Demo con datos ficticios<button data-act="resetDemo">Reiniciar</button></div>';
    after();
  };
  function after() { const r = X.route(); if (r !== X._last) { window.scrollTo(0, 0); X._last = r; } }

  function side(cur) {
    const curMenu = { postulante: 'postulantes', participante: 'participantes', edicion: 'ediciones', visita: 'visitas', aula: 'escuelas', proyecto: 'proyectos' }[cur] || cur;
    let h = '<nav class="side" id="side" aria-label="Menú principal"><div class="logo"><img src="img/logo.png" alt="Enseña por Bolivia"></div>';
    X.MENU.forEach(([sec, items]) => {
      const vis = items.filter(m => X.can(m[0])); if (!vis.length) return;
      h += (sec ? '<div class="sec">' + sec + '</div>' : '') + vis.map(m => '<a href="#' + m[0] + '" class="' + (m[0] === curMenu ? 'on' : '') + '"' + (m[0] === curMenu ? ' aria-current="page"' : '') + '>' + X.ic(m[1]) + m[2] + '</a>').join('');
    });
    h += '<div class="foot"><a href="#verificar">' + X.ic('shield') + 'Verificar certificado</a><a href="#postular">' + X.ic('pencil') + 'Formulario de postulación</a></div></nav>';
    return h;
  }
  X.alerts = () => (X.V.alertas ? X.V.alertas() : []);
  function top(cur) {
    const u = X.S.user, n = X.alerts().length;
    return '<header class="top"><button class="ibtn menu-btn" data-act="menu" aria-label="Abrir menú">' + X.ic('bars', 'lg') + '</button>' +
      '<form class="search" data-form="gsearch" role="search">' + X.ic('search') + '<input name="q" placeholder="Buscar participantes, postulantes o certificados" aria-label="Buscar" value="' + X.esc(X.S.gq || '') + '"></form>' +
      '<div class="row" style="gap:6px;margin-left:auto;flex-wrap:nowrap">' + X.themeBtn() + '<button class="ibtn" data-act="guide" aria-label="Guía de la demo" title="Guía de la demo">' + X.ic('help') + '</button>' +
      '<details class="dd"><summary class="ibtn" aria-label="Notificaciones">' + X.ic('bell') + (n ? '<span class="dot"></span>' : '') + '</summary><div class="dd-menu" style="width:360px"><div class="h">Notificaciones</div>' +
      (n ? X.alerts().slice(0, 6).map(a => '<a href="#' + a[2] + '" data-go="' + a[2] + '"' + (a[3] ? ' data-sel="' + a[3] + '"' : '') + '>' + X.ic(a[0] === 'er' || a[0] === 'wa' ? 'warn' : 'info', 'sm') + '<span>' + X.esc(a[1]) + '</span></a>').join('') : '<div class="h">No hay notificaciones.</div>') + '</div></details>' +
      '<span class="sep"></span><details class="dd"><summary><span class="av">' + X.ini(u.nombre) + '</span><span class="who-name small" style="line-height:1.3"><b style="font-weight:600">' + X.esc(u.nombre) + '</b><br><span class="mut">' + X.esc(u.rol) + '</span></span>' + X.ic('down', 'sm') + '</summary>' +
      '<div class="dd-menu"><div class="h">Cambiar de perfil (demo)</div>' + Object.keys(X.ROLES).map(k => '<button data-act="login" data-k="' + k + '" class="' + (k === u.key ? 'cur' : '') + '">' + (k === u.key ? X.ic('check', 'sm') : '<span style="width:16px"></span>') + X.ROLES[k].rol + '</button>').join('') +
      '<hr><div class="h">Apariencia</div><div style="padding:2px 14px 8px"><div class="tswitch" role="group" aria-label="Tema"><button data-act="setTheme" data-t="light" class="' + (X.theme() === 'light' ? 'on' : '') + '" aria-pressed="' + (X.theme() === 'light') + '">' + X.ic('sun', 'sm') + 'Claro</button><button data-act="setTheme" data-t="dark" class="' + (X.theme() === 'dark' ? 'on' : '') + '" aria-pressed="' + (X.theme() === 'dark') + '">' + X.ic('moon', 'sm') + 'Oscuro</button></div></div>' +
      '<button data-act="toggleLoader">' + X.ic(X.P.loader ? 'check' : 'x', 'sm') + 'Pantalla de carga al navegar</button>' +
      '<hr><button data-act="resetDemo">' + X.ic('sync', 'sm') + 'Reiniciar datos de la demo</button><button data-act="logout">' + X.ic('logout', 'sm') + 'Cerrar sesión</button></div></details></div></header>';
  }
  X.SCEN = [
    ['seleccion', 'embudo', 'Selección de postulantes', ['Abre el embudo y pulsa una tarjeta de la parada 8.', 'En la ficha, pulsa “Asignar plaza” y elige una escuela.', 'El sistema crea la ficha del participante: ábrela con “Ver ficha 360”.']],
    ['formacion', 'ediciones', 'Diplomado en Moodle, acta y certificados', ['Abre el aula DLP-M2-2026 y pulsa “Sincronizar notas”.', 'En la pestaña Acta, pulsa “Cerrar y firmar acta” e ingresa cualquier PIN.', 'En Certificados, pulsa “Emitir certificados” y abre uno.', 'Prueba “Abrir nueva edición” para crear un aula en Moodle.']],
    ['coach', 'appcoach', 'Visita de acompañamiento sin señal', ['En la app, abre una visita planificada e iníciala.', 'Califica la rúbrica, agrega fotos y cierra la visita.', 'Queda “Pendiente de envío”: activa la señal y sincroniza.', 'Mira la visita en “Visitas” del menú.']],
    ['participante', 'p-aula', 'El participante registra su aula', ['Escribe notas del 3.er trimestre: las alertas cambian solas.', 'Ve a “Mis cursos” y pulsa “Ir al aula virtual”.', 'En “Mis certificados”, abre y verifica un certificado.']],
    ['direccion', 'impacto', 'Tablero de impacto e informes', ['Filtra el tablero por departamento.', 'En Reportes, genera el informe a aliados.']],
    [null, 'postular', 'Postular y verificar (público)', ['Llena el formulario de postulación de 4 pasos.', 'Luego entra como Equipo de Selección: el postulante aparece en la parada 1.', 'En “Verificar certificado” prueba EXB-2026-0100.']]
  ];
  function guide() {
    return '<aside class="guide" aria-label="Guía de la demo"><div class="gh"><div><h2>Guía de la demo</h2><p>Recorridos sugeridos. “Empezar” cambia al perfil indicado y abre la pantalla.</p></div><button class="ibtn" data-act="guide" aria-label="Cerrar guía">' + X.ic('x') + '</button></div><div class="gb">' +
      X.SCEN.map((s, i) => '<div class="sc"><h3>' + s[2] + '</h3><ol>' + s[3].map(x => '<li>' + x + '</li>').join('') + '</ol><button class="btn sm p" data-act="scen" data-i="' + i + '">Empezar</button></div>').join('') + '</div></aside>';
  }

  /* acciones comunes */
  Object.assign(X.A, {
    close: () => X.close(), ovClose: (d, el, ev) => { if (ev.target === el) X.close(); },
    menu: () => document.getElementById('side').classList.toggle('open'),
    guide: () => { X.S.guide = !X.S.guide; X.render(); },
    logout: () => X.logout(), login: d => X.login(d.k),
    resetDemo: () => X.modal(X.mhead('Reiniciar la demo', 'Se borran los cambios que hiciste y vuelven los datos iniciales.') + '<div class="row"><button class="btn er" data-act="resetOk">Reiniciar</button><button class="btn" data-act="close">Cancelar</button></div>'),
    resetOk: () => { X.reset(); X.close(); X.toast('Demo reiniciada con los datos iniciales.'); X.render(); },
    scen: d => { const s = X.SCEN[+d.i]; X.S.guide = true; if (s[0]) { const r = X.ROLES[s[0]]; X.S.user = { key: s[0], nombre: r.nombre, rol: r.rol, pid: r.pid || null }; X.save(); } X.go(s[1]); },
    tab: d => { X.S.tab[d.k] = d.v; X.save(); X.render(); },
    toggleTheme: () => { X.setTheme(X.theme() === 'dark' ? 'light' : 'dark'); X.render(); },
    setTheme: d => { X.setTheme(d.t); X.render(); },
    toggleLoader: () => { X.P.loader = !X.P.loader; X.savePrefs(); X.render(); X.toast(X.P.loader ? 'Pantalla de carga activada.' : 'Pantalla de carga desactivada.'); }
  });
  X.CH.switchRole = v => X.login(v);
  X.F.gsearch = d => {
    const q = (d.q || '').trim(); X.S.gq = q; if (!q) return;
    if (/^EXB-/i.test(q)) { X.S.f.qc = q; X.go(X.can('certificados') ? 'certificados' : 'verificar'); if (!X.can('certificados')) X.S.vcode = q; return; }
    const ql = q.toLowerCase();
    if (X.can('participantes') && X.db.participantes.some(p => p.nombre.toLowerCase().includes(ql))) { X.S.f.qa = q; X.go('participantes'); return; }
    if (X.can('postulantes')) { X.S.f.qp = q; X.go('postulantes'); return; }
    if (X.can('participantes')) { X.S.f.qa = q; X.go('participantes'); return; }
    X.toast('Tu perfil no tiene búsqueda en esos registros.');
  };
  X.CH.filter = (v, d) => { X.S.f[d.k] = v; X.render(); const e = document.getElementById(d.focus || ''); if (e) { e.focus(); if (e.setSelectionRange) e.setSelectionRange(e.value.length, e.value.length); } };

  /* eventos delegados */
  X.boot = function () {
    X.load();
    document.addEventListener('click', ev => {
      document.querySelectorAll('details.dd[open]').forEach(d => { if (!d.contains(ev.target) || ev.target.closest('.dd-menu')) d.removeAttribute('open'); });
      const g = ev.target.closest('[data-go]'); if (g) { ev.preventDefault(); X.close(); const d = g.dataset; if (d.sel) X.S.sel[d.sk || d.go] = d.sel; if (d.tabk) X.S.tab[d.tabk] = d.tabv; X.save(); X.go(d.go); return; }
      const a = ev.target.closest('[data-act]'); if (!a) return;
      const fn = X.A[a.dataset.act]; if (fn) { if (a.tagName === 'A') ev.preventDefault(); fn(a.dataset, a, ev); }
    });
    document.addEventListener('keydown', ev => {
      if (ev.key === 'Escape' && document.querySelector('.ov')) X.close();
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('tr.click')) { ev.preventDefault(); ev.target.click(); }
    });
    document.addEventListener('change', ev => { const c = ev.target.closest('[data-ch]'); if (c && X.CH[c.dataset.ch]) X.CH[c.dataset.ch](c.type === 'checkbox' ? c.checked : c.value, c.dataset, c); });
    document.addEventListener('input', ev => { const c = ev.target.closest('[data-in]'); if (c && X.CH[c.dataset.in]) X.CH[c.dataset.in](c.value, c.dataset, c); });
    document.addEventListener('submit', ev => { const f = ev.target.closest('form[data-form]'); if (!f) return; ev.preventDefault(); const fn = X.F[f.dataset.form]; if (fn) fn(Object.fromEntries(new FormData(f).entries()), f); });
    addEventListener('hashchange', () => {
      X.close();
      if (!X.P.loader) { X.render(); return; }
      X.loader(true, 'Cargando ' + (X.TITLES[X.route()] || 'SIGE-ExB').toLowerCase() + '…');
      clearTimeout(X._lt); X._lt = setTimeout(() => { X.render(); X.loader(false); }, 420);
    });
    X.render();
    setTimeout(() => X.loader(false), X.P.loader ? 900 : 0);
  };
  return X;
})();
