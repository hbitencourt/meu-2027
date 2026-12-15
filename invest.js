// Meu 2027: Investimentos (FIIs, proventos e outros investimentos)
const SEGMENTOS = ['Shopping', 'Papel', 'Tijolo', 'Papel/Híbrido', 'Logística', 'Outro'];
// plano do Notion: valores de referência do planejamento original, não são cotações atuais
const FUNDOS_PADRAO = [
  {id: 'XPML11', ticker: 'XPML11', nomeFundo: 'XP Malls', segmento: 'Shopping', qtd: 1, ref: 90.82, prov: 0.92, obrig: true},
  {id: 'MXRF11', ticker: 'MXRF11', nomeFundo: 'Maxi Renda', segmento: 'Papel', qtd: 9, ref: 8.66, prov: 0.10, obrig: false},
  {id: 'KNSC11', ticker: 'KNSC11', nomeFundo: 'Kinea Securities', segmento: 'Papel', qtd: 1, ref: 8.57, prov: 0.08, obrig: false},
  {id: 'GARE11', ticker: 'GARE11', nomeFundo: 'Guardian Real Estate', segmento: 'Tijolo', qtd: 1, ref: 8.10, prov: 0.08, obrig: false},
  {id: 'CPTS11', ticker: 'CPTS11', nomeFundo: 'Capitania Securities II', segmento: 'Papel/Híbrido', qtd: 1, ref: 6.88, prov: 0.09, obrig: false}
].map((f, i) => ({...f, ordem: i}));
const fundos = () => lista('fundos', FUNDOS_PADRAO);
const fundo = id => fundos().find(f => f.id === id) || {id, ticker: id, nomeFundo: '', qtd: 0, ref: 0, prov: 0};
const comprasFii = () => [...D.comprasFii.values()].sort((a, b) => String(b.data).localeCompare(String(a.data)) || (b.criado || 0) - (a.criado || 0));
const comprasEntre = (ini, fim, fid) => comprasFii().filter(c => c.data >= ini && c.data <= fim && (!fid || c.fundo === fid));
const proventos = () => [...D.proventos.values()].sort((a, b) => String(b.data).localeCompare(String(a.data)));
const outrosInv = () => [...D.investOutros.values()].sort((a, b) => String(b.data).localeCompare(String(a.data)));
const fimMes = ym => { const [y, m] = ym.split('-').map(Number); return ym + '-' + pad(diasNoMes(y, m)); };
const qtdSoma = cs => cs.reduce((s, c) => s + (Number(c.qtd) || 0), 0);
const valorCompra = c => Math.round((Number(c.qtd) || 0) * (Number(c.preco) || 0) * 100) / 100;
const planoMes = () => fundos().reduce((s, f) => s + (Number(f.qtd) || 0), 0);

