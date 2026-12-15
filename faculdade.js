// Meu 2027: Faculdade
const STATUS_MAT = {nao: 'Não iniciada', andamento: 'Em andamento', concluida: 'Concluída'};
const CLS_MAT = {nao: 'cancelado', andamento: 'guardado', concluida: 'pago'};
const SEMESTRES = ['2027.1', '2027.2'];
const TAGS = ['Revisão', 'EAD', 'Prova', 'Aula', 'Atividade', 'Leitura'];

const materias = () => [...D.materias.values()].sort((a, b) => String(a.semestre).localeCompare(String(b.semestre)) || String(a.nome).localeCompare(String(b.nome)));
const nomeMateria = id => (D.materias.get(id) || {nome: 'Sem matéria'}).nome;
const avaliacoesDe = id => [...D.avaliacoes.values()].filter(a => a.materia === id).sort((a, b) => String(a.data).localeCompare(String(b.data)));
const anotacoesDe = id => [...D.anotacoes.values()].filter(n => n.materia === id).sort((a, b) => String(b.data).localeCompare(String(a.data)));
const temNota = a => a.nota !== null && a.nota !== undefined && a.nota !== '';
// soma das notas ponderadas dividida pela soma dos máximos ponderados
function notaMateria(id) {
  const avs = avaliacoesDe(id).filter(temNota);
  const max = avs.reduce((s, a) => s + (Number(a.max) || 0) * (Number(a.peso) || 0), 0);
  if (!max) return null;
  return avs.reduce((s, a) => s + (Number(a.nota) || 0) * (Number(a.peso) || 0), 0) / max * 100;
}
// aulas e faltas: presença mínima de 75%, só conta para matéria presencial
function totalAulas(m) {
  if (Number(m.totalAulas) > 0) return Number(m.totalAulas);
  if (!m.inicioAulas || !m.fimAulas || !(m.dias || []).length) return null;
  let n = 0; for (let d = m.inicioAulas; d <= m.fimAulas; d = addDias(d, 1)) if (m.dias.includes(pd(d).getDay())) n++;
  return n;
}
const temAula = (m, d) => m.status !== 'concluida' && (m.dias || []).includes(pd(d).getDay()) && (!m.inicioAulas || d >= m.inicioAulas) && (!m.fimAulas || d <= m.fimAulas);
const presencasDe = id => [...D.presencas.values()].filter(p => p.materia === id).sort((a, b) => b.data.localeCompare(a.data));
function infoFaltas(m) {
  const ps = presencasDe(m.id), faltas = ps.filter(p => p.st === 'falta').length, presentes = ps.filter(p => p.st === 'presente').length;
  const total = totalAulas(m), max = total ? Math.floor(total * 0.25) : null;
  const cor = max == null ? (faltas ? 'warn' : 'ok') : faltas > max ? 'bad' : faltas >= max * 0.75 ? 'warn' : 'ok';
  const curto = max == null ? `${faltas} ${faltas === 1 ? 'falta' : 'faltas'}` : `${faltas} de ${max} faltas`;
  const longo = max == null ? `${faltas} ${faltas === 1 ? 'falta' : 'faltas'} e ${presentes} ${presentes === 1 ? 'presença' : 'presenças'}. Preencha os dias e as datas das aulas (ou o total de aulas) para calcular o limite.`
    : faltas > max ? `Passou do limite: ${faltas} faltas, o máximo era ${max} de ${total} aulas. Abaixo de 75% de presença.`
    : `Pode faltar até ${max} de ${total} aulas. Faltou ${faltas}, ainda ${max - faltas === 1 ? 'resta 1 falta' : 'restam ' + (max - faltas) + ' faltas'}.`;
  return {faltas, presentes, total, max, cor, curto, longo, pct: max ? faltas / max : (faltas ? 1 : 0)};
}
const tarefasPend = () => [...D.tarefas.values()].filter(x => !x.feita).sort((a, b) => String(a.prazo || '9').localeCompare(String(b.prazo || '9')));
function linhaTarefa(x) {
  const t = hoje(), atras = x.prazo && x.prazo < t && !x.feita;
  return `<div class="item"><div class="grow" data-a="tarefa" data-k="${esc(x.id)}" role="button" tabindex="0"><b>${esc(x.titulo)}</b><small>${x.prazo ? 'Prazo ' + dataCurta(x.prazo) : 'Sem prazo'}${x.materia ? ' · ' + esc(nomeMateria(x.materia)) : ''}${atras ? ' · <span class="tag">Atrasada</span>' : ''}</small></div><button class="btn sm ${x.feita ? 'sec' : ''}" data-a="tfeita" data-k="${esc(x.id)}">${x.feita ? 'Desfazer' : 'Feito'}</button></div>`;
}
const pctTxt = v => v == null ? 'Sem notas' : v.toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '%';
const corNota = v => v == null ? 'fut' : v >= 70 ? 'ok' : v >= 50 ? 'warn' : 'bad';

