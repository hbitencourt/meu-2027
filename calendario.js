// Meu 2027: Calendário
const TIPOS_EV = ['Viagem','Aniversário','Show','Faculdade','Date','Resenha','Evento','Médico','Reunião','BTS','Cinema'];
const STATUS_EV = ['A fazer','Em andamento','Feito','Cancelado'];
const CLS_EV = {'A fazer':'pendente', 'Em andamento':'guardado', 'Feito':'pago', 'Cancelado':'cancelado'};

const fimEv = e => e.fim && e.fim >= e.inicio ? e.fim : e.inicio;
const eventosNoDia = d => [...D.eventos.values()].filter(e => e.inicio && e.inicio <= d && d <= fimEv(e)).sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
const avaliacoesNoDia = d => [...D.avaliacoes.values()].filter(a => a.data === d);
function quandoEv(e) {
  const f = fimEv(e);
  let t = dataCurta(e.inicio) + (e.hora ? ' ' + e.hora : '');
  if (f !== e.inicio || e.horaFim) t += ' até ' + (f !== e.inicio ? dataCurta(f) + ' ' : '') + (e.horaFim || '');
  return t.trim();
}
function linhaEvento(e) {
  const v = (e.gastosPrev || []).length ? totalPrev(e) : e.valor;
  const det = [quandoEv(e), e.tipo, e.local, v ? brl(v) + ' previstos' : ''].filter(Boolean).map(esc).join(' · ');
  return `<div class="item" data-a="evento" data-k="${esc(e.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(e.nome)}</b><small>${det}</small></div><span class="pill ${CLS_EV[e.status] || 'pendente'}">${esc(e.status)}</span></div>`;
}
function linhaAvaliacaoCal(a) {
  return `<div class="item" data-a="avaliacao" data-k="${esc(a.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(a.nome)}</b><small>Avaliação · ${esc(nomeMateria(a.materia))}</small></div><span class="pill ${a.feita ? 'pago' : 'pendente'}">${a.feita ? 'Feita' : 'A fazer'}</span></div>`;
}

function vCal() {
  const ym = S.cmes, t = hoje();
  let h = `<header class="top"><h1>Calendário</h1></header>`;
  h += navMes(ym, 'cmes');
  h += gradeMes(ym, 'cdia', d => {
    const ev = eventosNoDia(d).filter(e => e.status !== 'Cancelado'), av = avaliacoesNoDia(d);
    const pts = ev.slice(0, 3).map(() => '<i></i>').join('') + av.slice(0, 2).map(() => '<i class="av"></i>').join('');
    return {cls: d === S.cdia ? 'sel' : '', html: pts ? `<span class="pts">${pts}</span>` : ''};
  });
  const ev = eventosNoDia(S.cdia), av = avaliacoesNoDia(S.cdia);
  h += `<h3>${esc(dataLonga(S.cdia))}</h3><div class="card">${ev.map(linhaEvento).join('') + av.map(linhaAvaliacaoCal).join('') || '<p class="vazio">Nada neste dia.</p>'}</div>`;
  const prox = [...D.eventos.values()].filter(e => fimEv(e) >= t && e.status !== 'Feito' && e.status !== 'Cancelado').sort((a, b) => a.inicio.localeCompare(b.inicio) || (a.hora || '').localeCompare(b.hora || '')).slice(0, 20);
  h += `<h3>Próximos eventos</h3><div class="card">${prox.map(linhaEvento).join('') || '<p class="vazio">Nenhum evento pela frente.</p>'}</div>`;
  h += `<button class="fab" data-a="novoEvento" aria-label="Novo evento">+</button>`;
  return h;
}

