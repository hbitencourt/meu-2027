// Meu 2027: Metas
function cardMeta(m, ym) {
  const r = avaliar(m, ym); const ex = excecoesMeta(m, ym);
  const reg = m.fonte !== 'gasto';
  return `<div class="card meta" data-a="meta" data-k="${esc(m.id)}" role="button" tabindex="0"><div class="row"><b>${esc(m.nome)}</b><span class="dot c-${r.cor}"></span></div>
    ${m.desc ? `<small>${esc(m.desc)}</small>` : ''}${bar(r.pct, r.cor)}
    <div class="row"><small style="color:var(--ink)">${esc(r.txt)}${ex ? ` <span class="mut">· ${ex} ${ex > 1 ? 'exceções' : 'exceção'}</span>` : ''}</small>${reg ? `<button class="btn sm sec" data-a="reg" data-k="${esc(m.id)}">Registrar</button>` : ''}</div></div>`;
}
function vMetas() {
  let h = `<header class="top">${voltarMais()}<p class="mut">Verde dentro do limite, amarelo a partir de 80%, vermelho estourado</p><h1>Metas ${ANO}</h1></header>`;
  h += `<div class="seg" style="margin-bottom:12px"><button class="${S.mvis === 'mes' ? 'on' : ''}" data-a="mvis" data-k="mes">Mês</button><button class="${S.mvis === 'ano' ? 'on' : ''}" data-a="mvis" data-k="ano">Ano</button></div>`;
  const ms = metas();
  if (S.mvis === 'mes') {
    h += chipsMeses(S.mmes, 'mmes');
    h += ms.map(m => cardMeta(m, S.mmes)).join('') || '<p class="vazio">Nenhuma meta.</p>';
  } else {
    const meses = mesesAno();
    h += `<div class="card"><div class="ano"><span></span>${MESC.map(x => `<span class="h">${x[0]}</span>`).join('')}
      ${ms.map(m => `<button data-a="metaAno" data-k="${esc(m.id)}">${esc(m.nome)}</button>${meses.map(ym => `<span class="dot c-${avaliar(m, ym).cor}" title="${MESC[+ym.slice(5)-1]}"></span>`).join('')}`).join('')}</div></div>
      <p class="mut" style="font-size:13px;margin-top:8px">Rosa: em andamento. Cinza: mês que ainda não chegou. Toque numa meta para ver mês a mês.</p>`;
  }
  h += `<div class="acoes" style="justify-content:flex-start"><button class="btn sec" data-a="novaMeta">Nova meta</button></div>`;
  return h;
}

