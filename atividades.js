// Meu 2027: Livros, Wishlist e Música
const estrelas = n => n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '';
const pickEstrelas = (val) => `<div class="estrelas">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" class="${n <= (+val || 0) ? 'on' : ''}" aria-label="Nota ${n}">★</button>`).join('')}</div><input type="hidden" name="nota" value="${+val || ''}">`;
function ligarEstrelas(el, f) {
  el.querySelectorAll('.estrelas button').forEach(b => b.addEventListener('click', () => { const v = +f.nota.value === +b.dataset.n ? 0 : +b.dataset.n; f.nota.value = v || '';
    el.querySelectorAll('.estrelas button').forEach(x => x.classList.toggle('on', +x.dataset.n <= v)); }));
}
const tags = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);

/* ================= Livros ================= */
const ST_LIVRO = {quero: 'Quero ler', lendo: 'Lendo', pausado: 'Pausado', lido: 'Lido'};
const CLS_LIVRO = {quero: 'pendente', lendo: 'guardado', pausado: 'cancelado', lido: 'pago'};
const FORMATOS = {fisico: 'Físico', digital: 'Digital', audio: 'Audiobook'};
const livros = () => [...D.livros.values()].sort((a, b) => String(b.fim || b.inicio || b.criado || '').localeCompare(String(a.fim || a.inicio || a.criado || '')) || String(a.titulo).localeCompare(String(b.titulo)));
const metaLivros = () => +cfg().metaLivros || 20;
const lidosNoAno = (ano) => livros().filter(l => l.status === 'lido' && String(l.fim || '').slice(0, 4) === String(ano));
const pctLivro = l => +l.paginas ? Math.min(1, (+l.pagAtual || 0) / +l.paginas) : 0;
const citacoesDe = id => [...D.citacoes.values()].filter(c => c.livro === id).sort((a, b) => (+a.pagina || 0) - (+b.pagina || 0));
function linhaLivro(l) {
  const det = [l.autor, FORMATOS[l.formato], l.status === 'lendo' && +l.paginas ? Math.round(pctLivro(l) * 100) + '%' : '', l.nota ? estrelas(+l.nota) : ''].filter(Boolean).map(esc).join(' · ');
  return `<div class="item" data-a="livro" data-k="${esc(l.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(l.titulo)}</b><small>${det || '&nbsp;'}</small></div><span class="pill ${CLS_LIVRO[l.status] || 'pendente'}">${ST_LIVRO[l.status] || ''}</span></div>`;
}
function vLivros() {
  S.lvis = S.lvis || 'lendo';
  const meta = metaLivros(), lidos = lidosNoAno(ANO).length;
  let h = `<header class="top">${voltarMais()}<h1>Livros</h1></header>`;
  h += `<div class="card"><div class="row"><b>Meta de ${ANO}</b><button class="btn lnk sm" data-a="metaLivros">Mudar</button></div><small>Ler ${meta} livros no ano</small>
    <div style="margin:10px 0 6px">${bar(lidos / meta, lidos >= meta ? 'ok' : 'rose')}</div><small style="color:var(--ink)">${lidos} de ${meta} ${meta === 1 ? 'livro' : 'livros'}</small></div>`;
  const lendo = livros().filter(l => l.status === 'lendo');
  if (lendo.length) h += `<h3>Lendo agora</h3>` + lendo.map(l => `<div class="card meta" data-a="livro" data-k="${esc(l.id)}" role="button" tabindex="0"><div class="row"><b>${esc(l.titulo)}</b><span class="mut">›</span></div><small>${esc(l.autor || '')}</small>
    ${+l.paginas ? `${bar(pctLivro(l), 'rose')}<div class="row"><small style="color:var(--ink)">Página ${+l.pagAtual || 0} de ${l.paginas} · ${Math.round(pctLivro(l) * 100)}%</small><button class="btn sm sec" data-a="lpag" data-k="${esc(l.id)}">Atualizar página</button></div>` : `<div style="margin-top:8px"><button class="btn sm sec" data-a="lpag" data-k="${esc(l.id)}">Atualizar página</button></div>`}</div>`).join('');
  h += `<div class="chips" style="margin-top:14px">${[['quero', 'Quero ler'], ['lido', 'Lidos'], ['pausado', 'Pausados'], ['todos', 'Todos']].map(([k, t]) => `<button class="chip ${S.lvis === k || (S.lvis === 'lendo' && k === 'quero') ? 'on' : ''}" data-a="lvis" data-k="${k}">${t}</button>`).join('')}</div>`;
  const vis = S.lvis === 'lendo' ? 'quero' : S.lvis;
  const ls = livros().filter(l => vis === 'todos' || l.status === vis);
  h += `<div class="card">${ls.map(linhaLivro).join('') || `<p class="vazio">${vis === 'quero' ? 'Nenhum livro na lista de quero ler.' : vis === 'lido' ? 'Nenhum livro lido ainda.' : 'Nada por aqui.'}</p>`}</div>`;
  h += `<p class="mut" style="font-size:13px;margin-top:8px">Notas: 5 amei, 4 gostei, 3 ok, 2 sofri para terminar, 1 nunca mais.</p>`;
  h += `<button class="fab" data-a="novoLivro" aria-label="Novo livro">+</button>`;
  return h;
}
function detalheLivro(id) {
  const l = D.livros.get(id); if (!l) return;
  const cs = citacoesDe(id);
  abrir(`<h2>${esc(l.titulo)}</h2><p class="mut">${esc([l.autor, FORMATOS[l.formato], ST_LIVRO[l.status]].filter(Boolean).join(' · '))}</p>
    ${+l.paginas ? `<div style="margin:12px 0 6px">${bar(pctLivro(l), l.status === 'lido' ? 'ok' : 'rose')}</div><small style="color:var(--ink)">Página ${+l.pagAtual || 0} de ${l.paginas} · ${Math.round(pctLivro(l) * 100)}%</small>` : ''}
    ${l.inicio || l.fim ? `<small style="margin-top:6px">${l.inicio ? 'Começou em ' + dataCurta(l.inicio) + '/' + l.inicio.slice(0, 4) : ''}${l.inicio && l.fim ? ' · ' : ''}${l.fim ? 'Terminou em ' + dataCurta(l.fim) + '/' + l.fim.slice(0, 4) : ''}</small>` : ''}
    ${l.nota ? `<p style="margin-top:8px;color:var(--rose);font-size:20px">${estrelas(+l.nota)}</p>` : ''}
    ${(l.generos || []).length || (l.tropes || []).length ? `<small style="margin-top:6px">${esc([...(l.generos || []), ...(l.tropes || [])].join(', '))}</small>` : ''}
    ${l.personagens ? `<small style="margin-top:6px">Personagens: ${esc(l.personagens)}</small>` : ''}
    ${l.recomenda ? '<small style="margin-top:6px">Recomendaria</small>' : ''}
    ${l.notas ? `<h3>Anotações</h3><p style="white-space:pre-wrap">${esc(l.notas)}</p>` : ''}
    <h3>Citações</h3><div class="card" style="background:var(--bg)">${cs.map(c => `<div class="item" data-c="${esc(c.id)}" role="button" tabindex="0"><div class="grow"><b style="font-weight:400;white-space:pre-wrap">${esc(c.texto)}</b>${c.pagina ? `<small>Página ${esc(c.pagina)}</small>` : ''}</div></div>`).join('') || '<p class="vazio">Nenhuma citação.</p>'}</div>
    <div class="acoes"><button type="button" class="btn sec" id="ed">Editar</button><button type="button" class="btn sec" id="cit">Nova citação</button>${l.status !== 'lido' ? '<button type="button" class="btn sec" id="pg">Atualizar página</button>' : ''}<button type="button" class="btn" data-fechar>Fechar</button></div>`, el => {
    el.querySelector('#ed').addEventListener('click', () => formLivro(l));
    el.querySelector('#cit').addEventListener('click', () => formCitacao(id));
    el.querySelector('#pg')?.addEventListener('click', () => formPagina(l));
    el.querySelectorAll('[data-c]').forEach(r => r.addEventListener('click', () => formCitacao(id, D.citacoes.get(r.dataset.c))));
  });
}
function formLivro(l0) {
  const novo = !l0, l = l0 || {titulo: '', autor: '', formato: 'fisico', status: 'quero', paginas: '', pagAtual: '', inicio: '', fim: '', generos: [], tropes: [], nota: 0, personagens: '', notas: '', recomenda: false};
  const autores = [...new Set(livros().map(x => x.autor).filter(Boolean))];
  abrir(`<h2>${novo ? 'Novo livro' : 'Editar livro'}</h2><form id="f" autocomplete="off">
    <label>Título<input name="titulo" required value="${esc(l.titulo)}"></label>
    <label>Autor<input name="autor" list="autores" value="${esc(l.autor || '')}"></label><datalist id="autores">${autores.map(a => `<option value="${esc(a)}">`).join('')}</datalist>
    <label>Formato</label>${seg('formato', FORMATOS, l.formato || 'fisico')}
    <label>Status<select name="status">${Object.entries(ST_LIVRO).map(([k, v]) => `<option value="${k}" ${k === l.status ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <div class="grid2"><label>Total de páginas<input name="paginas" type="number" inputmode="numeric" min="0" value="${esc(l.paginas || '')}"></label><label>Página atual<input name="pagAtual" type="number" inputmode="numeric" min="0" value="${esc(l.pagAtual || '')}"></label></div>
    <div class="grid2"><label>Começou em<input type="date" name="inicio" value="${esc(l.inicio || '')}"></label><label>Terminou em<input type="date" name="fim" value="${esc(l.fim || '')}"></label></div>
    <label>Nota</label>${pickEstrelas(l.nota)}
    <label>Gêneros (separe por vírgula)<input name="generos" value="${esc((l.generos || []).join(', '))}" placeholder="ex.: romance, ficção"></label>
    <label>Tropes (separe por vírgula)<input name="tropes" value="${esc((l.tropes || []).join(', '))}" placeholder="ex.: friends to lovers"></label>
    <label>Personagens principais<input name="personagens" value="${esc(l.personagens || '')}"></label>
    <label>Anotações<textarea name="notas" rows="4" placeholder="O que achou, atualizações da leitura">${esc(l.notas || '')}</textarea></label>
    <label class="chk"><input type="checkbox" name="recomenda" ${l.recomenda ? 'checked' : ''}> Recomendaria</label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'); ligarEstrelas(el, f);
    el.querySelector('#apagar')?.addEventListener('click', () => { const cs = citacoesDe(l.id); fechar(); acao('Livro apagado', () => { cs.forEach(c => del('citacoes', c.id)); del('livros', l.id); }); });
    f.addEventListener('submit', e => { e.preventDefault();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const pags = Math.round(+f.paginas.value) || null, atual = Math.round(+f.pagAtual.value) || 0;
      if (pags && atual > pags) return err('A página atual está maior que o total de páginas.');
      if (f.inicio.value && f.fim.value && f.fim.value < f.inicio.value) return err('A data de término está antes do início.');
      const st = f.status.value;
      const out = {...l, id: l.id || uid(), titulo: f.titulo.value.trim(), autor: f.autor.value.trim(), formato: f.formato.value, status: st, paginas: pags, pagAtual: st === 'lido' && pags ? pags : atual,
        inicio: f.inicio.value || (st === 'lendo' || st === 'lido' ? hoje() : ''), fim: f.fim.value || (st === 'lido' ? hoje() : ''), nota: +f.nota.value || 0,
        generos: tags(f.generos.value), tropes: tags(f.tropes.value), personagens: f.personagens.value.trim(), notas: f.notas.value, recomenda: f.recomenda.checked, criado: l.criado || Date.now()};
      if (st !== 'lido' && !f.fim.value) out.fim = '';
      fechar(); acao(novo ? 'Livro adicionado' : 'Livro salvo', () => put('livros', out));
    });
  });
}
function formPagina(l) {
  abrir(`<h2>Em que página você está?</h2><p class="mut">${esc(l.titulo)}${+l.paginas ? ' · ' + l.paginas + ' páginas' : ''}</p><form id="f">
    <label>Página atual<input name="p" type="number" inputmode="numeric" min="0" required value="${esc(l.pagAtual || '')}"></label>
    ${+l.paginas ? '' : '<label>Total de páginas (opcional)<input name="t" type="number" inputmode="numeric" min="0"></label>'}
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    f.addEventListener('submit', e => { e.preventDefault();
      const tot = +l.paginas || Math.round(+(f.t && f.t.value)) || null; let p = Math.max(0, Math.round(+f.p.value || 0)); if (tot) p = Math.min(p, tot);
      const terminou = tot && p >= tot;
      const out = {...l, paginas: tot, pagAtual: p, status: terminou ? 'lido' : l.status === 'quero' || l.status === 'pausado' ? 'lendo' : l.status, inicio: l.inicio || hoje(), fim: terminou ? (l.fim || hoje()) : l.fim || ''};
      fechar(); acao(terminou ? 'Livro concluído. Que tal dar uma nota?' : 'Página ' + p + ' salva', () => put('livros', out));
    });
  });
}
function formCitacao(livroId, c0) {
  const novo = !c0, c = c0 || {texto: '', pagina: ''};
  abrir(`<h2>${novo ? 'Nova citação' : 'Editar citação'}</h2><p class="mut">${esc((D.livros.get(livroId) || {}).titulo || '')}</p><form id="f" autocomplete="off">
    <label>Trecho<textarea name="texto" rows="5" required>${esc(c.texto)}</textarea></label>
    <label>Página (opcional)<input name="pagina" inputmode="numeric" value="${esc(c.pagina || '')}"></label>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" id="voltar">Voltar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#voltar').addEventListener('click', () => detalheLivro(livroId));
    el.querySelector('#apagar')?.addEventListener('click', () => { acao('Citação apagada', () => del('citacoes', c.id)); detalheLivro(livroId); });
    f.addEventListener('submit', e => { e.preventDefault(); if (!f.texto.value.trim()) return;
      acao('Citação salva', () => put('citacoes', {...c, id: c.id || uid(), livro: livroId, texto: f.texto.value.trim(), pagina: f.pagina.value.trim(), data: c.data || hoje()})); detalheLivro(livroId); });
  });
}
function formMetaLivros() {
  abrir(`<h2>Meta de leitura</h2><form id="f"><label>Quantos livros em ${ANO}?<input name="n" type="number" inputmode="numeric" min="1" required value="${metaLivros()}"></label>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    f.addEventListener('submit', e => { e.preventDefault(); const n = Math.round(+f.n.value); if (!(n >= 1)) return; fechar(); acao('Meta salva', () => put('config', {...cfg(), metaLivros: n})); });
  });
}

/* ================= Wishlist ================= */
const PRIOR = {alta: 'Alta', media: 'Média', baixa: 'Baixa', algum: 'Algum dia'};
const ORD_PRIOR = {alta: 0, media: 1, baixa: 2, algum: 3};
const ST_WISH = {pensando: 'Pensando', juntando: 'Juntando', pronto: 'Pronto para comprar', comprado: 'Comprado'};
const CLS_WISH = {pensando: 'cancelado', juntando: 'pendente', pronto: 'guardado', comprado: 'pago'};
const wishlist = () => [...D.wishlist.values()].sort((a, b) => (ORD_PRIOR[a.prioridade] ?? 9) - (ORD_PRIOR[b.prioridade] ?? 9) || String(a.nome).localeCompare(String(b.nome)));
const limiteOnline = () => { const m = metas().find(x => x.id === 'm_online'); return m ? +m.valor || 0 : 0; };
function linhaWish(w) {
  const det = [w.categoria, PRIOR[w.prioridade] ? 'prioridade ' + PRIOR[w.prioridade].toLowerCase() : ''].filter(Boolean).map(esc).join(' · ');
  const junt = w.status === 'juntando' && +w.preco ? `<div style="margin-top:6px">${bar((+w.guardado || 0) / +w.preco, 'rose')}</div><small>${brl(w.guardado || 0)} de ${brl(w.preco)}</small>` : '';
  return `<div class="item" data-a="wish" data-k="${esc(w.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(w.nome)}</b><small>${det || '&nbsp;'}</small>${junt}</div><div class="r">${w.preco ? `<b>${brl(w.preco)}</b>` : ''}<span class="pill ${CLS_WISH[w.status] || 'cancelado'}">${ST_WISH[w.status] || ''}</span></div></div>`;
}
function vWish() {
  S.wvis = S.wvis || 'quero'; S.wcat = S.wcat || 'todas';
  const todos = wishlist(), cats = [...new Set(todos.map(w => w.categoria).filter(Boolean))].sort();
  if (S.wcat !== 'todas' && !cats.includes(S.wcat)) S.wcat = 'todas';
  const quero = todos.filter(w => w.status !== 'comprado');
  let h = `<header class="top">${voltarMais()}<h1>Wishlist</h1></header>`;
  h += `<section class="grid2"><div class="card"><small>Desejos</small><b class="big">${brl(soma(quero.map(w => ({valor: w.preco}))))}</b><small>${quero.length} ${quero.length === 1 ? 'item' : 'itens'}</small></div><div class="card"><small>Já juntou</small><b class="big">${brl(soma(quero.map(w => ({valor: w.guardado}))))}</b><small>para os itens da lista</small></div></section>`;
  h += `<div class="seg" style="margin:14px 0 10px"><button class="${S.wvis === 'quero' ? 'on' : ''}" data-a="wvis" data-k="quero">Quero</button><button class="${S.wvis === 'comprado' ? 'on' : ''}" data-a="wvis" data-k="comprado">Comprados</button></div>`;
  if (cats.length) h += `<div class="chips"><button class="chip ${S.wcat === 'todas' ? 'on' : ''}" data-a="wcat" data-k="todas">Todas</button>${cats.map(c => `<button class="chip ${S.wcat === c ? 'on' : ''}" data-a="wcat" data-k="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  const ls = todos.filter(w => (S.wvis === 'comprado' ? w.status === 'comprado' : w.status !== 'comprado') && (S.wcat === 'todas' || w.categoria === S.wcat));
  h += `<div class="card">${ls.map(linhaWish).join('') || `<p class="vazio">${S.wvis === 'comprado' ? 'Nada comprado ainda.' : 'Sua lista está vazia. Toque em + para adicionar.'}</p>`}</div>`;
  h += `<button class="fab" data-a="novoWish" aria-label="Novo item">+</button>`;
  return h;
}
function formWish(w0) {
  const novo = !w0, w = w0 || {nome: '', preco: '', categoria: '', prioridade: 'media', status: 'pensando', guardado: '', link: '', descricao: ''};
  const cats = [...new Set(wishlist().map(x => x.categoria).filter(Boolean))];
  const lim = limiteOnline();
  abrir(`<h2>${novo ? 'Novo desejo' : 'Editar desejo'}</h2><form id="f" autocomplete="off">
    <label>O que é<input name="nome" required value="${esc(w.nome)}"></label>
    <div class="grid2"><label>Preço<input name="preco" inputmode="decimal" value="${esc(numTxt(w.preco))}" placeholder="0,00"></label><label>Categoria<input name="categoria" list="wcats" value="${esc(w.categoria || '')}" placeholder="ex.: casa"></label></div><datalist id="wcats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
    <p class="mut" id="lim" style="font-size:13px;margin-top:6px"></p>
    <label>Prioridade</label>${seg('prioridade', PRIOR, w.prioridade || 'media')}
    <label>Status<select name="status">${Object.entries(ST_WISH).map(([k, v]) => `<option value="${k}" ${k === w.status ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label>Quanto já juntou (opcional)<input name="guardado" inputmode="decimal" value="${esc(numTxt(w.guardado))}" placeholder="0,00"></label>
    <label>Link (opcional)<input name="link" type="url" value="${esc(w.link || '')}" placeholder="https://"></label>
    ${w.link ? `<small style="margin-top:6px"><a href="${esc(w.link)}" target="_blank" rel="noopener" style="color:var(--rose)">Abrir link</a></small>` : ''}
    <label>Descrição (opcional)<textarea name="descricao" rows="2">${esc(w.descricao || '')}</textarea></label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}${!novo && w.status !== 'comprado' ? '<button type="button" class="btn sec" id="comprei">Comprei</button>' : ''}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    const avisaLim = () => { const v = num(f.preco.value); el.querySelector('#lim').textContent = lim && v > lim ? `Acima do limite de compras online do mês (${brl(lim)}). Dá para parcelar ou ir juntando.` : ''; };
    f.preco.addEventListener('input', avisaLim); avisaLim();
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Item apagado', () => del('wishlist', w.id)); });
    el.querySelector('#comprei')?.addEventListener('click', () => {
      const v = num(f.preco.value) || w.preco;
      acao('Marcado como comprado', () => put('wishlist', {...w, status: 'comprado', compradoEm: hoje()}));
      confirmar('Lançar no Financeiro?', `Quer registrar ${w.nome} como gasto${v ? ' de ' + brl(v) : ''}? Dá para escolher a forma de pagamento e parcelar.`, [
        {t: 'Agora não', sec: true},
        {t: 'Lançar gasto', fn: () => formGasto(null, {nome: w.nome, valor: v || '', categoria: categorias().some(c => c.nome === 'Compras online') ? 'Compras online' : '', comentario: 'Da wishlist'})}
      ]);
    });
    f.addEventListener('submit', e => { e.preventDefault();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const preco = f.preco.value.trim() ? num(f.preco.value) : null, guardado = f.guardado.value.trim() ? num(f.guardado.value) : null;
      if ((f.preco.value.trim() && preco == null) || (f.guardado.value.trim() && guardado == null)) return err('Confira os valores.');
      const st = f.status.value;
      const out = {...w, id: w.id || uid(), nome: f.nome.value.trim(), preco, categoria: f.categoria.value.trim(), prioridade: f.prioridade.value, status: st, guardado, link: f.link.value.trim(), descricao: f.descricao.value.trim(), criado: w.criado || Date.now()};
      if (st === 'comprado' && !out.compradoEm) out.compradoEm = hoje(); if (st !== 'comprado') delete out.compradoEm;
      fechar(); acao(novo ? 'Item adicionado' : 'Item salvo', () => put('wishlist', out));
    });
  });
}

