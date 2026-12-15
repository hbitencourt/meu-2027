// Meu 2027: Financeiro
function vFin() {
  const ym = S.mes, conta = S.conta;
  let h = `<header class="top"><p class="mut">${ANO}</p><h1>Financeiro</h1></header>`;
  h += chipsMeses(ym, 'mes');
  h += `<section class="grid2">${['salario','caju'].map(c => { const r = resumo(ym, c); return `<div class="card"><div class="row"><b>${CONTAS[c]}</b><button class="btn lnk sm" data-a="orc" data-k="${c}">Editar</button></div>
    <small>Orçamento ${brl(r.o)}</small><small>Gasto ${brl(r.total)}</small><small>Já pago ${brl(r.pago)}</small>
    <b class="big ${r.disp < 0 ? 'neg' : ''}" style="font-size:clamp(17px,5vw,22px);margin-top:8px">${brl(r.disp)}</b><small style="margin:-6px 0 8px">pode gastar</small>${bar(r.o ? r.total / r.o : 0, corLimite(r.total, r.o))}</div>`; }).join('')}</section>`;
  h += `<div class="seg" style="margin:16px 0 4px">${['salario','caju'].map(c => `<button class="${c === conta ? 'on' : ''}" data-a="conta" data-k="${c}">${CONTAS[c]}</button>`).join('')}</div>`;
  const gs = gastosMes(ym, conta);
  h += `<div class="card" style="margin-top:10px">` + (gs.length ? gs.map(g => `<div class="item" data-a="gasto" data-k="${esc(g.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(g.nome)}</b><small>${esc(g.categoria || 'Sem categoria')} · ${dataCurta(g.data)}${g.excecao ? ' · exceção' : ''}${g.comentario && !g.fixo ? ' · ' + esc(g.comentario) : ''}</small></div><div class="r"><b>${brl(g.valor)}</b><button class="pill ${esc(g.status)}" data-a="status" data-k="${esc(g.id)}">${STATUS[g.status] || esc(g.status)}</button></div></div>`).join('') : `<p class="vazio">Nenhum gasto em ${MES[+ym.slice(5)-1]} nesta conta.</p>`) + `</div>`;
  h += `<div class="row" style="flex-wrap:wrap;justify-content:flex-start;margin-top:14px;gap:8px"><button class="btn sec sm" data-a="fixos">Contas fixas</button><button class="btn sec sm" data-a="parcelas">Parcelas</button><button class="btn sec sm" data-a="cats">Categorias</button></div>`;
  h += `<button class="fab" data-a="novoGasto" aria-label="Lançar gasto">+</button>`;
  return h;
}