function detalheMeta(id) {
  const m = metas().find(x => x.id === id); if (!m) return;
  const ym = S.mmes; const r = avaliar(m, ym); const [y, mo] = ym.split('-').map(Number);
  const ini = ym + '-01', fim = ym + '-' + pad(diasNoMes(y, mo));
  let regs = '';
  if (m.fonte === 'gasto') regs = [...D.gastos.values()].filter(g => g.categoria === m.categoria && g.data >= ini && g.data <= fim).sort((a,b) => a.data.localeCompare(b.data))
    .map(g => `<div class="item"><div class="grow"><b>${esc(g.nome)}</b><small>${dataCurta(g.data)} · ${STATUS[g.status] || ''}${g.excecao ? ' · exceção: ' + esc(g.motivo) + (g.motivoTxt ? ', ' + esc(g.motivoTxt) : '') : ''}</small></div><b>${brl(g.valor)}</b></div>`).join('');
  else if (m.fonte === 'habito') regs = ocorrencias(m.habito, ini, fim, true).sort((a,b) => b.data.localeCompare(a.data))
    .map(o => { const l = o.log || o.gasto; const exc = l.excecao ? 'exceção: ' + esc(l.motivo) + (l.motivoTxt ? ', ' + esc(l.motivoTxt) : '') : '';
      return o.gasto
        ? `<div class="item"><div class="grow"><b>${dataCurta(l.data)} · ${DSEM[pd(l.data).getDay()]}</b><small>Pelo gasto ${esc(l.nome)} (${brl(l.valor)})${exc ? ' · ' + exc : ''}</small></div><button class="btn sec sm" data-gver="${esc(l.id)}">Ver gasto</button></div>`
        : `<div class="item"><div class="grow"><b>${dataCurta(l.data)} · ${DSEM[pd(l.data).getDay()]}</b><small>${esc(l.nota || '')}${exc ? (l.nota ? ' · ' : '') + exc : ''}</small></div><button class="btn del sm" data-ldel="${esc(l.id)}">Apagar</button></div>`; }).join('');
  else if (m.fonte === 'fii') regs = comprasEntre(ini, fim).map(linhaCompra).join('');
  else regs = albunsEntre(ini, fim).sort((a,b) => b.data.localeCompare(a.data))
    .map(a => `<div class="item"><div class="grow"><b>${esc(a.nome)}</b><small>${dataCurta(a.data)} · ${esc(a.artista || '')} · nota ${a.nota}</small></div><button class="btn del sm" data-adel="${esc(a.id)}">Apagar</button></div>`).join('');
  abrir(`<h2>${esc(m.nome)}</h2><p class="mut">${nomeMes(ym)}</p><div style="margin:12px 0">${bar(r.pct, r.cor)}</div><p>${esc(r.txt)}</p>${m.desc ? `<small>${esc(m.desc)}</small>` : ''}
    <h3>Registros do mês</h3><div class="card" style="background:var(--bg)">${regs || '<p class="vazio">Nada registrado neste mês.</p>'}</div>
    <div class="acoes"><button type="button" class="btn sec" id="ed">Editar meta</button>${m.fonte !== 'gasto' ? '<button type="button" class="btn sec" id="rg">Registrar</button>' : ''}<button type="button" class="btn" data-fechar>Fechar</button></div>`, el => {
    el.querySelector('#ed').addEventListener('click', () => formMeta(m));
    el.querySelector('#rg')?.addEventListener('click', () => registrarMeta(m));
    el.querySelectorAll('[data-ldel]').forEach(b => b.addEventListener('click', () => { acao('Registro apagado', () => del('habitos', b.dataset.ldel)); detalheMeta(id); }));
    el.querySelectorAll('[data-gver]').forEach(b => b.addEventListener('click', () => { const g = D.gastos.get(b.dataset.gver); if (g) formGasto(g); }));
    el.querySelectorAll('[data-adel]').forEach(b => b.addEventListener('click', () => { acao('Álbum apagado', () => del('albuns', b.dataset.adel)); detalheMeta(id); }));
  });
}
function metaAno(id) {
  const m = metas().find(x => x.id === id); if (!m) return;
  abrir(`<h2>${esc(m.nome)}</h2><p class="mut">Mês a mês em ${ANO}</p><div class="card" style="background:var(--bg);margin-top:12px">${mesesAno().map((ym,i) => { const r = avaliar(m, ym);
    return `<div class="item"><span class="dot c-${r.cor}"></span><div class="grow"><b>${MES[i]}</b><small>${esc(r.txt)}</small></div></div>`; }).join('')}</div>
    <div class="acoes"><button type="button" class="btn sec" id="ed">Editar meta</button><button type="button" class="btn" data-fechar>Fechar</button></div>`, el => el.querySelector('#ed').addEventListener('click', () => formMeta(m)));
}
function registrarMeta(m) { if (m.fonte === 'album') formAlbum(); else if (m.fonte === 'habito') formHabito(m.habito); else if (m.fonte === 'fii') formCompras(); }

