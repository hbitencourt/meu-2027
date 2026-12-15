// Meu 2027: Financeiro
function linhaGasto(g, cartao) {
  const pill = cartao ? '' : `<button class="pill ${esc(g.status)}" data-a="status" data-k="${esc(g.id)}">${STATUS[g.status] || esc(g.status)}</button>`;
  return `<div class="item" data-a="gasto" data-k="${esc(g.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(g.nome)}</b><small>${esc(g.categoria || 'Sem categoria')} · ${cartao ? 'compra em ' : ''}${dataCurta(g.data)}${g.excecao ? ' · exceção' : ''}${g.comentario && !g.fixo && !g.evento ? ' · ' + esc(g.comentario) : ''}</small></div><div class="r"><b>${brl(g.valor)}</b>${pill}</div></div>`;
}
// fatura mostrada para o cartão: no mês atual, a fatura aberta hoje; nos outros, a que vence no mês
const fatVista = cid => S.fat[cid] || (S.mes === cicloHoje((D.cartoes.get(cid) || {}).pagaCom || 'salario') ? faturaDe(cid, hoje()) : S.mes);
function vFin() {
  const ym = S.mes; const cs = cartoes();
  if (S.conta.startsWith('c:') && !D.cartoes.has(S.conta.slice(2))) S.conta = 'salario';
  const conta = S.conta;
  let h = `<header class="top"><p class="mut">${ANO}</p><h1>Financeiro</h1></header>`;
  h += chipsMeses(ym, 'mes');
  h += `<section class="grid2">${['salario','caju'].map(c => { const r = resumo(ym, c), pr = periodo(c, ym); return `<div class="card"><div class="row"><b>${CONTAS[c]}</b><button class="btn lnk sm" data-a="orc" data-k="${c}">Editar</button></div>
    <small style="color:var(--ink)">${dataCurta(pr.ini)} a ${dataCurta(pr.fim)}</small><small>Orçamento ${brl(r.o)}</small><small>Gasto ${brl(r.total)}</small><small>Já pago ${brl(r.pago)}</small>
    <b class="big ${r.disp < 0 ? 'neg' : ''}" style="font-size:clamp(17px,5vw,22px);margin-top:8px">${brl(r.disp)}</b><small style="margin:-6px 0 8px">pode gastar</small>${bar(r.o ? r.total / r.o : 0, corLimite(r.total, r.o))}</div>`; }).join('')}</section>`;
  if (cs.length) h += `<div class="card" style="margin-top:10px">${cs.map(c => { const fy = fatVista(c.id), v = faturaTotal(c.id, fy), st = statusFatura(c.id, fy), dt = datasFatura(c.id, fy);
    return `<div class="item" data-a="conta" data-k="c:${esc(c.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(c.nome)}</b><small>Fatura de ${MES[+fy.slice(5)-1].toLowerCase()} · fecha ${dataCurta(dt.fecha)} · vence ${dataCurta(dt.vence)}</small>${c.limite ? `<div style="margin-top:6px">${bar(v / c.limite, corLimite(v, c.limite))}</div>` : ''}</div><div class="r"><b>${brl(v)}</b><span class="pill ${st.cls}">${st.t}</span></div></div>`; }).join('')}</div>`;
  const abas = opcoesPag();
  h += abas.length > 2 ? `<div class="chips" style="margin-top:16px">${abas.map(([k, t]) => `<button class="chip ${k === conta ? 'on' : ''}" data-a="conta" data-k="${esc(k)}">${esc(t)}</button>`).join('')}</div>`
    : `<div class="seg" style="margin:16px 0 4px">${abas.map(([k, t]) => `<button class="${k === conta ? 'on' : ''}" data-a="conta" data-k="${k}">${t}</button>`).join('')}</div>`;
  const gs = gastosMes(ym, conta);
  if (conta.startsWith('c:')) {
    const cid = conta.slice(2), fy = fatVista(cid), v = faturaTotal(cid, fy), st = statusFatura(cid, fy), dt = datasFatura(cid, fy), pago = faturaPaga(cid, fy);
    const compras = [...D.gastos.values()].filter(g => g.conta === 'cartao' && g.cartao === cid && g.fatura === fy).sort((a, b) => String(a.data).localeCompare(String(b.data)) || String(a.nome).localeCompare(String(b.nome)));
    h += `<div style="margin-top:12px">${navMes(fy, 'fatmes')}</div>`;
    h += `<div class="card"><div class="row"><div><small>Fatura de ${nomeMes(fy)}</small><b class="big" style="margin:2px 0">${brl(v)}</b><small>Fecha ${dataCurta(dt.fecha)} · vence ${dataCurta(dt.vence)} · paga com ${CONTAS[(D.cartoes.get(cid) || {}).pagaCom || 'salario']}</small></div><span class="pill ${st.cls}">${st.t}</span></div>
      <div class="row" style="margin-top:10px;justify-content:flex-start;flex-wrap:wrap;gap:8px"><button class="btn sm ${pago ? 'sec' : ''}" data-a="fatpaga" data-k="${esc(cid + '_' + fy)}">${pago ? 'Desmarcar pagamento' : 'Marcar fatura como paga'}</button><button class="btn sm sec" data-a="ajfat" data-k="${esc(cid + '_' + fy)}">Ajustar total</button></div></div>`;
    h += `<div class="card" style="margin-top:10px">${compras.map(g => linhaGasto(g, true)).join('') || `<p class="vazio">Nenhuma compra nesta fatura.</p>`}</div>`;
    h += `<p class="mut" style="font-size:13px;margin-top:8px">Compras até o dia ${(D.cartoes.get(cid) || {}).fechamento} entram nesta fatura. A partir do fechamento, vão para a próxima. Use as setas para ver outras faturas.</p>`;
  } else {
    const fats = faturasNoCiclo(conta, ym);
    h += `<div class="card" style="margin-top:10px">` + (gs.map(g => linhaGasto(g)).join('') + fats.map(({c, f, v}) => { const pago = faturaPaga(c.id, f);
      return `<div class="item" data-a="conta" data-k="c:${esc(c.id)}" role="button" tabindex="0"><div class="grow"><b>Fatura ${esc(c.nome)}</b><small>Cartão · vence ${dataCurta(datasFatura(c.id, f).vence)}</small></div><div class="r"><b>${brl(v)}</b><button class="pill ${pago ? 'pago' : 'pendente'}" data-a="fatpaga" data-k="${esc(c.id + '_' + f)}">${pago ? 'Pago' : 'Pendente'}</button></div></div>`; }).join('')
      || `<p class="vazio">Nenhum gasto em ${MES[+ym.slice(5)-1]} nesta conta.</p>`) + `</div>`;
  }
  h += `<div class="row" style="flex-wrap:wrap;justify-content:flex-start;margin-top:14px;gap:8px"><button class="btn sec sm" data-a="cartoes">Cartões</button><button class="btn sec sm" data-a="fixos">Contas fixas</button><button class="btn sec sm" data-a="parcelas">Parcelas</button><button class="btn sec sm" data-a="cats">Categorias</button></div>`;
  h += `<button class="fab" data-a="novoGasto" aria-label="Lançar gasto">+</button>`;
  return h;
}