const totalPrev = e => soma((e.gastosPrev || []).map(r => ({valor: r.valor})));
// cria, atualiza ou remove os lançamentos previstos ligados ao evento
function syncGastosEvento(ev, apagar) {
  const ligados = [...D.gastos.values()].filter(g => g.evento === ev.id);
  const quer = apagar || ev.status === 'Cancelado' ? [] : (ev.gastosPrev || []).filter(r => Number(r.valor) > 0);
  const exc = ev.tipo === 'Show' || ev.tipo === 'Aniversário';
  const ids = new Set();
  for (const r of quer) {
    const id = 'evg_' + ev.id + '_' + r.id; ids.add(id);
    const old = D.gastos.get(id);
    let g = {...(old || {}), id, nome: ev.nome + (r.desc ? ': ' + r.desc : ''), valor: Number(r.valor), categoria: r.categoria || 'Lazer', data: ev.inicio, comentario: 'Previsto no calendário', evento: ev.id,
      status: old ? old.status : 'pendente', excecao: old ? !!old.excecao : exc, motivo: old ? old.motivo || '' : (exc ? ev.tipo : ''), motivoTxt: old ? old.motivoTxt || '' : ''};
    g = aplicarForma(g, r.forma);
    if (g.conta === 'cartao') g.status = 'pendente';
    if (!old || JSON.stringify(old) !== JSON.stringify(JSON.parse(JSON.stringify(g)))) put('gastos', g);
  }
  for (const g of ligados) if (!ids.has(g.id) && (g.status === 'pendente' || apagar)) del('gastos', g.id);
}