function linhaAvaliacao(a, comMateria = true) {
  const nota = temNota(a) ? `${numTxt(a.nota)} / ${numTxt(a.max)}` : 'sem nota';
  return `<div class="item" data-a="avaliacao" data-k="${esc(a.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(a.nome)}</b><small>${comMateria ? esc(nomeMateria(a.materia)) + ' · ' : ''}${dataCurta(a.data)}/${String(a.data).slice(0, 4)} · peso ${esc(numTxt(a.peso))}</small></div><b style="flex:none">${nota}</b></div>`;
}
function linhaAnotacao(n, comMateria = true) {
  const prim = String(n.texto || '').split('\n').find(x => x.trim()) || '';
  return `<div class="item" data-a="anotacao" data-k="${esc(n.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(n.titulo)}</b><small>${dataCurta(n.data)}${comMateria && n.materia ? ' · ' + esc(nomeMateria(n.materia)) : ''}${(n.tags || []).length ? ' · ' + esc(n.tags.join(', ')) : ''}</small>${prim ? `<small style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(prim)}</small>` : ''}</div></div>`;
}

function vFac() {
  let h = `<header class="top"><h1>Faculdade</h1></header>`;
  h += `<div class="seg s4" style="margin-bottom:12px">${[['materias', 'Matérias'], ['avaliacoes', 'Provas'], ['tarefas', 'Tarefas'], ['anotacoes', 'Notas']].map(([k, t]) => `<button class="${S.fvis === k ? 'on' : ''}" data-a="fvis" data-k="${k}">${t}</button>`).join('')}</div>`;
  const t = hoje();
  if (S.fvis === 'materias') {
    const sems = [...new Set([...SEMESTRES, ...materias().map(m => m.semestre).filter(Boolean)])].sort();
    h += `<div class="chips"><button class="chip ${S.fsem === 'todos' ? 'on' : ''}" data-a="fsem" data-k="todos">Todos</button>${sems.map(s => `<button class="chip ${S.fsem === s ? 'on' : ''}" data-a="fsem" data-k="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
    const ms = materias().filter(m => S.fsem === 'todos' || m.semestre === S.fsem);
    const cred = ms.reduce((s, m) => s + (Number(m.creditos) || 0), 0);
    h += `<p class="mut" style="font-size:14px;margin-bottom:10px">${ms.length} ${ms.length === 1 ? 'matéria' : 'matérias'} · ${numTxt(cred)} créditos</p>`;
    h += ms.map(m => { const n = notaMateria(m.id); const avs = avaliacoesDe(m.id);
      return `<div class="card meta" data-a="materia" data-k="${esc(m.id)}" role="button" tabindex="0"><div class="row"><b>${esc(m.nome)}</b><span class="pill ${CLS_MAT[m.status] || 'cancelado'}">${STATUS_MAT[m.status] || ''}</span></div>
        <small>${esc(m.semestre || '')} · ${m.modalidade === 'ead' ? 'EAD' : 'Presencial'}${(m.dias || []).length ? ' · ' + m.dias.map(d => DSEM[d]).join(', ') : ''}${m.horario ? ' ' + esc(m.horario) : ''} · ${esc(numTxt(m.creditos || 0))} créditos${m.inicioAulas && m.inicioAulas > t ? ' · aulas começam ' + dataCurta(m.inicioAulas) : ''}</small>
        ${bar(n == null ? 0 : n / 100, corNota(n))}<div class="row"><small style="color:var(--ink)">Nota: ${pctTxt(n)}</small>${m.modalidade === 'ead' ? '' : (() => { const fa = infoFaltas(m); return `<small><span class="dot c-${fa.cor}" style="width:8px;height:8px"></span> ${fa.curto}</small>`; })()}</div></div>`; }).join('') || `<div class="card"><p class="vazio">Nenhuma matéria ainda. Toque em + para cadastrar.</p></div>`;
  } else if (S.fvis === 'avaliacoes') {
    const avs = [...D.avaliacoes.values()];
    const prox = avs.filter(a => a.data >= t).sort((a, b) => a.data.localeCompare(b.data));
    const ant = avs.filter(a => a.data < t).sort((a, b) => b.data.localeCompare(a.data));
    h += `<h3>Próximas</h3><div class="card">${prox.map(a => linhaAvaliacao(a)).join('') || '<p class="vazio">Nenhuma avaliação pela frente.</p>'}</div>`;
    if (ant.length) h += `<h3>Anteriores</h3><div class="card">${ant.map(a => linhaAvaliacao(a)).join('')}</div>`;
  } else if (S.fvis === 'tarefas') {
    const pend = tarefasPend(), feitas = [...D.tarefas.values()].filter(x => x.feita).sort((a, b) => String(b.feitaEm || '').localeCompare(String(a.feitaEm || ''))).slice(0, 20);
    h += `<h3>A fazer</h3><div class="card">${pend.map(linhaTarefa).join('') || '<p class="vazio">Nenhuma tarefa pendente.</p>'}</div>`;
    if (feitas.length) h += `<h3>Concluídas</h3><div class="card">${feitas.map(linhaTarefa).join('')}</div>`;
    h += `<p class="mut" style="font-size:13px;margin-top:8px">Tarefas com prazo nos próximos 3 dias ou atrasadas aparecem na tela Hoje.</p>`;
  } else {
    h += `<div class="chips"><button class="chip ${S.ftag === 'todas' ? 'on' : ''}" data-a="ftag" data-k="todas">Todas</button>${TAGS.map(x => `<button class="chip ${S.ftag === x ? 'on' : ''}" data-a="ftag" data-k="${x}">${x}</button>`).join('')}</div>`;
    const ns = [...D.anotacoes.values()].filter(n => S.ftag === 'todas' || (n.tags || []).includes(S.ftag)).sort((a, b) => String(b.data).localeCompare(String(a.data)));
    h += `<div class="card">${ns.map(n => linhaAnotacao(n)).join('') || '<p class="vazio">Nenhuma anotação.</p>'}</div>`;
  }
  h += `<button class="fab" data-a="fnovo" aria-label="Adicionar">+</button>`;
  return h;
}