/* ================= Música ================= */
const albuns = () => [...D.albuns.values()].sort((a, b) => String(b.data).localeCompare(String(a.data)) || (b.criado || 0) - (a.criado || 0));
const ouvirDepois = () => [...D.ouvir.values()].sort((a, b) => (a.criado || 0) - (b.criado || 0));
function vMusica() {
  S.mumes = S.mumes || ymTela();
  const ano = String(S.mumes.slice(0, 4)), doAno = albuns().filter(a => String(a.data).slice(0, 4) === ano);
  const media = doAno.length ? doAno.reduce((s, a) => s + (+a.nota || 0), 0) / doAno.length : 0;
  const art = {}; doAno.forEach(a => { const k = (a.artista || '').trim(); if (k) art[k] = (art[k] || 0) + 1; });
  const top = Object.entries(art).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
  let h = `<header class="top">${voltarMais()}<h1>Música</h1></header>`;
  h += `<section class="grid2"><div class="card"><small>Álbuns em ${ano}</small><b class="big">${doAno.length}</b><small>Sequência atual ${sequenciaAlbuns()} ${sequenciaAlbuns() === 1 ? 'dia' : 'dias'}</small></div><div class="card"><small>Nota média</small><b class="big">${media ? media.toLocaleString('pt-BR', {maximumFractionDigits: 1}) : 'sem notas'}</b><small>${media ? estrelas(Math.round(media)) : '&nbsp;'}</small></div></section>`;
  if (top.length) h += `<div class="card" style="margin-top:10px"><b>Artistas mais ouvidos em ${ano}</b>${top.map(([n, q]) => `<div class="item"><div class="grow"><b style="font-weight:400">${esc(n)}</b></div><small style="flex:none">${q} ${q === 1 ? 'álbum' : 'álbuns'}</small></div>`).join('')}</div>`;
  const ou = ouvirDepois();
  h += `<h3>Quero ouvir</h3><div class="card">${ou.map(o => `<div class="item"><div class="grow" data-a="ouvir" data-k="${esc(o.id)}" role="button" tabindex="0"><b>${esc(o.nome)}</b><small>${esc([o.artista, o.obs].filter(Boolean).join(' · ')) || '&nbsp;'}</small></div><button class="btn sm" data-a="ouviHoje" data-k="${esc(o.id)}">Ouvi hoje</button></div>`).join('') || '<p class="vazio">Anote aqui os álbuns que você quer ouvir. Toque em "Ouvi hoje" para virar o álbum do dia.</p>'}</div>
    <div class="acoes" style="justify-content:flex-start;margin-top:10px"><button class="btn sec sm" data-a="novoOuvir">Adicionar à lista</button></div>`;
  h += `<h3>Álbuns ouvidos</h3>` + chipsMeses(S.mumes, 'mumes');
  const doMes = albuns().filter(a => String(a.data).slice(0, 7) === S.mumes);
  h += `<div class="card">${doMes.map(a => `<div class="item" data-a="album" data-k="${esc(a.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(a.nome)}</b><small>${esc([a.artista, a.genero].filter(Boolean).join(' · '))} · ${dataCurta(a.data)}</small></div><span style="flex:none;color:var(--rose)">${estrelas(+a.nota)}</span></div>`).join('') || '<p class="vazio">Nenhum álbum neste mês.</p>'}</div>`;
  h += `<button class="fab" data-a="novoAlbum" aria-label="Álbum do dia">+</button>`;
  return h;
}
function formOuvir(o0) {
  const novo = !o0, o = o0 || {nome: '', artista: '', obs: ''};
  abrir(`<h2>${novo ? 'Quero ouvir' : 'Editar'}</h2><form id="f" autocomplete="off">
    <label>Álbum<input name="nome" required value="${esc(o.nome)}"></label>
    <label>Artista<input name="artista" value="${esc(o.artista || '')}"></label>
    <label>Observação (opcional)<input name="obs" value="${esc(o.obs || '')}" placeholder="ex.: indicação de alguém"></label>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Removido da lista', () => del('ouvir', o.id)); });
    f.addEventListener('submit', e => { e.preventDefault(); fechar();
      acao(novo ? 'Adicionado à lista' : 'Salvo', () => put('ouvir', {...o, id: o.id || uid(), nome: f.nome.value.trim(), artista: f.artista.value.trim(), obs: f.obs.value.trim(), criado: o.criado || Date.now()})); });
  });
}

Object.assign(A, {
  lvis(k) { S.lvis = k; render(); },
  livro(k) { detalheLivro(k); },
  novoLivro() { formLivro(); },
  lpag(k) { const l = D.livros.get(k); if (l) formPagina(l); },
  metaLivros() { formMetaLivros(); },
  wvis(k) { S.wvis = k; render(); },
  wcat(k) { S.wcat = k; render(); },
  wish(k) { const w = D.wishlist.get(k); if (w) formWish(w); },
  novoWish() { formWish(); },
  mumes(k) { S.mumes = k; render(); },
  album(k) { const a = D.albuns.get(k); if (a) formAlbum(a); },
  novoAlbum() { formAlbum(); },
  novoOuvir() { formOuvir(); },
  ouvir(k) { const o = D.ouvir.get(k); if (o) formOuvir(o); },
  ouviHoje(k) { const o = D.ouvir.get(k); if (o) formAlbum({nome: o.nome, artista: o.artista, ouvirId: o.id}); }
});