function formGasto(g0) {
  const novo = !g0;
  const g = g0 || {nome:'', valor:'', conta:S.conta, categoria:'', data: S.mes === ymHoje() ? hoje() : S.mes + '-01', status:'pendente', comentario:'', excecao:false};
  const cats = categorias().map(c => c.nome); if (g.categoria && !cats.includes(g.categoria)) cats.push(g.categoria);
  abrir(`<h2>${novo ? 'Novo gasto' : 'Editar gasto'}</h2>${g.parcela ? '<p class="mut">Parcela de uma compra parcelada. Para apagar todas, use Parcelas.</p>' : ''}<form id="f" autocomplete="off">
    <label>Nome<input name="nome" required value="${esc(g.nome)}"></label>
    <label><span id="lv">Valor</span><input name="valor" inputmode="decimal" required placeholder="0,00" value="${esc(numTxt(g.valor))}"></label>
    ${novo ? `<label class="chk"><input type="checkbox" name="parc"> Compra parcelada</label><div id="pc" hidden><label>Número de parcelas<input name="n" type="number" inputmode="numeric" min="2" max="60" value="2"></label><p class="mut" id="pci" style="font-size:14px;margin-top:6px"></p></div>` : ''}
    <label>Conta</label>${seg('conta', CONTAS, g.conta)}
    <label>Categoria<select name="categoria"><option value="">Sem categoria</option>${cats.map(c => `<option ${c === g.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}<option value="__nova">+ Nova categoria</option></select></label>
    <div id="nc" hidden><label>Nome da nova categoria<input name="novaCat"></label></div>
    <label><span id="ld">Data</span><input type="date" name="data" required value="${esc(g.data)}"></label>
    <label>Status</label>${seg('status', STATUS, g.status)}
    <label>Comentário<textarea name="comentario" rows="2">${esc(g.comentario)}</textarea></label>
    ${excHtml(g)}
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'); ligarExc(el);
    f.categoria.addEventListener('change', () => { el.querySelector('#nc').hidden = f.categoria.value !== '__nova'; if (f.categoria.value === '__nova') f.novaCat.focus(); });
    if (novo) {
      const upd = () => { const on = f.parc.checked; el.querySelector('#pc').hidden = !on; el.querySelector('#lv').textContent = on ? 'Valor total' : 'Valor'; el.querySelector('#ld').textContent = on ? 'Data da 1ª parcela' : 'Data';
        const v = num(f.valor.value), n = +f.n.value; el.querySelector('#pci').textContent = on && v && n >= 2 ? `${n} parcelas de ${brl(Math.floor(v / n * 100) / 100)}, uma por mês a partir de ${dataCurta(f.data.value)}.` : ''; };
      ['change','input'].forEach(ev => f.addEventListener(ev, upd));
    }
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Gasto apagado', () => del('gastos', g.id)); });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const valor = num(f.valor.value); if (!valor || valor <= 0) return err('Informe um valor maior que zero.');
      let categoria = f.categoria.value;
      const nova = categoria === '__nova' ? f.novaCat.value.trim() : '';
      if (categoria === '__nova' && !nova) return err('Escreva o nome da nova categoria.');
      if (nova) categoria = nova;
      const dados = {nome: f.nome.value.trim(), valor, conta: f.conta.value, categoria, data: f.data.value, status: f.status.value, comentario: f.comentario.value.trim(), ...lerExc(f)};
      if (!dados.data) return err('Escolha a data.');
      const parc = novo && f.parc.checked; const n = parc ? Math.round(+f.n.value) : 1;
      if (parc && (!(n >= 2) || n > 60)) return err('O número de parcelas vai de 2 a 60.');
      fechar();
      const hs = habitosDoGasto(dados).map(h => h.nome);
      const extra = hs.length && !dados.excecao ? ` · conta como ${hs.join(' e ')}` : '';
      acao((parc ? `${n} parcelas lançadas` : novo ? 'Gasto lançado' : 'Gasto salvo') + extra, () => {
        if (nova && !categorias().some(c => c.nome.toLowerCase() === nova.toLowerCase())) put('categorias', {id: uid(), nome: nova, ordem: 100 + categorias().length});
        if (parc) return criarParcelas(dados, n);
        const pagoEm = dados.status !== 'pendente' ? (g.status !== 'pendente' && g.pagoEm ? g.pagoEm : hoje()) : undefined;
        const out = {...(g0 || {}), ...dados, id: g.id || uid()}; if (pagoEm) out.pagoEm = pagoEm; else delete out.pagoEm;
        put('gastos', out);
      });
      if (dados.data.slice(0,7) !== S.mes && S.tab === 'financeiro') { S.mes = dados.data.slice(0,7); S.conta = dados.conta; gerarFixos(S.mes); render(); }
    });
  });
}
function criarParcelas(base, n) {
  const pid = uid(); const v = Math.floor(base.valor / n * 100) / 100; const ultimo = Math.round((base.valor - v * (n - 1)) * 100) / 100;
  put('parcelas', {id: pid, nome: base.nome, total: base.valor, n, conta: base.conta, categoria: base.categoria, inicio: base.data, criado: Date.now()});
  for (let i = 0; i < n; i++) {
    const g = {...base, id: 'pc_' + pid + '_' + (i + 1), nome: `${base.nome} (${i + 1}/${n})`, valor: i === n - 1 ? ultimo : v, data: addMeses(base.data, i), status: i === 0 ? base.status : 'pendente', parcela: pid, comentario: base.comentario};
    if (i === 0 && base.status !== 'pendente') g.pagoEm = hoje();
    put('gastos', g);
  }
}