function formMeta(m0) {
  const novo = !m0; const m = m0 || {nome:'', tipo:'limite', fonte:'gasto', categoria: categorias()[0]?.nome || '', habito:'academia', valor:'', periodo:'mes', contagem:'vezes', dias:[5], desc:''};
  const TIPOS = {limite:'Limite máximo', alvo:'Alvo mínimo', dias:'Só em certos dias'};
  const FONTES = {gasto:'Gastos', habito:'Hábito', album:'Álbuns', fii:'Cotas de FIIs'};
  const PER = {dia:'Por dia', semana:'Por semana', mes:'Por mês', bimestre:'A cada 2 meses'};
  abrir(`<h2>${novo ? 'Nova meta' : 'Editar meta'}</h2><form id="f" autocomplete="off">
    <label>Nome<input name="nome" required value="${esc(m.nome)}"></label>
    <label>Tipo</label>${seg('tipo', TIPOS, m.tipo)}
    <label>O que conta</label>${seg('fonte', FONTES, m.fonte)}
    <div data-f="gasto"><label>Categoria dos gastos<select name="categoria">${categorias().map(c => `<option ${c.nome === m.categoria ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></label></div>
    <div data-f="habito"><label>Hábito<select name="habito">${habitosDef().map(h => `<option value="${esc(h.id)}" ${h.id === m.habito ? 'selected' : ''}>${esc(h.nome)}</option>`).join('')}</select></label></div>
    <div data-t="valor"><label><span id="lval">Valor</span><input name="valor" inputmode="decimal" value="${esc(numTxt(m.valor))}"></label></div>
    <div data-t="periodo"><label>Período<select name="periodo">${Object.entries(PER).map(([k,v]) => `<option value="${k}" ${k === m.periodo ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
    <div data-t="contagem"><label>Como contar<select name="contagem"><option value="vezes" ${m.contagem !== 'semanas' ? 'selected' : ''}>Cada registro conta uma vez</option><option value="semanas" ${m.contagem === 'semanas' ? 'selected' : ''}>Conta finais de semana (semanas com registro)</option></select></label></div>
    <div data-t="dias"><label>Dias permitidos</label><div class="dias">${DSEM.map((d,i) => `<button type="button" class="chip ${(m.dias || []).includes(i) ? 'on' : ''}" data-dia="${i}">${d}</button>`).join('')}</div></div>
    <label>Observação (opcional)<input name="desc" value="${esc(m.desc || '')}"></label>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes">${novo ? '' : '<button type="button" class="btn del" id="apagar">Apagar</button>'}<button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'); const dias = new Set(m.dias || []);
    el.querySelectorAll('[data-dia]').forEach(b => b.addEventListener('click', () => { const d = +b.dataset.dia; dias.has(d) ? dias.delete(d) : dias.add(d); b.classList.toggle('on', dias.has(d)); }));
    const upd = () => { const fo = f.fonte.value, ti = f.tipo.value;
      el.querySelector('[data-f=gasto]').hidden = fo !== 'gasto'; el.querySelector('[data-f=habito]').hidden = fo !== 'habito';
      el.querySelector('[data-t=valor]').hidden = ti === 'dias'; el.querySelector('[data-t=dias]').hidden = ti !== 'dias';
      el.querySelector('[data-t=periodo]').hidden = ti === 'dias' || fo === 'gasto' || fo === 'fii';
      el.querySelector('[data-t=contagem]').hidden = !(fo === 'habito' && ti !== 'dias' && f.periodo.value === 'mes');
      el.querySelector('#lval').textContent = fo === 'gasto' ? 'Valor em R$' : fo === 'fii' ? 'Cotas no mês (mínimo)' : 'Quantidade de vezes'; };
    f.addEventListener('change', upd); upd();
    el.querySelector('#apagar')?.addEventListener('click', () => { fechar(); acao('Meta apagada', () => METAS_PADRAO.some(p => p.id === m.id) ? put('metas', {...m, apagada: true}) : del('metas', m.id)); });
    f.addEventListener('submit', e => { e.preventDefault();
      const err = t => { const p = el.querySelector('#err'); p.textContent = t; p.hidden = false; };
      const ti = f.tipo.value, fo = f.fonte.value;
      if ((fo === 'gasto' || fo === 'fii') && ti === 'dias') return err('Para gastos e FIIs, use limite máximo ou alvo mínimo.');
      const valor = ti === 'dias' ? 0 : num(f.valor.value);
      if (ti !== 'dias' && (valor == null || valor < 0)) return err('Informe o valor ou a quantidade.');
      if (ti === 'dias' && !dias.size) return err('Escolha pelo menos um dia.');
      const out = {...m, id: m.id || uid(), nome: f.nome.value.trim(), tipo: ti, fonte: fo, categoria: f.categoria.value, habito: f.habito.value, valor, periodo: fo === 'gasto' || fo === 'fii' ? 'mes' : f.periodo.value, contagem: f.contagem.value, dias: [...dias].sort(), desc: f.desc.value.trim(), ordem: m.ordem ?? 100 + metas().length};
      fechar(); acao(novo ? 'Meta criada' : 'Meta salva', () => put('metas', out)); });
  });
}

Object.assign(A, {
  mmes(k) { S.mmes = k; render(); },
  mvis(k) { S.mvis = k; render(); },
  meta(k) { detalheMeta(k); },
  metaAno(k) { metaAno(k); },
  reg(k) { const m = metas().find(x => x.id === k); if (m) registrarMeta(m); },
  novaMeta() { formMeta(); }
});
