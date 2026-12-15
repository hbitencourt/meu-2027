// Meu 2027: Saúde (treinos e alimentação)
const TIPOS_TREINO = ['Upper', 'Lower', 'Full body', 'Cardio', 'Outro'];
const REFEICOES = ['Café da manhã', 'Lanche da manhã', 'Almoço', 'Lanche da tarde', 'Pré-treino', 'Jantar', 'Ceia', 'Sobremesa', 'Bebida', 'Outro'];
const SAUDE_METAS_PADRAO = {kcalMin: 1800, kcalMax: 2000, protMin: 100, protMax: 120, carbMax: 180, gordMin: 60, gordMax: 65};
const metasSaude = () => ({...SAUDE_METAS_PADRAO, ...(cfg().saudeMetas || {})});

const treinos = () => [...D.treinos.values()].sort((a, b) => String(b.data).localeCompare(String(a.data)) || (b.criado || 0) - (a.criado || 0));
const nCarga = s => { const m = String(s || '').replace(',', '.').match(/\d+(\.\d+)?/); return m ? +m[0] : null; };
const serieTxt = s => [s.carga, s.reps ? '× ' + s.reps : ''].filter(Boolean).join(' ');
const seriesTxt = ss => (ss || []).filter(s => s.carga || s.reps).map(s => (s.aq ? 'aq. ' : '') + serieTxt(s)).join(' · ');
const melhorCarga = ss => (ss || []).filter(s => !s.aq).reduce((mx, s) => { const c = nCarga(s.carga); return c != null && (mx == null || c > mx) ? c : mx; }, null);
// macros: aceita 1.900 (milhar) e 1900
const nMacro = s => { s = String(s ?? '').trim(); if (!s) return null; return num(s.replace(/\.(?=\d{3}(\D|$))/g, '')); };
function historicoEx(nome, semId) {
  const k = norm(nome), out = []; if (!k) return out;
  for (const t of treinos()) if (t.id !== semId) for (const e of t.exercicios || []) if (norm(e.nome) === k) out.push({data: t.data, tipo: t.tipo, series: e.series || [], tid: t.id});
  return out;
}
function nomesEx() {
  const m = new Map();
  for (const t of treinos()) for (const e of t.exercicios || []) { const k = norm(e.nome); if (k && !m.has(k)) m.set(k, String(e.nome).trim()); }
  return [...m.values()].sort((a, b) => a.localeCompare(b));
}
function resumoTreino(t) {
  const ex = (t.exercicios || []).map(e => e.nome).filter(Boolean);
  const c = t.cardio || {};
  const card = c.min || c.km || c.tipo ? 'Cardio' + (c.tipo ? ' ' + c.tipo : '') + (c.min ? ' ' + numTxt(c.min) + ' min' : '') + (c.km ? ' ' + numTxt(c.km) + ' km' : '') : '';
  return [ex.join(', '), card].filter(Boolean).join(' · ') || t.nota || 'Sem detalhes';
}
function linhaTreino(t) {
  return `<div class="item" data-a="treino" data-k="${esc(t.id)}" role="button" tabindex="0"><div class="grow"><b>${dataCurta(t.data)} · ${DSEM[pd(t.data).getDay()]} · ${esc(t.tipo || 'Treino')}</b><small style="overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${esc(resumoTreino(t))}</small></div><span class="mut">›</span></div>`;
}

