// Meu 2027: tela Hoje
function cartaoConta(nome, r) {
  return `<div class="card"><small>${nome} · pode gastar</small><b class="big ${r.disp < 0 ? 'neg' : ''}">${brl(r.disp)}</b>${bar(r.o ? r.total / r.o : 0, corLimite(r.total, r.o))}<small style="margin-top:6px">${brl(r.total)} de ${brl(r.o)}</small></div>`;
}
function bannerBackup() {
  const c = cfg(); const dias = c.ultimoBackup ? Math.floor((Date.now() - c.ultimoBackup) / 864e5) : null;
  if (dias !== null && dias <= 7) return '';
  const txt = dias === null ? 'Você ainda não salvou nenhum arquivo de backup.' : `Seu último backup foi há ${dias} dias.`;
  return `<div class="banner"><span>${copiaPronta ? 'Backup semanal pronto. ' : ''}${txt}</span><button class="btn sm" data-a="backup">Salvar backup</button></div>`;
}
function pendentesHoje() {
  const t = hoje(), c = cfg(), sem = treinosSemana(t), it = [];
  if (!logHoje('academia').length && ((c.diasTreino || []).includes(pd(t).getDay()) || sem < 4))
    it.push({k:'treino', titulo:'Treinar', sub:`${sem} de 4 treinos nesta semana`});
  if (!logHoje('agua').length) it.push({k:'agua', titulo:'Água 2,5 L', sub:'Meta diária'});
  if (!albunsEntre(t, t).length) { const sq = sequenciaAlbuns(); it.push({k:'album', titulo:'Álbum do dia', sub: sq ? `Sequência de ${sq} ${sq === 1 ? 'dia' : 'dias'}` : 'Ouça um álbum diferente e dê uma nota'}); }
  eventosNoDia(t).filter(e => e.status === 'A fazer' || e.status === 'Em andamento')
    .forEach(e => it.push({k:'ev:' + e.id, titulo:e.nome, sub:[e.hora, e.tipo, e.local].filter(Boolean).join(' · ') || 'Evento de hoje'}));
  [...D.avaliacoes.values()].filter(a => !a.feita && a.data >= t && a.data <= addDias(t, 3)).sort((a,b) => a.data.localeCompare(b.data))
    .forEach(a => { const dd = Math.round((pd(a.data) - pd(t)) / 864e5); it.push({k:'av:' + a.id, titulo:a.nome, sub:`${nomeMateria(a.materia)} · ${dd === 0 ? 'hoje' : dd === 1 ? 'amanhã' : 'em ' + dd + ' dias'} · ${dataCurta(a.data)}`, tag: dd === 0 ? 'Avaliação hoje' : ''}); });
  [...D.gastos.values()].filter(g => g.status === 'pendente' && g.data && g.data <= t).sort((a,b) => a.data.localeCompare(b.data))
    .forEach(g => it.push({k:'conta:' + g.id, titulo:g.nome, sub:`${CONTAS[g.conta] || ''} · ${brl(g.valor)} · ${g.data === t ? 'vence hoje' : 'venceu em ' + dataCurta(g.data)}`, tag: g.data < t ? 'Atrasada' : ''}));
  return it;
}
function feitosHoje() {
  const t = hoje(), out = [];
  logHoje('academia').forEach(l => out.push({k:'hab:' + l.id, titulo:'Treino', sub: l.nota || 'Sem anotação'}));
  logHoje('agua').forEach(l => out.push({k:'hab:' + l.id, titulo:'Água 2,5 L', sub:'Feito'}));
  albunsEntre(t, t).forEach(a => out.push({k:'alb:' + a.id, titulo:'Álbum: ' + a.nome, sub:`${a.artista || ''}${a.nota ? ' · nota ' + a.nota : ''}`}));
  [...D.eventos.values()].filter(e => e.feitoEm === t && e.status === 'Feito').forEach(e => out.push({k:'evf:' + e.id, titulo:'Evento: ' + e.nome, sub:'Feito'}));
  [...D.avaliacoes.values()].filter(a => a.feitaEm === t && a.feita).forEach(a => out.push({k:'avf:' + a.id, titulo:'Avaliação: ' + a.nome, sub: a.nota != null && a.nota !== '' ? `Nota ${numTxt(a.nota)} de ${numTxt(a.max)}` : 'Feita'}));
  [...D.gastos.values()].filter(g => g.pagoEm === t && g.status !== 'pendente').forEach(g => out.push({k:'pag:' + g.id, titulo:'Pago: ' + g.nome, sub:`${CONTAS[g.conta] || ''} · ${brl(g.valor)}`}));
  return out;
}
function vHoje() {
  const t = hoje(), ym = ymRef(), sem = treinosSemana(t);
  const it = pendentesHoje(), fe = feitosHoje();
  let h = `<header class="top"><p class="mut">${esc(dataLonga(t))}</p><h1>Hoje</h1></header>`;
  if (aviso) h += `<div class="banner"><span>${esc(aviso)}</span></div>`;
  h += `<section class="grid2">${cartaoConta('Salário', resumo(ym, 'salario'))}${cartaoConta('Caju', resumo(ym, 'caju'))}
    <div class="card span2"><div class="row"><small>Academia nesta semana</small><b>${sem} de 4</b></div><div style="margin-top:8px">${bar(sem/4, sem >= 4 ? 'ok' : 'rose')}</div></div></section>`;
  if (ym !== ymHoje()) h += `<p class="mut" style="font-size:13px;margin-top:8px">Valores de ${nomeMes(ym)}.</p>`;
  h += bannerBackup();
  h += `<h3>Falta fazer</h3><div class="card">`;
  h += it.length ? it.map(i => `<div class="item"><div class="grow"><b>${esc(i.titulo)}</b><small>${esc(i.sub)}${i.tag ? ` <span class="tag">${esc(i.tag)}</span>` : ''}</small></div><button class="btn sm" data-a="feito" data-k="${esc(i.k)}">Feito</button></div>`).join('') : `<p class="vazio">Tudo feito por hoje.</p>`;
  h += `</div>`;
  if (fe.length) {
    h += `<h3><button class="btn lnk" data-a="verFeitos" style="padding:0">${S.verFeitos ? 'Esconder' : 'Ver'} o que já foi feito hoje (${fe.length})</button></h3>`;
    if (S.verFeitos) h += `<div class="card">${fe.map(i => `<div class="item"><div class="grow"><b>${esc(i.titulo)}</b><small>${esc(i.sub)}</small></div><button class="btn sm sec" data-a="desfazer" data-k="${esc(i.k)}">Desfazer</button></div>`).join('')}</div>`;
  }
  return h;
}