function detalheMateria(id) {
  const m = D.materias.get(id); if (!m) return;
  const n = notaMateria(id), avs = avaliacoesDe(id), ns = anotacoesDe(id), fa = infoFaltas(m), ead = m.modalidade === 'ead';
  const tars = [...D.tarefas.values()].filter(x => x.materia === id).sort((a, b) => Number(a.feita) - Number(b.feita) || String(a.prazo || '').localeCompare(String(b.prazo || '')));
  const faltas = presencasDe(id).filter(p => p.st === 'falta');
  const blocoFaltas = ead ? `<h3>Aulas</h3><p class="mut" style="font-size:14px">EAD: presença não conta. ${(m.dias || []).length ? 'Você recebe lembrete na tela Hoje nos dias de aula.' : ''}</p>`
    : `<h3>Presença (mínimo 75%)</h3><div class="card" style="background:var(--bg)"><div class="row"><b>${fa.curto}</b><span class="dot c-${fa.cor}"></span></div><div style="margin:8px 0">${bar(fa.pct, fa.cor)}</div><small>${esc(fa.longo)}</small>
      ${faltas.map(p => `<div class="item"><div class="grow"><b>Falta em ${dataCurta(p.data)}/${p.data.slice(0, 4)}</b><small>${DSEM[pd(p.data).getDay()]}</small></div><button type="button" class="btn del sm" data-pdel="${esc(p.id)}">Apagar</button></div>`).join('')}
      <div style="margin-top:10px"><button type="button" class="btn sec sm" id="rf">Registrar falta</button></div></div>`;
  abrir(`<h2>${esc(m.nome)}</h2><p class="mut">${STATUS_MAT[m.status] || ''} · ${ead ? 'EAD' : 'Presencial'} · ${esc(m.semestre || '')} · ${esc(numTxt(m.creditos || 0))} créditos${(m.dias || []).length ? ' · ' + m.dias.map(d => DSEM[d]).join(', ') + (m.horario ? ' às ' + esc(m.horario) : '') : ''}</p>
    <div style="margin:14px 0 6px">${bar(n == null ? 0 : n / 100, corNota(n))}</div><p>Nota da matéria: <b>${pctTxt(n)}</b></p>
    <small>Soma das notas ponderadas dividida pela soma das notas máximas ponderadas, só das avaliações com nota.</small>
    ${blocoFaltas}
    <h3>Avaliações</h3><div class="card" style="background:var(--bg)">${avs.map(a => linhaAvaliacao(a, false)).join('') || '<p class="vazio">Nenhuma avaliação.</p>'}</div>
    <h3>Tarefas</h3><div class="card" style="background:var(--bg)">${tars.map(linhaTarefa).join('') || '<p class="vazio">Nenhuma tarefa.</p>'}</div>
    <h3>Anotações</h3><div class="card" style="background:var(--bg)">${ns.map(x => linhaAnotacao(x, false)).join('') || '<p class="vazio">Nenhuma anotação.</p>'}</div>
    <div class="acoes"><button type="button" class="btn sec" id="ed">Editar matéria</button><button type="button" class="btn sec" id="na">Nova avaliação</button><button type="button" class="btn sec" id="nt">Nova tarefa</button><button type="button" class="btn sec" id="nn">Nova anotação</button><button type="button" class="btn" data-fechar>Fechar</button></div>`, el => {
    el.querySelector('#ed').addEventListener('click', () => formMateria(m));
    el.querySelector('#na').addEventListener('click', () => formAvaliacao(null, id));
    el.querySelector('#nn').addEventListener('click', () => formAnotacao(null, id));
    el.querySelector('#nt').addEventListener('click', () => formTarefa(null, id));
    el.querySelector('#rf')?.addEventListener('click', () => formFalta(m));
    el.querySelectorAll('[data-pdel]').forEach(b => b.addEventListener('click', () => { acao('Falta apagada', () => del('presencas', b.dataset.pdel)); detalheMateria(id); }));
    el.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); A[b.dataset.a](b.dataset.k); if (b.dataset.a === 'tfeita') detalheMateria(id); }));
  });
}