/* ===== avaliação das metas de alimentação (valores que você mesmo definiu) ===== */
function corMacro(k, v, mt) {
  if (v == null) return 'fut';
  if (k === 'kcal') return v >= mt.kcalMin && v <= mt.kcalMax ? 'ok' : v < mt.kcalMin * .9 || v > mt.kcalMax * 1.1 ? 'bad' : 'warn';
  if (k === 'prot') return v >= mt.protMin ? 'ok' : v >= mt.protMin * .8 ? 'warn' : 'bad';
  if (k === 'carb') return v <= mt.carbMax ? 'ok' : v <= mt.carbMax * 1.2 ? 'warn' : 'bad';
  return v >= mt.gordMin && v <= mt.gordMax ? 'ok' : v < mt.gordMin * .85 || v > mt.gordMax * 1.15 ? 'bad' : 'warn';
}
const MACROS = [['kcal', 'Calorias', 'kcal'], ['prot', 'Proteína', 'g'], ['carb', 'Carboidratos', 'g'], ['gord', 'Gorduras', 'g']];
const metaTxt = (k, mt) => k === 'kcal' ? `${fmtN(mt.kcalMin)} a ${fmtN(mt.kcalMax)} kcal` : k === 'prot' ? `${fmtN(mt.protMin)} a ${fmtN(mt.protMax)} g` : k === 'carb' ? `até ${fmtN(mt.carbMax)} g` : `${fmtN(mt.gordMin)} a ${fmtN(mt.gordMax)} g`;
const fmtN = v => v == null ? '' : Math.round(v).toLocaleString('pt-BR');

function vSaude() {
  S.svis = S.svis || 'treinos'; S.ssem = S.ssem || semanaIni(hoje());
  let h = `<header class="top">${voltarMais()}<h1>Saúde</h1></header>`;
  h += `<div class="seg" style="margin-bottom:12px">${[['treinos', 'Treinos'], ['exercicios', 'Exercícios'], ['alimentacao', 'Alimentação']].map(([k, t]) => `<button class="${S.svis === k ? 'on' : ''}" data-a="svis" data-k="${k}">${t}</button>`).join('')}</div>`;
  if (S.svis === 'treinos') {
    const sem = treinosSemana(hoje());
    h += `<div class="card"><div class="row"><small>Academia nesta semana</small><b>${sem} de 4</b></div><div style="margin-top:8px">${bar(sem / 4, sem >= 4 ? 'ok' : 'rose')}</div><small style="margin-top:8px">Cada treino registrado aqui conta na meta da academia.</small></div>`;
    const ts = treinos().slice(0, 80);
    h += `<h3>Treinos</h3><div class="card">${ts.map(linhaTreino).join('') || '<p class="vazio">Nenhum treino registrado ainda. Toque em + para registrar o primeiro.</p>'}</div>`;
  } else if (S.svis === 'exercicios') {
    const ns = nomesEx();
    h += `<p class="mut" style="font-size:14px;margin-bottom:10px">Toque num exercício para ver a evolução das cargas.</p>`;
    h += `<div class="card">${ns.map(n => { const hs = historicoEx(n), mc = hs.reduce((mx, x) => { const c = melhorCarga(x.series); return c != null && (mx == null || c > mx) ? c : mx; }, null);
      return `<div class="item" data-a="exHist" data-k="${esc(n)}" role="button" tabindex="0"><div class="grow"><b>${esc(n)}</b><small>Última vez ${dataCurta(hs[0].data)} · ${hs.length} ${hs.length === 1 ? 'treino' : 'treinos'}${mc != null ? ' · maior carga ' + numTxt(mc) + ' kg' : ''}</small></div><span class="mut">›</span></div>`; }).join('') || '<p class="vazio">Os exercícios aparecem aqui depois que você registrar treinos.</p>'}</div>`;
  } else {
    const ini = S.ssem, dias = [0, 1, 2, 3, 4, 5, 6].map(i => addDias(ini, i)), mt = metasSaude(), t = hoje();
    h += `<div class="mnav"><button class="btn sec sm" data-a="ssem" data-k="${addDias(ini, -7)}" aria-label="Semana anterior">‹</button><b>${dataCurta(ini)} a ${dataCurta(addDias(ini, 6))}</b><button class="btn sec sm" data-a="ssem" data-k="${addDias(ini, 7)}" aria-label="Próxima semana">›</button></div>`;
    const regs = dias.map(d => D.alimentacao.get(d)).filter(Boolean);
    const media = k => { const vs = regs.map(r => r[k]).filter(v => v != null); return vs.length ? {v: vs.reduce((a, b) => a + b, 0) / vs.length, n: vs.length} : null; };
    const nDias = regs.filter(r => MACROS.some(([k]) => r[k] != null)).length;
    h += `<div class="card"><div class="row"><b>Média da semana</b><button class="btn lnk sm" data-a="metasSaude">Metas</button></div><small>${nDias ? `Calculada com ${nDias} ${nDias === 1 ? 'dia que tem' : 'dias que têm'} valores.` : 'Preencha os valores de algum dia para ver a média.'}</small>
      ${MACROS.map(([k, nome, un]) => { const m = media(k); return `<div class="item"><span class="dot c-${corMacro(k, m && m.v, mt)}"></span><div class="grow"><b>${nome}</b><small>Meta ${metaTxt(k, mt)}</small></div><b style="flex:none">${m ? fmtN(m.v) + ' ' + un : 'sem dados'}</b></div>`; }).join('')}</div>`;
    h += `<h3>Dias</h3><div class="card">${dias.map(d => { const r = D.alimentacao.get(d), n = r ? (r.refeicoes || []).length : 0;
      const mac = r ? [r.kcal != null ? fmtN(r.kcal) + ' kcal' : '', r.prot != null ? fmtN(r.prot) + ' g proteína' : ''].filter(Boolean).join(' · ') : '';
      return `<div class="item" data-a="dia" data-k="${d}" role="button" tabindex="0"><div class="grow"><b>${DSEM[pd(d).getDay()]} ${dataCurta(d)}${d === t ? ' · hoje' : ''}</b><small>${n ? n + (n === 1 ? ' refeição' : ' refeições') : 'Nada registrado'}${mac ? ' · ' + mac : ''}</small></div><span class="mut">›</span></div>`; }).join('')}</div>`;
  }
  h += `<button class="fab" data-a="snovo" aria-label="Adicionar">+</button>`;
  return h;
}