function formTreino() {
  abrir(`<h2>Treino feito</h2><form id="f"><label>Anotação (opcional)<textarea name="nota" rows="4" placeholder="Treino feito, cargas, como foi"></textarea></label>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar treino</button></div></form>`, el => {
    const f = el.querySelector('#f');
    f.addEventListener('submit', e => { e.preventDefault(); const nota = f.nota.value.trim(); fechar();
      acao('Treino registrado', () => put('habitos', {id: uid(), habito: 'academia', data: hoje(), nota, excecao: false, criado: Date.now()})); });
  });
}
function formAlbum() {
  abrir(`<h2>Álbum do dia</h2><form id="f" autocomplete="off">
    <label>Álbum<input name="nome" required></label>
    <label>Artista<input name="artista" required></label>
    <p class="aviso" id="dup" hidden></p>
    <label>Nota</label><div class="estrelas">${[1,2,3,4,5].map(n => `<button type="button" data-n="${n}" aria-label="Nota ${n}">★</button>`).join('')}</div><input type="hidden" name="nota" value="">
    <label>Data<input type="date" name="data" required value="${hoje()}"></label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelectorAll('.estrelas button').forEach(b => b.addEventListener('click', () => { f.nota.value = b.dataset.n; el.querySelectorAll('.estrelas button').forEach(x => x.classList.toggle('on', +x.dataset.n <= +b.dataset.n)); }));
    const norm = s => s.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const checar = () => { const n = norm(f.nome.value), a = norm(f.artista.value); const p = el.querySelector('#dup');
      const ach = n && [...D.albuns.values()].find(x => norm(x.nome) === n && (!a || norm(x.artista || '') === a));
      p.hidden = !ach; if (ach) p.textContent = `Você já registrou este álbum em ${dataCurta(ach.data)}/${ach.data.slice(0,4)}. A meta pede um álbum diferente por dia.`; };
    f.nome.addEventListener('input', checar); f.artista.addEventListener('input', checar);
    f.addEventListener('submit', e => { e.preventDefault();
      if (!f.nota.value) { const p = el.querySelector('#err'); p.textContent = 'Escolha uma nota de 1 a 5.'; p.hidden = false; return; }
      const d = {id: uid(), nome: f.nome.value.trim(), artista: f.artista.value.trim(), genero: '', data: f.data.value, nota: +f.nota.value, criado: Date.now()}; fechar();
      acao('Álbum salvo', () => put('albuns', d)); });
  });
}

function formAvaliacaoFeita(a) {
  abrir(`<h2>Avaliação feita</h2><p class="mut">${esc(a.nome)} · ${esc(nomeMateria(a.materia))}</p><form id="f" autocomplete="off">
    <label>Nota obtida (opcional, dá para lançar depois)<input name="nota" inputmode="decimal" value="${esc(numTxt(a.nota))}"></label>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    f.addEventListener('submit', e => { e.preventDefault(); const n = f.nota.value.trim() === '' ? null : num(f.nota.value); fechar();
      acao('Avaliação marcada como feita', () => put('avaliacoes', {...a, feita: true, feitaEm: hoje(), nota: n})); });
  });
}
Object.assign(A, {
  feito(k) {
    if (k === 'treino') return formTreino();
    if (k === 'agua') return acao('Água registrada', () => put('habitos', {id: uid(), habito: 'agua', data: hoje(), nota: '', excecao: false, criado: Date.now()}));
    if (k === 'album') return formAlbum();
    if (k.startsWith('conta:')) { const g = D.gastos.get(k.slice(6)); if (g) acao('Marcado como pago', () => put('gastos', {...g, status: 'pago', pagoEm: hoje()})); }
    if (k.startsWith('ev:')) { const e = D.eventos.get(k.slice(3)); if (e) acao('Evento feito', () => put('eventos', {...e, status: 'Feito', feitoEm: hoje(), statusAntes: e.status})); }
    if (k.startsWith('av:')) { const a = D.avaliacoes.get(k.slice(3)); if (a) formAvaliacaoFeita(a); }
  },
  desfazer(k) {
    const i = k.indexOf(':'), t = k.slice(0, i), id = k.slice(i + 1);
    if (t === 'hab') acao('Registro removido', () => del('habitos', id));
    if (t === 'alb') acao('Álbum removido', () => del('albuns', id));
    if (t === 'pag') { const g = D.gastos.get(id); if (g) acao('Voltou para pendente', () => { const o = {...g, status: 'pendente'}; delete o.pagoEm; put('gastos', o); }); }
    if (t === 'evf') { const e = D.eventos.get(id); if (e) acao('Evento voltou para a lista', () => { const o = {...e, status: e.statusAntes || 'A fazer'}; delete o.feitoEm; delete o.statusAntes; put('eventos', o); }); }
    if (t === 'avf') { const a = D.avaliacoes.get(id); if (a) acao('Avaliação voltou para a lista', () => { const o = {...a, feita: false}; delete o.feitaEm; put('avaliacoes', o); }); }
  },
  verFeitos() { S.verFeitos = !S.verFeitos; render(); }
});
