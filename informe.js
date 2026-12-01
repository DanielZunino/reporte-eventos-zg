/* =====================================================================
* INFORME DE REPORTE E INVESTIGACIÓN DE EVENTO — formato aprobado (caso 2026-004)
* Se arma en el navegador con pdfmake (texto real, no imagen) y se le agregan
* como anexo los PDF originales firmados con pdf-lib. Numeración de página continua.
* Integra Prevención SpA — Daniel Zunino Urrutia
* ===================================================================== */
(function (root) {
'use strict';
var C = { az: '#286931', az2: '#578a5e', na: '#70492d', na2: '#624028', ve: '#2e7d32', ro: '#c62828', tx: '#1f2733', gris: '#6b778c',
borde: '#c9d3e3', lab: '#eaf0f8', tira: '#f3f6fb', decl: '#f5f7fc' };
var W = 505;                         // ancho útil (A4 595 - márgenes 45+45)
var LH = 1.2;                        // alto de línea de Lato
var MED = null;                      // medidor de texto (se inyecta)
function s(x) { return x == null ? '' : String(x).trim(); }
function vacio(x) { x = s(x); return !x || x === '—' || x === '-' || x === '–' || /^(no s[eé]|pendiente)$/i.test(x); }
function ni(x, fem) { return vacio(x) ? (fem ? 'No informada' : 'No informado') : s(x); }
function dma(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '-' + m[2] + '-' + m[1] : x; }
function aFecha(x) { x = s(x); var m = x.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
m = x.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/); return m ? new Date(+m[3], +m[2] - 1, +m[1]) : null; }
function siNo(x) { x = s(x).toUpperCase(); return x === 'SI' || x === 'SÍ' ? 'Sí' : x === 'NO' ? 'No' : s(x); }
function frase(x) { x = s(x); if (x && x === x.toUpperCase() && /[A-ZÁÉÍÓÚÑ]{3}/.test(x)) x = x.charAt(0) + x.slice(1).toLowerCase(); return x; }
function titulo(x) { return s(x).toLowerCase().replace(/(^|\s|-)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
function rutF(r) { r = s(r).toUpperCase().replace(/[^0-9K]/g, ''); if (r.length < 2) return s(r); var c = r.slice(0, -1), dv = r.slice(-1);
return c.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + dv; }
function fonoF(t) { var d = s(t).replace(/\D/g, ''); if (d.length === 11 && d.indexOf('56') === 0) d = d.slice(2);
return d.length === 9 ? d[0] + ' ' + d.slice(1, 5) + ' ' + d.slice(5) : s(t); }
function quitaComillas(x) { return s(x).replace(/^[“"«]+|[”"»]+$/g, '').trim(); }
function tiene(d, t) { return (d.tipos || []).indexOf(t) > -1; }
function lesion(d) { return tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto') || tiene(d, 'Posible enfermedad profesional'); }
function docOAL(d) { var a = tiene(d, 'Accidente del trabajo') || tiene(d, 'Accidente de trayecto'), e = tiene(d, 'Posible enfermedad profesional'); return a && e ? 'DIAT / DIEP' : a ? 'DIAT' : e ? 'DIEP' : 'DIAT / DIEP'; }
var FEM = /^(Muñeca|Mano|Cadera|Oreja|Rodilla|Pantorrilla|Canilla|Espalda|Nariz|Boca|Cara|Cabeza|Nuca|Zona|Pierna)/;
function parteTxt(n) { var m = s(n).match(/^(.*) (der|izq)\.$/); if (!m) return s(n); var b = m[1], dd = m[2] === 'der';
if (b === 'Dedos mano') return 'Dedos de la mano ' + (dd ? 'derecha' : 'izquierda'); if (b === 'Dedos pie') return 'Dedos del pie ' + (dd ? 'derecho' : 'izquierdo');
return b + ' ' + (FEM.test(b) ? (dd ? 'derecha' : 'izquierda') : (dd ? 'derecho' : 'izquierdo')); }
function esLK(d) { return tiene(d, 'Ley Karin'); }
function edadEn(nac, f) { var n = aFecha(nac); if (!n || !f) return null; var e = f.getFullYear() - n.getFullYear();
if (f < new Date(f.getFullYear(), n.getMonth(), n.getDate())) e--; return e; }
function antig(ing, f) { var i = aFecha(ing); if (!i || !f) return ''; var mm = (f.getFullYear() - i.getFullYear()) * 12 + (f.getMonth() - i.getMonth());
if (f.getDate() < i.getDate()) mm--; if (mm < 0) return ''; var a = Math.floor(mm / 12), m = mm % 12;
return (a ? a + (a === 1 ? ' año' : ' años') + (m ? ' y ' : '') : '') + (m || !a ? m + (m === 1 ? ' mes' : ' meses') : '') + ' al día del evento'; }
function rico(t, base) {
var out = [], re = /\*\*([^*]+)\*\*/g, i = 0, m; t = s(t);
while ((m = re.exec(t))) { if (m.index > i) out.push({ text: t.slice(i, m.index) }); out.push({ text: m[1], bold: true }); i = re.lastIndex; }
if (i < t.length) out.push({ text: t.slice(i) });
return Object.assign({ text: out.length ? out : '' }, base || {});
}
function parrafos(t) { return s(t).split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(String); }
function viñetas(t) { // líneas con • -> lista; si no, párrafo
var ls = s(t).split('\n').map(function (x) { return x.trim(); }).filter(String);
if (ls.length && ls.every(function (x) { return /^[•\-·*]/.test(x); }))
return { ul: ls.map(function (x) { var y = quitaComillas(x.replace(/^[•\-·*]\s*/, '')).replace(/\.?$/, '.'); return rico(y); }), margin: [0, 0, 0, 0] };
return { stack: ls.map(function (x) { return rico(quitaComillas(x.replace(/^[•\-·*]\s*/, '')), { margin: [0, 0, 0, 3] }); }) };
}
function lineas(txt, size, bold, ancho) {
if (!MED) return Math.max(1, Math.ceil(s(txt).length * size * 0.5 / ancho));
var n = 0;
s(txt).split('\n').forEach(function (par) {
var pal = par.split(/\s+/).filter(String), lin = 0, cnt = 1, sp = MED(' ', size, bold);
pal.forEach(function (p) { var w = MED(p, size, bold); if (lin && lin + sp + w > ancho) { cnt++; lin = w; } else lin = lin ? lin + sp + w : w; });
n += cnt;
});
return Math.max(1, n);
}
function altoTexto(txt, size, bold, ancho) { return lineas(txt, size, bold, ancho) * size * LH; }
function sobre(n, x, y, w) { return { columns: [{ width: w, stack: [n] }], relativePosition: { x: x, y: y } }; }
function tituloSeccion(n, t, necesita) {
return { esSec: true, margin: [0, 14, 0, 6], stack: [
{ columns: [
{ width: 17, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 17, h: 17, r: 2.5, color: C.na }] },
sobre({ text: String(n), color: '#fff', bold: true, fontSize: 9, alignment: 'center' }, 0, -14.6, 17)] },
{ text: t, color: C.az, bold: true, fontSize: 12.5, margin: [7, 0.5, 0, 0] }] },
{ canvas: [{ type: 'line', x1: 0, y1: 5, x2: W, y2: 5, lineWidth: 1.2, lineColor: C.az }] }] };
}
function subtitulo(t, necesita) { return { text: t, color: C.az2, bold: true, fontSize: 10, margin: [0, 9, 0, 4] }; }
var bordeL = function (c) { return { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; },
hLineColor: function () { return c || C.borde; }, vLineColor: function () { return c || C.borde; },
paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4.5; }, paddingBottom: function () { return 4.5; } }; };
function kv(pares) {
pares = pares.filter(Boolean);
var body = [], fila = [];
pares.forEach(function (p) {
var lab = { text: p[0], bold: true, fontSize: 7.6, color: C.az, fillColor: C.lab, margin: [0, 1, 0, 0] };
var val = typeof p[1] === 'object' && p[1] !== null && !Array.isArray(p[1]) ? p[1] : { text: s(p[1]), fontSize: 9 };
if (p[2] === 'full') { if (fila.length) { fila.push({ text: '', colSpan: 2 }, {}); body.push(fila); fila = []; }
val.colSpan = 3; body.push([lab, val, {}, {}]); return; }
fila.push(lab, val);
if (fila.length === 4) { body.push(fila); fila = []; }
});
if (fila.length) { fila[1].colSpan = 3; fila.push({}, {}); body.push(fila); }
return { table: { widths: [104, 138, 96, '*'], body: body, dontBreakRows: true }, layout: bordeL() };
}
function cajaRedonda(contenido, alto, opt) {
opt = opt || {};
var w = opt.w || W;
return { width: w, stack: [
{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: alto, r: opt.r == null ? 6 : opt.r, color: opt.fondo || '#fff', lineColor: opt.borde || C.borde, lineWidth: opt.lw || 1 }] },
sobre({ stack: contenido }, opt.pad || 9, -alto + (opt.pad || 9), w - 2 * (opt.pad || 9))], margin: opt.margin || [0, 0, 0, 0] };
}
var CAT_TXT = { 'Acción insegura': 'ACCIÓN INSEGURA', 'Condición del equipo': 'CONDICIÓN DEL EQUIPO', 'Condición del entorno': 'CONDICIÓN DEL ENTORNO',
'Organización': 'ORGANIZACIÓN', 'Factor personal': 'FACTOR PERSONAL', 'Factor del trabajo': 'FACTOR DEL TRABAJO' };
function letrasArbol(arbol) {
var ns = (arbol || []).filter(function (n) { return s(n.txt); }), map = {};
var hijos = function (p) { return ns.filter(function (n) { return (n.padre || '') === p; }); };
var raiz = hijos('')[0];
if (!raiz) return { ns: ns, map: map, raiz: null, hijos: hijos };
var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
hijos(raiz.id).forEach(function (n, i) {
var L = ABC[i] || ('Z' + i); map[n.id] = L;
(function rec(p, pref) { hijos(p.id).forEach(function (h, j) { var k = pref + (pref.length > 1 && /\d$/.test(pref) ? '.' : '') + (j + 1); map[h.id] = k; rec(h, k); }); })(n, L);
});
hijos('').slice(1).forEach(function (r) { map[r.id] = map[r.id] || '?'; });
return { ns: ns, map: map, raiz: raiz, hijos: hijos };
}
function cajaCausa(n, A, ancho) {
var hs = A.hijos(n.id), fondo = !hs.length, principal = !!n.principal;
var col = fondo && !principal ? C.na2 : C.az2, fill = fondo && !principal ? '#fff6ec' : '#eef3ee';
var etq = 'CAUSA ' + A.map[n.id] + (n.cat && CAT_TXT[n.cat] ? ' · ' + CAT_TXT[n.cat] : '');
var marca = n.tipo === 'P' ? '[Permanente]' : '[Variación]';
var pill = principal ? 'CAUSA PRINCIPAL' : fondo ? 'CAUSA DE FONDO' : '';
var pad = 9, wi = ancho - pad * 2;
var hTxt = altoTexto(n.txt, 9, false, wi);
var alto = pad + 7.5 * LH + 5 + hTxt + (pill ? 18 : 2) + pad - 2; EST.v += 0;
var cont = [
{ text: [{ text: etq + '  ', bold: true, color: col, fontSize: 7.2 }, { text: marca, color: col, fontSize: 7.2, bold: true }], margin: [0, 0, 0, 5] },
{ text: s(n.txt), fontSize: 9, color: C.tx }];
if (pill) {
var pw = MED ? MED(pill, 6.6, true) + 18 : 80;
cont.push({ columns: [{ text: '' }, { width: pw, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: pw, h: 12, r: 6, color: C.na }] },
sobre({ text: pill, color: '#fff', bold: true, fontSize: 6.6, alignment: 'center' }, 0, -10.4, pw)] }], margin: [0, 5, 0, 0] });
}
return cajaRedonda(cont, alto, { w: ancho, fondo: fill, borde: col, lw: 1.1, r: 7, pad: pad });
}
function flecha(ancho, txt, cx) { // flecha corta hacia abajo con texto "¿por qué?"
cx = cx == null ? ancho / 2 : cx;
return { stack: [
{ canvas: [{ type: 'line', x1: cx, y1: 0, x2: cx, y2: 11, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: cx - 3.5, y: 9 }, { x: cx + 3.5, y: 9 }, { x: cx, y: 14 }] }] },
txt ? sobre({ text: txt, italics: true, fontSize: 7, color: C.gris }, cx + 6, -12, 120) : { text: '' }], margin: [0, 2, 0, 3] };
}
var EST = { v: 0 };
function altoCaja(n, A, ancho) { var pill = n.principal || !A.hijos(n.id).length; return 9 + 7.5 * LH + 5 + altoTexto(n.txt, 9, false, ancho - 18) + (pill ? 18 : 2) + 7; }
function arbolPdf(d) {
var A = letrasArbol(d.arbol);
if (!A.raiz) return null;
var ramas = A.hijos(A.raiz.id), out = [];
out.push({ text: 'Árbol de causas', color: C.az, bold: true, fontSize: 10.5, margin: [0, 12, 0, 1] });
out.push({ text: [{ text: 'Se lee desde el hecho final (arriba) hacia sus antecedentes. ' }, { text: 'Variación', bold: true }, { text: ' = algo distinto a lo habitual' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: '; ' } : { text: '.' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: 'Permanente', bold: true } : { text: '' },
ramas.concat(A.ns).some(function (n) { return n.tipo === 'P'; }) ? { text: ' = condición que siempre estaba.' } : { text: '' }],
fontSize: 7.4, color: C.gris, margin: [0, 0, 0, 8] });
var totalAlto = 40, wf = 300, hf = 9 + 7.2 * LH + 5 + altoTexto(A.raiz.txt, 9.5, false, wf - 18) + 9;
out.push({ columns: [{ text: '' }, cajaRedonda([{ text: 'HECHO FINAL', bold: true, color: C.ro, fontSize: 7.2, margin: [0, 0, 0, 5] },
{ text: s(A.raiz.txt), fontSize: 9.5 }], hf, { w: wf, fondo: '#fdecea', borde: C.ro, lw: 1.1, r: 7 }), { text: '' }] });
totalAlto += hf;
if (!ramas.length) return { stack: out, unbreakable: true, _alto: totalAlto };
for (var k = 0; k < ramas.length; k += 3) {
var fila = ramas.slice(k, k + 3), n = fila.length, gap = 20, cw = n === 1 ? 260 : (W - gap * (n - 1)) / n;
var x0 = n === 1 ? (W - cw) / 2 : 0, centros = fila.map(function (_, i) { return x0 + i * (cw + gap) + cw / 2; });
if (k === 0) { // conector desde el hecho final
var lin = [{ type: 'line', x1: W / 2, y1: 0, x2: W / 2, y2: 8, lineWidth: 1.4, lineColor: C.az }];
if (n > 1) lin.push({ type: 'line', x1: centros[0], y1: 8, x2: centros[n - 1], y2: 8, lineWidth: 1.4, lineColor: C.az });
centros.forEach(function (c) { lin.push({ type: 'line', x1: c, y1: 8, x2: c, y2: 16, lineWidth: 1.4, lineColor: C.az },
{ type: 'polyline', closePath: true, color: C.az, points: [{ x: c - 3.5, y: 14 }, { x: c + 3.5, y: 14 }, { x: c, y: 19 }] }); });
out.push({ stack: [{ canvas: lin }, sobre({ text: '¿por qué pasó?', italics: true, fontSize: 7, color: C.gris }, W / 2 + 6, -19, 120)], margin: [0, 2, 0, 4] });
} else out.push({ text: '', margin: [0, 8, 0, 0] });
var altFila = 0;
fila.forEach(function (r) { var h = altoCaja(r, A, cw); (function rec(p, prof) { A.hijos(p.id).forEach(function (x) { h += 21 + altoCaja(x, A, cw - Math.min(prof, 3) * 10); rec(x, prof + 1); }); })(r, 1); altFila = Math.max(altFila, h); });
totalAlto += altFila + 30;
out.push({ columns: fila.map(function (r) {
var st = [cajaCausa(r, A, cw)];
(function rec(p, prof) {
A.hijos(p.id).forEach(function (h) { var ind = Math.min(prof, 3) * 10;
st.push(flecha(cw, '¿por qué?', cw / 2));
st.push({ margin: [ind, 0, 0, 0], stack: [cajaCausa(h, A, cw - ind)] }); rec(h, prof + 1); });
})(r, 1);
return { width: cw, stack: st };
}), columnGap: gap, margin: [x0, 0, 0, 0] });
}
return { stack: out, unbreakable: true, _alto: totalAlto };
}
function construir(d, X) {
X = X || {};
var t = d.trabajador || {}, srv = d._srv || {}, lk = esLK(d), les = lesion(d);
var fEv = aFecha(d.fecha) || aFecha(d.fechaDMA), cont = [], nSec = 0;
var cliente = s(X.cliente) || 'ZG SPA';
var sec = function (tit, nec) { nSec++; return tituloSeccion(nSec, tit, nec); };
var secNum = {};
var cabTxt = [{ text: 'REPORTE E INVESTIGACIÓN DE EVENTO', color: '#fff', bold: true, fontSize: 17 },
{ text: cliente.toUpperCase(), color: C.na, bold: true, fontSize: 9, margin: [0, 4, 0, 0] }];
if (!(X.logo && X.logo.data)) X.logo = { data: 'data:image/png;base64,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' };
var cabLogo = X.logo && X.logo.data ? [{ columns: [{ width: '*', stack: cabTxt }, { width: 68, table: { widths: [64], body: [[{ image: X.logo.data, fit: [58, 28], alignment: 'center', margin: [3, 4, 3, 4], fillColor: '#ffffff' }]] }, layout: 'noBorders' }] }] : cabTxt;
cont.push(cajaRedonda(cabLogo, 62, { fondo: C.az, borde: C.az, r: 6, pad: 13 }));
var tipoTxt = (d.tipos || []).join(' + ') + (d.gravedad ? ' (' + d.gravedad.toLowerCase() + ')' : '');
var celda = function (l, v) { return { stack: [{ text: l, fontSize: 6.4, color: C.gris, bold: true, characterSpacing: 0.3 }, { text: v, bold: true, fontSize: 10, color: C.tx, margin: [0, 3, 0, 0] }], fillColor: C.tira }; };
cont.push({ margin: [0, 9, 0, 0], table: { widths: [150, 98, 92, '*'], body: [[celda('EMPRESA', ni(t.empresa, true) + (t.condicion === 'EXTERNO' ? ' (persona externa)' : t.condicion === 'NO INSCRITO' ? ' (no inscrito en la nómina)' : '')), celda('SUCURSAL', titulo(t.sucursal || d.sucursal)), celda('CASO N°', s(d.id)), celda('TIPO DE EVENTO', tipoTxt)]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 8; }, paddingRight: function () { return 6; }, paddingTop: function () { return 6; }, paddingBottom: function () { return 7; } } });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal')
cont.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ text: 'ACCIDENTE ' + d.gravedad.toUpperCase() + ': se suspenden las faenas afectadas y se avisa de inmediato a la Inspección del Trabajo y a la SEREMI de Salud (art. 76 Ley 16.744).', bold: true, color: '#8e0000', fontSize: 9, fillColor: '#fdecea' }]] }, layout: bordeL(C.ro) });
var lugarEv = function (d) { var ts = s((d.trabajador || {}).sucursal);
      if (!vacio(d.lugarOtro)) return ['Sucursal o lugar del evento', 'Fuera de sucursal: ' + s(d.lugarOtro)];
      if (!vacio(d.sucursalEvento) && s(d.sucursalEvento).toUpperCase() !== ts.toUpperCase()) return ['Sucursal o lugar del evento', titulo(d.sucursalEvento) + ' (el trabajador pertenece a ' + titulo(ts) + ')'];
      return null; };
    var horaTxt = vacio(d.hora) ? 'No informada' : s(d.hora) + ((d.horaDecl ? d.horaDecl === d.hora : (srv.declTrabajador || srv.autorreporte)) ? ' (según declaración)' : '');
