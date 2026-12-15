// Meu 2027: Hábitos
function ocorrenciasTodas(ini, fim) {
  return habitosDef().flatMap(h => ocorrencias(h.id, ini, fim, true).map(o => ({...o, h: h.id, hn: h.nome})));
}
function contagemHab(h) {
  const t = hoje(), si = semanaIni(t), ym = t.slice(0, 7), [y, m] = ym.split('-').map(Number);
  const conta = (a, b) => ocorrencias(h, a, b).length;
  return {sem: conta(si, addDias(si, 6)), mes: conta(ym + '-01', ym + '-' + pad(diasNoMes(y, m)))};
}
function linhaOcorrencia(o, mostrarNome) {
  const l = o.log || o.gasto;
  const exc = l.excecao ? 'exceção: ' + esc(l.motivo || '') + (l.motivoTxt ? ', ' + esc(l.motivoTxt) : '') : '';
  const titulo = mostrarNome ? esc(o.hn) : `${dataCurta(o.data)} · ${DSEM[pd(o.data).getDay()]}`;
  const sub = o.gasto ? `Pelo gasto ${esc(l.nome)} (${brl(l.valor)})${exc ? ' · ' + exc : ''}` : `${esc(l.nota || '')}${exc ? (l.nota ? ' · ' : '') + exc : ''}`;
  return `<div class="item" data-a="${o.gasto ? 'gasto' : 'hedit'}" data-k="${esc(l.id)}" role="button" tabindex="0"><div class="grow"><b>${titulo}</b><small>${sub || (o.gasto ? '' : 'Feito')}</small></div><span class="mut">›</span></div>`;
}
function vHabitos() {
  const hs = habitosDef();
  let h = `<header class="top">${voltarMais()}<h1>Hábitos</h1></header>`;
  h += `<section class="grid2">${hs.map(x => { const c = contagemHab(x.id); return `<div class="card"><b>${esc(x.nome)}</b><small style="margin:2px 0 8px">Semana ${c.sem} · Mês ${c.mes}</small><button class="btn sm sec" data-a="hreg" data-k="${esc(x.id)}" style="width:100%">Registrar</button></div>`; }).join('')}</section>`;
  h += `<div class="seg" style="margin:16px 0 10px"><button class="${S.hvis === 'lista' ? 'on' : ''}" data-a="hvis" data-k="lista">Lista</button><button class="${S.hvis === 'cal' ? 'on' : ''}" data-a="hvis" data-k="cal">Calendário</button></div>`;
  h += `<div class="chips"><button class="chip ${S.hab === 'todos' ? 'on' : ''}" data-a="hfil" data-k="todos">Todos</button>${hs.map(x => `<button class="chip ${S.hab === x.id ? 'on' : ''}" data-a="hfil" data-k="${esc(x.id)}">${esc(x.nome)}</button>`).join('')}</div>`;
  const filtra = arr => S.hab === 'todos' ? arr : arr.filter(o => o.h === S.hab);
  if (S.hvis === 'lista') {
    const todas = filtra(ocorrenciasTodas('2000-01-01', '2100-12-31')).sort((a, b) => b.data.localeCompare(a.data) || a.hn.localeCompare(b.hn)).slice(0, 120);
    if (!todas.length) h += `<div class="card"><p class="vazio">Nenhum registro ainda.</p></div>`;
    else {
      let dia = '', bloco = '';
      for (const o of todas) {
        if (o.data !== dia) { if (bloco) h += bloco + '</div>'; dia = o.data; bloco = `<h3>${esc(dataLonga(o.data))}${o.data.slice(0,4) !== hoje().slice(0,4) ? ' de ' + o.data.slice(0,4) : ''}</h3><div class="card">`; }
        bloco += linhaOcorrencia(o, true);
      }
      h += bloco + '</div>';
      if (todas.length === 120) h += `<p class="mut" style="font-size:13px;margin-top:8px">Mostrando os 120 registros mais recentes. Use o calendário para ver meses anteriores.</p>`;
    }
  } else {
    const ym = S.hmes, [y, m] = ym.split('-').map(Number);
    const ini = addDias(semanaIni(ym + '-01'), 0), fim = addDias(ym + '-' + pad(diasNoMes(y, m)), 7);
    const occ = filtra(ocorrenciasTodas(ini, fim));
    const porDia = {}; occ.forEach(o => (porDia[o.data] = porDia[o.data] || []).push(o));
    h += navMes(ym, 'hmes');
    h += gradeMes(ym, 'hdia', d => { const n = (porDia[d] || []).length; if (!n) return null;
      return S.hab === 'todos' ? {cls: 'tem', html: `<em>${n}</em>`} : {cls: 'on', html: ''}; });
    const noMes = occ.filter(o => o.data.slice(0, 7) === ym);
    const dias = new Set(noMes.map(o => o.data)).size;
    h += `<p class="mut" style="font-size:14px;margin-top:10px">${S.hab === 'todos' ? `${noMes.length} registros em ${dias} dias neste mês.` : `${dias} ${dias === 1 ? 'dia' : 'dias'} com registro neste mês.`} Toque num dia para ver ou registrar.</p>`;
  }
  h += `<div class="acoes" style="justify-content:flex-start"><button class="btn sec" data-a="hdefs">Criar ou editar hábitos</button></div>`;
  return h;
}

