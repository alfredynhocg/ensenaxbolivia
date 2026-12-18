/* Inicio: tablero general del sistema */
(function () {
  const { esc, chip, fd } = X;
  const db = () => X.db;
  const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const avg = l => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : 0);
  const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  const tile = (l, v, d, sub, ic) => '<div class="card kpi dk"><div class="row between" style="flex-wrap:nowrap"><span class="l">' + l + '</span><span class="dki">' + X.ic(ic) + '</span></div><div class="v">' + v + '</div><div class="s">' +
    (d != null ? '<span class="delta ' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '▲' : '▼') + ' ' + Math.abs(d) + '</span> ' : '') + sub + '</div></div>';
  const head = (t, sub, act) => '<div class="row between" style="align-items:flex-start;flex-wrap:nowrap"><div><h2>' + t + '</h2>' + (sub ? '<p class="small mut" style="margin-top:2px">' + sub + '</p>' : '') + '</div>' + (act || '') + '</div>';
  const link = (go, t) => '<a href="#' + go + '" class="small" style="white-space:nowrap">' + t + '</a>';
  const legend = items => '<div class="lg">' + items.map(i => '<span><i style="background:' + i[1] + '"></i>' + i[0] + '</span>').join('') + '</div>';

  X.V.inicio = () => {
    const u = X.S.user, D = db(), dep = X.S.f.dDep || '';
    let ps = D.participantes.filter(p => !dep || p.depto === dep);
    if (u.key === 'coach') ps = ps.filter(p => p.coach === u.nombre);
    const ids = ps.map(p => p.id), aulas = D.aulas.filter(a => ids.includes(a.pid)), vs = D.visitas.filter(v => ids.includes(v.pid));
    const post = D.postulantes.filter(p => p.conv === 'c27' && (!dep || p.depto === dep));
    const est = aulas.reduce((s, a) => s + a.est.length, 0);
    const allE = []; aulas.forEach(a => a.est.forEach(e => allE.push(e)));
    const diag = Math.round(avg(allE.map(e => e.d))), act = Math.round(avg(allE.map(X.prom)));
    const hechas = vs.filter(v => v.estado === 'Sincronizada').length, prog = vs.filter(v => !['Planificada', 'En curso'].includes(v.estado)).length;
    const certs = D.certificados.filter(c => ids.includes(c.pid) && c.estado === 'Válido').length;
    const riesgo = allE.filter(e => X.prom(e) < 51).length;
    const hoy = new Date(), fecha = hoy.toLocaleDateString('es-BO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    /* visitas por mes */
    const meses = ['2026-09', '2026-10', '2026-11', '2026-12'], vm = meses.map(m => { const l = vs.filter(v => v.fecha.startsWith(m)); return { m, prog: l.length, ok: l.filter(v => v.estado === 'Sincronizada').length }; });
    const vmax = Math.max(1, ...vm.map(x => x.prog));
    const visitasChart = '<div class="gbars">' + vm.map(x => '<div class="gb"><div class="gbp"><div class="gbar ref" style="height:' + pct(x.prog, vmax) + '%" data-tip="' + MES[+x.m.slice(5) - 1] + ': ' + x.prog + ' programadas"><b>' + x.prog + '</b></div><div class="gbar" style="height:' + pct(x.ok, vmax) + '%" data-tip="' + MES[+x.m.slice(5) - 1] + ': ' + x.ok + ' realizadas"><b>' + x.ok + '</b></div></div><span>' + MES[+x.m.slice(5) - 1] + '</span></div>').join('') + '</div>';

    /* estado de participantes */
    const st = [['Activo', 'ok', 'okc'], ['Con alerta', 'er', 'warn'], ['Contrato por vencer', 'wa', 'clock']].map(s => ({ n: s[0], k: s[1], ic: s[2], c: ps.filter(p => p.estado === s[0]).length }));
    const stBar = '<div class="sbar">' + st.filter(s => s.c).map(s => '<div class="s-' + s.k + '" style="flex:' + s.c + '" data-tip="' + s.n + ': ' + s.c + '"></div>').join('') + '</div>';
    const stList = '<div class="list">' + st.map(s => '<div><span style="color:var(--' + s.k + ');display:flex">' + X.ic(s.ic) + '</span><span style="flex:1">' + s.n + '</span><b style="color:var(--ink)">' + s.c + '</b><span class="small mut" style="width:42px;text-align:right">' + pct(s.c, ps.length) + ' %</span></div>').join('') + '</div>';

    /* embudo */
    const reach = D.paradas.map((n, i) => post.filter(p => p.parada >= i + 1 && p.estado !== 'Rechazado').length), r0 = reach[0] || 1;
    const embudo = D.paradas.map((n, i) => '<div class="frow" data-tip="' + (i + 1) + '. ' + n + ': ' + reach[i] + ' postulantes"><span class="fl">' + (i + 1) + '. ' + n + '</span><div class="ft"><div style="width:' + pct(reach[i], r0) + '%"></div></div><b>' + reach[i] + '</b></div>').join('');

    /* aprendizaje por departamento */
    const deps = ['La Paz', 'Santa Cruz', 'Oruro'].filter(d => !dep || d === dep).map(d => { const l = []; D.aulas.filter(a => a.depto === d && ids.includes(a.pid)).forEach(a => a.est.forEach(e => l.push(e))); return { d, a: Math.round(avg(l.map(e => e.d))), b: Math.round(avg(l.map(X.prom))), n: l.length }; }).filter(x => x.n);
    const apr = deps.map(x => '<div class="arow"><div class="row between small"><b style="color:var(--ink)">' + x.d + '</b><span class="delta up">+' + (x.b - x.a) + ' pts</span></div><div class="abar"><div class="ref" style="width:' + x.a + '%" data-tip="Diagnóstico: ' + x.a + '"></div><span>' + x.a + '</span></div><div class="abar"><div style="width:' + x.b + '%" data-tip="Promedio actual: ' + x.b + '"></div><span>' + x.b + '</span></div></div>').join('');

    /* aulas en Moodle */
    const eds = D.ediciones.filter(e => e.estado === 'En curso');
    const moodle = eds.map(e => { const ms = e.mat.filter(m => ids.includes(m.pid)), r = ms.filter(m => m.nota < 51).length; return '<a class="mrow" href="#edicion" data-go="edicion" data-sel="' + e.id + '"><div class="row between" style="flex-wrap:nowrap"><b style="color:var(--ink)">' + esc(e.codigo) + '</b>' + (r ? chip(r + ' en riesgo', 'wa') : chip('Sin riesgo', 'ok')) + '</div><div class="small mut">' + esc(e.modulo) + '</div>' + X.bar(Math.round(avg(ms.map(m => m.avance)))) + '<div class="row between small mut"><span>Nota media ' + Math.round(avg(ms.map(m => m.nota))) + ' · ' + ms.length + ' participantes</span><span>Sync ' + esc(e.sync) + '</span></div></a>'; }).join('');

    /* integraciones */
    const integ = [['Moodle', 'Sincronizado ' + (eds[0] ? eds[0].sync : 'hoy')], ['Google', 'Inicio de sesión activo'], ['Firma digital', 'Vigente hasta 06/2028'], ['Correo', D.plantillasCorreo.filter(n => n.activa).length + ' correos automáticos']].map(x => '<div><span class="pulse"></span><span style="flex:1"><b style="color:var(--ink);font-weight:600">' + x[0] + '</b><br><span class="small mut">' + x[1] + '</span></span></div>').join('');

    const alerts = X.V.alertas().filter(a => !dep || true);
    const prox = vs.filter(v => v.estado === 'Planificada' || v.estado === 'En curso').sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(0, 6);
    const agenda = [['2026-12-20', 'Fin de los módulos DLP-M2 y DLC-M3', 'Formación'], ['2027-01-12', 'Entrevistas presenciales en La Paz', 'Selección'], ['2027-01-20', 'Cierre de la convocatoria PLEC 2027–2028', 'Selección'], ['2027-01-25', 'Encuentro anual Alumni', 'Alumni'], ['2027-02-03', 'Inicio de la inducción 2027', 'Formación']];

    return '<div class="row between" style="margin-top:-14px"><p class="mut">Hola, ' + esc(u.nombre.split(' ')[0]) + '. Hoy es ' + fecha + '.</p><div class="row" style="gap:6px">' +
      ['', 'La Paz', 'Santa Cruz', 'Oruro'].map(d => '<button class="pill' + (dep === d ? ' on' : '') + '" data-act="setF" data-k="dDep" data-v="' + d + '">' + (d || 'Todo el país') + '</button>').join('') + '<button class="btn sm" data-act="exportX">' + X.ic('dl', 'sm') + 'Exportar</button></div></div>' +
      '<div class="dash">' +
      '<div class="s12 kpis">' +
      tile('Postulantes 2027', post.length, 12, 'vs. convocatoria anterior', 'users') +
      tile('Participantes en aula', ps.length, 4, D.plazas.filter(p => p.estado === 'Libre').length + ' plazas libres', 'id') +
      tile('Estudiantes alcanzados', est, 28, 'más que en 2025', 'school') +
      tile('Avance de aprendizaje', '+' + (act - diag) + ' pts', null, 'de ' + diag + ' a ' + act + ' desde el diagnóstico', 'up') +
      tile('Visitas realizadas', hechas, null, pct(hechas, prog) + ' % de cumplimiento', 'clip') +
      tile('Certificados emitidos', certs, null, 'con firma digital', 'badge') + '</div>' +

      '<div class="card col s8">' + head('Visitas de acompañamiento por mes', 'Programadas y realizadas en la gestión 2026', link('visitas', 'Ver visitas')) + legend([['Programadas', 'var(--ref)'], ['Realizadas', 'var(--ser)']]) + visitasChart + '</div>' +
      '<div class="card col s4">' + head('Estado de los participantes', ps.length + ' participantes en aula', link('participantes', 'Ver todos')) + stBar + stList +
      '<div class="note" style="margin-top:auto">' + X.ic('info') + '<div>' + riesgo + ' estudiantes de la red tienen promedio menor a 51.</div></div></div>' +

      '<div class="card col s4">' + head('Embudo de selección 2027', post.length + ' postulantes · ' + pct(reach[7], r0) + ' % llega a la plaza', link('embudo', 'Abrir')) + '<div class="col" style="gap:8px">' + embudo + '</div></div>' +
      '<div class="card col s4">' + head('Aprendizaje por departamento', 'Promedio de los estudiantes, de 0 a 100', link('impacto', 'Impacto')) + legend([['Diagnóstico', 'var(--ref)'], ['Actual', 'var(--ser)']]) + '<div class="col" style="gap:14px">' + (apr || '<p class="mut">Sin aulas en este filtro.</p>') + '</div></div>' +
      '<div class="card col s4">' + head('Aulas en Moodle', eds.length + ' aulas en curso', link('ediciones', 'Ver aulas')) + '<div class="col" style="gap:10px">' + moodle + '</div></div>' +

      '<div class="card col s5">' + head('Pendientes y alertas', alerts.length + ' por atender') + '<div class="list">' + (alerts.length ? alerts.slice(0, 7).map(a => '<a href="#' + a[2] + '" data-go="' + a[2] + '"' + (a[3] ? ' data-sel="' + a[3] + '"' : '') + '><span style="color:var(--' + a[0] + ');display:flex">' + X.ic(a[0] === 'er' || a[0] === 'wa' ? 'warn' : a[0] === 'ok' ? 'okc' : 'info') + '</span><span style="flex:1">' + esc(a[1]) + '</span>' + X.ic('right', 'sm') + '</a>').join('') : '<p class="mut">Nada pendiente.</p>') + '</div></div>' +
      '<div class="card col s7">' + head('Próximas visitas', 'Lo que los coaches tienen agendado', link('appcoach', 'App del coach')) +
      X.tbl(['Participante', 'Fecha', 'Coach', 'Estado'], prox.map(v => { const p = X.p(v.pid); return ['<div class="row" style="gap:10px;flex-wrap:nowrap"><span class="av">' + X.ini(p.nombre) + '</span><span style="line-height:1.3">' + esc(p.nombre) + '<br><span class="tiny mut" style="font-weight:400">' + esc(p.escuela) + '</span></span></div>', fd(v.fecha) + '<br><span class="tiny mut">' + v.hora + '</span>', esc(v.coach), chip(v.estado)]; }), { go: 'visita', ids: prox.map(v => v.id), empty: 'Sin visitas agendadas.' }) + '</div>' +

      '<div class="card col s4">' + head('Agenda', 'Próximas fechas clave') + '<div class="agenda">' + agenda.map(a => '<div><span class="ad"><b>' + +a[0].slice(8) + '</b>' + MES[+a[0].slice(5, 7) - 1] + '</span><span><span style="color:var(--ink);font-weight:500">' + a[1] + '</span><br><span class="small mut">' + a[2] + '</span></span></div>').join('') + '</div></div>' +
      '<div class="card col s4">' + head('Metas de proyectos', D.proyectos.length + ' proyectos con aliados', link('proyectos', 'Ver')) + '<div class="col" style="gap:14px">' + D.proyectos.map(p => '<div class="col" style="gap:4px"><div class="row between small" style="flex-wrap:nowrap"><span style="color:var(--ink);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(p.nombre) + '</span>' + chip(p.estado) + '</div>' + X.bar(pct(p.logro, p.meta), p.logro + '/' + p.meta) + '</div>').join('') + '</div></div>' +
      '<div class="card col s4">' + head('Sistema conectado', 'Estado de las integraciones', X.can('integraciones') ? link('integraciones', 'Detalle') : '') + '<div class="list">' + integ + '</div>' +
      '<h3 style="margin-top:8px">Actividad reciente</h3><div class="list">' + D.bitacora.slice(0, 4).map(b => '<div><span class="av">' + X.ini(b.u) + '</span><span style="flex:1;font-size:13px"><b style="color:var(--ink);font-weight:600">' + esc(b.u) + '</b> <span class="mut">' + esc(b.a) + '</span></span><span class="tiny mut">' + esc(b.f) + '</span></div>').join('') + '</div></div>' +
      '</div>';
  };
})();