var horario = vacio(d.horaEntrada) && vacio(d.horaSalida) ? 'No informado' : ni(d.horaEntrada) + ' a ' + ni(d.horaSalida);
var dot = vacio(d.hombres) && vacio(d.mujeres) ? 'No informada' : (s(d.hombres) || '0') + (+d.hombres === 1 ? ' hombre' : ' hombres') + ' / ' + (s(d.mujeres) || '0') + (+d.mujeres === 1 ? ' mujer' : ' mujeres');
var b1 = [sec('Datos generales del evento'), kv([['Fecha del evento', dma(d.fechaDMA || d.fecha)], ['Hora aproximada', horaTxt],
lugarEv(d), ['Área / lugar exacto', ni(d.area)], ['Horario de trabajo ese día', horario],
['Dotación de la sucursal', dot], ['Dirección del lugar', ni(d.lugarDireccion, true)],
d.gravedad ? ['Gravedad', d.gravedad] : null,
(d.afectados || []).length ? ['Otras personas afectadas', (d.afectados || []).map(function (a) { return titulo(s(a.nombre)) + (vacio(a.run) ? '' : ' (RUN ' + s(a.run) + ')') + (vacio(a.cargo) ? '' : ', ' + s(a.cargo)); }).join(' · '), 'full'] : null])];
cont.push({ stack: b1 });
if (tiene(d, 'Daño material')) {
cont.push({ stack: [subtitulo('Daño material producido'), kv([
['Bien / vehículo afectado', ni(d.danoBien)], ['Patente / código', ni(d.danoCodigo)],
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Marca / modelo / año', ni(d.danoMarca)] : null,
!vacio(d.danoMarca) || !vacio(d.danoPropietario) ? ['Propietario', ni(d.danoPropietario)] : null,
['Descripción del daño', ni(d.danoDescPdf || d.danoDesc, true)], ['¿Involucra terceros?', ni(siNo(d.danoTerceros))],
['Costo estimado', ni(d.danoCosto), 'full']])], unbreakable: true });
}
if (tiene(d, 'Accidente de trayecto'))
cont.push({ stack: [subtitulo('Datos del trayecto'), kv([['Sentido', ni(d.trayectoSentido)], ['Medio de transporte', ni(d.trayectoMedio)],
['Origen', ni(d.trayectoOrigen)], ['Destino', ni(d.trayectoDestino)], ['Medio de prueba', ni(d.trayectoPrueba), 'full']])], unbreakable: true });
if (tiene(d, 'Posible enfermedad profesional'))
cont.push({ stack: [subtitulo('Posible enfermedad profesional (DIEP)'), kv([['Agente / factor sospechado', ni((d.epAgente || []).join(', '))], ['Inicio de síntomas', ni(dma(d.epInicio))],
['Síntomas que refiere', ni(d.epSintomas), 'full'], ['Tiempo de exposición', ni(d.epExposicion)], ['Tareas y frecuencia', ni(d.epTareas)]])], unbreakable: true });
if (d.gravedad === 'Grave' || d.gravedad === 'Fatal') {
var P = d.protocolo || {}, PR = [['suspension', 'Suspender faenas afectadas'], ['inspeccion', 'Aviso a la Inspección del Trabajo'], ['seremi', 'Aviso a la SEREMI de Salud'], ['mutual', 'Aviso a la mutualidad']];
cont.push({ stack: [subtitulo('Protocolo de accidente ' + d.gravedad.toLowerCase()), tablaAzul(['Acción', 'Estado', 'Fecha y hora', 'Detalle'], [150, 60, 80, '*'],
PR.map(function (x) { var o = P[x[0]] || {}; return [x[1], { text: o.e || 'Pendiente', bold: true, color: o.e === 'Hecho' ? C.ve : C.ro }, s(o.f).replace('T', ' ') || '—', s(o.det) || '—']; }))], unbreakable: true });
}
var e = edadEn(t.nacimiento, fEv), ant = antig(t.ingreso, fEv);
var nacTxt = vacio(t.nacimiento) ? 'No informado' : (e != null && e >= 15 && e <= 90 ? dma(t.nacimiento) + ' — ' + e + ' años' : dma(t.nacimiento) + ' (por confirmar)');
var ingTxt = vacio(t.ingreso) ? 'No informado' : (ant ? dma(t.ingreso) + ' — ' + ant : dma(t.ingreso) + ' (por confirmar)');
var est = vacio(d.estatura) ? 'No informado' : (/[,.]/.test(d.estatura) || +d.estatura < 3 ? s(d.estatura).replace('.', ',') + ' m' : (+d.estatura / 100).toFixed(2).replace('.', ',') + ' m');
cont.push({ stack: [sec(lk && (d.tipos || []).length === 1 ? 'Datos de la persona denunciante' : 'Datos del trabajador'), kv([
['Nombre completo', ni(t.nombre)], ['RUN (C.D.I.)', ni(rutF(t.run))],
['Dirección', ni(titulo(t.direccion) === t.direccion ? t.direccion : t.direccion, true)], ['Comuna', ni(titulo(t.comuna), true)],
['Teléfono', ni(fonoF(t.telefono))], ['Nacionalidad', ni(titulo(t.nacionalidad), true)],
['Fecha de nacimiento / Edad', nacTxt], les ? ['Estatura / Peso', est + ' / ' + (vacio(d.peso) ? 'No informado' : s(d.peso) + ' kg')] : ['Cargo / oficio', ni(frase(t.cargo || d.oficio))],
les ? ['Cargo / oficio', ni(frase(t.cargo || d.oficio))] : ['Tipo de contrato', ni(d.contrato)],
les ? ['Tipo de contrato', ni(d.contrato)] : ['Fecha de ingreso / Antigüedad', ingTxt],
les ? ['Fecha de ingreso / Antigüedad', ingTxt] : ['Sistema de salud', ni(t.salud)],
les ? ['Sistema de salud', ni(t.salud)] : ['Contacto de emergencia', ni(t.emergencia)],
les ? ['Contacto de emergencia', ni(t.emergencia)] : ['Jefatura directa', ni(t.jefatura, true)],
les ? ['Jefatura directa', ni(t.jefatura, true)] : null])], unbreakable: true });
if (les) {
var evaB = null;
if (d.eva !== '' && d.eva != null) {
var EV = ['#1b9e3e', '#5cb85c', '#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff7043', '#f4511e', '#e53935', '#b71c1c'];
evaB = { margin: [0, 6, 0, 0], table: { widths: Array(11).fill('*'), body: [EV.map(function (c, i) { var on = String(d.eva) === String(i);
return { text: String(i), alignment: 'center', bold: on, fontSize: on ? 11 : 8.5, color: i > 7 || on ? '#fff' : '#333', fillColor: on ? '#000' : c }; })] },
layout: { hLineWidth: function () { return 1.5; }, vLineWidth: function () { return 1.5; }, hLineColor: function () { return '#fff'; }, vLineColor: function () { return '#fff'; } } };
}
cont.push({ stack: [sec(tiene(d, 'Posible enfermedad profesional') && !tiene(d, 'Accidente del trabajo') && !tiene(d, 'Accidente de trayecto') ? 'Molestia y atención' : 'Lesión y atención', 160),
kv([['Parte(s) del cuerpo', ni((d.partes || []).map(parteTxt).join(', ')), 'full'], ['Tipo de lesión', ni(d.tipoLesion)], ['Dolor (EVA 0 a 10)', d.eva === '' || d.eva == null ? 'No informado' : String(d.eva)],
['¿Requiere atención inmediata?', ni(siNo(d.requiereAtencion))], ['¿Acepta derivación al OAL?', ni(siNo(d.aceptaDerivacion))],
s(d.aceptaDerivacion).toUpperCase() === 'NO' ? ['Motivo de la negativa', ni(d.motivoNegativa), 'full'] : null,
['Centro de atención', ni(d.centro)], ['Folio ' + docOAL(d), ni(d.folioDiat)],
['Reposo', vacio(d.reposoDesde) ? 'No informado' : dma(d.reposoDesde) + (d.reposoHasta ? ' al ' + dma(d.reposoHasta) : '')], ['Días perdidos', ni(d.diasPerdidos)],
['Fecha de alta', ni(dma(d.fechaAlta), true)]]), evaB || { text: '' }], unbreakable: true });
}
if (!lk || (d.tipos || []).length > 1) cont.push(bloqueDeclaracion(d, X, sec, secNum));
if (lk) cont.push({ stack: [sec('Denuncia Ley Karin (Ley 21.643)'), kv([['Conducta denunciada', ni((d.lkConducta || []).join(', ')), 'full'],
['Recepción de la denuncia', ni(dma(d.lkRecepcion), true)], ['Forma de recepción', ni(d.lkForma, true)], ['Persona denunciada', ni(d.lkDenunciado, true), 'full'],
['Relato de los hechos', ni(d.lkRelato), 'full'], ['Medidas de resguardo', ni((d.lkResguardo || []).join(', ')), 'full'], ['Investigación', ni(d.lkInvestiga, true)],
['Aviso a la Dirección del Trabajo', ni(dma(d.lkAvisoDT))], ['Derivación psicológica OAL', ni(siNo(d.lkPsico), true)]])] });
var tl = lineaTiempo(d);
if (tl || (d.testigos || []).some(function (w) { return s(w.nombre); })) {
var bloq = [sec('Investigación del evento', tl ? Math.min((tl._alto || 200) + 30, 600) : 120)];
if (tl) bloq.push(tl);
var tes = (d.testigos || []).filter(function (w) { return s(w.nombre); });
if (tes.length) {
bloq.push(subtitulo('Testigos'));
bloq.push(tablaAzul(['N°', 'Nombre', 'Calidad', 'Lo que informa'], [20, 120, 80, '*'], tes.map(function (w, i) {
return [String(i + 1), { text: [{ text: s(w.nombre) }, { text: w.externo === 'SI' ? '\nExterno' + (w.empresaExt ? ': ' + w.empresaExt : '') : (w.cargo ? '\n' + frase(w.cargo) : ''), fontSize: 7.5, color: C.gris }] },
ni(w.clase), vacio(w.relato) ? { text: 'Sin relato registrado (ver anexos si respondió por enlace).', color: C.gris, italics: true } : { stack: parrafos(w.relato).map(function (p) { return rico(p, { margin: [0, 0, 0, 3] }); }) }];
})));
}
cont.push({ stack: bloq });
}
var hayCausas = ['accInseguras', 'condInseguras', 'factPersonales', 'factTrabajo'].some(function (k) { return !vacio(d[k]); });
var arb = arbolPdf(d);
if (hayCausas || arb) {
secNum.causas = nSec + 1;
var bc = [sec('Causas del evento', 200)];
if (hayCausas) bc.push(cuadrosCausas(d));
cont.push({ stack: bc });
if (arb) cont.push(arb);
}
var A = letrasArbol(d.arbol);
var meds = (d.inmediatas || []).map(function (m) { return Object.assign({ _inm: true }, m); }).concat(d.medidas || []).filter(function (m) { return s(m.medida); });
var vistas = {}; meds = meds.filter(function (m) { var k = s(m.medida).toLowerCase().replace(/\W+/g, ''); if (vistas[k]) return false; vistas[k] = 1; return true; });
if (meds.length) {
cont.push({ stack: [sec('Medidas correctivas', 110), tablaAzul(['N°', 'Medida', 'Atiende', 'Responsable / firma', 'Plazo', 'Estado'], [20, '*', 52, 108, 58, 56],
meds.map(function (m, i) {
var at = (m.atiende || []).map(function (id) { return A.map[id] ? 'Causa ' + A.map[id] : ''; }).filter(String);
var resp = (m.responsables && m.responsables.length ? m.responsables : s(m.responsable).split(/\s*;\s*|\n/)).filter(String);
var cum = m.estado === 'Cumplida';
return [{ text: String(i + 1), alignment: 'center' }, { text: s(m.medida) }, { text: at.length ? at.join('\n') : 'General', alignment: 'center' },
{ text: resp.length ? resp.join('\n') : 'Por asignar', color: resp.length ? C.tx : C.ro }, { text: m._inm ? 'Inmediato' : (dma(m.plazo) || 'Por definir'), alignment: 'center' },
{ text: cum ? 'Cumplida' + (m.cumplida ? '\n' + dma(m.cumplida) : '') : 'Pendiente', bold: true, color: cum ? C.ve : C.na2, alignment: 'center' }];
}), true)] });
}
var concl = (d.conclusiones || []).filter(function (c) { return c && !vacio(c.x); });
if (concl.length) {
var CC = [C.az, C.ro, C.na, C.az2, C.ve, '#6a1b9a', '#00838f'];
cont.push({ stack: [sec('Conclusiones', 120), { _alto: concl.reduce(function (a, c) { return a + Math.ceil((s(c.x).length + 30) / 105) * 10.5 + 11; }, 0), table: { widths: [22, '*'], dontBreakRows: true, body: concl.map(function (c, i) {
return [{ stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 15, h: 15, r: 2.5, color: CC[i % CC.length] }] }, sobre({ text: String(i + 1), color: '#fff', bold: true, fontSize: 8.5, alignment: 'center' }, 0, -13.2, 15)], fillColor: '#f7f9fd' },
{ text: [{ text: s(c.t) ? s(c.t).replace(/\.?$/, '. ') : '', bold: true }].concat(rico(c.x).text), fontSize: 8.8, fillColor: '#f7f9fd', lineHeight: 1.08 }];
}) }, layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i, n) { return i === 1 ? 0 : 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function (i) { return i ? 2 : 5; }, paddingRight: function () { return 6; }, paddingTop: function () { return 5; }, paddingBottom: function () { return 5; } } },
vacio(d.porConfirmar) ? { text: '' } : { text: [{ text: 'Por confirmar: ', bold: true }, { text: s(d.porConfirmar) }], fontSize: 7.6, color: C.gris, margin: [0, 4, 0, 0] }] });
}
if (!esLK(d) && (s(d.ds44Part) || s(d.ds44Genero) || s(d.ds44Cphs) || s(d.ds44Matriz))) {
var grave = d.gravedad === 'Grave' || d.gravedad === 'Fatal', gen = s((d.trabajador || {}).genero);
cont.push({ stack: [sec('Cumplimiento del DS 44 (art. 71)', 150), kv([
['Metodología', 'Árbol de causas (metodología del organismo administrador).'],
['Participación de los trabajadores', ni(d.ds44Part)],
['Representante de los trabajadores', ni(d.ds44Repr)],
gen ? ['Sexo del trabajador', /^F/i.test(gen) ? 'Mujer' : /^M/i.test(gen) ? 'Hombre' : titulo(gen)] : null,
['Comité Paritario informado el', ni(dma(d.ds44Cphs))],
grave ? ['Sesión extraordinaria del comité', ni(dma(d.ds44CphsExt))] : null,
['Matriz de riesgos revisada', s(d.ds44Matriz) ? s(d.ds44Matriz) + (s(d.ds44MatrizF) ? ' (' + dma(d.ds44MatrizF) + ')' : '') : 'No informado'],
['Enfoque de género', { text: ni(d.ds44Genero), fontSize: 9 }, 'full']]) ] });
}
var parts = (d.participantes || []).filter(function (p) { return s(p.nombre); });
if (!parts.length) parts = [{}, {}];
cont.push({ stack: [sec('Participantes de la investigación', 110), tablaAzul(['N°', 'Nombre', 'RUN', 'Cargo', 'Firma'], [20, 160, 80, 110, '*'],
parts.map(function (p, i) { return [{ text: String(i + 1), alignment: 'center', margin: [0, 10, 0, 10] }, { text: s(p.nombre), margin: [0, 10, 0, 10] },
{ text: rutF(p.run), alignment: 'center', margin: [0, 10, 0, 10] }, { text: frase(p.cargo), margin: [0, 10, 0, 10] }, { text: '' }]; }), true)] });
var fotos = (X.fotos || []).filter(function (f) { return f.data; });
var vids = (X.videos || srv.videos || []);
if (fotos.length || vids.length) {
var bf = [sec('Registro fotográfico' + (vids.length ? ' y videos' : ''), 260)];
fotos.forEach(function (f, i) { f._n = i + 1; });
var i = 0;
while (i < fotos.length) {
var f = fotos[i], ancha = f.w && f.h && f.w > f.h * 1.25;
if (ancha) { bf.push({ _alto: 200, stack: [{ image: f.data, fit: [380, f.w / f.h > 4 ? 90 : 170], alignment: 'center' }, pie(f)], margin: [0, 6, 0, 6], unbreakable: true }); i++; continue; }
var grupo = []; while (i < fotos.length && grupo.length < 3 && !(fotos[i].w > fotos[i].h * 1.25)) grupo.push(fotos[i++]);
bf.push({ _alto: 275, columns: grupo.map(function (g) { return { width: (W - 24) / 3, stack: [{ image: g.data, fit: [(W - 24) / 3, 245], alignment: 'center' }, pie(g)] }; }), columnGap: 12, margin: [0, 6, 0, 6], unbreakable: true });
}
if (vids.length) {
bf.push(subtitulo('Videos (medios de prueba en la carpeta del caso)'));
bf.push({ ul: vids.map(function (v, k) { return { text: [{ text: 'Video ' + (k + 1) + (s(v.nota) ? ' — ' + s(v.nota) : '') + ': ' }, { text: s(v.nombre) || 'ver video', link: v.url, color: C.az2, decoration: 'underline' }], fontSize: 8.6 }; }) });
}
cont.push({ stack: bf });
}
cont.push({ text: 'Registrado por: ' + (s(d.registradoPor) || s(X.usuario)) + (/asesor/i.test(s(d.registradoPor)) || !/Zunino/i.test(s(d.registradoPor)) ? '' : ', Asesor en Prevención de Riesgos') +
' · Documento generado el ' + s(X.generado || '').slice(0, 10) + '.', fontSize: 7.6, color: C.gris, margin: [0, 12, 0, 0] });
return cont;
}
function pie(f) { return { text: [{ text: 'Foto ' + f._n, bold: true }, { text: s(f.nota) ? ' — ' + s(f.nota) : '' }], fontSize: 7.4, color: C.gris, alignment: 'center', margin: [0, 4, 0, 0] }; }
function tablaAzul(cabeza, anchos, filas, cebra) {
var est = 22; filas.forEach(function (r) { var mx = 1; r.forEach(function (c, k) { var w = typeof anchos[k] === 'number' ? anchos[k] : 180, tx = typeof c === 'object' ? JSON.stringify(c.text || c.stack || '') : String(c);
mx = Math.max(mx, Math.ceil(tx.length * 4.4 / Math.max(w - 10, 10))); }); est += mx * 10.5 + 13; });
return { _alto: est, table: { headerRows: 1, widths: anchos, dontBreakRows: true, body: [cabeza.map(function (h) { return { text: h, bold: true, color: '#fff', fillColor: C.az, fontSize: 7.8, alignment: 'center' }; })]
.concat(filas.map(function (r, i) { return r.map(function (c) { c = typeof c === 'object' ? c : { text: s(c) }; c.fontSize = c.fontSize || 8.6; if (cebra && i % 2 === 1 && !c.fillColor) c.fillColor = '#eef3fb'; return c; }); })) },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 5; }, paddingRight: function () { return 5; }, paddingTop: function (i) { return i ? 6 : 5; }, paddingBottom: function (i) { return i ? 6 : 5; } } };
}
function bloqueDeclaracion(d, X, sec) {
var t = d.trabajador || {}, srv = d._srv || {};
var relato = s(d.declRelato), que = s(d.declQue), sug = s(d.declSugerencia);
if (!relato && !que) { // casos antiguos: separar el texto armado
var dec = s(d.declaracion);
var m1 = dec.match(/^Qué pasó:\s*(.+?)\.?\s*(\n|$)/i); if (m1) { que = m1[1]; dec = dec.replace(m1[0], ''); }
var m3 = dec.match(/Cómo se podría evitar \(opinión del trabajador\):\s*([\s\S]+)$/i); if (m3) { sug = m3[1].trim(); dec = dec.replace(m3[0], ''); }
dec = dec.replace(/^Qué pudo haber pasado:.*$/im, function (x) { que = que ? que + '. ' + x : x; return ''; });
relato = dec.trim();
}
var firma = X.firmaTrab, fechaDecl = dma(d.fechaDeclaracion) || s((firma && firma.fecha) || '').slice(0, 10);
var b = [sec('Declaración del trabajador', 260), kv([['¿Qué labor realizaba?', ni(d.labor, true)], ['¿Trabajo habitual?', ni(siNo(d.habitual))],
['¿Practica algún deporte?', vacio(d.deporte) ? 'No' : s(d.deporte)], ['Fecha de la declaración', fechaDecl ? fechaDecl + (firma ? ' (firma electrónica)' : '') : 'No informada']])];
var caja = [{ text: 'YO, ' + s(t.nombre) + ', DECLARO QUE:', bold: true, fontSize: 9.2, color: C.az, margin: [0, 0, 0, 8] }];
if (que) caja.push({ text: [{ text: 'Qué pasó: ', bold: true }, { text: que.replace(/\.?$/, '.') }], fontSize: 9, margin: [0, 0, 0, 7] });
if (relato) caja.push({ text: '“' + quitaComillas(relato) + '”', italics: true, fontSize: 9, lineHeight: 1.12, margin: [0, 0, 0, 8] });
else caja.push({ text: 'Sin relato registrado.', italics: true, color: C.gris, fontSize: 9, margin: [0, 0, 0, 8] });
var anexoTxt = X.anexos && X.anexos.length ? 'Transcripción literal de la declaración del trabajador. Documento original firmado: Anexo 1.' : 'Transcripción literal de la declaración del trabajador.';
caja.push({ columns: [
{ width: '*', stack: [{ text: 'Declaro que lo informado es verdadero y corresponde a lo que sé de los hechos.', italics: true, fontSize: 7.8, color: '#33435c' },
{ text: anexoTxt, fontSize: 6.6, color: C.gris, margin: [0, 2, 0, 0] }], margin: [0, firma ? 26 : 22, 0, 0] },
{ width: 150, stack: firma && firma.data ? [{ image: firma.data, fit: [118, 42], alignment: 'center' },
{ text: 'Firma electrónica simple (Ley 19.799)', fontSize: 6.6, color: C.ve, alignment: 'center', margin: [0, 2, 0, 0] },
{ text: s(firma.fecha), fontSize: 6.6, color: C.ve, alignment: 'center' }]
: [{ canvas: [{ type: 'line', x1: 10, y1: 38, x2: 140, y2: 38, lineWidth: 0.7, lineColor: '#333' }] }, { text: 'Firma del trabajador', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 2, 0, 0] }] }] });
if (sug) caja.push({ text: [{ text: 'Cómo se podría evitar (opinión del trabajador): ', bold: true }, { text: sug }], fontSize: 8.8, margin: [0, 8, 0, 0] });
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ stack: caja, fillColor: C.decl }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function (i) { return i === 0 ? 3 : 0.6; }, hLineColor: function () { return C.borde; },
vLineColor: function (i) { return i === 0 ? C.az : C.borde; }, paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 9; }, paddingBottom: function () { return 9; } } });
var tom = X.firmaTom || {}, nomR = s(tom.nombre || d.entrevistador), carR = s(tom.cargo || d.entrevistadorCargo);
var linea = '____________________';
b.push({ margin: [0, 8, 0, 0], table: { widths: ['*'], body: [[{ fillColor: C.decl, text: [{ text: 'Certificación de quien recibe la declaración. ', bold: true },
{ text: 'Yo, ' }, { text: nomR || linea, bold: !!nomR }, { text: ', cargo ' }, { text: carR || linea, bold: !!carR },
{ text: ', certifico que la declaración anterior fue entregada ante mí por el trabajador ' + s(t.nombre) + ', de la empresa ' }, { text: ni(t.empresa, true), bold: true },
{ text: ', y que se ajusta a los hechos relatados y registrados en este documento.' }], fontSize: 8.8, lineHeight: 1.1 }]] },
layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, hLineColor: function () { return C.borde; }, vLineColor: function () { return C.borde; },
paddingLeft: function () { return 10; }, paddingRight: function () { return 10; }, paddingTop: function () { return 8; }, paddingBottom: function () { return 8; } } });
b.push({ columns: [{ text: '' }, { width: 230, stack: [
tom.data ? { image: tom.data, fit: [120, 40], alignment: 'center' } : { text: '', margin: [0, 34, 0, 0] },
{ canvas: [{ type: 'line', x1: 0, y1: 2, x2: 230, y2: 2, lineWidth: 0.7, lineColor: '#333' }] },
{ text: nomR && tom.data ? nomR + (carR ? ' — ' + carR : '') : 'Nombre y firma de quien recibe la declaración', fontSize: 7, color: C.gris, alignment: 'center', margin: [0, 3, 0, 0] }] }], margin: [0, 6, 0, 0] });
return { stack: b, unbreakable: true, _alto: 330 + Math.ceil((relato.length + que.length + sug.length) / 95) * 11 };
}
function lineaTiempo(d) {
var txt = s(d.descripcion);
if (!txt) return null;
var p = { a: '', d: '', s: '' }, m = txt.split(/\n?\s*(ANTES|DURANTE|DESPU[ÉE]S)\s*(?:\([^)]*\))?\s*:\s*/i);
if (m.length > 1) { for (var i = 1; i < m.length; i += 2) { var k = /^A/i.test(m[i]) ? 'a' : /^DU/i.test(m[i]) ? 'd' : 's'; p[k] = (p[k] ? p[k] + '\n' : '') + s(m[i + 1]); } }
else p.d = txt;
var col = [[C.az2, '#eef3ee', 'ANTES', p.a], [C.na, '#f1edea', 'DURANTE', p.d], [C.ve, '#edf7ee', 'DESPUÉS', p.s]];
var cw = W / 3, cs = [];
cs.push({ type: 'line', x1: cw / 2, y1: 16, x2: W - cw / 2, y2: 16, lineWidth: 1.6, lineColor: '#9fb0cc' });
col.forEach(function (c, i) { var x = cw * i + cw / 2; cs.push({ type: 'ellipse', x: x, y: 16, r1: 8, r2: 8, color: '#fff', lineColor: c[0], lineWidth: 2.2 }, { type: 'ellipse', x: x, y: 16, r1: 3.6, r2: 3.6, color: c[0] }); });
var cab = { columns: col.map(function (c) { return { width: cw, text: c[2], bold: true, color: c[0], fontSize: 7.6, alignment: 'center' }; }) };
var cuerpo = col.map(function (c, i) {
var ps = parrafos(c[3]); return { fillColor: c[1], stack: ps.length ? ps.map(function (x) { return rico(x, { fontSize: 8.8, margin: [0, 0, 0, 7], lineHeight: 1.08 }); }) : [{ text: 'No informado', color: C.gris, fontSize: 8.8 }],
border: [true, true, true, true], borderColor: [c[0], c[0], c[0], c[0]] };
});
var mx = Math.max(p.a.length, p.d.length, p.s.length);
return { _alto: 70 + Math.ceil(mx / 30) * 10.5, stack: [cab, { canvas: cs, margin: [0, 1, 0, 0] }, { margin: [0, 4, 0, 0], table: { widths: ['*', '*', '*'], body: [cuerpo] },
layout: { hLineWidth: function () { return 1; }, vLineWidth: function () { return 1; }, paddingLeft: function () { return 7; }, paddingRight: function () { return 7; }, paddingTop: function () { return 7; }, paddingBottom: function () { return 2; } } }],
unbreakable: true };
}
function cuadrosCausas(d) {
var X4 = [['CAUSAS INMEDIATAS — ACCIONES INSEGURAS', d.accInseguras, C.ro, '#fdecea'], ['CAUSAS INMEDIATAS — CONDICIONES INSEGURAS', d.condInseguras, C.na, '#f1edea'],
['CAUSAS BÁSICAS — FACTORES PERSONALES', d.factPersonales, C.az2, '#eef3ee'], ['CAUSAS BÁSICAS — FACTORES DEL TRABAJO', d.factTrabajo, C.az, '#eef3ee']];
var cab = function (x) { return { text: x[0], bold: true, color: '#fff', fontSize: 7.6, fillColor: x[2], border: [true, true, true, false], borderColor: [x[2], x[2], x[2], x[2]], margin: [2, 2, 0, 2] }; };
var cue = function (x) { var v = vacio(x[1]) ? { text: 'Sin causas identificadas en esta categoría.', color: C.gris, italics: true } : viñetas(x[1]);
v.fontSize = 8.8; v.fillColor = x[3]; v.border = [true, false, true, true]; v.borderColor = [x[2], x[2], x[2], x[2]]; v.margin = [2, 3, 0, 3]; return v; };
var sp = { text: '', border: [false, false, false, false] };
var fila = function (a, b) { return [[cab(a), sp, cab(b)], [cue(a), sp, cue(b)]]; };
return { stack: [0, 2].map(function (k) { return { margin: [0, k ? 9 : 2, 0, 0], table: { widths: ['*', 10, '*'], dontBreakRows: true, body: fila(X4[k], X4[k + 1]) },
layout: { hLineWidth: function () { return 0.8; }, vLineWidth: function () { return 0.8; }, paddingLeft: function () { return 6; }, paddingRight: function () { return 6; }, paddingTop: function () { return 4; }, paddingBottom: function () { return 4; } } }; }), unbreakable: true };
}
function sinUnb(n) { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(sinUnb); return; }
delete n.unbreakable; ['stack', 'columns', 'ul', 'ol'].forEach(function (k) { if (n[k]) sinUnb(n[k]); });
if (n.table && n.table.body) n.table.body.forEach(function (r) { r.forEach(sinUnb); }); }
function plano(cont) {
var out = [];
cont.forEach(function (n) {
if (!n || typeof n !== 'object') return;
var tieneSec = n.stack && n.stack[0] && n.stack[0].esSec;
if (n.unbreakable && n._alto != null && n._alto > 690) n.unbreakable = false;   // más alto que una página: se deja cortar
if (n.unbreakable) { var u = true; sinUnb(n.stack || n.columns || []); if (n.table) sinUnb(n); n.unbreakable = u;
if (tieneSec) delete n.stack[0].id; out.push(n); return; }
if (tieneSec) { // el título va siempre pegado a lo primero que sigue (sin títulos huérfanos)
var resto = n.stack.slice(1), prim = resto.shift(), sc = n.stack[0]; delete sc.id;
var g = { stack: [sc, prim] }, alto = prim && prim._alto != null ? prim._alto : 300;
sinUnb(g.stack); if (alto < 640) g.unbreakable = true; out.push(g);
resto.forEach(function (r) { var u = !!r.unbreakable && !(r._alto > 690); sinUnb(r); if (u) r.unbreakable = true; out.push(r); }); return; }
var u2 = !!n.unbreakable; sinUnb(n); if (u2) n.unbreakable = true; out.push(n);
});
return out;
}
function docDef(d, X, nAnexo, anexosInfo) {
var cont = plano(construir(d, X));
(anexosInfo || []).forEach(function (a, ia) {
for (var p = 0; p < a.paginas; p++) cont.push({ text: '', pageBreak: 'before', anexo: true });
});
var total = function (pc) { return pc; };
var nAx = (anexosInfo || []).reduce(function (s, a) { return s + a.paginas; }, 0);
var mapaAnexo = function (pagina, pc) { // devuelve {n, de, titulo, pie} si la página es de anexo
var ini = pc - nAx; if (pagina <= ini) return null; var k = pagina - ini;
for (var i = 0; i < anexosInfo.length; i++) { if (k <= anexosInfo[i].paginas) return { num: i + 1, p: k, de: anexosInfo[i].paginas, t: anexosInfo[i].titulo, pie: anexosInfo[i].pie }; k -= anexosInfo[i].paginas; }
return null;
};
var asesor = s(X.asesor) || 'Daniel Zunino Urrutia — Asesor en Prevención de Riesgos (Reg. BB/P-226)';
return {
pageSize: 'A4', pageMargins: [45, 40, 45, 52],
info: { title: 'Reporte e Investigación de Evento — Caso ' + s(d.id), author: asesor.split(' — ')[0] + ' — Integra Prevención SpA', subject: (d.tipos || []).join(' + '), creator: 'Portal Integra Prevención' },
defaultStyle: { font: 'Lato', fontSize: 9, color: C.tx, lineHeight: 1.05 },
background: function (pagina, tam) {
var a = mapaAnexo(pagina, X._pc || 0);
var fondo = [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 11, color: C.az }, { type: 'rect', x: 0, y: 0, w: 108, h: 11, color: C.na }] }];
if (a) { var txt = 'ANEXO ' + a.num + ' — ' + a.t + (a.de > 1 ? ' (' + a.p + '/' + a.de + ')' : ''), w = (MED ? MED(txt, 7.4, true) : txt.length * 4) + 34;
fondo.push({ absolutePosition: { x: tam.width - 45 - w, y: 18 }, columns: [{ width: w, stack: [{ canvas: [{ type: 'rect', x: 0, y: 0, w: w, h: 17, r: 5, color: C.na }] },
sobre({ text: txt, color: '#fff', bold: true, fontSize: 7.4, alignment: 'center' }, 0, -13.2, w)] }] }); }
return fondo;
},
footer: function (pagina, pc) {
var a = mapaAnexo(pagina, pc);
return { margin: [45, 14, 45, 0], stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: W, y2: 0, lineWidth: 0.6, lineColor: '#b9c6dc' }] },
{ columns: [{ text: a ? s(a.pie) + ' · Integra Prevención SpA' : asesor + ' · Integra Prevención SpA', fontSize: 6.8, color: C.gris },
{ text: 'Caso N° ' + s(d.id) + ' · Página ' + pagina + ' de ' + pc, fontSize: 6.8, color: C.gris, alignment: 'right', width: 150 }], margin: [0, 6, 0, 0] }] };
},
content: cont
};
}
function b64aBytes(b) { var bin = atob(b), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function generar(d, X, libs) {
libs = libs || {};
var pdfMake = libs.pdfMake || root.pdfMake, PDFLib = libs.PDFLib || root.PDFLib;
MED = libs.medidor || MED;
var anexos = [];
for (var i = 0; i < (X.anexos || []).length; i++) {
var a = X.anexos[i];
try { var bytes = a.bytes || b64aBytes(a.b64); var doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
anexos.push({ titulo: a.titulo, pie: a.pie, paginas: doc.getPageCount(), doc: doc, bytes: bytes }); } catch (e) { console.warn('anexo', e); }
}
X.anexos = anexos;
var dd = docDef(d, X, 0, anexos);
var buf = await new Promise(function (ok, ko) { try { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); } catch (e) { ko(e); } });
var base = await PDFLib.PDFDocument.load(buf);
var pc = base.getPageCount();
if (anexos.length) {
X._pc = pc; dd = docDef(d, X, 0, anexos);
buf = await new Promise(function (ok) { pdfMake.createPdf(dd, null, libs.fuentes).getBuffer(function (b) { ok(b); }); });
base = await PDFLib.PDFDocument.load(buf); pc = base.getPageCount();
var nAx = anexos.reduce(function (s, a) { return s + a.paginas; }, 0), pag = pc - nAx;
for (var k = 0; k < anexos.length; k++) {
var orig = anexos[k].doc;
for (var j = 0; j < anexos[k].paginas; j++) {
var emb = await base.embedPage(orig.getPage(j)), dest = base.getPage(pag++);
var Wp = dest.getWidth(), Hp = dest.getHeight(), ow = emb.width, oh = emb.height;
var esc = Math.min((Wp - 70) / ow, (Hp - 48 - 58) / oh);
dest.drawPage(emb, { x: (Wp - ow * esc) / 2, y: Hp - 44 - oh * esc, width: ow * esc, height: oh * esc });
}
}
}
base.setTitle('Reporte e Investigación de Evento — Caso ' + s(d.id));
return await base.save();
}
function nombreArchivo(d) {
var p = titulo(s((d.trabajador || {}).nombre)).split(' ').filter(String);
var r = p.length >= 4 ? [p[0], p[2]] : p.length === 3 ? [p[0], p[1]] : p;
var base = esLK(d) ? 'Informe Ley Karin ' + s(d.id) : 'Informe ' + r.join(' ');
return (base + ' ' + dma(d.fechaDMA || d.fecha)).replace(/[\/\\:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 110) + '.pdf';
}
root.Informe = { generar: generar, docDef: docDef, nombreArchivo: nombreArchivo, letrasArbol: letrasArbol, setMedidor: function (f) { MED = f; } };
})(typeof window !== 'undefined' ? window : global);
