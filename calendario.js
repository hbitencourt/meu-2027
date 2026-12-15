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
  const det = [quandoEv(e), e.tipo, e.local, e.valor ? brl(e.valor) : ''].filter(Boolean).map(esc).join(' · ');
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

function formEvento(e0, dataIni) {
  const novo = !e0;
  const e = e0 || {nome: '', inicio: dataIni || hoje(), hora: '', fim: '', horaFim: '', tipo: 'Evento', local: '', valor: '', status: 'A fazer'};
  const periodo = !!(e.fim && e.fim !== e.inicio) || !!e.horaFim;
  abrir(`<h2>${novo ? 'Novo evento' : 'Editar evento'}</h2><form id="f" autocomplete="off">
    <label>Nome<input name="nome" required value="${esc(e.nome)}"></label>
    <div class="grid2"><label>Data<input type="date" name="inicio" required value="${esc(e.inicio)}"></label><label>Hora (opcional)<input type="time" name="hora" value="${esc(e.hora)}"></label></div>
    <label class="chk"><input type="checkbox" name="periodo" ${periodo ? 'checked' : ''}> Dura mais de um dia ou tem horário de fim</label>
    <div id="per" ${periodo ? '' : 'hidden'} class="grid2"><label>Termina em<input type="date" name="fim" value="${esc(e.fim || e.inicio)}"></label><label>Hora do fim<input type="time" name="horaFim" value="${esc(e.horaFim)}"></label></div>
    <label>Tipo<select name="tipo">${TIPOS_EV.map(x => `<option ${x === e.tipo ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <label>Local (opcional)<input name="local" value="${esc(e.local)}"></label>
    <label>Valor estimado (opcional)<input name="valor" inputmode="decimal" placeholder="0,00" value="${esc(numTxt(e.valor))}"></label>
    <label>Status<select name="status">${STATUS_EV.map(x => `<option ${x === e.status ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    f.periodo.addEventListener('change', () => { el.querySelector('#per').hidden = !f.periodo.checked; if (f.periodo.checked && !f.fim.value) f.fim.value = f.inicio.value; });
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Evento apagado', () => del('eventos', e.id)); });
    f.addEventListener('submit', ev => { ev.preventDefault();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const per = f.periodo.checked; const fim = per ? f.fim.value : '';
      if (per && fim && fim < f.inicio.value) return err('A data de fim não pode ser antes do início.');
      const valor = f.valor.value.trim() ? num(f.valor.value) : null;
      if (f.valor.value.trim() && valor == null) return err('Valor inválido. Use algo como 38 ou 38,50.');
      const out = {...e, id: e.id || uid(), nome: f.nome.value.trim(), inicio: f.inicio.value, hora: f.hora.value, fim: per && fim !== f.inicio.value ? fim : '', horaFim: per ? f.horaFim.value : '', tipo: f.tipo.value, local: f.local.value.trim(), valor, status: f.status.value};
      if (out.status === 'Feito' && e.status !== 'Feito') out.feitoEm = hoje();
      if (out.status !== 'Feito') delete out.feitoEm;
      fechar(); acao(novo ? 'Evento criado' : 'Evento salvo', () => put('eventos', out));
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