/* ===== treino com exercícios ===== */
function formTreinoCompleto(t0, data) {
  const novo = !t0;
  const t = t0 ? JSON.parse(JSON.stringify(t0)) : {data: data || hoje(), tipo: 'Upper', exercicios: [], cardio: {}, nota: '', conta: true};
  let ex = t.exercicios || [];
  const nomes = nomesEx();
  abrir(`<h2>${novo ? 'Registrar treino' : 'Editar treino'}</h2><form id="f" autocomplete="off">
    <div class="grid2"><label>Data<input type="date" name="data" required value="${esc(t.data)}"></label>
    <label>Tipo<select name="tipo">${TIPOS_TREINO.map(x => `<option ${x === t.tipo ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
    ${novo ? '<div id="rep" style="margin-top:10px"></div>' : ''}
    <h3>Exercícios</h3><datalist id="exs">${nomes.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <div id="ex"></div>
    <div style="margin-top:10px"><button type="button" class="btn sec sm" id="addx">+ Exercício</button></div>
    <h3>Cardio (opcional)</h3>
    <label>Aparelho ou atividade<input name="ctipo" value="${esc((t.cardio || {}).tipo || '')}" placeholder="ex.: esteira inclinada, escada"></label>
    <div class="grid2"><label>Minutos<input name="cmin" inputmode="decimal" value="${esc(numTxt((t.cardio || {}).min))}"></label><label>Km (opcional)<input name="ckm" inputmode="decimal" value="${esc(numTxt((t.cardio || {}).km))}"></label></div>
    <label>Detalhes do cardio<input name="cobs" value="${esc((t.cardio || {}).obs || '')}" placeholder="ex.: inclinação 12, velocidade 5"></label>
    <label>Anotação (opcional)<textarea name="nota" rows="3" placeholder="Como foi o treino">${esc(t.nota || '')}</textarea></label>
    <label class="chk"><input type="checkbox" name="conta" ${t.conta === false ? '' : 'checked'}> Conta como treino da academia</label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'), box = el.querySelector('#ex');
    const ler = () => box.querySelectorAll('[data-i]').forEach(c => { const e = ex[+c.dataset.i]; e.nome = c.querySelector('[data-f=nome]').value;
      c.querySelectorAll('[data-j]').forEach(r => { const s = e.series[+r.dataset.j]; s.carga = r.querySelector('[data-f=carga]').value.trim(); s.reps = r.querySelector('[data-f=reps]').value.trim(); }); });
    const ultima = nome => { const hs = historicoEx(nome, t.id); return hs.length ? `Última vez ${dataCurta(hs[0].data)}: ${seriesTxt(hs[0].series) || 'sem séries'}` : ''; };
    const desenha = () => {
      box.innerHTML = ex.map((e, i) => { let n = 0;
        return `<div class="card" data-i="${i}" style="background:var(--bg);margin-top:10px;padding:12px">
        <div class="row"><input data-f="nome" list="exs" placeholder="Nome do exercício" value="${esc(e.nome || '')}" style="margin:0"><button type="button" class="btn del sm" data-rmx="${i}" aria-label="Remover exercício">✕</button></div>
        <small data-ult style="margin-top:6px">${esc(ultima(e.nome))}</small>
        <div class="srow cab"><span>Série</span><span>Carga</span><span>Reps</span><span></span></div>
        ${(e.series || []).map((s, j) => `<div class="srow" data-j="${j}"><button type="button" class="chip ${s.aq ? 'on' : ''}" data-aq="${i}_${j}" aria-label="Alternar aquecimento">${s.aq ? 'Aq.' : ++n}</button><input data-f="carga" placeholder="kg" value="${esc(s.carga || '')}"><input data-f="reps" placeholder="reps" value="${esc(s.reps || '')}"><button type="button" class="btn lnk sm" data-rms="${i}_${j}" aria-label="Remover série">✕</button></div>`).join('')}
        <div style="margin-top:8px"><button type="button" class="btn sec sm" data-adds="${i}">+ Série</button></div></div>`; }).join('');
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; ler();
      if (b.dataset.rmx != null) ex.splice(+b.dataset.rmx, 1);
      else if (b.dataset.adds != null) { const e2 = ex[+b.dataset.adds]; const ult = e2.series[e2.series.length - 1]; e2.series.push({aq: false, carga: ult ? ult.carga : '', reps: ''}); }
      else if (b.dataset.aq) { const [i, j] = b.dataset.aq.split('_').map(Number); ex[i].series[j].aq = !ex[i].series[j].aq; }
      else if (b.dataset.rms) { const [i, j] = b.dataset.rms.split('_').map(Number); ex[i].series.splice(j, 1); }
      else return;
      desenha();
    });
    box.addEventListener('change', e => { const c = e.target.closest('[data-i]'); if (e.target.dataset.f === 'nome' && c) c.querySelector('[data-ult]').textContent = ultima(e.target.value); });
    el.querySelector('#addx').addEventListener('click', () => { ler(); ex.push({nome: '', series: [{aq: false, carga: '', reps: ''}, {aq: false, carga: '', reps: ''}, {aq: false, carga: '', reps: ''}]}); desenha(); box.lastElementChild.querySelector('input').focus(); });
    // repetir o último treino do mesmo tipo (exercícios e cargas; repetições em branco)
    const rep = el.querySelector('#rep');
    const atualRep = () => { if (!rep) return; const u = treinos().find(x => x.tipo === f.tipo.value && (x.exercicios || []).length);
      rep.innerHTML = u ? `<button type="button" class="btn sec sm" id="repb">Repetir o último ${esc(f.tipo.value)} (${dataCurta(u.data)})</button>` : '';
      rep.querySelector('#repb')?.addEventListener('click', () => { ex = u.exercicios.map(e => ({nome: e.nome, series: (e.series || []).map(s => ({aq: !!s.aq, carga: s.carga || '', reps: ''}))})); desenha(); toast('Exercícios e cargas copiados. Preencha as repetições.'); }); };
    f.tipo.addEventListener('change', atualRep); atualRep();
    desenha();
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Treino apagado', () => { del('treinos', t.id); del('habitos', 'tr_' + t.id); }); });
    f.addEventListener('submit', e => { e.preventDefault(); ler();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const exs = ex.map(x => ({nome: String(x.nome || '').trim(), series: (x.series || []).filter(s => s.carga || s.reps).map(s => ({aq: !!s.aq, carga: s.carga, reps: s.reps}))})).filter(x => x.nome);
      const cmin = f.cmin.value.trim() ? num(f.cmin.value) : null, ckm = f.ckm.value.trim() ? num(f.ckm.value) : null;
      if ((f.cmin.value.trim() && cmin == null) || (f.ckm.value.trim() && ckm == null)) return err('Confira os minutos e os km do cardio.');
      const cardio = {tipo: f.ctipo.value.trim(), min: cmin, km: ckm, obs: f.cobs.value.trim()};
      if (!exs.length && !cardio.min && !cardio.tipo && !f.nota.value.trim()) return err('Adicione um exercício, o cardio ou uma anotação.');
      const out = {...t, id: t.id || uid(), data: f.data.value, tipo: f.tipo.value, exercicios: exs, cardio, nota: f.nota.value.trim(), conta: f.conta.checked, criado: t.criado || Date.now()};
      fechar();
      acao(novo ? 'Treino registrado' : 'Treino salvo', () => {
        put('treinos', out);
        const hid = 'tr_' + out.id;
        const outros = logs('academia', out.data, out.data, true).filter(l => l.id !== hid);
        if (out.conta && !outros.length) put('habitos', {id: hid, habito: 'academia', data: out.data, nota: out.tipo + ': ' + resumoTreino(out), excecao: false, criado: out.criado, treino: out.id});
        else del('habitos', hid);
      });
    });
  });
}

