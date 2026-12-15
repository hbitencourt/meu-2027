// Meu 2027: Ajustes e backup
function vAjustes() {
  const c = cfg(); const n = COLS.reduce((s, col) => s + D[col].size, 0);
  const ub = c.ultimoBackup ? new Date(c.ultimoBackup).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'}) : 'nunca';
  const ondeTxt = modo === 'nuvem' ? 'Banco de dados no servidor do Claude, ligado à sua conta. Funciona em qualquer aparelho em que você abrir este link.' : 'IndexedDB, neste aparelho e neste navegador.';
  const persTxt = {servidor:'Não se aplica: os dados ficam no servidor.', aceito:'Aceito. O navegador não vai apagar os dados sozinho.', negado:'Ainda não aceito. Instale o app na tela inicial, abra por ele e toque em Pedir de novo.', 'indisponível':'Este navegador não oferece esse recurso.', verificando:'Verificando…'}[persistStatus] || persistStatus;
  let h = `<header class="top">${voltarMais()}<h1>Ajustes</h1><p class="mut" style="margin-top:6px">${esc(VERSAO)}</p></header><div class="cfg">`;
  if (aviso) h += `<div class="banner"><span>${esc(aviso)}</span></div>`;
  const tam = escalaAtual();
  h += `<div class="card"><div class="row"><b>Tamanho da tela</b><b>${tam}%</b></div><small>Aumenta ou diminui tudo no app: letras, botões e cartões. Vale só para este aparelho.</small>
    <div class="row" style="justify-content:flex-start;flex-wrap:wrap;gap:8px;margin-top:10px"><button class="btn sec sm" data-a="escala" data-k="-5" ${tam <= 75 ? 'disabled' : ''} aria-label="Diminuir">A−</button><button class="btn sec sm" data-a="escala" data-k="5" ${tam >= 150 ? 'disabled' : ''} aria-label="Aumentar">A+</button>${tam !== 100 ? '<button class="btn lnk sm" data-a="escala" data-k="0">Voltar para 100%</button>' : ''}</div></div>`;
  h += `<div class="card"><b>Quando o dinheiro cai</b><small>Cada gasto conta no orçamento do mês que aquele dinheiro paga. Se o dinheiro cai depois do dia 15, ele paga o mês seguinte: o que você gasta depois do Caju cair em janeiro sai do orçamento de fevereiro.</small>
    ${['salario', 'caju'].map(c => { const ym = cicloHoje(c), p = periodo(c, ym); return `<div class="item" data-a="ciclo" data-k="${c}" role="button" tabindex="0"><div class="grow"><b>${CONTAS[c]}</b><small>${esc(textoCiclo(ciclos()[c]))}</small><small>Orçamento de ${MES[+ym.slice(5) - 1].toLowerCase()}: de ${dataCurta(p.ini)} a ${dataCurta(p.fim)}</small></div><span class="mut">›</span></div>`; }).join('')}</div>`;
  h += `<div class="card"><b>Dias de treino</b><small>O item Treinar aparece nesses dias e também em qualquer dia enquanto a semana não tiver 4 treinos.</small><div class="dias">${DSEM.map((d,i) => `<button class="chip ${(c.diasTreino || []).includes(i) ? 'on' : ''}" data-a="dtreino" data-k="${i}">${d}</button>`).join('')}</div></div>`;
  h += `<div class="card"><div class="row"><b>Orçamento padrão</b><button class="btn lnk sm" data-a="orcPadrao">Editar</button></div><small>Salário ${brl(c.orcSalario)} · Caju ${brl(c.orcCaju)}. Vale para os meses sem orçamento próprio.</small></div>`;
  h += `<div class="card"><div class="row"><b>Gastos que contam como hábito</b><button class="btn lnk sm" data-a="palavras">Editar</button></div><small>Um gasto cujo nome, categoria ou comentário tenha uma dessas palavras conta na meta do hábito, sem precisar registrar de novo.</small>${habitosDef().filter(x => (x.palavras || []).length).map(x => `<small style="margin-top:6px;color:var(--ink)">${esc(x.nome)}: <span class="mut">${esc(x.palavras.join(', '))}</span></small>`).join('')}</div>`;
  h += `<div class="card"><b>Listas</b><div class="row" style="flex-wrap:wrap;justify-content:flex-start;margin-top:8px;gap:8px"><button class="btn sec sm" data-a="fixos">Contas fixas</button><button class="btn sec sm" data-a="parcelas">Parcelas</button><button class="btn sec sm" data-a="cats">Categorias</button></div></div>`;
  h += `<div class="card"><b>Backup</b><small>Último arquivo salvo: ${esc(ub)}</small>
    <div class="row" style="flex-wrap:wrap;justify-content:flex-start;margin-top:10px;gap:8px"><button class="btn sm" data-a="backup">Salvar backup</button>${modo === 'local' && navigator.canShare ? '<button class="btn sec sm" data-a="compartilhar">Enviar para Drive ou outro app</button>' : ''}<button class="btn sec sm" data-a="importar">Importar backup</button></div>
    <small style="margin-top:10px">Toda semana o app gera uma cópia e avisa na tela Hoje para você salvar o arquivo. Guarde os arquivos no Google Drive.</small>
    <div class="row" style="margin-top:8px"><small>Cópias internas automáticas</small><button class="btn lnk sm" data-a="copias">Ver</button></div></div>`;
  h += `<div class="card"><b>Armazenamento</b><small style="margin-top:4px">Onde: ${esc(ondeTxt)}</small><small>Armazenamento permanente: ${esc(persTxt)}</small><small>Registros guardados: ${n}</small>${modo === 'local' && persistStatus === 'negado' ? '<div style="margin-top:8px"><button class="btn sec sm" data-a="persist">Pedir de novo</button></div>' : ''}</div>`;
  h += `<div class="card"><b>Começar do zero</b><small>Apaga todos os lançamentos, registros, cartões, matérias e ajustes deste aparelho e deixa o app como novo. Antes de apagar, o app guarda uma cópia interna.</small><div style="margin-top:8px"><button class="btn sec sm" data-a="zerar" style="color:var(--bad)">Apagar todos os dados</button></div></div>`;
  if (instalarEvt) h += `<div class="card"><b>Instalar</b><small>Coloca o app na tela inicial, em tela cheia.</small><div style="margin-top:8px"><button class="btn sm" data-a="instalar">Instalar app</button></div></div>`;
  h += `</div>`;
  return h;
}