// meta do mês: conta até a quantidade planejada de cada fundo; os obrigatórios precisam ser comprados
function situacaoFii(ym) {
  const ini = ym + '-01', fim = fimMes(ym);
  let conta = 0; const faltaObrig = [];
  for (const f of fundos()) {
    const q = qtdSoma(comprasEntre(ini, fim, f.id));
    conta += Math.min(q, Number(f.qtd) || 0);
    if (f.obrig && q < (Number(f.qtd) || 1)) faltaObrig.push(f.ticker);
  }
  return {conta, plano: planoMes(), faltaObrig, total: qtdSoma(comprasEntre(ini, fim)), valor: comprasEntre(ini, fim).reduce((s, c) => s + valorCompra(c), 0)};
}
function avaliarFii(m, ym) {
  const s = situacaoFii(ym), alvoN = Number(m.valor) || 10, fechado = fimMes(ym) < hoje();
  const ok = s.conta >= alvoN && !s.faltaObrig.length;
  const txt = `${s.conta} de ${s.plano} cotas (mínimo ${alvoN})${s.faltaObrig.length ? ' · falta ' + s.faltaObrig.join(', ') : ''}`;
  return {cor: ok ? 'ok' : fechado ? 'bad' : s.conta >= alvoN ? 'warn' : 'rose', pct: Math.min(1, s.conta / alvoN), txt};
}
function posicao(fid, ate) {
  const cs = comprasFii().filter(c => c.fundo === fid && (!ate || c.data <= ate));
  const q = qtdSoma(cs), inv = cs.reduce((s, c) => s + valorCompra(c), 0);
  return {q, inv, pm: q ? inv / q : 0};
}
const linhaCompra = c => `<div class="item" data-a="compraFii" data-k="${esc(c.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(fundo(c.fundo).ticker)} · ${c.qtd} ${+c.qtd === 1 ? 'cota' : 'cotas'}</b><small>${dataCurta(c.data)}/${c.data.slice(0, 4)} · ${brl(c.preco)} por cota</small></div><b style="flex:none">${brl(valorCompra(c))}</b></div>`;
const linhaProvento = p => `<div class="item" data-a="provento" data-k="${esc(p.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(fundo(p.fundo).ticker)}</b><small>${dataCurta(p.data)}/${p.data.slice(0, 4)}${p.obs ? ' · ' + esc(p.obs) : ''}</small></div><b style="flex:none">${brl(p.valor)}</b></div>`;
const linhaOutro = o => `<div class="item" data-a="invOutro" data-k="${esc(o.id)}" role="button" tabindex="0"><div class="grow"><b>${esc(o.nome)}</b><small>${o.tipo === 'resgate' ? 'Resgate' : 'Aplicação'} · ${dataCurta(o.data)}/${o.data.slice(0, 4)}${o.obs ? ' · ' + esc(o.obs) : ''}</small></div><b style="flex:none" class="${o.tipo === 'resgate' ? 'neg' : ''}">${o.tipo === 'resgate' ? '-' : ''}${brl(o.valor)}</b></div>`;