function exHist(nome) {
  const hs = historicoEx(nome);
  let best = null; hs.forEach(x => { const c = melhorCarga(x.series); if (c != null && (!best || c > best.c)) best = {c, data: x.data}; });
  abrir(`<h2>${esc(nome)}</h2>${best ? `<p class="mut">Maior carga: ${numTxt(best.c)} kg em ${dataCurta(best.data)}/${best.data.slice(0, 4)}</p>` : ''}
    <div class="card" style="background:var(--bg);margin-top:12px">${hs.map(x => { const c = melhorCarga(x.series);
      return `<div class="item" data-t="${esc(x.tid)}" role="button" tabindex="0"><div class="grow"><b>${dataCurta(x.data)}/${x.data.slice(0, 4)} · ${esc(x.tipo || '')}${c != null ? ' · até ' + numTxt(c) + ' kg' : ''}</b><small>${esc(seriesTxt(x.series) || 'Sem séries')}</small></div><span class="mut">›</span></div>`; }).join('') || '<p class="vazio">Nenhum registro.</p>'}</div>
    <div class="acoes"><button type="button" class="btn" data-fechar>Fechar</button></div>`, el => {
    el.querySelectorAll('[data-t]').forEach(r => r.addEventListener('click', () => { const t = D.treinos.get(r.dataset.t); if (t) formTreinoCompleto(t); }));
  });
}