function formPalavras() {
  const hs = habitosDef();
  abrir(`<h2>Gastos que contam como hábito</h2><p class="mut" style="font-size:14px">Separe as palavras por vírgula. Maiúsculas e acentos não importam. Exemplo: um gasto chamado "iFood sexta" conta como Delivery.</p><form id="f" autocomplete="off">
    ${hs.map(x => `<label>${esc(x.nome)}<input name="p_${esc(x.id)}" value="${esc((x.palavras || []).join(', '))}" placeholder="nenhuma"></label>`).join('')}
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f');
    f.addEventListener('submit', e => { e.preventDefault(); fechar();
      acao('Palavras salvas', () => hs.forEach(x => { const ps = f['p_' + x.id].value.split(',').map(t => t.trim()).filter(Boolean);
        if (ps.join('|') !== (x.palavras || []).join('|')) put('habitosDef', {...x, palavras: ps}); })); });
  });
}
/* ================= Backup ================= */
function montarBackup() {
  const dados = {}; COLS.forEach(c => dados[c] = [...D[c].values()]);
  return JSON.stringify({app: 'meu-2027', versao: 1, exportadoEm: new Date().toISOString(), dados});
}
async function guardarCopiaInterna(json) {
  try {
    if (!idb.db) await idb.abrir();
    const chave = new Date().toISOString();
    await idb.tx('copias', 'readwrite', s => s.put(json, chave));
    const todas = (await idb.tudo('copias')).map(([k]) => k).sort();
    for (const k of todas.slice(0, Math.max(0, todas.length - 6))) await idb.tx('copias', 'readwrite', s => s.delete(k));
  } catch (e) { console.warn('cópia interna indisponível', e); }
}
async function salvarArquivo(texto, nome, compartilhar) {
  if (modo === 'nuvem') {
    const dl = dlNs || await window.claude.use('downloads');
    if (!dl) throw {code: 'unavailable'};
    await dl.save({filename: nome, data: texto});
    return;
  }
  const file = new File([texto], nome, {type: 'application/json'});
  if (compartilhar && navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], title: nome}); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = nome; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
async function fazerBackup(compartilhar) {
  try {
    await salvarArquivo(montarBackup(), `meu-2027-backup-${hoje()}.json`, compartilhar);
    put('config', {...cfg(), ultimoBackup: Date.now()}); copiaPronta = false; render();
    toast(compartilhar ? 'Backup enviado' : 'Backup salvo. Guarde o arquivo no Google Drive.');
  } catch (e) { console.error(e); const c = e && e.code; if ((e && e.name === 'AbortError') || c === 'declined') return;
    toast(c === 'host_unavailable' || c === 'unavailable' ? 'Este app não consegue salvar arquivos aqui. Abra o link no Chrome para salvar o backup.' : 'O backup não foi salvo. Tente de novo.'); }
}
async function verCopias() {
  let lst = [];
  try { if (!idb.db) await idb.abrir(); lst = (await idb.tudo('copias')).sort((a,b) => b[0].localeCompare(a[0])); } catch (e) {}
  abrir(`<h2>Cópias internas</h2><p class="mut" style="font-size:14px">O app guarda sozinho uma cópia por semana dentro deste navegador (as 6 mais recentes). Elas ajudam a desfazer um erro, mas não substituem o arquivo de backup salvo fora do aparelho.</p>
    <div class="card" style="background:var(--bg);margin-top:12px">${lst.map(([k], i) => `<div class="item"><div class="grow"><b>${esc(new Date(k).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'}))}</b></div><button class="btn sec sm" data-c="${i}">Baixar</button></div>`).join('') || '<p class="vazio">Nenhuma cópia ainda.</p>'}</div>
    <div class="acoes"><button type="button" class="btn" data-fechar>Fechar</button></div>`, el => {
    el.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', async () => { const [k, v] = lst[+b.dataset.c];
      try { await salvarArquivo(v, `meu-2027-copia-${k.slice(0,10)}.json`); toast('Cópia salva'); } catch (e) { toast('Não foi possível salvar a cópia.'); } }));
  });
}
$('#arquivo').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  let obj; try { obj = JSON.parse(await file.text()); } catch (err) { return toast('Este arquivo não é um backup válido.'); }
  if (!obj || obj.app !== 'meu-2027' || !obj.dados) return toast('Este arquivo não é um backup deste app.');
  const total = COLS.reduce((s, c) => s + ((obj.dados[c] || []).length), 0);
  const quando = obj.exportadoEm ? new Date(obj.exportadoEm).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'}) : 'data desconhecida';
  confirmar('Importar backup', `Backup de ${quando} com ${total} registros. Mesclar mantém o que já existe e atualiza o que veio no arquivo. Substituir deixa o app igual ao arquivo.`, [
    {t:'Cancelar', sec:true},
    {t:'Substituir tudo', sec:true, fn: () => importar(obj, true)},
    {t:'Mesclar', fn: () => importar(obj, false)}
  ]);
});
async function importar(obj, substituir) {
  await guardarCopiaInterna(montarBackup());
  let n = 0;
  for (const c of COLS) {
    const vem = (obj.dados[c] || []).filter(r => r && typeof r === 'object' && typeof r.id === 'string' && /^[A-Za-z0-9_\-.~:@+]{1,190}$/.test(r.id));
    const ids = new Set(vem.map(r => r.id));
    if (substituir) for (const id of [...D[c].keys()]) if (!ids.has(id)) del(c, id);
    for (const r of vem) { put(c, r); n++; }
  }
  render(); toast(`${n} registros importados. Aguarde o fim do Salvando…`);
}

function formCiclo(conta) {
  const r0 = ciclos()[conta];
  abrir(`<h2>Quando o ${CONTAS[conta]} cai</h2><form id="f">
    <label>Regra<select name="tipo"><option value="ultimoUtil">Último dia útil do mês (ou dias úteis antes dele)</option><option value="diaUtil">Um dia útil do começo do mês (ex.: 5º dia útil)</option><option value="diaFixo">Dia fixo do mês</option><option value="calendario">Sem ciclo (mês do calendário)</option></select></label>
    <label id="ln"><span id="lnt"></span><input name="n" type="number" inputmode="numeric" min="0" max="31"></label>
    <h3>Como fica</h3><div class="card" id="prev" style="background:var(--bg)"></div>
    <small style="margin-top:8px">Fins de semana e feriados nacionais (inclusive carnaval, sexta-feira santa e Corpus Christi) não contam como dia útil. Se o dia cair num deles, o dinheiro cai no dia útil anterior.</small>
    <p class="aviso" id="err" hidden></p>
    <div class="acoes"><button type="button" class="btn sec" data-fechar>Cancelar</button><button class="btn">Salvar</button></div></form>`, el => {
    const f = el.querySelector('#f'); f.tipo.value = r0.tipo; f.n.value = r0.n ?? 0;
    const regra = () => ({tipo: f.tipo.value, n: Math.round(+f.n.value || 0)});
    const upd = () => { const t = f.tipo.value; el.querySelector('#ln').hidden = t === 'calendario';
      el.querySelector('#lnt').textContent = t === 'ultimoUtil' ? 'Quantos dias úteis antes do último dia útil (0 = no próprio último dia útil)' : t === 'diaUtil' ? 'Qual dia útil (ex.: 5)' : 'Dia do mês';
      const r = regra(), ini = cicloHoje(conta);
      el.querySelector('#prev').innerHTML = [0, 1, 2].map(i => { const ym = ymMais(ini, i), p = periodo(conta, ym, r), pg = pagamento(conta, ym, r);
        return `<div class="item"><div class="grow"><b>${MES[+ym.slice(5) - 1]}</b><small>${r.tipo === 'calendario' ? '' : 'Cai em ' + dataCurta(+pg.slice(8) > 15 ? p.ini : pg) + ' · '}gastos de ${dataCurta(p.ini)} a ${dataCurta(p.fim)}</small></div></div>`; }).join(''); };
    f.addEventListener('change', upd); f.addEventListener('input', upd); upd();
    f.addEventListener('submit', e => { e.preventDefault(); const r = regra();
      if (r.tipo !== 'calendario' && (r.n < 0 || r.n > 31 || (r.tipo !== 'ultimoUtil' && r.n < 1))) { const p = el.querySelector('#err'); p.textContent = 'Confira o número.'; p.hidden = false; return; }
      fechar(); acao('Regra salva', () => put('config', {...cfg(), ciclos: {...(cfg().ciclos || {}), [conta]: r}})); S.mes = cicloHoje('salario'); gerarFixos(S.mes); render(); });
  });
}
async function apagarTudo() {
  await guardarCopiaInterna(montarBackup());
  gravando = null;
  COLS.forEach(c => [...D[c].keys()].forEach(id => del(c, id)));
  render(); toast('Apagando…');
  for (let i = 0; i < 150 && pendentes.size; i++) await sleep(100);
  lsSet('meu2027_copia', String(Date.now()));
  location.reload();
}
const escalaAtual = () => Math.round((parseFloat(lsGet('meu2027_escala')) || 1) * 100);
Object.assign(A, {
  escala(k) { const n = +k === 0 ? 100 : Math.min(150, Math.max(75, escalaAtual() + +k)); lsSet('meu2027_escala', String(n / 100)); if (window.ajustarZoom) window.ajustarZoom(); render(); },
  ciclo(k) { formCiclo(k); },
  zerar() {
    const n = COLS.reduce((s, col) => s + D[col].size, 0);
    confirmar('Apagar todos os dados?', `Isso apaga ${n} registros deste aparelho: gastos, cartões, eventos, matérias, metas editadas, treinos, investimentos, livros e todo o resto. O app volta a ficar como novo. Antes de apagar, ele guarda uma cópia em Ajustes > Cópias internas. Se quiser, salve um backup em arquivo primeiro.`, [
      {t: 'Cancelar', sec: true},
      {t: 'Salvar backup', sec: true, fn: () => fazerBackup(false)},
      {t: 'Apagar tudo', fn: () => apagarTudo()}
    ]);
  },
  palavras() { formPalavras(); },
  dtreino(k) { const c = cfg(); const d = new Set(c.diasTreino || []); const i = +k; d.has(i) ? d.delete(i) : d.add(i); put('config', {...c, diasTreino: [...d].sort()}); render(); },
  backup() { fazerBackup(false); },
  compartilhar() { fazerBackup(true); },
  importar() { $('#arquivo').click(); },
  copias() { verCopias(); },
  persist() { pedirPersistencia(); },
  async instalar() { if (!instalarEvt) return; instalarEvt.prompt(); try { await instalarEvt.userChoice; } catch (e) {} instalarEvt = null; render(); }
});