function formEvento(e0, dataIni) {
  const novo = !e0;
  const e = e0 || {nome: '', inicio: dataIni || hoje(), hora: '', fim: '', horaFim: '', tipo: 'Evento', local: '', status: 'A fazer', gastosPrev: []};
  const periodo = !!(e.fim && e.fim !== e.inicio) || !!e.horaFim;
  let linhas = (e.gastosPrev || []).map(r => ({...r}));
  const cats = categorias().map(c => c.nome);
  abrir(`<h2>${novo ? 'Novo evento' : 'Editar evento'}</h2><form id="f" autocomplete="off">
    <label>Nome<input name="nome" required value="${esc(e.nome)}"></label>
    <div class="grid2"><label>Data<input type="date" name="inicio" required value="${esc(e.inicio)}"></label><label>Hora (opcional)<input type="time" name="hora" value="${esc(e.hora)}"></label></div>
    <label class="chk"><input type="checkbox" name="periodo" ${periodo ? 'checked' : ''}> Dura mais de um dia ou tem horário de fim</label>
    <div id="per" ${periodo ? '' : 'hidden'} class="grid2"><label>Termina em<input type="date" name="fim" value="${esc(e.fim || e.inicio)}"></label><label>Hora do fim<input type="time" name="horaFim" value="${esc(e.horaFim)}"></label></div>
    <label>Tipo<select name="tipo">${TIPOS_EV.map(x => `<option ${x === e.tipo ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>Local (opcional)<input name="local" value="${esc(e.local)}"></label>
    <label>Status<select name="status">${STATUS_EV.map(x => `<option ${x === e.status ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <h3>Quanto vai gastar</h3><small>Cada gasto vira um lançamento pendente no Financeiro na data do evento. No cartão, entra na fatura certa.</small>
    <div id="gp"></div>
    <div class="row" style="margin-top:10px"><button type="button" class="btn sec sm" id="addg">+ Adicionar gasto</button><b id="tot"></b></div>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'), gp = el.querySelector('#gp');
    const ler = () => gp.querySelectorAll('[data-i]').forEach(c => { const r = linhas[+c.dataset.i]; r.valor = num(c.querySelector('[data-f=valor]').value); r.desc = c.querySelector('[data-f=desc]').value.trim(); r.categoria = c.querySelector('[data-f=categoria]').value; r.forma = c.querySelector('[data-f=forma]').value; });
    const total = () => { el.querySelector('#tot').textContent = linhas.length ? 'Total ' + brl(soma(linhas.map(r => ({valor: r.valor})))) : ''; };
    const desenha = () => {
      gp.innerHTML = linhas.map((r, i) => `<div class="card" data-i="${i}" style="background:var(--bg);margin-top:10px">
        <div class="grid2"><label>Valor<input data-f="valor" inputmode="decimal" placeholder="0,00" value="${esc(numTxt(r.valor))}"></label><label>O que é<input data-f="desc" placeholder="ex.: ingresso" value="${esc(r.desc || '')}"></label></div>
        <label>Pagamento</label>${segPag(r.forma || 'salario', 'pg' + i).replace('type="hidden"', 'type="hidden" data-f="forma"')}
        <label>Categoria<select data-f="categoria">${cats.map(c => `<option ${c === (r.categoria || 'Lazer') ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <div style="text-align:right"><button type="button" class="btn del sm" data-rm="${i}">Remover</button></div></div>`).join('');
      gp.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => { ler(); linhas.splice(+b.dataset.rm, 1); desenha(); }));
      total();
    };
    gp.addEventListener('input', () => { ler(); total(); });
    el.querySelector('#addg').addEventListener('click', () => { ler(); linhas.push({id: uid(), valor: '', desc: '', forma: 'salario', categoria: 'Lazer'}); desenha(); gp.lastElementChild.querySelector('input').focus(); });
    desenha();
    f.periodo.addEventListener('change', () => { el.querySelector('#per').hidden = !f.periodo.checked; if (f.periodo.checked && (!f.fim.value || f.fim.value < f.inicio.value)) f.fim.value = f.inicio.value; });
    // mudar a data de início leva o fim junto, mantendo a duração
    let ini0 = f.inicio.value;
    f.inicio.addEventListener('change', () => { const ni = f.inicio.value; if (!ni) return;
      if (f.fim.value && ini0) { const dias = Math.round((pd(f.fim.value) - pd(ini0)) / 864e5); f.fim.value = addDias(ni, Math.max(0, dias)); }
      if (!f.fim.value || f.fim.value < ni) f.fim.value = ni;
      ini0 = ni; });
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Evento apagado', () => { syncGastosEvento(e, true); del('eventos', e.id); }); });
    f.addEventListener('submit', ev => { ev.preventDefault(); ler();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const per = f.periodo.checked; const fim = per ? f.fim.value : '';
      if (per && fim && fim < f.inicio.value) return err('A data de fim não pode ser antes do início.');
      if (linhas.some(r => r.valor == null || r.valor <= 0)) return err('Preencha o valor de cada gasto ou remova o que estiver vazio.');
      const out = {...e, id: e.id || uid(), nome: f.nome.value.trim(), inicio: f.inicio.value, hora: f.hora.value, fim: per && fim !== f.inicio.value ? fim : '', horaFim: per ? f.horaFim.value : '', tipo: f.tipo.value, local: f.local.value.trim(), status: f.status.value, gastosPrev: linhas};
      out.valor = totalPrev(out) || null;
      if (out.status === 'Feito' && e.status !== 'Feito') out.feitoEm = hoje();
      if (out.status !== 'Feito') delete out.feitoEm;
      fechar(); acao(novo ? 'Evento criado' + (linhas.length ? ' com ' + linhas.length + (linhas.length > 1 ? ' gastos previstos' : ' gasto previsto') : '') : 'Evento salvo', () => { put('eventos', out); syncGastosEvento(out); });
      S.cdia = out.inicio; S.cmes = out.inicio.slice(0, 7); render();
    });
  });
}

Object.assign(A, {
  cmes(k) { S.cmes = k; if (S.cdia.slice(0, 7) !== k) S.cdia = k === hoje().slice(0, 7) ? hoje() : k + '-01'; render(); },
  cdia(k) { S.cdia = k; if (k.slice(0, 7) !== S.cmes) S.cmes = k.slice(0, 7); render(); },
  novoEvento() { formEvento(null, S.cdia); },
  evento(k) { const e = D.eventos.get(k); if (e) formEvento(e); }
});