function formOrc(conta, padrao) {
  const c = cfg(), o = orc(S.mes);
  abrir(`<h2>${padrao ? 'Orçamento padrão' : 'Orçamento de ' + nomeMes(S.mes)}</h2><form id="f">
    <label>Salário<input name="salario" inputmode="decimal" value="${numTxt(padrao ? c.orcSalario : o.salario)}"></label>
    <label>Caju<input name="caju" inputmode="decimal" value="${numTxt(padrao ? c.orcCaju : o.caju)}"></label>
    ${padrao ? '' : '<label class="chk"><input type="checkbox" name="seguintes"> Aplicar também aos meses seguintes de ' + ANO + '</label>'}
    <p class="aviso" id="err" hidden></p>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'); f[conta]?.focus();
    f.addEventListener('submit', e => { e.preventDefault();
      const s = num(f.salario.value), cj = num(f.caju.value);
      if (s == null || cj == null || s < 0 || cj < 0) { const p = el.querySelector('#err'); p.textContent = 'Use valores como 2000 ou 1800,50.'; p.hidden = false; return; }
      fechar();
      acao('Orçamento salvo', () => {
        if (padrao) return put('config', {...cfg(), orcSalario: s, orcCaju: cj});
        const meses = f.seguintes.checked ? mesesAno().filter(ym => ym >= S.mes) : [S.mes];
        meses.forEach(ym => put('orcamentos', {id: ym, salario: s, caju: cj}));
      });
    });
  });
}

function formFixos() {
  const fx = fixos();
  abrir(`<h2>Contas fixas</h2><p class="mut" style="font-size:14px">Lançadas sozinhas todo mês como pendentes. Mudanças valem para os meses que ainda não foram lançados; os lançamentos que já existem não mudam.</p>
    <div class="card" style="background:var(--bg);margin-top:12px">${fx.map(f => `<div class="item" data-fx="${esc(f.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(f.nome)}${f.ativo === false ? ' (pausada)' : ''}</b><small>${CONTAS[f.conta]} · dia ${f.dia} · ${esc(f.categoria || '')}</small></div><b>${brl(f.valor)}</b></div>`).join('') || '<p class="vazio">Nenhuma conta fixa.</p>'}</div>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Fechar</button><button class="btn" id="add">Nova conta fixa</button></div>`, el => {
    el.querySelector('#add').addEventListener('click', () => formFixo());
    el.querySelectorAll('[data-fx]').forEach(r => r.addEventListener('click', () => formFixo(fx.find(f => f.id === r.dataset.fx))));
  });
}
function formFixo(f0) {
  const novo = !f0; const f = f0 || {nome:'', valor:'', conta:'salario', dia:1, categoria:'Necessidade', ativo:true};
  const cats = categorias().map(c => c.nome);
  abrir(`<h2>${novo ? 'Nova conta fixa' : 'Editar conta fixa'}</h2><form id="f" autocomplete="off">
    <label>Nome<input name="nome" required value="${esc(f.nome)}"></label>
    <label>Valor<input name="valor" inputmode="decimal" required value="${esc(numTxt(f.valor))}"></label>
    <label>Conta</label>${seg('conta', CONTAS, f.conta)}
    <label>Dia do vencimento (se o mês for menor, usa o último dia)<input name="dia" type="number" inputmode="numeric" min="1" max="31" required value="${f.dia}"></label>
    <label>Categoria<select name="categoria">${cats.map(c => `<option ${c === f.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
    <label class="chk"><input type="checkbox" name="ativo" ${f.ativo === false ? '' : 'checked'}> Ativa</label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" id="voltar">Voltar</button><button class="btn">Salvar</button></div></form>`, el => {
    const fm = el.querySelector('#f');
    el.querySelector('#voltar').addEventListener('click', formFixos);
    el.querySelector('#apagar')?.addEventListener('click', () => { acao('Conta fixa apagada', () => FIXOS_PADRAO.some(p => p.id === f.id) ? put('fixos', {...f, apagada: true}) : del('fixos', f.id)); formFixos(); });
    fm.addEventListener('submit', e => { e.preventDefault();
      const valor = num(fm.valor.value), dia = Math.round(+fm.dia.value);
      if (!valor || valor <= 0 || !(dia >= 1 && dia <= 31)) { const p = el.querySelector('#err'); p.textContent = 'Confira o valor e o dia (1 a 31).'; p.hidden = false; return; }
      acao('Conta fixa salva', () => put('fixos', {...f, id: f.id || uid(), nome: fm.nome.value.trim(), valor, conta: fm.conta.value, dia, categoria: fm.categoria.value, ativo: fm.ativo.checked, desde: f.desde || ymRef(), ordem: f.ordem ?? 50 + fixos().length}));
      gerarFixos(ymRef()); if (S.mes > ymRef()) gerarFixos(S.mes); render();
      formFixos();
    });
  });
}

function formParcelas() {
  const ps = [...D.parcelas.values()].sort((a,b) => (b.criado || 0) - (a.criado || 0));
  const linha = p => { const gs = [...D.gastos.values()].filter(g => g.parcela === p.id); const pagas = gs.filter(g => g.status !== 'pendente').length;
    return `<div class="item"><div class="grow"><b>${esc(p.nome)}</b><small>${CONTAS[p.conta] || ''} · ${p.n}x de ${brl(p.total / p.n)} · ${pagas} de ${gs.length} pagas · desde ${dataCurta(p.inicio)}/${String(p.inicio).slice(0,4)}</small></div><button class="btn del sm" data-pdel="${esc(p.id)}">Apagar</button></div>`; };
  abrir(`<h2>Parcelas</h2><p class="mut" style="font-size:14px">Para lançar uma compra parcelada, toque em + no Financeiro e marque Compra parcelada.</p>
    <div class="card" style="background:var(--bg);margin-top:12px">${ps.map(linha).join('') || '<p class="vazio">Nenhuma compra parcelada.</p>'}</div>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Fechar</button></div>`, el => {
    el.querySelectorAll('[data-pdel]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.pdel;
      acao('Compra parcelada apagada', () => { [...D.gastos.values()].filter(g => g.parcela === id).forEach(g => del('gastos', g.id)); del('parcelas', id); });
      formParcelas();
    }));
  });
}

