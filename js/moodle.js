/* Simulación del aula virtual (Moodle 4) conectada con SIGE-ExB.
   Las notas viven aquí y llegan al sistema solo cuando se sincroniza. */
(function () {
  const { esc } = X;
  const db = () => X.db;
  const SECS = ['General', 'Unidad 1. Fundamentos', 'Unidad 2. Aplicación en el aula'];
  const ACTS = [
    { id: 'anun', sec: 0, tipo: 'Foro', nombre: 'Avisos', p: 'communication', ic: 'chat', manual: true },
    { id: 'guia', sec: 0, tipo: 'Archivo', nombre: 'Guía del módulo (PDF)', p: 'content', ic: 'doc', manual: true },
    { id: 'lect', sec: 1, tipo: 'Página', nombre: 'Lectura: liderazgo pedagógico en el aula', p: 'content', ic: 'doc', manual: true },
    { id: 'video', sec: 1, tipo: 'URL', nombre: 'Video: una clase que funciona', p: 'content', ic: 'play', manual: true },
    { id: 'foro', sec: 1, tipo: 'Foro', nombre: 'Foro: comparte una experiencia de tu aula', p: 'collaboration', ic: 'chat', g: 'foro', w: 20 },
    { id: 'tarea', sec: 2, tipo: 'Tarea', nombre: 'Tarea: plan de clase con evidencia', p: 'assessment', ic: 'pencil', g: 'tarea', w: 40 },
    { id: 'quiz', sec: 2, tipo: 'Cuestionario', nombre: 'Cuestionario de cierre', p: 'assessment', ic: 'listb', g: 'quiz', w: 40 }
  ];
  const QUIZ = [
    ['¿Qué conviene hacer al inicio de la clase?', ['Tomar lista y dictar el tema', 'Presentar el objetivo de aprendizaje en palabras de los estudiantes', 'Revisar la tarea de la semana anterior', 'Pedir silencio'], 1],
    ['Una evaluación formativa sirve principalmente para…', ['Poner la nota del trimestre', 'Ajustar la enseñanza según lo que los estudiantes ya aprendieron', 'Comparar cursos', 'Cumplir con la dirección'], 1],
    ['¿Cuál es una buena pregunta de cierre?', ['¿Entendieron?', '¿Hay preguntas?', '¿Cómo explicarías hoy lo aprendido a un compañero que faltó?', '¿Copiaron todo?'], 2],
    ['Para que participen todos los estudiantes conviene…', ['Preguntar siempre a los mismos', 'Organizar grupos con roles rotativos', 'Dar más tarea', 'Que respondan solo voluntarios'], 1],
    ['Usar ejemplos de la comunidad en clase ayuda a…', ['Ocupar tiempo', 'Que el contenido tenga sentido para los estudiantes', 'Evitar el libro', 'Nada en especial'], 1]
  ];
  const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
  const teacher = () => !X.S.user || X.S.user.key !== 'participante';
  const myPid = () => X.S.user.pid || 'A1';

  /* ---------- modelo de notas de Moodle ---------- */
  X.mg = (e, pid) => {
    db().mg = db().mg || {};
    const k = e.id + '|' + pid;
    if (!db().mg[k]) {
      const m = e.mat.find(x => x.pid === pid) || { nota: 0, avance: 0 }, n = m.nota;
      let nd = Math.round(m.avance / 100 * ACTS.length), done = ACTS.slice(0, nd).map(a => a.id);
      const g = { done, foro: null, tarea: null, quiz: null, env: null, intentos: 0 };
      if (e.estado === 'En curso' && pid === 'A1') { g.done = ['anun', 'guia', 'lect', 'video', 'foro']; g.foro = n; }
      else {
        const all = done.includes('foro') && done.includes('tarea') && done.includes('quiz');
        if (done.includes('foro')) g.foro = clamp(all ? n + 4 : n);
        if (done.includes('tarea')) { g.tarea = clamp(all ? n - 2 : n); g.env = { f: '—', a: 'plan_de_clase.pdf' }; }
        if (done.includes('quiz')) { g.quiz = clamp(n); g.intentos = 1; }
        if (g.foro == null && g.tarea == null && g.quiz == null && n > 0) { g.foro = clamp(n); if (!g.done.includes('foro')) g.done.push('foro'); }
      }
      db().mg[k] = g;
    }
    return db().mg[k];
  };
  X.mfinal = g => { let s = 0, w = 0; ACTS.filter(a => a.g).forEach(a => { if (g[a.g] != null) { s += g[a.g] * a.w; w += a.w; } }); return w ? Math.round(s / w) : 0; };
  X.mprog = g => Math.round(g.done.length / ACTS.length * 100);
  const curE = () => db().ediciones.find(e => e.id === X.S.sel.mcurso && e.moodle) || db().ediciones.find(e => e.moodle && e.estado === 'En curso');
  const misEds = () => db().ediciones.filter(e => e.moodle && (teacher() || e.mat.some(m => m.pid === myPid())));

  /* ---------- marco con aspecto de Moodle ---------- */
  const shell = (inner, crumbs, drawer) => {
    const u = X.S.user;
    return '<div class="md"><div class="md-strip">' + X.ic('info', 'sm') + 'Simulación del aula virtual Moodle conectada con SIGE-ExB · datos ficticios<a href="#' + (teacher() ? 'ediciones' : 'p-cursos') + '">Volver a SIGE-ExB</a></div>' +
      '<nav class="md-nav"><a class="md-brand" href="#moodle"><img src="img/isotipo.png" alt="">Aula Virtual</a><a href="#moodle">Página principal</a><a href="#moodle" class="on">Mis cursos</a>' +
      '<span style="flex:1"></span><span class="md-ib">' + X.ic('bell') + '</span><span class="md-ib">' + X.ic('chat') + '</span><span class="md-user"><span class="md-av">' + X.ini(u.nombre) + '</span><span class="md-un">' + esc(u.nombre) + '</span></span></nav>' +
      '<div class="md-body">' + (drawer || '') + '<main class="md-main">' + (crumbs ? '<div class="md-crumbs">' + crumbs + '</div>' : '') + inner + '</main></div></div>';
  };
  const icon = a => '<span class="md-ico p-' + a.p + '">' + X.ic(a.ic) + '</span>';
  const drawer = (e, g) => '<aside class="md-drawer"><div class="md-dh">Índice del curso</div>' + SECS.map((s, i) => '<div class="md-ds">' + esc(s) + '</div>' + ACTS.filter(a => a.sec === i).map(a => '<a href="#moodle-act" data-go="moodle-act" data-sel="' + a.id + '" class="' + (X.S.sel['moodle-act'] === a.id && X.route() === 'moodle-act' ? 'on' : '') + '">' + (g ? '<span class="md-cc' + (g.done.includes(a.id) ? ' ok' : '') + '"></span>' : '') + esc(a.nombre) + '</a>').join('')).join('') + '</aside>';
  const courseHead = (e, tab) => {
    const R = db().rutas.find(r => r.id === e.ruta), tabs = teacher() ? [['curso', 'Curso'], ['part', 'Participantes'], ['notas', 'Calificaciones'], ['inf', 'Informes']] : [['curso', 'Curso'], ['notas', 'Calificaciones']];
    return '<div class="md-ch"><div class="md-cat">' + esc(R.nombre) + '</div><h1>' + esc(e.modulo) + '</h1></div><div class="md-tabs">' + tabs.map(t => '<button class="' + (t[0] === tab ? 'on' : '') + '" data-act="tab" data-k="md" data-v="' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
  };

  /* ---------- Mis cursos ---------- */
  X.V.moodle = () => {
    const eds = misEds(), pats = ['#125441', '#0D923D', '#1D4ED8', '#7C3AED', '#B45309'];
    return shell('<h1 class="md-h1">Mis cursos</h1><div class="md-cards">' + eds.map((e, i) => {
      const g = teacher() ? null : X.mg(e, myPid()), R = db().rutas.find(r => r.id === e.ruta);
      return '<a class="md-card" href="#moodle-curso" data-go="moodle-curso" data-sel="' + e.id + '" data-sk="mcurso"><div class="md-img" style="--c:' + pats[i % 5] + '"></div><div class="md-cb"><div class="md-cat">' + esc(R.nombre) + '</div><b>' + esc(e.modulo) + '</b><div class="md-cat">' + esc(e.fechas) + '</div>' +
        (g ? '<div class="md-prog"><div style="width:' + X.mprog(g) + '%"></div></div><div class="md-cat">' + X.mprog(g) + ' % completado</div>' : '<div class="md-cat">' + e.mat.length + ' participantes · ' + esc(e.estado) + '</div>') + '</div></a>';
    }).join('') + '</div>');
  };

  /* ---------- Página del curso ---------- */
  X.V['moodle-curso'] = () => {
    const e = curE(); if (!e) return shell('<p>No hay cursos.</p>');
    X.S.sel.mcurso = e.id;
    const tab = X.S.tab.md || 'curso', g = teacher() ? null : X.mg(e, myPid());
    let b = '';
    if (tab === 'curso') b = (g ? '<div class="md-progbox"><span>Tu progreso</span><div class="md-prog" style="flex:1"><div style="width:' + X.mprog(g) + '%"></div></div><b>' + X.mprog(g) + ' %</b></div>' : '') + SECS.map((s, i) => '<section class="md-sec"><h3>' + esc(s) + '</h3>' + (i === 0 ? '<p class="md-sum">Bienvenida y bienvenido al módulo. Facilitador: ' + esc(e.facil) + '. Dedicación estimada: ' + e.horas + ' horas.</p>' : '') +
      ACTS.filter(a => a.sec === i).map(a => {
        const done = g && g.done.includes(a.id);
        let badges = '';
        if (g) badges = a.manual ? '' : a.g === 'tarea' ? (g.env ? '<span class="md-bd ok">' + X.ic('check', 'sm') + 'Hecho: Enviar tarea</span>' : '<span class="md-bd">Para hacer: Enviar tarea</span>') : a.g === 'quiz' ? (g.quiz != null ? '<span class="md-bd ok">' + X.ic('check', 'sm') + 'Hecho: Recibir calificación</span>' : '<span class="md-bd">Para hacer: Recibir calificación</span>') : (done ? '<span class="md-bd ok">' + X.ic('check', 'sm') + 'Hecho: Hacer una publicación</span>' : '<span class="md-bd">Para hacer: Hacer una publicación</span>');
        const btn = g && a.manual ? '<button class="md-btn ' + (done ? 'ok' : 'sec') + '" data-act="mDone" data-a="' + a.id + '">' + (done ? X.ic('check', 'sm') + 'Hecho' : 'Marcar como hecha') + '</button>' : '';
        return '<div class="md-act">' + icon(a) + '<div style="flex:1"><div class="md-type">' + a.tipo + '</div><a href="#moodle-act" data-go="moodle-act" data-sel="' + a.id + '">' + esc(a.nombre) + '</a>' + (badges ? '<div>' + badges + '</div>' : '') + '</div>' + btn + '</div>';
      }).join('') + '</section>').join('');
    if (tab === 'part') b = '<table class="md-t"><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Último acceso al curso</th></tr></thead><tbody><tr><td>' + esc(e.facil) + '</td><td>' + esc(e.facil.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ /g, '.')) + '@ensenaxbolivia.org</td><td>Profesor</td><td>hoy</td></tr>' + e.mat.map(m => { const p = X.p(m.pid); return '<tr><td>' + esc(p.nombre) + '</td><td>' + esc(p.email) + '</td><td>Estudiante</td><td>' + esc(m.acceso) + '</td></tr>'; }).join('') + '</tbody></table><p class="md-note">Las matrículas las hace SIGE-ExB al abrir la edición. No se cargan a mano.</p>';
    if (tab === 'notas') b = teacher() ? grader(e) : userReport(e, g);
    if (tab === 'inf') b = '<table class="md-t"><thead><tr><th>Participante</th>' + ACTS.map(a => '<th title="' + esc(a.nombre) + '">' + icon(a) + '</th>').join('') + '<th>Progreso</th></tr></thead><tbody>' + e.mat.map(m => { const gg = X.mg(e, m.pid); return '<tr><td>' + esc(X.p(m.pid).nombre) + '</td>' + ACTS.map(a => '<td><span class="md-cc' + (gg.done.includes(a.id) ? ' ok' : '') + '"></span></td>').join('') + '<td>' + X.mprog(gg) + ' %</td></tr>'; }).join('') + '</tbody></table>';
    return shell(courseHead(e, tab) + b, '<a href="#moodle">Mis cursos</a> / ' + esc(e.codigo), drawer(e, g));
  };
  function grader(e) {
    return '<p class="md-note">Informe del calificador. Escribe la nota de la tarea y sal de la casilla. Estas notas llegan a SIGE-ExB cuando se sincroniza (cada noche o con el botón “Sincronizar notas desde Moodle”).</p><table class="md-t"><thead><tr><th>Participante</th>' + ACTS.filter(a => a.g).map(a => '<th>' + icon(a) + ' ' + a.tipo + ' <small>(' + a.w + ' %)</small></th>').join('') + '<th>Total del curso</th><th>En SIGE-ExB</th></tr></thead><tbody>' +
      e.mat.map(m => { const g = X.mg(e, m.pid), f = X.mfinal(g); return '<tr><td>' + esc(X.p(m.pid).nombre) + '</td><td>' + (g.foro ?? '–') + '</td><td>' + (e.acta === 'Firmada' ? (g.tarea ?? '–') : '<input class="md-in" type="number" min="0" max="100" value="' + (g.tarea ?? '') + '" placeholder="' + (g.env ? 'Calificar' : 'Sin entrega') + '" aria-label="Nota de la tarea de ' + esc(X.p(m.pid).nombre) + '" data-ch="mGrade" data-p="' + m.pid + '"' + (g.env ? '' : ' disabled') + '>') + '</td><td>' + (g.quiz ?? '–') + '</td><td><b>' + f + '</b></td><td>' + m.nota + (m.nota !== f ? ' <span class="md-bd warn">por sincronizar</span>' : '') + '</td></tr>'; }).join('') + '</tbody></table>' +
      (X.can('edicion') ? '<div style="margin-top:14px"><button class="md-btn" data-go="edicion" data-sel="' + e.id + '" data-tabk="ed" data-tabv="notas">Ir a SIGE-ExB para sincronizar</button></div>' : '');
  }
  function userReport(e, g) {
    return '<h3 class="md-h3">Informe de usuario</h3><table class="md-t"><thead><tr><th>Ítem de calificación</th><th>Ponderación</th><th>Calificación</th><th>Rango</th><th>Porcentaje</th></tr></thead><tbody>' +
      ACTS.filter(a => a.g).map(a => '<tr><td>' + icon(a) + ' ' + esc(a.nombre) + '</td><td>' + a.w + ' %</td><td>' + (g[a.g] ?? '–') + '</td><td>0–100</td><td>' + (g[a.g] != null ? g[a.g] + ' %' : '–') + '</td></tr>').join('') +
      '<tr class="md-tot"><td>Total del curso</td><td>–</td><td>' + X.mfinal(g) + '</td><td>0–100</td><td>' + X.mfinal(g) + ' %</td></tr></tbody></table><p class="md-note">Para aprobar necesitas 51 o más y 80 % de asistencia a las sesiones.</p>';
  }
  X.A.mDone = d => { const g = X.mg(curE(), myPid()), i = g.done.indexOf(d.a); if (i >= 0) g.done.splice(i, 1); else g.done.push(d.a); X.save(); X.render(); };
  X.CH.mGrade = (v, d) => { const e = curE(), g = X.mg(e, d.p); g.tarea = v === '' ? null : clamp(+v); X.save(); X.render(); X.toast('Calificación guardada en Moodle. SIGE-ExB la tomará en la próxima sincronización.'); };

  /* ---------- Actividad ---------- */
  X.V['moodle-act'] = () => {
    const e = curE(), a = ACTS.find(x => x.id === X.S.sel['moodle-act']) || ACTS[2], g = teacher() ? null : X.mg(e, myPid());
    let b = '';
    if (a.id === 'quiz') b = quizView(e, g);
    else if (a.id === 'tarea') b = tareaView(e, g);
    else if (a.g === 'foro') b = '<div class="md-post"><b>Mónica Salas</b> <span class="md-cat">hace 3 días</span><p>En mi curso de 3.º empecé a usar el problema del agua de la comunidad para trabajar porcentajes. Participaron hasta los que nunca hablan.</p></div><div class="md-post"><b>' + esc(X.S.user.nombre) + '</b> <span class="md-cat">hace 2 días</span><p>Probé los grupos con roles rotativos y bajó el desorden. Mi duda es cómo evaluar a cada uno dentro del grupo.</p></div>' + (g ? '<p class="md-note">Tu publicación ya está calificada: ' + (g.foro ?? '–') + '/100.</p>' : '');
    else b = '<div class="md-page"><p>' + (a.id === 'video' ? 'Video de 12 minutos con una clase real de Matemática en una unidad educativa rural, con comentarios del facilitador.' : a.id === 'guia' ? 'Guía del módulo: objetivos, cronograma, criterios de evaluación y fechas de las sesiones en vivo.' : a.id === 'anun' ? 'Recuerden que la sesión en vivo de esta semana es el jueves a las 19:00.' : 'El liderazgo pedagógico empieza por tener claro qué deben aprender los estudiantes y cómo sabremos que lo lograron…') + '</p>' + (a.id === 'video' ? '<div class="md-video">' + X.ic('play', 'lg') + '</div>' : '') + '</div>' +
      (g ? '<button class="md-btn ' + (g.done.includes(a.id) ? 'ok' : 'sec') + '" data-act="mDone" data-a="' + a.id + '">' + (g.done.includes(a.id) ? X.ic('check', 'sm') + 'Hecho' : 'Marcar como hecha') + '</button>' : '');
    return shell('<div class="md-ah">' + icon(a) + '<div><div class="md-type">' + a.tipo + '</div><h1>' + esc(a.nombre) + '</h1></div></div>' + b, '<a href="#moodle">Mis cursos</a> / <a href="#moodle-curso">' + esc(e.codigo) + '</a> / ' + esc(a.nombre), drawer(e, g));
  };
  function quizView(e, g) {
    const Q = X.S.quiz;
    if (!g) return '<p>Intentos: ' + e.mat.filter(m => X.mg(e, m.pid).quiz != null).length + ' de ' + e.mat.length + ' participantes.</p><table class="md-t"><thead><tr><th>Participante</th><th>Calificación</th></tr></thead><tbody>' + e.mat.map(m => '<tr><td>' + esc(X.p(m.pid).nombre) + '</td><td>' + (X.mg(e, m.pid).quiz ?? '–') + '</td></tr>').join('') + '</tbody></table>';
    if (Q && Q.eid === e.id && !Q.done) return '<form data-form="mQuiz" class="md-quiz">' + QUIZ.map((q, i) => '<fieldset class="md-q"><legend><span class="md-qn">Pregunta ' + (i + 1) + '</span>' + esc(q[0]) + '</legend>' + q[1].map((o, j) => '<label><input type="radio" name="q' + i + '" value="' + j + '" required> ' + 'abcd'[j] + '. ' + esc(o) + '</label>').join('') + '</fieldset>').join('') + '<button class="md-btn">Terminar intento</button></form>';
    if (Q && Q.eid === e.id && Q.done) return '<div class="md-sumbox"><div><b>Calificación:</b> ' + Q.score + ' de 100</div><div><b>Estado:</b> Finalizado</div></div>' + QUIZ.map((q, i) => { const ok = Q.ans[i] === q[2]; return '<div class="md-q ' + (ok ? 'ok' : 'bad') + '"><span class="md-qn">Pregunta ' + (i + 1) + ' · ' + (ok ? 'Correcta' : 'Incorrecta') + '</span><p>' + esc(q[0]) + '</p><p class="md-cat">Respuesta correcta: ' + esc(q[1][q[2]]) + '</p></div>'; }).join('') + '<button class="md-btn" data-act="mQuizEnd">Finalizar revisión</button>';
    return '<div class="md-sumbox"><div>Intentos permitidos: 2</div><div>Método de calificación: calificación más alta</div><div>Límite de tiempo: 20 minutos</div></div>' + (g.quiz != null ? '<p><b>Tu calificación: ' + g.quiz + '/100</b> (' + g.intentos + ' intento' + (g.intentos > 1 ? 's' : '') + ')</p>' : '') +
      (g.intentos < 2 && e.acta !== 'Firmada' ? '<button class="md-btn" data-act="mQuizStart">' + (g.intentos ? 'Reintentar el cuestionario' : 'Comenzar el intento') + '</button>' : '<p class="md-note">No quedan intentos disponibles.</p>');
  }
  X.A.mQuizStart = () => { X.S.quiz = { eid: curE().id, done: false }; X.render(); };
  X.F.mQuiz = d => { const ans = QUIZ.map((q, i) => +d['q' + i]), score = Math.round(ans.filter((a, i) => a === QUIZ[i][2]).length / QUIZ.length * 100), g = X.mg(curE(), myPid()); g.quiz = Math.max(g.quiz || 0, score); g.intentos++; if (!g.done.includes('quiz')) g.done.push('quiz'); X.S.quiz.done = true; X.S.quiz.ans = ans; X.S.quiz.score = score; X.save(); X.render(); window.scrollTo(0, 0); };
  X.A.mQuizEnd = () => { X.S.quiz = null; X.render(); };
  function tareaView(e, g) {
    if (!g) return '<table class="md-t"><thead><tr><th>Participante</th><th>Estado</th><th>Archivo</th><th>Calificación</th></tr></thead><tbody>' + e.mat.map(m => { const gg = X.mg(e, m.pid); return '<tr><td>' + esc(X.p(m.pid).nombre) + '</td><td>' + (gg.env ? '<span class="md-bd ok">Enviado para calificar</span>' : '<span class="md-bd">Sin entrega</span>') + '</td><td>' + (gg.env ? esc(gg.env.a) : '–') + '</td><td>' + (gg.env && e.acta !== 'Firmada' ? '<input class="md-in" type="number" min="0" max="100" value="' + (gg.tarea ?? '') + '" placeholder="Calificar" data-ch="mGrade" data-p="' + m.pid + '" aria-label="Nota">' : (gg.tarea ?? '–')) + '</td></tr>'; }).join('') + '</tbody></table>';
    const st = [['Estado de la entrega', g.env ? 'Enviado para calificar' : 'No se ha enviado nada en esta tarea', g.env ? 'ok' : ''], ['Estado de la calificación', g.tarea != null ? 'Calificado: ' + g.tarea + '/100' : 'Sin calificar', g.tarea != null ? 'ok' : ''], ['Fecha de entrega', '20 de diciembre de 2026, 23:59'], ['Archivos enviados', g.env ? esc(g.env.a) : '–']];
    return '<p>Sube tu plan de clase con al menos una evidencia del aula (foto, trabajo de un estudiante o registro).</p><table class="md-t md-st"><tbody>' + st.map(r => '<tr><th>' + r[0] + '</th><td class="' + (r[2] ? 'okc' : '') + '">' + r[1] + '</td></tr>').join('') + '</tbody></table>' +
      (g.tarea == null && e.acta !== 'Firmada' ? '<form data-form="mTarea" class="md-quiz"><label class="md-lbl">Archivo<input type="file" name="f" class="md-file"></label><label class="md-lbl">Comentario<textarea name="c" class="md-in" rows="3" style="width:100%">Adjunto mi plan de clase de porcentajes con fotos del trabajo en grupos.</textarea></label><button class="md-btn">' + (g.env ? 'Editar entrega' : 'Enviar tarea') + '</button></form>' : '');
  }
  X.F.mTarea = (d, f) => { const g = X.mg(curE(), myPid()), file = f.querySelector('[name=f]').files[0]; g.env = { f: X.now(), a: file ? file.name : 'plan_de_clase.pdf' }; if (!g.done.includes('tarea')) g.done.push('tarea'); X.save(); X.render(); X.toast('Tarea enviada. El facilitador la calificará en Moodle.'); };
})();