function formMateria(m0) {
  const novo = !m0, m = m0 || {nome: '', status: 'nao', creditos: '', semestre: S.fsem !== 'todos' ? S.fsem : SEMESTRES[0], modalidade: 'presencial', dias: []};
  const dias = new Set(m.dias || []);
  abrir(`<h2>${novo ? 'Nova matéria' : 'Editar matéria'}</h2><form id="f" autocomplete="off">
    <label>Nome<input name="nome" required value="${esc(m.nome)}"></label>
    <label>Status<select name="status">${Object.entries(STATUS_MAT).map(([k, v]) => `<option value="${k}" ${k === m.status ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <div class="grid2"><label>Créditos<input name="creditos" inputmode="decimal" value="${esc(numTxt(m.creditos))}"></label>
    <label>Semestre<input name="semestre" list="sems" required value="${esc(m.semestre)}"></label></div><datalist id="sems">${SEMESTRES.map(s => `<option value="${s}">`).join('')}</datalist>
    <label>Modalidade</label>${seg('modalidade', {presencial: 'Presencial', ead: 'EAD'}, m.modalidade || 'presencial')}
    <label>Dias de aula (aviso na tela Hoje)</label><div class="dias">${DSEM.map((d, i) => `<button type="button" class="chip ${dias.has(i) ? 'on' : ''}" data-dia="${i}">${d}</button>`).join('')}</div>
    <label>Horário (opcional)<input type="time" name="horario" value="${esc(m.horario || '')}"></label>
    <div class="grid2"><label>Início das aulas<input type="date" name="inicioAulas" value="${esc(m.inicioAulas || '')}"></label><label>Fim das aulas<input type="date" name="fimAulas" value="${esc(m.fimAulas || '')}"></label></div>
    <label>Total de aulas (opcional)<input name="totalAulas" type="number" inputmode="numeric" min="1" value="${esc(m.totalAulas || '')}" placeholder="calculado pelos dias e datas"></label>
    <p class="mut" id="calc" style="font-size:13px;margin-top:6px"></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    const calc = () => { const t = totalAulas({dias: [...dias], inicioAulas: f.inicioAulas.value, fimAulas: f.fimAulas.value, totalAulas: f.totalAulas.value});
      el.querySelector('#calc').textContent = f.modalidade.value === 'ead' ? 'EAD: faltas não contam.' : t ? `${t} aulas no semestre. Com 75% de presença, pode faltar até ${Math.floor(t * 0.25)}.` : ''; };
    el.querySelectorAll('[data-dia]').forEach(b => b.addEventListener('click', () => { const d = +b.dataset.dia; dias.has(d) ? dias.delete(d) : dias.add(d); b.classList.toggle('on', dias.has(d)); calc(); }));
    f.addEventListener('change', calc); f.addEventListener('input', calc); calc();
    el.querySelector('#apagar')?.addEventListener('click', () => {
      const avs = avaliacoesDe(m.id), ns = anotacoesDe(m.id);
      confirmar('Apagar matéria', `Isso apaga ${m.nome} e ${avs.length} ${avs.length === 1 ? 'avaliação' : 'avaliações'}. As ${ns.length} anotações ficam, sem matéria. Dá para desfazer logo depois.`, [
        {t: 'Cancelar', sec: true},
        {t: 'Apagar', fn: () => acao('Matéria apagada', () => { avs.forEach(a => del('avaliacoes', a.id)); ns.forEach(x => put('anotacoes', {...x, materia: ''})); del('materias', m.id); })}
      ]);
    });
    f.addEventListener('submit', e => { e.preventDefault();
      if (f.inicioAulas.value && f.fimAulas.value && f.fimAulas.value < f.inicioAulas.value) return toast('O fim das aulas está antes do início.');
      const out = {...m, id: m.id || uid(), nome: f.nome.value.trim(), status: f.status.value, creditos: num(f.creditos.value) || 0, semestre: f.semestre.value.trim(),
        modalidade: f.modalidade.value, dias: [...dias].sort(), horario: f.horario.value, inicioAulas: f.inicioAulas.value, fimAulas: f.fimAulas.value, totalAulas: Math.round(+f.totalAulas.value) || null};
      fechar(); acao(novo ? 'Matéria criada' : 'Matéria salva', () => put('materias', out)); });
  });
}