function vInvest() {
  S.ivis = S.ivis || 'fiis'; S.imes = S.imes || ymTela();
  const ym = S.imes, ini = ym + '-01', fim = fimMes(ym);
  let h = `<header class="top">${voltarMais()}<h1>Investimentos</h1></header>`;
  h += `<div class="seg" style="margin-bottom:12px">${[['fiis', 'FIIs'], ['proventos', 'Proventos'], ['outros', 'Outros']].map(([k, t]) => `<button class="${S.ivis === k ? 'on' : ''}" data-a="ivis" data-k="${k}">${t}</button>`).join('')}</div>`;
  if (S.ivis !== 'outros') h += chipsMeses(ym, 'imes');
  if (S.ivis === 'fiis') {
    const s = situacaoFii(ym), m = metas().find(x => x.fonte === 'fii'), alvoN = m ? Number(m.valor) || 10 : 10, r = avaliarFii({valor: alvoN}, ym);
    h += `<div class="card"><div class="row"><b>Meta de ${MES[+ym.slice(5) - 1].toLowerCase()}</b><span class="dot c-${r.cor}"></span></div><small>Pelo menos ${alvoN} das ${s.plano} cotas planejadas${fundos().some(f => f.obrig) ? ', com ' + fundos().filter(f => f.obrig).map(f => f.ticker).join(', ') + ' obrigatória' : ''}.</small>
      <div style="margin:10px 0 6px">${bar(r.pct, r.cor)}</div><div class="row"><small style="color:var(--ink)">${esc(r.txt)}</small><small>${brl(s.valor)} no mês</small></div></div>`;
    h += `<h3>Carteira</h3><div class="card">${fundos().map(f => { const q = qtdSoma(comprasEntre(ini, fim, f.id)), p = posicao(f.id), cor = q >= (Number(f.qtd) || 0) && (f.qtd || q) ? 'ok' : q > 0 ? 'warn' : f.obrig ? 'bad' : 'fut';
      return `<div class="item" data-a="fundo" data-k="${esc(f.id)}" role="button" tabindex="0"><span class="dot c-${cor}"></span><div class="grow"><b>${esc(f.ticker)}${f.obrig ? ' <span class="tag">obrigatória</span>' : ''}</b><small>No mês ${q} de ${f.qtd || 0} · total ${p.q} ${p.q === 1 ? 'cota' : 'cotas'}${p.q ? ' · preço médio ' + brl(p.pm) : ''}</small></div><span class="mut">›</span></div>`; }).join('')}</div>`;
    const tot = fundos().reduce((a, f) => { const p = posicao(f.id); a.q += p.q; a.inv += p.inv; a.prov += p.q * (Number(f.prov) || 0); return a; }, {q: 0, inv: 0, prov: 0});
    h += `<section class="grid2" style="margin-top:10px"><div class="card"><small>Investido em FIIs</small><b class="big">${brl(tot.inv)}</b><small>${tot.q} ${tot.q === 1 ? 'cota' : 'cotas'} no total</small></div>
      <div class="card"><small>Provento estimado</small><b class="big">${brl(tot.prov)}</b><small>por mês, pelo plano</small></div></section>`;
    const cm = comprasEntre(ini, fim);
    h += `<h3>Compras do mês</h3><div class="card">${cm.map(linhaCompra).join('') || '<p class="vazio">Nenhuma compra neste mês. Toque em + para registrar.</p>'}</div>`;
    h += `<div class="acoes" style="justify-content:flex-start"><button class="btn sec sm" data-a="novoFundo">Adicionar fundo</button></div>`;
    h += `<p class="mut" style="font-size:13px;margin-top:8px">Os valores de referência e os proventos estimados são do planejamento original, não são cotações atuais. A conta fixa Investimentos do Financeiro continua sendo o lançamento do dinheiro separado no mês.</p>`;
  } else if (S.ivis === 'proventos') {
    const pm = proventos().filter(p => p.data >= ini && p.data <= fim), ano = proventos().filter(p => p.data.slice(0, 4) === ym.slice(0, 4));
    const est = fundos().reduce((s, f) => s + posicao(f.id, addDias(ini, -1)).q * (Number(f.prov) || 0), 0);
    h += `<section class="grid2"><div class="card"><small>Recebido no mês</small><b class="big">${brl(soma(pm))}</b><small>Estimado ${brl(est)}</small></div><div class="card"><small>Recebido em ${ym.slice(0, 4)}</small><b class="big">${brl(soma(ano))}</b><small>${ano.length} ${ano.length === 1 ? 'pagamento' : 'pagamentos'}</small></div></section>`;
    h += `<p class="mut" style="font-size:13px;margin-top:8px">O estimado usa as cotas compradas até o mês anterior e o provento por cota do plano.</p>`;
    h += `<h3>Proventos do mês</h3><div class="card">${pm.map(linhaProvento).join('') || '<p class="vazio">Nenhum provento registrado neste mês.</p>'}</div>`;
  } else {
    const os = outrosInv(), porAtivo = {};
    os.forEach(o => { porAtivo[o.nome] = (porAtivo[o.nome] || 0) + (o.tipo === 'resgate' ? -1 : 1) * (Number(o.valor) || 0); });
    const total = Object.values(porAtivo).reduce((a, b) => a + b, 0);
    h += `<div class="card"><small>Aplicado fora de FIIs</small><b class="big">${brl(total)}</b><small>Tesouro, CDB, caixinhas e outros. Aplicações menos resgates.</small>
      ${Object.entries(porAtivo).sort((a, b) => b[1] - a[1]).map(([n, v]) => `<div class="item"><div class="grow"><b>${esc(n)}</b></div><b style="flex:none">${brl(v)}</b></div>`).join('')}</div>`;
    h += `<h3>Movimentações</h3><div class="card">${os.slice(0, 100).map(linhaOutro).join('') || '<p class="vazio">Nenhuma aplicação registrada. Toque em + para registrar.</p>'}</div>`;
  }
  h += `<button class="fab" data-a="inovo" aria-label="Adicionar">+</button>`;
  return h;
}