/* ===== alimentação do dia ===== */
function formDia(d) {
  const r0 = D.alimentacao.get(d) || {};
  let refs = (r0.refeicoes || []).map(x => ({...x}));
  if (!refs.length) refs = [{tipo: 'Café da manhã', texto: ''}];
  abrir(`<h2>Alimentação</h2><p class="mut">${esc(dataLonga(d))}</p><form id="f" autocomplete="off">
    <div id="rf"></div>
    <div style="margin-top:10px"><button type="button" class="btn sec sm" id="addr">+ Refeição</button></div>
    <h3>Valores do dia (opcional)</h3><small>Preencha se quiser acompanhar a média da semana.</small>
    <div class="grid2">${MACROS.map(([k, nome, un]) => `<label>${nome} (${un})<input name="${k}" inputmode="decimal" value="${esc(r0[k] != null ? numTxt(r0[k]) : '')}"></label>`).join('')}</div>
    <label>Anotação (opcional)<textarea name="nota" rows="2">${esc(r0.nota || '')}</textarea></label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${D.alimentacao.has(d) ? '<button type="button" class="btn del" id="apagar">Apagar dia</button>' : ''}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'), box = el.querySelector('#rf');
    const ler = () => box.querySelectorAll('[data-i]').forEach(c => { const x = refs[+c.dataset.i]; x.tipo = c.querySelector('select').value; x.texto = c.querySelector('textarea').value; });
    const desenha = () => { box.innerHTML = refs.map((x, i) => `<div class="card" data-i="${i}" style="background:var(--bg);margin-top:10px;padding:12px">
      <div class="row"><select style="margin:0">${REFEICOES.map(t => `<option ${t === x.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select><button type="button" class="btn del sm" data-rm="${i}" aria-label="Remover refeição">✕</button></div>
      <textarea rows="2" placeholder="O que você comeu">${esc(x.texto || '')}</textarea></div>`).join(''); };
    box.addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; ler(); refs.splice(+b.dataset.rm, 1); desenha(); });
    el.querySelector('#addr').addEventListener('click', () => { ler(); const ult = refs.length ? REFEICOES.indexOf(refs[refs.length - 1].tipo) : -1;
      refs.push({tipo: REFEICOES[Math.min(ult + 1, REFEICOES.length - 1)] || 'Outro', texto: ''}); desenha(); box.lastElementChild.querySelector('textarea').focus(); });
    desenha();
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Dia apagado', () => del('alimentacao', d)); });
    f.addEventListener('submit', e => { e.preventDefault(); ler();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const vals = {}; for (const [k, nome] of MACROS) { const s = f[k].value.trim(); vals[k] = s ? nMacro(s) : null; if (s && vals[k] == null) return err(`Confira o valor de ${nome.toLowerCase()}. Use só números, por exemplo 1900.`); }
      const rs = refs.map(x => ({tipo: x.tipo, texto: x.texto.trim()})).filter(x => x.texto);
      const out = {id: d, data: d, refeicoes: rs, ...vals, nota: f.nota.value.trim()};
      const vazio = !rs.length && !out.nota && MACROS.every(([k]) => out[k] == null);
      fechar(); acao(vazio ? 'Dia sem registros' : 'Alimentação salva', () => vazio ? del('alimentacao', d) : put('alimentacao', out));
    });
  });
}
function formMetasSaude() {
  const mt = metasSaude();
  const campo = (k, rot) => `<label>${rot}<input name="${k}" inputmode="decimal" required value="${esc(numTxt(mt[k]))}"></label>`;
  abrir(`<h2>Metas de alimentação</h2><p class="mut" style="font-size:14px">Usadas para colorir a média da semana: verde dentro da meta, amarelo perto, vermelho longe.</p><form id="f" autocomplete="off">
    <div class="grid2">${campo('kcalMin', 'Calorias mínimas')}${campo('kcalMax', 'Calorias máximas')}${campo('protMin', 'Proteína mínima (g)')}${campo('protMax', 'Proteína máxima (g)')}${campo('gordMin', 'Gordura mínima (g)')}${campo('gordMax', 'Gordura máxima (g)')}${campo('carbMax', 'Carboidratos até (g)')}</div>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    f.addEventListener('submit', e => { e.preventDefault(); const o = {};
      for (const k of Object.keys(SAUDE_METAS_PADRAO)) { const v = nMacro(f[k].value); if (v == null || v < 0) { const p = el.querySelector('#err'); p.textContent = 'Use só números.'; p.hidden = false; return; } o[k] = v; }
      fechar(); acao('Metas salvas', () => put('config', {...cfg(), saudeMetas: o})); });
  });
}

Object.assign(A, {
  svis(k) { S.svis = k; render(); },
  ssem(k) { S.ssem = k; render(); },
  snovo() { S.svis === 'alimentacao' ? formDia(hoje() >= S.ssem && hoje() <= addDias(S.ssem, 6) ? hoje() : S.ssem) : formTreinoCompleto(null, hoje()); },
  treino(k) { const t = D.treinos.get(k); if (t) formTreinoCompleto(t); },
  exHist(k) { exHist(k); },
  dia(k) { formDia(k); },
  metasSaude() { formMetasSaude(); }
});