function formCats() {
  const cs = categorias();
  abrir(`<h2>Categorias</h2><div class="dias" style="margin:8px 0 4px">${cs.map(c => `<button type="button" class="chip" data-cdel="${esc(c.id)}" aria-label="Remover ${esc(c.nome)}">${esc(c.nome)} ✕</button>`).join('')}</div>
    <p class="mut" style="font-size:13px">Toque numa categoria para remover. Gastos antigos mantêm o nome.</p>
    <form id="f" autocomplete="off"><label>Nova categoria<input name="nome" required></label><div class="acoes"><button type="button" class="btn sec" data-fechar>Fechar</button><button class="btn">Adicionar</button></div></form>`, el => {
    el.querySelectorAll('[data-cdel]').forEach(b => b.addEventListener('click', () => { const c = cs.find(x => x.id === b.dataset.cdel);
      acao('Categoria removida', () => CAT_PADRAO.some(p => p.id === c.id) ? put('categorias', {...c, apagada: true}) : del('categorias', c.id)); formCats(); }));
    const f = el.querySelector('#f');
    f.addEventListener('submit', e => { e.preventDefault(); const nome = f.nome.value.trim(); if (!nome) return;
      const ex = [...D.categorias.values(), ...CAT_PADRAO].find(c => c.nome.toLowerCase() === nome.toLowerCase());
      acao('Categoria adicionada', () => ex ? put('categorias', {...ex, ...(D.categorias.get(ex.id) || {}), apagada: false}) : put('categorias', {id: uid(), nome, ordem: 100 + cs.length}));
      formCats(); });
  });
}

Object.assign(A, {
  mes(k) { S.mes = k; gerarFixos(k); render(); },
  conta(k) { S.conta = k; render(); },
  orc(k) { formOrc(k, false); },
  orcPadrao() { formOrc('salario', true); },
  novoGasto() { formGasto(); },
  gasto(k) { const g = D.gastos.get(k); if (g) formGasto(g); },
  status(k) {
    const g = D.gastos.get(k); if (!g) return;
    const prox = {pendente: 'pago', pago: 'guardado', guardado: 'pendente'}[g.status] || 'pendente';
    acao(`Status: ${STATUS[prox]}`, () => { const o = {...g, status: prox}; if (prox === 'pendente') delete o.pagoEm; else o.pagoEm = g.pagoEm || hoje(); put('gastos', o); });
  },
  fixos() { formFixos(); }, parcelas() { formParcelas(); }, cats() { formCats(); }
});