function formAvaliacao(a0, matId) {
  const ms = materias();
  if (!ms.length) return toast('Cadastre uma matéria primeiro.');
  const novo = !a0, a = a0 || {materia: matId || ms[0].id, nome: '', data: hoje(), nota: null, max: 10, peso: 1};
  abrir(`<h2>${novo ? 'Nova avaliação' : 'Editar avaliação'}</h2><form id="f" autocomplete="off">
    <label>Matéria<select name="materia">${ms.map(m => `<option value="${esc(m.id)}" ${m.id === a.materia ? 'selected' : ''}>${esc(m.nome)} (${esc(m.semestre || '')})</option>`).join('')}</select></label>
    <label>Nome<input name="nome" required value="${esc(a.nome)}" placeholder="ex.: Prova 1, Trabalho final"></label>
    <label>Data<input type="date" name="data" required value="${esc(a.data)}"></label>
    <div class="grid2"><label>Nota obtida<input name="nota" inputmode="decimal" value="${esc(numTxt(a.nota))}" placeholder="vazio se ainda não saiu"></label><label>Nota máxima<input name="max" inputmode="decimal" required value="${esc(numTxt(a.max))}"></label></div>
    <label>Peso<input name="peso" inputmode="decimal" required value="${esc(numTxt(a.peso))}"></label>
    <label class="chk"><input type="checkbox" name="feita" ${a.feita ? 'checked' : ''}> Já foi feita</label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Avaliação apagada', () => del('avaliacoes', a.id)); });
    f.addEventListener('submit', e => { e.preventDefault();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const nota = f.nota.value.trim() === '' ? null : num(f.nota.value), max = num(f.max.value), peso = num(f.peso.value);
      if (f.nota.value.trim() !== '' && nota == null) return err('Nota obtida inválida.');
      if (!max || max <= 0) return err('A nota máxima precisa ser maior que zero.');
      if (peso == null || peso < 0) return err('Informe o peso.');
      if (nota != null && nota > max) return err('A nota obtida está maior que a máxima.');
      const feita = f.feita.checked || nota != null;
      const out = {...a, id: a.id || uid(), materia: f.materia.value, nome: f.nome.value.trim(), data: f.data.value, nota, max, peso, feita};
      if (feita && !a.feita) out.feitaEm = hoje(); if (!feita) delete out.feitaEm;
      fechar(); acao(novo ? 'Avaliação criada' : 'Avaliação salva', () => put('avaliacoes', out)); });
  });
}

function formAnotacao(n0, matId) {
  const novo = !n0, n = n0 || {titulo: '', data: hoje(), materia: matId || '', texto: '', tags: []};
  const tags = new Set(n.tags || []);
  abrir(`<h2>${novo ? 'Nova anotação' : 'Editar anotação'}</h2><form id="f" autocomplete="off">
    <label>Título<input name="titulo" required value="${esc(n.titulo)}"></label>
    <div class="grid2"><label>Data<input type="date" name="data" required value="${esc(n.data)}"></label>
    <label>Matéria<select name="materia"><option value="">Nenhuma</option>${materias().map(m => `<option value="${esc(m.id)}" ${m.id === n.materia ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label></div>
    <label>Etiquetas</label><div class="dias">${TAGS.map(x => `<button type="button" class="chip ${tags.has(x) ? 'on' : ''}" data-t="${x}">${x}</button>`).join('')}</div>
    <label>Texto<textarea name="texto" rows="9">${esc(n.texto)}</textarea></label>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { const t = b.dataset.t; tags.has(t) ? tags.delete(t) : tags.add(t); b.classList.toggle('on', tags.has(t)); }));
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Anotação apagada', () => del('anotacoes', n.id)); });
    f.addEventListener('submit', e => { e.preventDefault();
      const out = {...n, id: n.id || uid(), titulo: f.titulo.value.trim(), data: f.data.value, materia: f.materia.value, texto: f.texto.value, tags: TAGS.filter(t => tags.has(t))};
      fechar(); acao(novo ? 'Anotação salva' : 'Anotação atualizada', () => put('anotacoes', out)); });
  });
}

function formFalta(m) {
  abrir(`<h2>Registrar falta</h2><p class="mut">${esc(m.nome)}</p><form id="f"><label>Dia da aula<input type="date" name="data" required value="${hoje()}"></label>
    <div class="acoes"><button type="button" class="btn sec" id="voltar">Voltar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#voltar').addEventListener('click', () => detalheMateria(m.id));
    f.addEventListener('submit', e => { e.preventDefault(); const d = f.data.value; if (!d) return;
      acao('Falta registrada', () => put('presencas', {id: m.id + '_' + d, materia: m.id, data: d, st: 'falta'})); detalheMateria(m.id); });
  });
}
function formTarefa(t0, matId) {
  const novo = !t0, x = t0 || {titulo: '', prazo: hoje(), materia: matId || '', nota: '', feita: false};
  abrir(`<h2>${novo ? 'Nova tarefa' : 'Editar tarefa'}</h2><form id="f" autocomplete="off">
    <label>O que fazer<input name="titulo" required value="${esc(x.titulo)}"></label>
    <div class="grid2"><label>Prazo<input type="date" name="prazo" value="${esc(x.prazo || '')}"></label>
    <label>Matéria (opcional)<select name="materia"><option value="">Nenhuma</option>${materias().map(m => `<option value="${esc(m.id)}" ${m.id === x.materia ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select></label></div>
    <label>Detalhes (opcional)<textarea name="nota" rows="3">${esc(x.nota || '')}</textarea></label>
    ${novo ? '' : `<label class="chk"><input type="checkbox" name="feita" ${x.feita ? 'checked' : ''}> Concluída</label>`}
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Tarefa apagada', () => del('tarefas', x.id)); });
    f.addEventListener('submit', e => { e.preventDefault();
      const feita = novo ? false : f.feita.checked;
      const out = {...x, id: x.id || uid(), titulo: f.titulo.value.trim(), prazo: f.prazo.value, materia: f.materia.value, nota: f.nota.value.trim(), feita};
      if (feita && !x.feita) out.feitaEm = hoje(); if (!feita) delete out.feitaEm;
      fechar(); acao(novo ? 'Tarefa criada' : 'Tarefa salva', () => put('tarefas', out)); });
  });
}

Object.assign(A, {
  tarefa(k) { const x = D.tarefas.get(k); if (x) formTarefa(x); },
  tfeita(k) { const x = D.tarefas.get(k); if (!x) return;
    acao(x.feita ? 'Tarefa voltou para a lista' : 'Tarefa concluída', () => { const o = {...x, feita: !x.feita}; if (o.feita) o.feitaEm = hoje(); else delete o.feitaEm; put('tarefas', o); }); },
  fvis(k) { S.fvis = k; render(); },
  fsem(k) { S.fsem = k; render(); },
  ftag(k) { S.ftag = k; render(); },
  fnovo() { S.fvis === 'avaliacoes' ? formAvaliacao() : S.fvis === 'anotacoes' ? formAnotacao() : S.fvis === 'tarefas' ? formTarefa() : formMateria(); },
  materia(k) { detalheMateria(k); },
  avaliacao(k) { const a = D.avaliacoes.get(k); if (a) formAvaliacao(a); },
  anotacao(k) { const n = D.anotacoes.get(k); if (n) formAnotacao(n); }
});