/* ===== formulários ===== */
function formCompras(data) {
  const fs = fundos(), d0 = data || hoje(), ym = d0.slice(0, 7);
  abrir(`<h2>Comprar cotas</h2><p class="mut" style="font-size:14px">Preencha só os fundos que você comprou. A quantidade já vem com o que falta do plano do mês.</p><form id="f" autocomplete="off">
    <label>Data da compra<input type="date" name="data" required value="${esc(d0)}"></label>
    ${fs.map(f => { const falta = Math.max(0, (Number(f.qtd) || 0) - qtdSoma(comprasEntre(ym + '-01', fimMes(ym), f.id)));
      return `<div class="card" style="background:var(--bg);margin-top:10px;padding:12px"><b>${esc(f.ticker)}${f.obrig ? ' <span class="tag">obrigatória</span>' : ''}</b><small>${esc(f.nomeFundo || '')}${f.ref ? ' · referência ' + brl(f.ref) : ''}</small>
        <div class="grid2"><label>Cotas<input name="q_${esc(f.id)}" type="number" inputmode="numeric" min="0" value="${falta || ''}" placeholder="0"></label><label>Preço por cota<input name="p_${esc(f.id)}" inputmode="decimal" placeholder="${esc(numTxt(f.ref) || '0,00')}"></label></div></div>`; }).join('')}
    <p class="mut" id="tot" style="margin-top:12px"></p>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    const ler = () => fs.map(x => { const q = Math.round(+f['q_' + x.id].value || 0), ps = f['p_' + x.id].value.trim(); return {x, q, ps, p: ps ? num(ps) : null}; });
    const tot = () => { const t = ler().reduce((s, r) => s + (r.q > 0 && r.p ? r.q * r.p : 0), 0), n = ler().reduce((s, r) => s + (r.q > 0 ? r.q : 0), 0);
      el.querySelector('#tot').textContent = n ? `${n} ${n === 1 ? 'cota' : 'cotas'}${t ? ' · total ' + brl(t) : ''}` : ''; };
    f.addEventListener('input', tot); tot();
    f.addEventListener('submit', e => { e.preventDefault();
      const err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
      const rs = ler().filter(r => r.q > 0);
      if (!rs.length) return err('Coloque a quantidade de pelo menos um fundo.');
      const semPreco = rs.find(r => !r.p || r.p <= 0); if (semPreco) return err(`Coloque o preço por cota de ${semPreco.x.ticker}.`);
      fechar(); acao(rs.length === 1 ? 'Compra registrada' : rs.length + ' compras registradas', () => rs.forEach(r => put('comprasFii', {id: uid(), fundo: r.x.id, data: f.data.value, qtd: r.q, preco: r.p, criado: Date.now()})));
      S.imes = f.data.value.slice(0, 7); render();
    });
  });
}
function formCompra(c) {
  abrir(`<h2>Editar compra</h2><form id="f" autocomplete="off">
    <label>Fundo<select name="fundo">${fundos().map(x => `<option value="${esc(x.id)}" ${x.id === c.fundo ? 'selected' : ''}>${esc(x.ticker)}</option>`).join('')}</select></label>
    <label>Data<input type="date" name="data" required value="${esc(c.data)}"></label>
    <div class="grid2"><label>Cotas<input name="qtd" type="number" inputmode="numeric" min="1" required value="${esc(c.qtd)}"></label><label>Preço por cota<input name="preco" inputmode="decimal" required value="${esc(numTxt(c.preco))}"></label></div>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes"><button type="button" class="btn del" id="apagar">Apagar</button><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#apagar').addEventListener('click', () => { fechar(); acao('Compra apagada', () => del('comprasFii', c.id)); });
    f.addEventListener('submit', e => { e.preventDefault(); const q = Math.round(+f.qtd.value), p = num(f.preco.value);
      if (!(q > 0) || !p || p <= 0) { const x = el.querySelector('#err'); x.textContent = 'Confira a quantidade e o preço.'; x.hidden = false; return; }
      fechar(); acao('Compra salva', () => put('comprasFii', {...c, fundo: f.fundo.value, data: f.data.value, qtd: q, preco: p})); });
  });
}
function detalheFundo(id) {
  const f = fundo(id), p = posicao(id), cs = comprasFii().filter(c => c.fundo === id), ps = proventos().filter(x => x.fundo === id);
  abrir(`<h2>${esc(f.ticker)}</h2><p class="mut">${esc([f.nomeFundo, f.segmento].filter(Boolean).join(' · '))}</p>
    <section class="grid2" style="margin-top:12px"><div class="card" style="background:var(--bg)"><small>Cotas</small><b class="big">${p.q}</b><small>Preço médio ${brl(p.pm)}</small></div><div class="card" style="background:var(--bg)"><small>Investido</small><b class="big">${brl(p.inv)}</b><small>Proventos ${brl(soma(ps))}</small></div></section>
    <small style="margin-top:10px">Plano: ${f.qtd || 0} ${+f.qtd === 1 ? 'cota' : 'cotas'} por mês${f.ref ? ', referência ' + brl(f.ref) + ' por cota' : ''}${f.prov ? ', provento estimado ' + brl(f.prov) + ' por cota' : ''}.${f.link ? ` <a href="${esc(f.link)}" target="_blank" rel="noopener" style="color:var(--rose)">Ver fundo</a>` : ''}</small>
    <h3>Compras</h3><div class="card" style="background:var(--bg)">${cs.map(linhaCompra).join('') || '<p class="vazio">Nenhuma compra.</p>'}</div>
    <h3>Proventos</h3><div class="card" style="background:var(--bg)">${ps.map(linhaProvento).join('') || '<p class="vazio">Nenhum provento.</p>'}</div>
    <div class="acoes"><button type="button" class="btn sec" id="ed">Editar fundo</button><button type="button" class="btn" data-fechar>Fechar</button></div>`, el => {
    el.querySelector('#ed').addEventListener('click', () => formFundo(f));
    el.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); A[b.dataset.a](b.dataset.k); }));
  });
}
function formFundo(f0) {
  const novo = !f0, f = f0 || {ticker: '', nomeFundo: '', segmento: 'Papel', qtd: 1, ref: '', prov: '', obrig: false, link: ''};
  abrir(`<h2>${novo ? 'Novo fundo' : 'Editar ' + esc(f.ticker)}</h2><form id="f" autocomplete="off">
    <div class="grid2"><label>Código<input name="ticker" required value="${esc(f.ticker)}" placeholder="ex.: HGLG11" ${novo ? '' : 'readonly'} style="text-transform:uppercase"></label>
    <label>Segmento<select name="segmento">${SEGMENTOS.map(s => `<option ${s === f.segmento ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>
    <label>Nome do fundo (opcional)<input name="nomeFundo" value="${esc(f.nomeFundo || '')}"></label>
    <div class="grid2"><label>Cotas por mês (plano)<input name="qtd" type="number" inputmode="numeric" min="0" value="${esc(f.qtd ?? 0)}"></label>
    <label>Referência por cota<input name="ref" inputmode="decimal" value="${esc(numTxt(f.ref))}"></label></div>
    <label>Provento estimado por cota (opcional)<input name="prov" inputmode="decimal" value="${esc(numTxt(f.prov))}"></label>
    <label>Link (opcional)<input name="link" type="url" value="${esc(f.link || '')}" placeholder="https://"></label>
    <label class="chk"><input type="checkbox" name="obrig" ${f.obrig ? 'checked' : ''}> Obrigatória (não pode ficar de fora no mês)</label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Tirar da carteira</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const fm = el.querySelector('#f'), err = m => { const p = el.querySelector('#err'); p.textContent = m; p.hidden = false; };
    el.querySelector('#apagar')?.addEventListener('click', () => {
      if (comprasFii().some(c => c.fundo === f.id) || proventos().some(p => p.fundo === f.id)) return err('Este fundo tem compras ou proventos registrados. Para ele sair do plano, coloque 0 cotas por mês e desmarque obrigatória.');
      fechar(); acao('Fundo removido', () => FUNDOS_PADRAO.some(p => p.id === f.id) ? put('fundos', {id: f.id, apagada: true}) : del('fundos', f.id));
    });
    fm.addEventListener('submit', e => { e.preventDefault();
      const tk = fm.ticker.value.trim().toUpperCase();
      if (novo && fundos().some(x => x.ticker === tk)) return err('Esse fundo já está na carteira.');
      const qtd = Math.round(+fm.qtd.value || 0), ref = fm.ref.value.trim() ? num(fm.ref.value) : 0, prov = fm.prov.value.trim() ? num(fm.prov.value) : 0;
      if (qtd < 0 || ref == null || prov == null) return err('Confira os números.');
      const out = {id: f.id || tk, ticker: tk, nomeFundo: fm.nomeFundo.value.trim(), segmento: fm.segmento.value, qtd, ref, prov, obrig: fm.obrig.checked, link: fm.link.value.trim(), ordem: f.ordem ?? 100 + fundos().length};
      fechar(); acao(novo ? 'Fundo adicionado' : 'Fundo salvo', () => put('fundos', out)); });
  });
}
function formProvento(p0) {
  const novo = !p0, p = p0 || {data: hoje(), fundo: fundos()[0]?.id || '', valor: '', obs: ''};
  abrir(`<h2>${novo ? 'Provento recebido' : 'Editar provento'}</h2><form id="f" autocomplete="off">
    <label>Fundo<select name="fundo">${fundos().map(x => `<option value="${esc(x.id)}" ${x.id === p.fundo ? 'selected' : ''}>${esc(x.ticker)}</option>`).join('')}</select></label>
    <div class="grid2"><label>Data<input type="date" name="data" required value="${esc(p.data)}"></label><label>Valor recebido<input name="valor" inputmode="decimal" required value="${esc(numTxt(p.valor))}" placeholder="0,00"></label></div>
    <label>Observação (opcional)<input name="obs" value="${esc(p.obs || '')}"></label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Provento apagado', () => del('proventos', p.id)); });
    f.addEventListener('submit', e => { e.preventDefault(); const v = num(f.valor.value);
      if (!v || v <= 0) { const x = el.querySelector('#err'); x.textContent = 'Informe o valor recebido.'; x.hidden = false; return; }
      fechar(); acao(novo ? 'Provento registrado' : 'Provento salvo', () => put('proventos', {...p, id: p.id || uid(), fundo: f.fundo.value, data: f.data.value, valor: v, obs: f.obs.value.trim()}));
      S.imes = f.data.value.slice(0, 7); render(); });
  });
}
function formOutroInv(o0) {
  const novo = !o0, o = o0 || {data: hoje(), nome: '', tipo: 'aplicacao', valor: '', obs: ''};
  const nomes = [...new Set(outrosInv().map(x => x.nome))];
  abrir(`<h2>${novo ? 'Outro investimento' : 'Editar investimento'}</h2><form id="f" autocomplete="off">
    <label>Investimento<input name="nome" list="invn" required value="${esc(o.nome)}" placeholder="ex.: Tesouro Selic, CDB, caixinha"></label><datalist id="invn">${nomes.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    <label>Tipo</label>${seg('tipo', {aplicacao: 'Aplicação', resgate: 'Resgate'}, o.tipo)}
    <div class="grid2"><label>Data<input type="date" name="data" required value="${esc(o.data)}"></label><label>Valor<input name="valor" inputmode="decimal" required value="${esc(numTxt(o.valor))}" placeholder="0,00"></label></div>
    <label>Observação (opcional)<input name="obs" value="${esc(o.obs || '')}"></label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Registro apagado', () => del('investOutros', o.id)); });
    f.addEventListener('submit', e => { e.preventDefault(); const v = num(f.valor.value);
      if (!v || v <= 0) { const x = el.querySelector('#err'); x.textContent = 'Informe o valor.'; x.hidden = false; return; }
      fechar(); acao(novo ? 'Investimento registrado' : 'Investimento salvo', () => put('investOutros', {...o, id: o.id || uid(), nome: f.nome.value.trim(), tipo: f.tipo.value, data: f.data.value, valor: v, obs: f.obs.value.trim()})); });
  });
}

Object.assign(A, {
  ivis(k) { S.ivis = k; render(); },
  imes(k) { S.imes = k; render(); },
  inovo() { S.ivis === 'proventos' ? formProvento() : S.ivis === 'outros' ? formOutroInv() : formCompras(S.imes === ymHoje() ? hoje() : S.imes + '-01'); },
  fundo(k) { detalheFundo(k); },
  novoFundo() { formFundo(); },
  compraFii(k) { const c = D.comprasFii.get(k); if (c) formCompra(c); },
  provento(k) { const p = D.proventos.get(k); if (p) formProvento(p); },
  invOutro(k) { const o = D.investOutros.get(k); if (o) formOutroInv(o); }
});