function diaHabitos(d) {
  const occ = ocorrenciasTodas(d, d).sort((a, b) => a.hn.localeCompare(b.hn));
  abrir(`<h2>${esc(dataLonga(d))}</h2><p class="mut">${d.slice(0, 4)}</p>
    <div class="card" style="background:var(--bg);margin-top:12px">${occ.map(o => linhaOcorrencia(o, true)).join('') || '<p class="vazio">Nada registrado neste dia.</p>'}</div>
    <h3>Registrar neste dia</h3><div class="dias">${habitosDef().map(x => `<button type="button" class="chip" data-r="${esc(x.id)}">${esc(x.nome)}</button>`).join('')}</div>
    <div class="acoes"><button type="button" class="btn" data-fechar>Fechar</button></div>`, el => {
    el.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => formHabito(b.dataset.r, {data: d})));
    el.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.k; b.dataset.a === 'gasto' ? A.gasto(id) : A.hedit(id); }));
  });
}

function formHabito(hid, op = {}) {
  const log = op.log; const nome = nomeHab(hid);
  const o = log || {data: op.data || hoje(), nota: '', excecao: false};
  abrir(`<h2>${log ? 'Editar' : 'Registrar'}: ${esc(nome)}</h2><form id="f">
    <label>Data<input type="date" name="data" required value="${esc(o.data)}"></label>
    <label>Anotação (opcional)<textarea name="nota" rows="3" placeholder="${hid === 'academia' ? 'Treino feito, cargas, como foi' : hid === 'bebida' ? 'Com quantas pessoas, onde' : ''}">${esc(o.nota || '')}</textarea></label>
    ${excHtml(o)}
    <div class="acoes">${log ? '<button type="button" class="btn del" id="apagar">Apagar</button>' : ''}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'); ligarExc(el);
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Registro apagado', () => del('habitos', log.id)); });
    f.addEventListener('submit', e => { e.preventDefault(); if (!f.data.value) return;
      const d = {...(log || {id: uid(), habito: hid, criado: Date.now()}), data: f.data.value, nota: f.nota.value.trim(), ...lerExc(f)}; fechar();
      acao(log ? 'Registro salvo' : nome + ' registrado', () => put('habitos', d)); });
  });
}

function formHabitosDef() {
  const hs = habitosDef();
  abrir(`<h2>Hábitos</h2><p class="mut" style="font-size:14px">Toque num hábito para mudar o nome ou as palavras-chave dos gastos que contam como ele.</p>
    <div class="card" style="background:var(--bg);margin-top:12px">${hs.map(x => `<div class="item" data-h="${esc(x.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(x.nome)}</b><small>${(x.palavras || []).length ? 'Palavras: ' + esc(x.palavras.join(', ')) : 'Sem palavras-chave'}</small></div><span class="mut">›</span></div>`).join('')}</div>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Fechar</button><button type="button" class="btn" id="novo">Novo hábito</button></div>`, el => {
    el.querySelector('#novo').addEventListener('click', () => formHabitoDef());
    el.querySelectorAll('[data-h]').forEach(r => r.addEventListener('click', () => formHabitoDef(hs.find(x => x.id === r.dataset.h))));
  });
}
function formHabitoDef(h0) {
  const novo = !h0, h = h0 || {nome: '', palavras: []};
  const padrao = HAB_PADRAO.some(p => p.id === h.id);
  abrir(`<h2>${novo ? 'Novo hábito' : 'Editar hábito'}</h2><form id="f" autocomplete="off">
    <label>Nome<input name="nome" required value="${esc(h.nome)}"></label>
    <label>Palavras-chave de gastos (opcional, separadas por vírgula)<input name="palavras" value="${esc((h.palavras || []).join(', '))}" placeholder="ex.: cinema, ingresso"></label>
    ${padrao ? '<p class="mut" style="font-size:13px;margin-top:8px">Hábito padrão do app: dá para mudar, mas não apagar.</p>' : ''}
    <div class="acoes">${!novo && !padrao ? '<button type="button" class="btn del" id="apagar">Apagar</button>' : ''}<button type="button" class="btn sec" id="voltar">Voltar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#voltar').addEventListener('click', formHabitosDef);
    el.querySelector('#apagar')?.addEventListener('click', () => { acao('Hábito apagado', () => del('habitosDef', h.id)); formHabitosDef(); });
    f.addEventListener('submit', e => { e.preventDefault(); const nome = f.nome.value.trim(); if (!nome) return;
      const palavras = f.palavras.value.split(',').map(t => t.trim()).filter(Boolean);
      acao(novo ? 'Hábito criado' : 'Hábito salvo', () => put('habitosDef', {...h, id: h.id || uid(), nome, palavras, ordem: h.ordem ?? 50 + habitosDef().length}));
      formHabitosDef(); });
  });
}

Object.assign(A, {
  hreg(k) { formHabito(k); },
  hvis(k) { S.hvis = k; render(); },
  hfil(k) { S.hab = k; render(); },
  hmes(k) { S.hmes = k; render(); },
  hdia(k) { diaHabitos(k); },
  hedit(k) { const l = D.habitos.get(k); if (l) formHabito(l.habito, {log: l}); },
  hdefs() { formHabitosDef(); }
});
