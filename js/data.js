/* Datos ficticios de la demo SIGE-ExB. Todos los nombres, escuelas y cifras son inventados. */
window.SEED = (function () {
  const nombres = ['María Quispe','Jorge Mamani','Ana Rojas','Luis Choque','Rosa Huanca','Pedro Callisaya','Carla Condori','Diego Flores','Lucía Vargas','Marco Gutiérrez','Silvia Ticona','Andrés Limachi','Paola Arce','Rubén Tola','Gabriela Copa','Fernando Apaza','Valeria Torrez','Iván Mamani','Daniela Huanca','Javier Torrico','Sofía Villca','Raúl Chambi','Elena Poma','Hugo Laura','Patricia Nina','Rodrigo Aliaga','Mónica Salas','Óscar Ayala','Natalia Cruz','Wilson Ramos','Karen Mollo','Edwin Cori','Lorena Paz','Franz Ugarte','Noemí Yujra','Alex Pinto','Ruth Calle','Mauricio Soto','Jimena Mita','Cristian Tarqui','Verónica Alanoca','Samuel Vera','Adriana Choque','Bruno Quisbert','Liliana Gómez','Tomás Ortiz','Milenka Rivas','Germán Cusi'];
  const profesiones = ['Lic. Matemática','Ing. Ambiental','Lic. Biología','Ing. de Sistemas','Lic. Lingüística','Lic. Física','Lic. Química','Lic. Historia','Ing. Agrónoma','Lic. Psicología','Ing. Civil','Lic. Comunicación'];
  const unis = ['UMSA','UMSS','UAGRM','UTO','UCB','UPSA'];
  const deptos = [['La Paz',['Achacachi','Patacamaya','Batallas','Viacha','El Alto']],['Santa Cruz',['Mineros','Cotoca','Warnes','Montero']],['Oruro',['Antequera','Huanuni','Caracollo']]];
  const paradas = ['Formulario de interés','Prueba en línea','Revisión de perfil','Entrevista virtual','Entrevista presencial','Taller vivencial','Referencias','Asignación de plaza'];
  const coaches = ['Daniel Rojas','Carla Vargas','Iván Mendoza','Silvia Ticona'];
  const r = (i, n) => (i * 7 + 3) % n;
  const dist = [8,7,7,6,6,5,5,4];
  const postulantes = [];
  let k = 0;
  dist.forEach((cnt, p) => {
    for (let j = 0; j < cnt; j++) {
      const d = deptos[r(k, 3)], m = (k * 7 + j * 3) % 20, est = m < 3 ? 'Observado' : m < 5 ? 'Rechazado' : 'En revisión';
      postulantes.push({
        id: 'P' + (101 + k), conv: 'c27', nombre: nombres[k % nombres.length], ci: String(4120000 + k * 3571), email: nombres[k % nombres.length].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(' ', '.') + '@gmail.com',
        tel: '7' + String(1200000 + k * 4567).slice(0, 7), profesion: profesiones[r(k, 12)], uni: unis[r(k, 6)], depto: d[0], municipio: d[1][r(k, d[1].length)], edad: 23 + r(k, 9),
        parada: p + 1, estado: p === 7 ? 'En revisión' : est, puntajes: Array.from({ length: p + 1 }, (_, q) => 58 + r(k + q, 38)),
        motivacion: 'Quiero que mis estudiantes descubran lo que son capaces de lograr y aportar desde el aula a mi comunidad.',
        traslado: r(k, 4) !== 0, entrevista: p === 3 || p === 4 ? { fecha: '2027-01-' + String(8 + r(k, 5)).padStart(2, '0'), hora: ['09:00','10:30','15:00'][r(k, 3)], modo: p === 3 ? 'Virtual' : 'Presencial' } : null,
        hist: [{ f: '2026-10-' + String(5 + r(k, 20)).padStart(2, '0'), t: 'Envió el formulario de interés' }].concat(Array.from({ length: p }, (_, q) => ({ f: '2026-' + (11 + Math.floor(q / 4)) + '-' + String(3 + q * 3).padStart(2, '0'), t: 'Aprobó la parada ' + (q + 1) + ': ' + paradas[q] })))
      });
      k++;
    }
  });
  const escuelas = [
    ['U.E. Warisata','Achacachi','La Paz','Warisata'],['U.E. Simón Bolívar','Patacamaya','La Paz','Patacamaya'],['U.E. Kollasuyo','Batallas','La Paz','Huayna Potosí'],['U.E. Túpac Katari','Viacha','La Paz','Jesús de Machaca'],
    ['U.E. San Martín','Mineros','Santa Cruz','Mineros'],['U.E. Mariscal Sucre','Cotoca','Santa Cruz','Puerto Pailas'],['U.E. 6 de Agosto','Warnes','Santa Cruz','Warnes'],['U.E. Antofagasta','Antequera','Oruro','Antequera'],
    ['U.E. Huanuni','Huanuni','Oruro','Huanuni'],['U.E. Eduardo Avaroa','Caracollo','Oruro','Caracollo'],['U.E. Germán Busch','Montero','Santa Cruz','Montero'],['U.E. Andrés de Santa Cruz','El Alto','La Paz','Distrito 8']];
  const areas = ['Matemática','Ciencias','Lenguaje','Física','Química','Biología'];
  const plazas = escuelas.map((e, i) => ({ id: 'PL' + (i + 1), escuela: e[0], municipio: e[1], depto: e[2], comunidad: e[3], area: areas[i % 6], nivel: 'Secundaria', estado: i < 8 ? 'Asignada' : 'Libre', pid: i < 8 ? 'A' + (i + 1) : null, conv: i < 8 ? 'c26' : 'c27' }));
  const pnames = ['María Quispe','Jorge Mamani','Ana Rojas','Luis Choque','Rosa Huanca','Pedro Callisaya','Carla Condori','Diego Flores','Lucía Vargas','Marco Gutiérrez','Gabriela Copa','Fernando Apaza'];
  const participantes = pnames.map((n, i) => {
    const pl = plazas[i % 8];
    return { id: 'A' + (i + 1), nombre: n, ci: String(6230000 + i * 1931), email: n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(' ', '.') + '@ensenaxbolivia.org', tel: '6' + String(7100000 + i * 3301).slice(0, 7),
      profesion: profesiones[(i * 5) % 12], cohorte: i < 8 ? '2026' : '2025', plaza: pl.id, escuela: pl.escuela, municipio: pl.municipio, depto: pl.depto, area: pl.area,
      coach: coaches[i % 4], estado: i === 2 ? 'Con alerta' : i === 5 ? 'Contrato por vencer' : 'Activo', avance: [72, 65, 38, 91, 84, 55, 77, 69, 93, 88, 96, 81][i],
      contrato: { inicio: i < 8 ? '2026-02-03' : '2025-02-04', fin: i < 8 ? '2027-12-15' : '2026-12-15', vivienda: ['Casa comunal','Habitación en U.E.','Alquiler con apoyo ExB'][i % 3] },
      docs: [['Cédula de identidad', 'ok'], ['Título profesional', 'ok'], ['Contrato firmado', 'ok'], ['Seguro de salud', i === 5 ? 'vence' : 'ok'], ['Certificado de antecedentes', i % 4 === 0 ? 'falta' : 'ok']] };
  });
  const rutas = [
    { id: 'IND', nombre: 'Inducción PLEC', desc: 'Formación inicial antes de llegar al aula', modulos: [['Inducción: liderazgo y comunidad', 40]] },
    { id: 'DLP', nombre: 'Diplomado en Liderazgo Pedagógico', desc: 'Primer año del programa', modulos: [['Módulo 1: Liderazgo pedagógico', 60], ['Módulo 2: Planificación de aula', 60], ['Módulo 3: Evaluación formativa', 60]] },
    { id: 'DLC', nombre: 'Diplomado en Liderazgo Comunitario', desc: 'Segundo año del programa', modulos: [['Módulo 1: Escuela y comunidad', 60], ['Módulo 2: Proyectos con la comunidad', 60], ['Módulo 3: Sostenibilidad del cambio', 60]] },
    { id: 'FC', nombre: 'Formación continua', desc: 'Cursos cortos abiertos', modulos: [['Ciudadanía digital en el aula', 24], ['Educación y cambio climático', 24]] }];
  const mat = (ids, seed, done) => ids.map((pid, i) => {
    const nota = [74, 68, 38, 86, 79, 49, 71, 66][(i + seed) % 8], asis = [95, 90, 62, 100, 88, 81, 92, 85][(i + seed) % 8];
    return { pid, avance: done ? 100 : [96, 88, 41, 100, 92, 70, 84, 79][(i + seed) % 8], nota: done ? Math.max(nota, 55) + 6 : nota, asis: done ? Math.max(asis, 82) : asis, acceso: ['hoy', 'ayer', 'hace 9 días', 'hoy', 'hace 2 días', 'hace 4 días', 'hoy', 'ayer'][(i + seed) % 8] };
  });
  const c26 = participantes.slice(0, 8).map(p => p.id), c25 = participantes.slice(8).map(p => p.id);
  const ediciones = [
    { id: 'E1', ruta: 'IND', modulo: 'Inducción: liderazgo y comunidad', codigo: 'IND-2026', fechas: '06/01 al 31/01/2026', facil: 'Mónica Salas', horas: 40, moodle: 12, estado: 'Finalizada', acta: 'Firmada', sync: '31/01/2026 18:00', mat: mat(c26, 1, true), sesiones: 4, certs: true },
    { id: 'E2', ruta: 'DLP', modulo: 'Módulo 1: Liderazgo pedagógico', codigo: 'DLP-M1-2026', fechas: '02/03 al 30/05/2026', facil: 'Mónica Salas', horas: 60, moodle: 15, estado: 'Finalizada', acta: 'Firmada', sync: '30/05/2026 18:00', mat: mat(c26, 2, true), sesiones: 6, certs: true },
    { id: 'E3', ruta: 'DLP', modulo: 'Módulo 2: Planificación de aula', codigo: 'DLP-M2-2026', fechas: '01/09 al 20/12/2026', facil: 'René Aguilar', horas: 60, moodle: 18, estado: 'En curso', acta: 'Abierta', sync: 'hoy 06:00', mat: mat(c26, 0, false), sesiones: 6, certs: false },
    { id: 'E4', ruta: 'DLC', modulo: 'Módulo 3: Sostenibilidad del cambio', codigo: 'DLC-M3-2026', fechas: '01/09 al 20/12/2026', facil: 'Gabriela Paz', horas: 60, moodle: 19, estado: 'En curso', acta: 'Abierta', sync: 'hoy 06:00', mat: mat(c25, 3, false), sesiones: 6, certs: false },
    { id: 'E5', ruta: 'FC', modulo: 'Ciudadanía digital en el aula', codigo: 'CDA-2027', fechas: '15/02 al 15/03/2027', facil: 'Por asignar', horas: 24, moodle: null, estado: 'Borrador', acta: 'Abierta', sync: '—', mat: [], sesiones: 0, certs: false }];
  const certificados = [];
  let cn = 100;
  ediciones.filter(e => e.certs).forEach(e => e.mat.forEach(m => { const p = participantes.find(x => x.id === m.pid); certificados.push({ codigo: 'EXB-2026-' + String(cn++).padStart(4, '0'), pid: m.pid, nombre: p.nombre, curso: (rutas.find(r => r.id === e.ruta).nombre) + ' · ' + e.modulo, horas: e.horas, nota: m.nota, fecha: e.id === 'E1' ? '05/02/2026' : '05/06/2026', estado: 'Válido', firmante: 'Dirección Ejecutiva' }); }));
  certificados[5].estado = 'Anulado';
  const criterios = ['Presenta el objetivo de la clase', 'Gestiona el tiempo y el clima de aula', 'Promueve la participación de todos', 'Usa material y ejemplos del contexto', 'Verifica el aprendizaje al cierre'];
  const compromisos = ['Usar preguntas abiertas al cierre de la clase', 'Organizar el trabajo en grupos de cuatro con roles', 'Presentar el objetivo al inicio de cada clase', 'Incluir un problema del contexto de la comunidad', 'Dar retroalimentación escrita a 5 estudiantes por clase'];
  const visitas = [];
  let vn = 1;
  participantes.forEach((p, i) => {
    for (let j = 0; j < 4; j++) {
      const futuro = j === 3, est = futuro ? (i % 5 === 0 ? 'En curso' : 'Planificada') : (i === 5 && j === 2 ? 'Pendiente de envío' : i === 2 && j === 2 ? 'No realizada' : 'Sincronizada');
      visitas.push({ id: 'V' + (vn++), pid: p.id, coach: p.coach, fecha: futuro ? '2026-12-' + String(16 + (i % 4)).padStart(2, '0') : '2026-' + String(9 + j).padStart(2, '0') + '-' + String(10 + i).padStart(2, '0'), hora: ['08:00', '10:30', '14:00'][i % 3], estado: est,
        rubrica: est === 'Sincronizada' ? criterios.map((_, q) => 2 + ((i + j + q) % 3)) : null, compromiso: est === 'Sincronizada' ? compromisos[(i + j) % 5] : '', fotos: est === 'Sincronizada' ? 2 + (i % 3) : 0, motivo: est === 'No realizada' ? 'Escuela cerrada por paro de transporte' : '',
        lat: 20 + ((i * 13 + j * 7) % 60), lng: 15 + ((i * 17 + j * 11) % 70), dur: est === 'Sincronizada' ? 75 + (i % 4) * 10 : 0 });
    }
  });
  const est = ['Abigail','Brayan','Carla','David','Elena','Franz','Gissel','Henry','Inés','Joel','Katherine','Limber','Mayra','Nilo','Olga','Pablo','Quintín','Rocío','Saúl','Tania'];
  const ap = ['Mamani','Quispe','Condori','Huanca','Choque','Limachi','Apaza','Ticona','Poma','Cruz'];
  const aulas = participantes.map((p, i) => ({ id: 'AU' + (i + 1), pid: p.id, escuela: p.escuela, municipio: p.municipio, depto: p.depto, curso: (2 + (i % 5)) + '.º de secundaria', materia: p.area, gestion: '2026',
    est: Array.from({ length: 14 + (i % 5) }, (_, j) => { const d = 32 + ((i * 7 + j * 13) % 30); return { n: est[j % 20] + ' ' + ap[(i + j) % 10], d, t1: d + 4 + (j % 6), t2: d + 7 + ((j + i) % 9), t3: i % 3 === 0 ? null : d + 10 + ((j * 3) % 11), asis: 70 + ((i * 5 + j * 7) % 30) }; }) }));
  const proyectos = [
    { id: 'PR1', nombre: 'Líderes Digitales para el Cambio Social', eje: 'Tecnología', aliado: 'Alianza público-privada (a definir)', meta: 600, unidad: 'estudiantes formados en habilidades digitales', logro: 420, estado: 'En curso', inicio: '2026-03-01', fin: '2027-06-30', resp: 'Equipo de Programas',
      act: [['2026-04-12', 'Taller de pensamiento computacional · Achacachi', 64], ['2026-06-20', 'Feria de proyectos digitales · Mineros', 120], ['2026-09-05', 'Capacitación a docentes en herramientas digitales', 38], ['2026-11-18', 'Hackatón escolar · El Alto', 198]] },
    { id: 'PR2', nombre: 'Niñas de comunidades rurales que lideran', eje: 'Género', aliado: 'Aliado local', meta: 300, unidad: 'niñas en clubes de liderazgo', logro: 255, estado: 'En curso', inicio: '2026-02-15', fin: '2026-12-15', resp: 'Equipo de Programas',
      act: [['2026-03-08', 'Encuentro por el Día de la Mujer', 140], ['2026-07-10', 'Club de liderazgo · Batallas', 45], ['2026-10-11', 'Día de la Niña · voces de la comunidad', 70]] },
    { id: 'PR3', nombre: 'Escuelas que cuidan su entorno', eje: 'Cambio climático', aliado: 'Gobierno municipal de Batallas', meta: 12, unidad: 'proyectos ambientales escolares', logro: 5, estado: 'Atrasado', inicio: '2026-04-01', fin: '2027-03-30', resp: 'Equipo de Programas',
      act: [['2026-05-22', 'Huerto escolar · U.E. Kollasuyo', 1], ['2026-08-30', 'Campaña de reciclaje · Warnes', 2], ['2026-10-02', 'Cosecha de agua de lluvia · Antequera', 2]] },
    { id: 'PR4', nombre: 'Proyecto de vida y plan de negocio', eje: 'Empleabilidad', aliado: 'Cámara de comercio local', meta: 200, unidad: 'estudiantes de 6.º con plan de vida', logro: 200, estado: 'Cumplido', inicio: '2026-03-01', fin: '2026-11-30', resp: 'Equipo de Programas',
      act: [['2026-05-15', 'Taller de proyecto de vida', 200], ['2026-09-20', 'Feria de emprendimientos estudiantiles', 86]] }];
  const alumni = [['Daniel Rojas', '2020', 'La Paz', 'Educación', 'Coach de Enseña por Bolivia', true], ['Valeria Torrez', '2020', 'Santa Cruz', 'Educación', 'Directora de unidad educativa', true], ['Fernando Ugarte', '2021', 'El Alto', 'Sector público', 'Técnico en educación municipal', false],
    ['Gabriela Paz', '2021', 'Cochabamba', 'Emprendimiento', 'Fundadora de una iniciativa de tecnología educativa', true], ['Iván Mendoza', '2022', 'Oruro', 'Educación', 'Coach de Enseña por Bolivia', true], ['Silvia Ticona', '2022', 'La Paz', 'Academia', 'Maestría en educación inclusiva', false],
    ['Raúl Chambi', '2023', 'Santa Cruz', 'Sociedad civil', 'Coordinador de proyectos juveniles', false], ['Elena Poma', '2023', 'La Paz', 'Educación', 'Maestra de secundaria en Viacha', true], ['Hugo Laura', '2024', 'Oruro', 'Empresa privada', 'Responsable de capacitación', false],
    ['Patricia Nina', '2024', 'La Paz', 'Educación', 'Docente universitaria', true], ['Mónica Salas', '2019', 'La Paz', 'Educación', 'Facilitadora de diplomados ExB', true], ['Óscar Ayala', '2019', 'Santa Cruz', 'Sector público', 'Asesor de política educativa', false]]
    .map((a, i) => ({ id: 'AL' + (i + 1), nombre: a[0], cohorte: a[1], ciudad: a[2], sector: a[3], ocupacion: a[4], mentor: a[5] }));
  const eventos = [{ id: 'EV1', nombre: 'Encuentro anual Alumni 2027', fecha: '2027-01-25', lugar: 'La Paz', cupo: 120, inscritos: 74 }, { id: 'EV2', nombre: 'Mentoría a la cohorte 2027', fecha: '2027-02-10', lugar: 'Virtual', cupo: 30, inscritos: 24 }, { id: 'EV3', nombre: 'Voluntariado: feria educativa rural', fecha: '2027-03-14', lugar: 'Achacachi', cupo: 40, inscritos: 12 }];
  const usuarios = [['Lucía Mendoza', 'lucia.mendoza@ensenaxbolivia.org', 'Coordinación de Formación', 'Activo', 'hoy 08:12'], ['Ricardo Salinas', 'ricardo.salinas@ensenaxbolivia.org', 'Equipo de Selección', 'Activo', 'hoy 09:40'], ['Daniel Rojas', 'daniel.rojas@ensenaxbolivia.org', 'Coach', 'Activo', 'hoy 07:55'],
    ['Carla Vargas', 'carla.vargas@ensenaxbolivia.org', 'Coach', 'Activo', 'ayer 18:20'], ['Teresa Gamarra', 'teresa.gamarra@ensenaxbolivia.org', 'Equipo de Programas', 'Activo', 'hoy 10:05'], ['Alejandra Ríos', 'alejandra.rios@ensenaxbolivia.org', 'Dirección', 'Activo', 'hace 3 días'],
    ['Soporte SIGE', 'sistemas@ensenaxbolivia.org', 'Administrador', 'Activo', 'hoy 06:00'], ['Mónica Salas', 'monica.salas@ensenaxbolivia.org', 'Facilitador', 'Activo', 'ayer 21:14'], ['Aliado consulta', 'aliado@ejemplo.org', 'Aliado (solo lectura)', 'Inactivo', 'hace 40 días']]
    .map((u, i) => ({ id: 'U' + (i + 1), nombre: u[0], email: u[1], rol: u[2], estado: u[3], ultimo: u[4] }));
  const integ = [['hoy 06:00', 'Moodle', 'Sincronización nocturna de notas (2 aulas)', 'OK'], ['hoy 06:00', 'Moodle', 'Lectura de avance y último acceso', 'OK'], ['hoy 05:58', 'Correo', 'Recordatorio a 3 participantes sin ingresar', 'OK'],
    ['ayer 22:10', 'Firma digital', 'Validación de certificado del firmante', 'OK'], ['ayer 17:42', 'Moodle', 'Matrícula de Fernando Apaza en DLC-M3-2026', 'Error: el usuario ya existe; se vinculó'], ['ayer 09:15', 'Google', 'Inicio de sesión rechazado: correo no registrado', 'Aviso']]
    .map((x, i) => ({ id: 'I' + i, f: x[0], sis: x[1], op: x[2], res: x[3] }));
  const bitacora = [['hoy 08:14', 'Lucía Mendoza', 'Sincronizó notas de DLP-M2-2026'], ['hoy 07:58', 'Daniel Rojas', 'Envió 2 visitas desde la app'], ['ayer 16:30', 'Ricardo Salinas', 'Aprobó a 6 postulantes en la parada 3'], ['ayer 11:02', 'Soporte SIGE', 'Cambió el rol de Mónica Salas a Facilitador']]
    .map(x => ({ f: x[0], u: x[1], a: x[2] }));
  const plantillasCorreo = [['Postulación recibida', 'Al enviar el formulario', true], ['Avanzaste de parada', 'Al aprobar una parada', true], ['Postulación observada', 'Al observar', true], ['Invitación a entrevista', 'Al agendar', true], ['Bienvenida al PLEC', 'Al asignar plaza', true], ['Recordatorio de ingreso a Moodle', '7 días sin ingresar', true], ['Certificado disponible', 'Al emitir', true], ['Encuesta anual Alumni', 'Cada diciembre', false]]
    .map((x, i) => ({ id: 'N' + i, nombre: x[0], cuando: x[1], activa: x[2] }));
  return { convocatorias: [{ id: 'c27', nombre: 'Convocatoria PLEC 2027–2028', apertura: '2026-10-01', cierre: '2027-01-20', cupos: 40, estado: 'Abierta', areas: 'Matemática, Ciencias, Lenguaje', deptos: 'La Paz, Santa Cruz, Oruro' }, { id: 'c26', nombre: 'Convocatoria PLEC 2026–2027', apertura: '2025-10-01', cierre: '2026-01-20', cupos: 36, estado: 'Cerrada', areas: 'Matemática, Ciencias, Lenguaje', deptos: 'La Paz, Santa Cruz, Oruro' }],
    paradas, postulantes, plazas, participantes, coaches, rutas, ediciones, certificados, criterios, visitas, aulas, proyectos, alumni, eventos, usuarios, integ, bitacora, plantillasCorreo, nextCert: cn };
})();