function formGasto(g0, pre) {
  const novo = !g0;
  const g = g0 || aplicarForma({nome:'', valor:'', categoria:'', data: S.tab !== 'financeiro' || S.mes === cicloHoje(S.conta.startsWith('c:') ? 'salario' : S.conta) ? hoje() : S.mes + '-01', status:'pendente', comentario:'', excecao:false, ...(pre || {})}, S.tab === 'financeiro' ? S.conta : 'salario');
  const cats = categorias().map(c => c.nome); if (g.categoria && !cats.includes(g.categoria)) cats.push(g.categoria);
  abrir(`<h2>${novo ? 'Novo gasto' : 'Editar gasto'}</h2>${g.parcela ? '<p class="mut">Parcela de uma compra parcelada. Para apagar todas, use Parcelas.</p>' : ''}${g.evento ? `<p class="mut">Gasto previsto do evento ${esc((D.eventos.get(g.evento) || {}).nome || '')}. Se você editar o evento, ele é atualizado.</p>` : ''}<form id="f" autocomplete="off">
    <label>Nome<input name="nome" required value="${esc(g.nome)}"></label>
    <label><span id="lv">Valor</span><input name="valor" inputmode="decimal" required placeholder="0,00" value="${esc(numTxt(g.valor))}"></label>
    ${novo ? `<label class="chk"><input type="checkbox" name="parc"> Compra parcelada</label><div id="pc" hidden><label>Número de parcelas<input name="n" type="number" inputmode="numeric" min="2" max="60" value="2"></label><p class="mut" id="pci" style="font-size:14px;margin-top:6px"></p></div>` : ''}
    <label>Forma de pagamento</label>${segPag(formaDe(g))}
    <p class="mut" id="fatinfo" style="font-size:13px;margin-top:6px"></p>
    <label>Categoria<select name="categoria"><option value="">Sem categoria</option>${cats.map(c => `<option ${c === g.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}<option value="__nova">+ Nova categoria</option></select></label>
    <div id="nc" hidden><label>Nome da nova categoria<input name="novaCat"></label></div>
    <label><span id="ld">Data</span><input type="date" name="data" required value="${esc(g.data)}"></label>
    <div id="mesw"><label>Conta no orçamento de<select name="mes"><option value="">Automático</option>${mesesAno().map(ym => `<option value="${ym}" ${g.mes === ym ? 'selected' : ''}>${MES[+ym.slice(5) - 1]}</option>`).join('')}</select></label><small id="mesinfo" style="margin-top:6px"></small></div>
    <div id="stw"><label>Status</label>${seg('status', STATUS, g.status)}</div>
    <label>Comentário<textarea name="comentario" rows="2">${esc(g.comentario)}</textarea></label>
    ${excHtml(g)}
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'); ligarExc(el);
    const fat = () => { const fo = f.forma.value, car = fo.startsWith('c:'), parc = f.parc && f.parc.checked; el.querySelector('#stw').hidden = car; el.querySelector('#mesw').hidden = car || parc;
      el.querySelector('#fatinfo').textContent = car && f.data.value ? `Entra na fatura de ${nomeMes(faturaDe(fo.slice(2), f.data.value)).toLowerCase()}.` : '';
      el.querySelector('#mesinfo').textContent = !car && f.data.value && !f.mes.value ? `Pelo dia em que o dinheiro cai, conta no orçamento de ${nomeMes(cicloDe(fo, f.data.value)).toLowerCase()}.` : ''; };
    f.forma.addEventListener('change', fat); f.data.addEventListener('change', fat); f.mes.addEventListener('change', fat); f.parc?.addEventListener('change', fat); fat();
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
      if (!f.data.value) return err('Escolha a data.');
      const dados = aplicarForma({nome: f.nome.value.trim(), valor, categoria, data: f.data.value, status: f.forma.value.startsWith('c:') ? 'pendente' : f.status.value, comentario: f.comentario.value.trim(), ...lerExc(f)}, f.forma.value);
      const parc = novo && f.parc.checked; const n = parc ? Math.round(+f.n.value) : 1;
      if (parc && (!(n >= 2) || n > 60)) return err('O número de parcelas vai de 2 a 60.');
      fechar();
      const hs = habitosDoGasto(dados).map(h => h.nome);
      const extra = (dados.fatura ? ` na fatura de ${MES[+dados.fatura.slice(5)-1].toLowerCase()}` : '') + (hs.length && !dados.excecao ? ` · conta como ${hs.join(' e ')}` : '');
      acao((parc ? `${n} parcelas lançadas` : novo ? 'Gasto lançado' : 'Gasto salvo') + extra, () => {
        if (nova && !categorias().some(c => c.nome.toLowerCase() === nova.toLowerCase())) put('categorias', {id: uid(), nome: nova, ordem: 100 + categorias().length});
        if (parc) return criarParcelas(dados, n);
        const pagoEm = dados.status !== 'pendente' ? (g.status !== 'pendente' && g.pagoEm ? g.pagoEm : hoje()) : undefined;
        const out = {...(g0 || {}), ...dados, id: g.id || uid()}; if (pagoEm) out.pagoEm = pagoEm; else delete out.pagoEm;
        if (out.conta !== 'cartao') { delete out.cartao; delete out.fatura; }
        if (out.conta !== 'cartao' && f.mes.value) out.mes = f.mes.value; else delete out.mes;
        put('gastos', out);
      });
      if (dados.conta !== 'cartao' && f.mes.value && !parc) dados.mes = f.mes.value;
      if (S.tab === 'financeiro') { if (dados.conta === 'cartao') { S.conta = formaDe(dados); S.fat[dados.cartao] = dados.fatura; } else if (mesDe(dados) !== S.mes || formaDe(dados) !== S.conta) { if (mesesTela().includes(mesDe(dados))) S.mes = mesDe(dados); S.conta = formaDe(dados); gerarFixos(S.mes); } render(); }
    });
  });
}
function criarParcelas(base, n) {
  const pid = uid(); const v = Math.floor(base.valor / n * 100) / 100; const ultimo = Math.round((base.valor - v * (n - 1)) * 100) / 100;
  put('parcelas', {id: pid, nome: base.nome, total: base.valor, n, conta: base.conta, cartao: base.cartao, categoria: base.categoria, inicio: base.data, criado: Date.now()});
  for (let i = 0; i < n; i++) {
    const g = {...base, id: 'pc_' + pid + '_' + (i + 1), nome: `${base.nome} (${i + 1}/${n})`, valor: i === n - 1 ? ultimo : v, data: addMeses(base.data, i), status: i === 0 ? base.status : 'pendente', parcela: pid, comentario: base.comentario};
    if (base.conta === 'cartao') g.fatura = ymMais(base.fatura, i);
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
  abrir(`<h2>Contas fixas</h2><p class="mut" style="font-size:14px">Lançadas sozinhas todo mês como pendentes. Quando você muda uma conta fixa, os lançamentos dela que ainda estão pendentes, do mês atual em diante, mudam junto. Os que já foram pagos ficam como estão.</p>
    <div class="card" style="background:var(--bg);margin-top:12px">${fx.map(f => `<div class="item" data-fx="${esc(f.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(f.nome)}${f.ativo === false ? ' (pausada)' : ''}</b><small>${esc(nomeForma(formaDe(f)))} · dia ${f.dia} · ${esc(f.categoria || '')}</small></div><b>${brl(f.valor)}</b></div>`).join('') || '<p class="vazio">Nenhuma conta fixa.</p>'}</div>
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
    <label>Forma de pagamento</label>${segPag(formaDe(f))}
    <label>Dia do vencimento (se o mês for menor, usa o último dia)<input name="dia" type="number" inputmode="numeric" min="1" max="31" required value="${f.dia}"></label>
    <label>Categoria<select name="categoria">${cats.map(c => `<option ${c === f.categoria ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
    <label class="chk"><input type="checkbox" name="ativo" ${f.ativo === false ? '' : 'checked'}> Ativa</label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" id="voltar">Voltar</button><button class="btn">Salvar</button></div></form>`, el => {
    const fm = el.querySelector('#f');
    el.querySelector('#voltar').addEventListener('click', formFixos);
    el.querySelector('#apagar')?.addEventListener('click', () => { acao('Conta fixa apagada', () => { FIXOS_PADRAO.some(p => p.id === f.id) ? put('fixos', {...f, apagada: true}) : del('fixos', f.id); atualizarLancFixo(f, true); }); formFixos(); });
    fm.addEventListener('submit', e => { e.preventDefault();
      const valor = num(fm.valor.value), dia = Math.round(+fm.dia.value);
      if (!valor || valor <= 0 || !(dia >= 1 && dia <= 31)) { const p = el.querySelector('#err'); p.textContent = 'Confira o valor e o dia (1 a 31).'; p.hidden = false; return; }
      const fo = fm.forma.value, pag = fo.startsWith('c:') ? {conta: 'cartao', cartao: fo.slice(2)} : {conta: fo, cartao: ''};
      const out = {...f, id: f.id || uid(), nome: fm.nome.value.trim(), valor, ...pag, dia, categoria: fm.categoria.value, ativo: fm.ativo.checked, desde: f.desde || ymRef(), ordem: f.ordem ?? 50 + fixos().length};
      const n0 = novo ? 0 : [...D.gastos.values()].filter(g => g.fixo === f.id && g.status === 'pendente' && g.id.slice(-7) >= ymRef()).length;
      acao(novo ? 'Conta fixa criada' : n0 ? `Conta fixa salva. ${n0} ${n0 === 1 ? 'lançamento pendente atualizado' : 'lançamentos pendentes atualizados'}` : 'Conta fixa salva', () => {
        put('fixos', out);
        if (!novo) atualizarLancFixo(out, false);
        // reativada: volta a lançar os meses que tinham sido tirados
        if (!novo && f.ativo === false && out.ativo !== false) for (const ym of mesesAno().filter(x => x >= ymRef())) { const mk = D.geracoes.get(ym); if (mk && (mk.fixos || []).includes(out.id) && !D.gastos.has('fx_' + out.id + '_' + ym)) put('geracoes', {...mk, fixos: mk.fixos.filter(x => x !== out.id)}); }
        const ate = [ymRef(), cicloHoje('salario'), cicloHoje('caju'), S.mes].sort().pop();
        for (const ym of mesesAno()) if (ym >= ymRef() && ym <= ate) gerarFixos(ym);
      });
      formFixos();
    });
  });
}

function formParcelas() {
  const ps = [...D.parcelas.values()].sort((a,b) => (b.criado || 0) - (a.criado || 0));
  const linha = p => { const gs = [...D.gastos.values()].filter(g => g.parcela === p.id); const pagas = gs.filter(g => g.status !== 'pendente').length;
    return `<div class="item"><div class="grow"><b>${esc(p.nome)}</b><small>${esc(nomeForma(formaDe(p)))} · ${p.n}x de ${brl(p.total / p.n)} · ${pagas} de ${gs.length} pagas · desde ${dataCurta(p.inicio)}/${String(p.inicio).slice(0,4)}</small></div><button class="btn del sm" data-pdel="${esc(p.id)}">Apagar</button></div>`; };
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

function formAjusteFatura(cid, ym) {
  const v = faturaTotal(cid, ym);
  abrir(`<h2>Ajustar fatura</h2><p class="mut">${esc(nomeCartao(cid))} · fatura de ${nomeMes(ym).toLowerCase()}</p><form id="f" autocomplete="off">
    <label>Quanto está essa fatura no app do banco?<input name="total" inputmode="decimal" required placeholder="0,00" value="${esc(numTxt(v))}"></label>
    <small style="margin-top:6px">A diferença fica salva como "Saldo que já estava na fatura". As próximas compras e eventos no cartão somam em cima desse valor.</small>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    f.addEventListener('submit', e => { e.preventDefault(); const t = num(f.total.value); if (t == null) return toast('Valor inválido.');
      fechar(); acao('Fatura ajustada para ' + brl(t), () => salvarAjusteFatura(cid, ym, t)); });
  });
}
function formCartoes() {
  const cs = cartoes();
  abrir(`<h2>Cartões de crédito</h2><p class="mut" style="font-size:14px">Compras no cartão entram sozinhas na fatura certa, conforme o dia de fechamento. O total da fatura entra no resumo da conta que paga o cartão.</p>
    <div class="card" style="background:var(--bg);margin-top:12px">${cs.map(c => `<div class="item" data-c="${esc(c.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(c.nome)}</b><small>Fecha dia ${c.fechamento} · vence dia ${c.vencimento} · paga com ${CONTAS[c.pagaCom || 'salario']}${c.limite ? ' · limite ' + brl(c.limite) : ''}</small></div><span class="mut">›</span></div>`).join('') || '<p class="vazio">Nenhum cartão cadastrado.</p>'}</div>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Fechar</button><button type="button" class="btn" id="add">Novo cartão</button></div>`, el => {
    el.querySelector('#add').addEventListener('click', () => formCartao());
    el.querySelectorAll('[data-c]').forEach(r => r.addEventListener('click', () => formCartao(D.cartoes.get(r.dataset.c))));
  });
}
function formCartao(c0) {
  const novo = !c0, c = c0 || {nome: '', vencimento: '', fechamento: '', pagaCom: 'salario', limite: ''};
  abrir(`<h2>${novo ? 'Novo cartão' : 'Editar cartão'}</h2><form id="f" autocomplete="off">
    <label>Banco ou nome do cartão<input name="nome" required value="${esc(c.nome)}" placeholder="ex.: Nubank"></label>
    <div class="grid2"><label>Dia do vencimento<input name="venc" type="number" inputmode="numeric" min="1" max="31" required value="${esc(c.vencimento)}"></label>
    <label>Dia do fechamento<input name="fech" type="number" inputmode="numeric" min="1" max="31" value="${esc(c.fechamento)}" placeholder="7 dias antes"></label></div>
    <small style="margin-top:6px">Compras a partir do dia do fechamento vão para a fatura seguinte. O app do banco mostra esse dia.</small>
    <label>Paga a fatura com</label>${seg('pagaCom', CONTAS, c.pagaCom || 'salario')}
    <label>Limite (opcional)<input name="limite" inputmode="decimal" value="${esc(numTxt(c.limite))}"></label>
    ${novo ? `<label>Quanto já tem na fatura aberta (opcional)<input name="saldo" inputmode="decimal" placeholder="valor que aparece hoje no app do banco"></label>` : ''}
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" id="voltar">Voltar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'); const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
    el.querySelector('#voltar').addEventListener('click', formCartoes);
    el.querySelector('#apagar')?.addEventListener('click', () => {
      const n = [...D.gastos.values()].filter(g => g.conta === 'cartao' && g.cartao === c.id).length + fixos().filter(x => x.conta === 'cartao' && x.cartao === c.id).length;
      if (n) return err(`Este cartão tem ${n} lançamentos ou contas fixas. Mude a forma de pagamento deles antes de apagar.`);
      acao('Cartão apagado', () => del('cartoes', c.id)); formCartoes();
    });
    f.addEventListener('submit', e => { e.preventDefault();
      const venc = Math.round(+f.venc.value); let fech = f.fech.value.trim() ? Math.round(+f.fech.value) : ((venc - 8 + 31) % 31) + 1;
      if (!(venc >= 1 && venc <= 31) || !(fech >= 1 && fech <= 31)) return err('Os dias vão de 1 a 31.');
      const limite = f.limite.value.trim() ? num(f.limite.value) : null;
      const out = {...c, id: c.id || uid(), nome: f.nome.value.trim(), vencimento: venc, fechamento: fech, pagaCom: f.pagaCom.value, limite};
      const saldo = novo && f.saldo.value.trim() ? num(f.saldo.value) : null;
      if (novo && f.saldo.value.trim() && saldo == null) return err('Valor da fatura aberta inválido.');
      acao(novo ? 'Cartão criado' : 'Cartão salvo', () => {
        put('cartoes', out);
        if (saldo) salvarAjusteFatura(out.id, faturaDe(out.id, hoje()), saldo);
        if (!novo) [...D.gastos.values()].filter(g => g.conta === 'cartao' && g.cartao === out.id && !faturaPaga(out.id, g.fatura)).forEach(g => { const fa = g.parcela ? g.fatura : faturaDe(out.id, g.data); if (fa !== g.fatura) put('gastos', {...g, fatura: fa}); });
      });
      formCartoes(); });
  });
}

Object.assign(A, {
  cartoes() { formCartoes(); },
  fatpaga(k) { const i = k.lastIndexOf('_'), cid = k.slice(0, i), ym = k.slice(i + 1); const pago = faturaPaga(cid, ym);
    acao(pago ? 'Fatura voltou para pendente' : 'Fatura marcada como paga', () => pago ? del('faturas', k) : put('faturas', {id: k, cartao: cid, mes: ym, pago: true, pagoEm: hoje()})); },
  mes(k) { S.mes = k; S.mesManual = true; S.fat = {}; gerarFixos(k); render(); },
  fatmes(k) { if (S.conta.startsWith('c:')) S.fat[S.conta.slice(2)] = k; render(); },
  ajfat(k) { const i = k.lastIndexOf('_'); formAjusteFatura(k.slice(0, i), k.slice(i + 1)); },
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
