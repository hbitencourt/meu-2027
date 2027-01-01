// Meu 2027: base (dados, armazenamento, utilidades)
/* ================= Constantes ================= */
const VERSAO = 'Parte 3 (v3.5)';
const ANO = 2027;
const MES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const MESC = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const DSEM = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const CONTAS = {salario:'Salário', caju:'Caju'};
const STATUS = {pendente:'Pendente', pago:'Pago', guardado:'Guardado'};
const MOTIVOS = ['Aniversário','Show','Almoço sem marmita','Outro'];
const COLS = ['gastos','orcamentos','fixos','categorias','parcelas','metas','habitos','habitosDef','albuns','config','geracoes','eventos','materias','avaliacoes','anotacoes','cartoes','faturas','presencas','tarefas','treinos','alimentacao','fundos','comprasFii','proventos','investOutros','livros','citacoes','wishlist','ouvir'];

const CAT_PADRAO = ['Lazer','Necessidade','Parcela','Cartão','Presente','Alimentação','Café da manhã','Uber','Entretenimento','Assinatura','Guardar','Investimento','Compras online','Pokémon'].map((nome,i)=>({id:'c'+i,nome,ordem:i}));
const FIXOS_PADRAO = [
  {id:'f_fac',nome:'Faculdade',valor:575.34,conta:'salario',dia:29,categoria:'Necessidade',ativo:true,desde:'2027-01',ordem:0},
  {id:'f_guardar',nome:'Guardar',valor:200,conta:'salario',dia:29,categoria:'Guardar',ativo:true,desde:'2027-01',ordem:1},
  {id:'f_invest',nome:'Investimentos',valor:200,conta:'salario',dia:29,categoria:'Investimento',ativo:true,desde:'2027-01',ordem:2},
  {id:'f_luz',nome:'Conta de luz',valor:400,conta:'caju',dia:28,categoria:'Necessidade',ativo:true,desde:'2027-01',ordem:3},
  {id:'f_acad',nome:'Academia',valor:110,conta:'caju',dia:1,categoria:'Necessidade',ativo:true,desde:'2027-01',ordem:4}
];
const HAB_PADRAO = [
  {id:'academia',nome:'Academia',ordem:0},
  {id:'agua',nome:'Água 2,5 L',ordem:1},
  {id:'doce',nome:'Doce',ordem:2,palavras:['doce','sobremesa','sorvete']},
  {id:'bebida',nome:'Bebida',ordem:3,palavras:['bebida','cerveja','chopp','drink']},
  {id:'delivery',nome:'Delivery',ordem:4,palavras:['delivery','ifood','rappi','aiqfome','99food']},
  {id:'role',nome:'Rolê gastronômico',ordem:5,palavras:['rolê gastronômico','role gastronomico']}
];
const METAS_PADRAO = [
  {id:'m_guardar',nome:'Guardar R$ 200',fonte:'gasto',categoria:'Guardar',tipo:'alvo',valor:200,periodo:'mes',desc:'Conta quando o lançamento está pago ou guardado.'},
  {id:'m_investir',nome:'Investir R$ 200',fonte:'gasto',categoria:'Investimento',tipo:'alvo',valor:200,periodo:'mes',desc:'Conta quando o lançamento está pago ou guardado.'},
  {id:'m_online',nome:'Compras online até R$ 100',fonte:'gasto',categoria:'Compras online',tipo:'limite',valor:100,periodo:'mes',desc:''},
  {id:'m_pogo',nome:'Pokémon até R$ 50',fonte:'gasto',categoria:'Pokémon',tipo:'limite',valor:50,periodo:'mes',desc:''},
  {id:'m_delivery',nome:'Delivery 1 vez no mês',fonte:'habito',habito:'delivery',tipo:'limite',valor:1,periodo:'mes',contagem:'vezes',desc:''},
  {id:'m_bebida',nome:'Bebida em até 2 finais de semana',fonte:'habito',habito:'bebida',tipo:'limite',valor:2,periodo:'mes',contagem:'semanas',desc:'Só com mais de 3 pessoas.'},
  {id:'m_role',nome:'Rolê gastronômico a cada 2 meses',fonte:'habito',habito:'role',tipo:'limite',valor:1,periodo:'bimestre',contagem:'vezes',desc:''},
  {id:'m_doce',nome:'Doce depois do almoço só na sexta',fonte:'habito',habito:'doce',tipo:'dias',dias:[5],valor:0,periodo:'mes',desc:''},
  {id:'m_academia',nome:'Academia 4 vezes por semana',fonte:'habito',habito:'academia',tipo:'alvo',valor:4,periodo:'semana',desc:''},
  {id:'m_agua',nome:'Beber 2,5 L de água por dia',fonte:'habito',habito:'agua',tipo:'alvo',valor:1,periodo:'dia',desc:''},
  {id:'m_album',nome:'1 álbum diferente por dia',fonte:'album',tipo:'alvo',valor:1,periodo:'dia',desc:''}
].map((m,i)=>({...m,ordem:i})).concat([{id:'m_fii',nome:'Pelo menos 10 cotas de FIIs',fonte:'fii',tipo:'alvo',valor:10,periodo:'mes',desc:'Das 13 planejadas, com a XPML11 obrigatória.',ordem:1.5}]);
const CFG_PADRAO = {id:'geral',diasTreino:[1,2,3,4],orcSalario:2000,orcCaju:1800,ultimoBackup:0};

/* ================= Utilidades ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = v => (Number(v)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const pad = n => String(n).padStart(2,'0');
const dstr = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hoje = () => dstr(new Date());
const pd = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d||1); };
const diasNoMes = (y,m) => new Date(y, m, 0).getDate();
const addDias = (s,n) => { const d = pd(s); d.setDate(d.getDate()+n); return dstr(d); };
const addMeses = (s,k) => { const [y,m,d] = s.split('-').map(Number); const t = new Date(y, m-1+k, 1); const dm = diasNoMes(t.getFullYear(), t.getMonth()+1); return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(Math.min(d,dm)); };
const semanaIni = s => { const d = pd(s); d.setDate(d.getDate() - (d.getDay()+6)%7); return dstr(d); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const soma = a => Math.round(a.reduce((s,g)=>s+(Number(g.valor)||0),0)*100)/100;
const num = s => { s = String(s ?? '').trim().replace(/R\$|\s/g,''); if (s.includes(',')) s = s.replace(/\./g,'').replace(',','.'); const n = parseFloat(s); return isNaN(n) ? null : Math.round(n*100)/100; };
const numTxt = v => v === '' || v == null ? '' : String(v).replace('.',',');
const dataCurta = s => s ? s.slice(8,10)+'/'+s.slice(5,7) : '';
const dataLonga = s => pd(s).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
const nomeMes = ym => MES[+ym.slice(5,7)-1] + ' de ' + ym.slice(0,4);
const ymHoje = () => hoje().slice(0,7);
const ymRef = () => { const y = ymHoje(); return y < ANO+'-01' ? ANO+'-01' : y; };
const mesesAno = () => MESC.map((_,i)=>ANO+'-'+pad(i+1));
const ymMais = (ym, k) => addMeses(ym + '-01', k).slice(0, 7);
const mesesTela = () => mesesAno();
const ymTela = () => ymRef();
const lsGet = k => { try { return localStorage.getItem(k); } catch(e) { return null; } };
const lsSet = (k,v) => { try { localStorage.setItem(k,v); } catch(e) {} };

/* ================= Dados em memória ================= */
let D = {}; COLS.forEach(c => D[c] = new Map());
let dlNs = null, avisoLento = false, modo = '', backend = null, aviso = '', carregado = false, iniciado = false, persistStatus = 'verificando', instalarEvt = null, copiaPronta = false;
const recebidos = new Set(), confirmados = new Set();
let liberar; const pronto = new Promise(r => liberar = r);

function lista(col, padrao) {
  const m = new Map(padrao.map(p => [p.id, {...p}]));
  for (const [id, v] of D[col]) m.set(id, m.has(id) ? {...m.get(id), ...v} : v);
  return [...m.values()].filter(x => !x.apagada).sort((a,b) => (a.ordem ?? 999) - (b.ordem ?? 999) || String(a.nome).localeCompare(String(b.nome)));
}
const cfg = () => ({...CFG_PADRAO, ...(D.config.get('geral') || {})});
const categorias = () => lista('categorias', CAT_PADRAO);
const fixos = () => lista('fixos', FIXOS_PADRAO);
const habitosDef = () => lista('habitosDef', HAB_PADRAO);
const metas = () => lista('metas', METAS_PADRAO);
const nomeHab = id => (habitosDef().find(h => h.id === id) || {nome:id}).nome;

/* ===== gravação com fila, limite de concorrência e desfazer ===== */
let gravando = null;               // lista de operações sendo gravadas para desfazer
const pendentes = new Map();       // chave -> quantidade
const cadeias = new Map();
let ativos = 0; const filaG = [];
function limitar(fn) { return new Promise((res, rej) => { filaG.push([fn,res,rej]); proxima(); }); }
function proxima() { while (ativos < 4 && filaG.length) { const [fn,res,rej] = filaG.shift(); ativos++; fn().then(res, rej).finally(() => { ativos--; proxima(); }); } }
async function escrever(col, id) {
  for (let i = 0; ; i++) {
    const v = D[col].get(id);
    try { return v ? await backend.put(col, id, v) : await backend.del(col, id); }
    catch (e) {
      const c = e && e.code;
      if ((c === 'resource_exhausted' || c === 'unavailable' || !c) && i < 5) { await sleep(700 * 2**i + Math.random()*400); continue; }
      throw e;
    }
  }
}
function agendar(col, id) {
  const k = col + '/' + id;
  pendentes.set(k, (pendentes.get(k) || 0) + 1); indicador();
  const p = (cadeias.get(k) || pronto).then(() => limitar(() => escrever(col, id)))
    .catch(e => { console.error(e); toast(e && e.code === 'quota_exceeded' ? 'O banco de dados está cheio. Apague registros antigos.' : 'Não consegui salvar. Confira a internet e tente de novo.'); })
    .finally(() => { const n = pendentes.get(k) - 1; n ? pendentes.set(k, n) : pendentes.delete(k); if (cadeias.get(k) === p) cadeias.delete(k); indicador(); });
  cadeias.set(k, p);
}
function indicador() { $('#saving').hidden = pendentes.size === 0; }
function put(col, obj) {
  const v = JSON.parse(JSON.stringify(obj));
  if (gravando) gravando.push([col, v.id, D[col].get(v.id)]);
  D[col].set(v.id, v); agendar(col, v.id);
}
function del(col, id) {
  if (!D[col].has(id)) return;
  if (gravando) gravando.push([col, id, D[col].get(id)]);
  D[col].delete(id); agendar(col, id);
}
function acao(msg, fn) {
  gravando = [];
  try { fn(); } finally { var ops = gravando; gravando = null; }
  render();
  if (msg) toast(msg, ops.length ? () => { ops.reverse().forEach(([c,id,prev]) => prev ? put(c, prev) : del(c, id)); render(); toast('Desfeito'); } : null);
}
window.addEventListener('beforeunload', e => { if (pendentes.size) { e.preventDefault(); e.returnValue = ''; } });

/* ================= Armazenamento ================= */
const idb = {
  db: null,
  abrir() { return new Promise((res, rej) => { const r = indexedDB.open('meu2027', 1); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('recs')) d.createObjectStore('recs'); if (!d.objectStoreNames.contains('copias')) d.createObjectStore('copias'); }; r.onsuccess = () => { idb.db = r.result; res(); }; r.onerror = () => rej(r.error); r.onblocked = () => rej(new Error('bloqueado')); }); },
  tx(store, modoTx, fn) { return new Promise((res, rej) => { const t = idb.db.transaction(store, modoTx); const s = t.objectStore(store); const out = fn(s); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); },
  tudo(store) { return new Promise((res, rej) => { const out = []; const t = idb.db.transaction(store, 'readonly'); const c = t.objectStore(store).openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out.push([cur.key, cur.value]); cur.continue(); } }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); }); },
  put(col, id, v) { return idb.tx('recs', 'readwrite', s => s.put({c:col, v}, col + '/' + id)); },
  del(col, id) { return idb.tx('recs', 'readwrite', s => s.delete(col + '/' + id)); }
};

function aoSnapshot(col, snap) {
  const m = new Map();
  for (const d of snap.docs) { const v = d.data(); if (v) m.set(d.id, {...v, id: d.id}); }
  for (const k of pendentes.keys()) { const i = k.indexOf('/'); if (k.slice(0,i) !== col) continue; const id = k.slice(i+1); const loc = D[col].get(id); if (loc) m.set(id, loc); else m.delete(id); }
  D[col] = m; recebidos.add(col);
  if (!snap.metadata.fromCache) confirmados.add(col);
  checar(); render();
}
function checar() {
  if (!carregado && COLS.every(c => recebidos.has(c))) carregado = true;
  if (!iniciado && COLS.every(c => confirmados.has(c))) { iniciado = true; if (avisoLento) { aviso = ''; avisoLento = false; } aoIniciar(); }
}

async function iniciarArmazenamento() {
  if (window.claude && typeof window.claude.use === 'function') {
    modo = 'nuvem';
    setTimeout(() => { if (!iniciado && modo === 'nuvem') { aviso = 'O banco de dados ainda não respondeu. Confira a internet; o que aparece pode estar desatualizado.'; avisoLento = true; render(); } }, 10000);
    let db = null;
    try { db = await window.claude.use('db'); } catch (e) { db = null; }
    if (db) {
      backend = { put: (c,id,v) => db.doc(c + '/' + id).set(v), del: (c,id) => db.doc(c + '/' + id).delete() };
      liberar();
      COLS.forEach(c => db.collection(c).onSnapshot(s => aoSnapshot(c, s), e => { console.error(e); aviso = 'A conexão com o banco de dados caiu. Recarregue a página para continuar salvando.'; recebidos.add(c); checar(); render(); }));
      persistStatus = 'servidor';
      window.claude.use('downloads').then(x => dlNs = x, () => {});
      return;
    }
    modo = 'local';
    aviso = 'O banco de dados do servidor não está disponível nesta visualização. Os dados vão ficar só neste aparelho.';
  }
  modo = 'local';
  try {
    await idb.abrir();
    for (const [, r] of await idb.tudo('recs')) if (D[r.c] && r.v && r.v.id) D[r.c].set(r.v.id, r.v);
    backend = { put: (c,id,v) => idb.put(c,id,v), del: (c,id) => idb.del(c,id) };
  } catch (e) {
    console.error(e);
    backend = { put: async () => {}, del: async () => {} };
    aviso = 'Este navegador não deixou guardar dados. Nada do que você lançar vai ficar salvo.';
  }
  liberar();
  COLS.forEach(c => { recebidos.add(c); confirmados.add(c); });
  checar(); render();
  pedirPersistencia();
}
async function pedirPersistencia() {
  if (modo !== 'local') return;
  try {
    if (!navigator.storage || !navigator.storage.persist) { persistStatus = 'indisponível'; return; }
    persistStatus = (await navigator.storage.persisted()) || (await navigator.storage.persist()) ? 'aceito' : 'negado';
  } catch (e) { persistStatus = 'indisponível'; }
  render();
}

/* ================= Regras automáticas ================= */
// data da conta fixa no orçamento ym: o dia do vencimento dentro do período pago por aquele dinheiro
// (ex.: faculdade dia 29 com salário caindo 29/01 fica em 29/01 no orçamento de fevereiro).
// Se o dia não cai dentro do período, a conta fica no dia em que o dinheiro cai.
function dataFixo(f, ym) {
  const conta = f.conta === 'cartao' ? ((D.cartoes.get(f.cartao) || {}).pagaCom || 'salario') : (f.conta || 'salario');
  const p = periodo(conta, ym); let d = '';
  for (const om of [ymMais(ym, -1), ym, ymMais(ym, 1)]) { const [y, m] = om.split('-').map(Number); const x = om + '-' + pad(Math.min(f.dia, diasNoMes(y, m))); if (x >= p.ini && x <= p.fim) d = x; }
  return d || p.ini;
}
// leva a mudança de uma conta fixa para os lançamentos dela que ainda estão pendentes (do mês atual em diante)
function atualizarLancFixo(f, apagar) {
  const desde = ymRef();
  for (const g of [...D.gastos.values()]) {
    if (g.fixo !== f.id || g.status !== 'pendente' || !/^fx_.*_\d{4}-\d{2}$/.test(g.id)) continue;
    const ym = g.id.slice(-7); if (ym < desde) continue;
    if (apagar || f.ativo === false || (f.desde || ANO + '-01') > ym) { del('gastos', g.id); continue; }
    const n = aplicarForma({...g, nome: f.nome, valor: f.valor, categoria: f.categoria, data: dataFixo(f, ym)}, formaDe(f));
    if (n.conta !== 'cartao') n.mes = ym; else delete n.mes;
    put('gastos', n);
  }
}
function gerarFixos(ym0) {
  if (!iniciado) return;
  for (const ym of [ym0, ymMais(ym0, 1)]) {
    if (ym < ANO + '-01' || ym > ANO + '-12') continue;
    const mk = D.geracoes.get(ym); const feitos = new Set((mk && mk.fixos) || []); const novos = [];
    for (const f of fixos()) {
      if (f.ativo === false || feitos.has(f.id) || (f.desde || ANO + '-01') > ym) continue;
      const id = 'fx_' + f.id + '_' + ym;
      if (!D.gastos.has(id)) { const g = aplicarForma({id, nome:f.nome, valor:f.valor, conta:f.conta, categoria:f.categoria, data: dataFixo(f, ym), status:'pendente', comentario:'Conta fixa', fixo:f.id, excecao:false}, formaDe(f)); if (g.conta !== 'cartao') g.mes = ym; put('gastos', g); }
      novos.push(f.id);
    }
    if (novos.length) put('geracoes', {id: ym, fixos: [...feitos, ...novos]});
  }
}
async function aoIniciar() {
  for (const g of [...D.gastos.values()]) if (g.categoria === 'Pokémon GO') put('gastos', {...g, categoria: 'Pokémon'});
  for (const m of [...D.metas.values()]) if (m.categoria === 'Pokémon GO') put('metas', {...m, categoria: 'Pokémon', nome: String(m.nome).replace('Pokémon GO', 'Pokémon')});
  for (const c of [...D.categorias.values()]) if (c.nome === 'Pokémon GO') put('categorias', {...c, nome: 'Pokémon'});
  if (!cfg().semeadoP2) {
    if (!D.eventos.has('ev_pit')) put('eventos', {id:'ev_pit', nome:'PAGAR O PIT 38 REAIS', inicio:'2027-01-07', hora:'', fim:'', horaFim:'', tipo:'Evento', local:'', valor:38, status:'A fazer'});
    put('config', {...cfg(), semeadoP2: true});
  }
  if (!cfg().semeadoP3) {
    for (const e of [...D.eventos.values()]) if (Number(e.valor) > 0 && !(e.gastosPrev || []).length) {
      const ev = {...e, gastosPrev: [{id: 'g1', desc: '', valor: Number(e.valor), forma: 'salario', categoria: e.id === 'ev_pit' ? 'Necessidade' : 'Lazer'}]};
      put('eventos', ev); syncGastosEvento(ev);
    }
    put('config', {...cfg(), semeadoP3: true});
  }
  // contas fixas seguem o ciclo do dinheiro (antes ficavam presas ao mês do vencimento)
  if (!cfg().fixosCiclo) {
    for (const g of [...D.gastos.values()]) { const ym = g.id.slice(-7), f = fixos().find(x => x.id === g.fixo);
      if (!g.fixo || !/^fx_.*_\d{4}-\d{2}$/.test(g.id) || g.conta === 'cartao') continue;
      const o = {...g, mes: ym}; const [y, m] = ym.split('-').map(Number);
      if (f && g.status === 'pendente' && g.data === ym + '-' + pad(Math.min(f.dia, diasNoMes(y, m)))) o.data = dataFixo(f, ym);
      put('gastos', o); }
    put('config', {...cfg(), fixosCiclo: true});
  }
  // investimentos ficaram para outro ano: some a conta fixa, as metas de investir e de FIIs (os dados antigos ficam no backup)
  if (!cfg().semInvest) {
    const fi = fixos().find(x => x.id === 'f_invest'); if (fi) { put('fixos', {...fi, apagada: true}); atualizarLancFixo(fi, true); }
    for (const m of metas()) if (m.id === 'm_investir' || m.fonte === 'fii') put('metas', {...m, apagada: true});
    put('config', {...cfg(), semInvest: true});
  }
  if (!S.mesManual) S.mes = cicloHoje('salario');
  const ate = [ymRef(), cicloHoje('salario'), cicloHoje('caju')].sort().pop();
  for (const ym of mesesAno()) if (ym <= ate) gerarFixos(ym);
  gerarFixos(S.mes);
  // cópia automática semanal (gera o arquivo e avisa)
  const ult = +lsGet('meu2027_copia') || 0;
  if (Date.now() - ult > 7 * 864e5) {
    await guardarCopiaInterna(montarBackup());
    lsSet('meu2027_copia', String(Date.now()));
    copiaPronta = true;
  }
  render();
}

/* ===== ciclos: quando o dinheiro de cada conta cai ===== */
const CICLOS_PADRAO = {salario: {tipo: 'ultimoUtil', n: 0}, caju: {tipo: 'ultimoUtil', n: 2}};
const ciclos = () => ({...CICLOS_PADRAO, ...(cfg().ciclos || {})});
function pascoa(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), x = h + l - 7 * m + 114; return y + '-' + pad(Math.floor(x / 31)) + '-' + pad(x % 31 + 1); }
const _fer = {};
// feriados nacionais e bancários (carnaval, sexta-feira santa e Corpus Christi)
function feriados(y) { if (_fer[y]) return _fer[y]; const s = new Set(['01-01','04-21','05-01','09-07','10-12','11-02','11-15','11-20','12-25'].map(x => y + '-' + x)); const p = pascoa(y); [-48, -47, -2, 60].forEach(k => s.add(addDias(p, k))); return _fer[y] = s; }
const diaUtil = d => { const w = pd(d).getDay(); return w !== 0 && w !== 6 && !feriados(+d.slice(0, 4)).has(d); };
const _pg = new Map();
// data em que o dinheiro cai no mês ym (null = conta sem ciclo, usa o mês do calendário)
function pagamento(conta, ym, r) {
  r = r || ciclos()[conta] || {tipo: 'calendario'};
  const k = JSON.stringify(r) + ym; if (_pg.has(k)) return _pg.get(k);
  const [y, m] = ym.split('-').map(Number); let d = null; const n = Math.max(0, Math.round(+r.n || 0));
  const voltaUtil = x => { while (!diaUtil(x)) x = addDias(x, -1); return x; };
  if (r.tipo === 'ultimoUtil') { d = voltaUtil(ym + '-' + pad(diasNoMes(y, m))); for (let i = 0; i < n; i++) d = voltaUtil(addDias(d, -1)); }
  else if (r.tipo === 'diaUtil') { d = ym + '-01'; let c = 0; while (true) { if (diaUtil(d) && ++c >= Math.max(1, n)) break; d = addDias(d, 1); } }
  else if (r.tipo === 'diaFixo') d = voltaUtil(ym + '-' + pad(Math.min(Math.max(1, n), diasNoMes(y, m))));
  _pg.set(k, d); return d;
}
// mês do orçamento em que cai um gasto feito na data: dinheiro que cai depois do dia 15 paga o mês seguinte
function cicloDe(conta, data, r) {
  if (!data) return ''; const ym = data.slice(0, 7), p = pagamento(conta, ym, r);
  if (!p) return ym;
  if (+p.slice(8) > 15) return data >= p ? ymMais(ym, 1) : ym;
  return data >= p ? ym : ymMais(ym, -1);
}
function periodo(conta, ym, r) {
  const p = pagamento(conta, ym, r);
  if (!p) return {ini: ym + '-01', fim: fimDoMes(ym)};
  if (+p.slice(8) > 15) return {ini: pagamento(conta, ymMais(ym, -1), r), fim: addDias(p, -1)};
  return {ini: p, fim: addDias(pagamento(conta, ymMais(ym, 1), r), -1)};
}
function textoCiclo(r) {
  const n = Math.round(+r.n || 0);
  if (r.tipo === 'ultimoUtil') return n ? `${n} ${n === 1 ? 'dia útil' : 'dias úteis'} antes do último dia útil` : 'Último dia útil do mês';
  if (r.tipo === 'diaUtil') return `${Math.max(1, n)}º dia útil do mês`;
  if (r.tipo === 'diaFixo') return `Todo dia ${Math.max(1, n)}`;
  return 'Sem ciclo (mês do calendário)';
}
const fimDoMes = ym => { const [y, m] = ym.split('-').map(Number); return ym + '-' + pad(diasNoMes(y, m)); };
const clampAno = ym => ym < ANO + '-01' ? ANO + '-01' : ym > ANO + '-12' ? ANO + '-12' : ym;
const cicloHoje = conta => clampAno(cicloDe(conta, hoje()));

/* ================= Consultas ================= */
// gasto no cartão conta no mês em que a fatura vence (pelo ciclo da conta que paga); os outros, pelo ciclo da conta
const mesDe = g => {
  if (g.conta === 'cartao' && g.fatura) { const c = D.cartoes.get(g.cartao); return c ? cicloDe(c.pagaCom || 'salario', datasFatura(g.cartao, g.fatura).vence) : g.fatura; }
  return g.mes || cicloDe(g.conta || 'salario', String(g.data || ''));
};
// faturas dos cartões pagos pela conta que vencem dentro do ciclo do mês
function faturasNoCiclo(conta, ym) {
  const out = [];
  for (const c of cartoes().filter(c => (c.pagaCom || 'salario') === conta)) for (const f of [ymMais(ym, -1), ym, ymMais(ym, 1)]) {
    if (cicloDe(conta, datasFatura(c.id, f).vence) !== ym) continue;
    const v = faturaTotal(c.id, f); if (v > 0) out.push({c, f, v});
  }
  return out;
}
const gastosMes = (ym, conta) => [...D.gastos.values()].filter(g => g.data && mesDe(g) === ym && (!conta || formaDe(g) === conta)).sort((a,b) => a.data.localeCompare(b.data) || String(a.nome).localeCompare(String(b.nome)));
function orc(ym) { const o = D.orcamentos.get(ym) || {}; const c = cfg(); return {salario: o.salario ?? c.orcSalario, caju: o.caju ?? c.orcCaju}; }
// faturas dos cartões entram no resumo da conta que paga o cartão
function resumo(ym, conta) {
  const gs = gastosMes(ym, conta); let total = soma(gs), pago = soma(gs.filter(g => g.status !== 'pendente'));
  for (const {c, f, v} of faturasNoCiclo(conta, ym)) { total += v; if (faturaPaga(c.id, f)) pago += v; }
  total = Math.round(total*100)/100; pago = Math.round(pago*100)/100;
  const o = orc(ym)[conta]; return {o, total, pago, disp: Math.round((o - total)*100)/100};
}
const logs = (h, ini, fim, comExc) => [...D.habitos.values()].filter(l => l.habito === h && l.data >= ini && l.data <= fim && (comExc || !l.excecao));
const albunsEntre = (ini, fim) => [...D.albuns.values()].filter(a => a.data >= ini && a.data <= fim);
const logHoje = h => logs(h, hoje(), hoje(), true);
function treinosSemana(t) { const ini = semanaIni(t); return logs('academia', ini, addDias(ini, 6), true).length; }
function sequenciaAlbuns() {
  const dias = new Set([...D.albuns.values()].map(a => a.data));
  let d = hoje(); if (!dias.has(d)) d = addDias(d, -1);
  let n = 0; while (dias.has(d)) { n++; d = addDias(d, -1); }
  return n;
}
const corLimite = (v, max) => v > max ? 'bad' : (max > 0 ? v / max >= .8 : v > 0) ? 'warn' : 'ok';
const bar = (pct, cor) => `<div class="bar"><i class="c-${cor}" style="width:${Math.max(0, Math.min(100, pct*100)).toFixed(1)}%"></i></div>`;

/* ===== avaliação das metas ===== */
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
function palavrasHab(h) { const d = habitosDef().find(x => x.id === h); return ((d && d.palavras) || []).map(norm).filter(Boolean); }
function habitosDoGasto(g) { const txt = norm([g.nome, g.categoria, g.comentario].join(' ')); return habitosDef().filter(h => palavrasHab(h.id).some(p => txt.includes(p))); }
// registros do hábito + gastos com palavra-chave (um gasto não conta se já existe registro do hábito no mesmo dia)
function ocorrencias(h, ini, fim, comExc) {
  const ls = logs(h, ini, fim, comExc).map(l => ({data: l.data, excecao: l.excecao, log: l}));
  const ps = palavrasHab(h); if (!ps.length) return ls;
  const diasLog = new Set(logs(h, ini, fim, true).map(l => l.data));
  const gs = [...D.gastos.values()].filter(g => g.data >= ini && g.data <= fim && !diasLog.has(g.data) && (comExc || !g.excecao) && ps.some(p => norm([g.nome, g.categoria, g.comentario].join(' ')).includes(p)));
  return ls.concat(gs.map(g => ({data: g.data, excecao: g.excecao, gasto: g})));
}
function datasMeta(m, ini, fim) {
  if (m.fonte === 'album') return [...new Set(albunsEntre(ini, fim).map(a => a.data))];
  return ocorrencias(m.habito, ini, fim).map(o => o.data);
}
// mês que ainda não chegou: mostra o que já foi lançado para ele (ex.: gasto com data futura)
function avaliar(m, ym) {
  const fut = {cor:'fut', pct:0, txt:'Ainda não começou'};
  if (ym + '-01' <= hoje()) return avaliarMes(m, ym);
  if (m.periodo === 'dia' || m.periodo === 'semana') return fut;
  const r = avaliarMes(m, ym);
  return r.pct > 0 ? r : fut;
}
function avaliarMes(m, ym) {
  if (m.fonte === 'fii') return avaliarFii(m, ym);
  const t = hoje(); const [y, mo] = ym.split('-').map(Number);
  const ini = ym + '-01', fim = ym + '-' + pad(diasNoMes(y, mo));
  const fechado = fim < t;
  const alvo = (v, total, fmt) => ({cor: v >= total ? 'ok' : fechado ? 'bad' : 'rose', pct: total ? v/total : 1, txt: fmt});
  const limite = (v, max, fmt) => ({cor: corLimite(v, max), pct: max ? v/max : (v ? 1 : 0), txt: fmt});
  if (m.fonte === 'gasto') {
    const gs = [...D.gastos.values()].filter(g => g.categoria === m.categoria && !g.excecao && mesDe(g) === ym && (m.tipo !== 'alvo' || g.status !== 'pendente'));
    const v = soma(gs);
    return m.tipo === 'alvo' ? alvo(v, m.valor, brl(v) + ' de ' + brl(m.valor)) : limite(v, m.valor, brl(v) + ' de ' + brl(m.valor));
  }
  if (m.tipo === 'dias') {
    const ds = datasMeta(m, ini, fim); const fora = ds.filter(d => !(m.dias || []).includes(pd(d).getDay())).length;
    const nomes = (m.dias || []).map(d => DSEM[d].toLowerCase()).join(', ') || 'nenhum dia';
    return {cor: fora ? 'bad' : 'ok', pct: fora ? 1 : 0, txt: fora ? `${fora} ${fora > 1 ? 'vezes' : 'vez'} fora do dia permitido` : `Tudo certo (${ds.length} no dia permitido: ${nomes})`};
  }
  if (m.periodo === 'dia') {
    const ds = new Set(datasMeta(m, ini, fim));
    const ultimo = fechado ? fim : t;
    let dec = (+ultimo.slice(8,10)) - (ds.has(ultimo) || fechado ? 0 : 1);
    const v = ds.size;
    if (dec <= 0) return {cor:'rose', pct: v ? 1 : 0, txt: `${v} ${v === 1 ? 'dia' : 'dias'} até agora`};
    const pct = Math.min(1, v / dec);
    return {cor: pct >= 1 ? 'ok' : pct >= .8 ? 'warn' : 'bad', pct, txt: `${v} de ${dec} ${dec === 1 ? 'dia' : 'dias'}`};
  }
  if (m.periodo === 'semana') {
    const semanas = []; let s = semanaIni(ini); if (s < ini) s = addDias(s, 7);
    for (; s <= fim; s = addDias(s, 7)) semanas.push(s);
    const ds = datasMeta(m, semanas[0] || ini, addDias(semanas[semanas.length-1] || ini, 6));
    if (!semanas.length) return {cor:'rose', pct:0, txt:'Sem semanas neste mês'};
    const conta = s0 => ds.filter(d => d >= s0 && d <= addDias(s0, 6)).length;
    const encerradas = semanas.filter(s0 => addDias(s0, 6) < t);
    const ok = encerradas.filter(s0 => m.tipo === 'limite' ? conta(s0) <= m.valor : conta(s0) >= m.valor).length;
    const atual = semanas.find(s0 => s0 <= t && t <= addDias(s0, 6));
    const vaReal = atual ? conta(semanaIni(t)) : 0;
    const resumoS = encerradas.length ? ` · ${ok} de ${encerradas.length} ${encerradas.length === 1 ? 'semana cumprida' : 'semanas cumpridas'}` : '';
    let cor = 'rose';
    if (encerradas.length) { const r = ok / encerradas.length; cor = r >= 1 ? 'ok' : r >= .5 ? 'warn' : 'bad'; }
    if (atual && m.tipo === 'limite' && vaReal > m.valor) cor = 'bad';
    const base = atual ? `${vaReal} de ${m.valor} nesta semana` : `${ok} de ${encerradas.length} semanas`;
    return {cor, pct: atual ? vaReal / m.valor : (encerradas.length ? ok / encerradas.length : 0), txt: base + (atual ? resumoS : '')};
  }
  if (m.periodo === 'bimestre') {
    const b0 = Math.floor((mo - 1) / 2) * 2 + 1;
    const bi = y + '-' + pad(b0) + '-01', bf = y + '-' + pad(b0 + 1) + '-' + pad(diasNoMes(y, b0 + 1));
    const v = datasMeta(m, bi, bf).length;
    const fmt = `${v} de ${m.valor} no bimestre ${MESC[b0-1].toLowerCase()}/${MESC[b0].toLowerCase()}`;
    return m.tipo === 'alvo' ? {...alvo(v, m.valor, fmt), cor: v >= m.valor ? 'ok' : bf < t ? 'bad' : 'rose'} : limite(v, m.valor, fmt);
  }
  const ds = datasMeta(m, ini, fim);
  const v = m.contagem === 'semanas' ? new Set(ds.map(semanaIni)).size : ds.length;
  const un = m.contagem === 'semanas' ? (m.valor === 1 ? 'fim de semana' : 'finais de semana') : (m.valor === 1 ? 'vez' : 'vezes');
  const fmt = `${v} de ${m.valor} ${un} no mês`;
  return m.tipo === 'alvo' ? alvo(v, m.valor, fmt) : limite(v, m.valor, fmt);
}
function excecoesMeta(m, ym) {
  const [y, mo] = ym.split('-').map(Number); const ini = ym + '-01', fim = ym + '-' + pad(diasNoMes(y, mo));
  if (m.fonte === 'gasto') return [...D.gastos.values()].filter(g => g.categoria === m.categoria && g.excecao && mesDe(g) === ym).length;
  if (m.fonte === 'habito') return ocorrencias(m.habito, ini, fim, true).filter(o => o.excecao).length;
  return 0;
}

/* ================= Estado de tela ================= */
const S = {tab:'hoje', mes: cicloHoje('salario'), conta:'salario', fat:{}, mvis:'mes', mmes: ymTela(), verFeitos:false, hab:'todos', hvis:'lista', hmes: ymHoje(), cmes: ymHoje(), cdia: hoje(), fvis:'materias', fsem:'todos', ftag:'todas'};
const A = {};

function chipsMeses(sel, acaoNome) {
  return `<div class="chips" id="chips-${acaoNome}">${mesesTela().map(ym => `<button class="chip ${ym === sel ? 'on' : ''}" data-a="${acaoNome}" data-k="${ym}">${MESC[+ym.slice(5)-1]}${ym.slice(0,4) == ANO ? '' : ' ' + ym.slice(2,4)}</button>`).join('')}</div>`;
}
/* ================= Folhas (formulários) ================= */
function abrir(html, montar) {
  $('#sheetIn').innerHTML = html; $('#sheet').hidden = false; document.body.style.overflow = 'hidden';
  if (montar) montar($('#sheetIn'));
  const f = $('#sheetIn').querySelector('input:not([type=hidden]):not([type=checkbox]),textarea');
  if (f && !('ontouchstart' in window)) f.focus();
}
function fechar() { $('#sheet').hidden = true; $('#sheetIn').innerHTML = ''; document.body.style.overflow = ''; }
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') fechar(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) fechar(); });
// campo tocado fica visível acima do teclado; aviso de erro aparece mesmo se estiver lá embaixo
$('#sheetIn').addEventListener('focusin', e => { if (e.target.matches('input:not([type=checkbox]):not([type=hidden]),textarea,select')) setTimeout(() => { try { e.target.scrollIntoView({block: 'center', behavior: 'smooth'}); } catch (x) {} }, 350); });
new MutationObserver(ms => { for (const m of ms) if (m.target.id === 'err' && !m.target.hidden && m.target.textContent) { try { m.target.scrollIntoView({block: 'center', behavior: 'smooth'}); } catch (x) {} } }).observe($('#sheetIn'), {subtree: true, attributes: true, attributeFilter: ['hidden'], childList: false});
const seg = (name, opts, val) => `<div class="seg" data-seg="${name}">${Object.entries(opts).map(([k,v]) => `<button type="button" data-v="${esc(k)}" class="${k === val ? 'on' : ''}">${esc(v)}</button>`).join('')}</div><input type="hidden" name="${name}" value="${esc(val)}">`;
$('#sheetIn').addEventListener('click', e => {
  const b = e.target.closest('.seg button, [data-pag] button'); if (!b) return;
  const s = b.parentElement; s.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  const inp = s.nextElementSibling; inp.value = b.dataset.v; inp.dispatchEvent(new Event('change', {bubbles:true}));
});
const excHtml = o => `<label class="chk"><input type="checkbox" name="excecao" ${o.excecao ? 'checked' : ''}> É exceção (não conta nas metas)</label>
  <div data-exc ${o.excecao ? '' : 'hidden'}><label>Motivo<select name="motivo">${MOTIVOS.map(m => `<option ${m === o.motivo ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Detalhe (opcional)<input name="motivoTxt" value="${esc(o.motivoTxt || '')}" autocomplete="off"></label></div>`;
function ligarExc(el) { const cb = el.querySelector('[name=excecao]'); if (cb) cb.addEventListener('change', () => el.querySelector('[data-exc]').hidden = !cb.checked); }
const lerExc = f => f.excecao && f.excecao.checked ? {excecao:true, motivo:f.motivo.value, motivoTxt:f.motivoTxt.value.trim()} : {excecao:false, motivo:'', motivoTxt:''};

function confirmar(titulo, texto, botoes) {
  abrir(`<h2>${esc(titulo)}</h2><p>${esc(texto)}</p><div class="acoes">${botoes.map((b,i) => `<button type="button" class="btn ${b.sec ? 'sec' : ''}" data-i="${i}">${esc(b.t)}</button>`).join('')}</div>`, el => {
    el.querySelectorAll('[data-i]').forEach(x => x.addEventListener('click', () => { const b = botoes[+x.dataset.i]; fechar(); if (b.fn) b.fn(); }));
  });
}

/* ================= Toast ================= */
let toastT;
function toast(msg, desfazer) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${desfazer ? '<button type="button">Desfazer</button>' : ''}`;
  el.hidden = false;
  const b = el.querySelector('button'); if (b) b.addEventListener('click', () => { el.hidden = true; desfazer(); });
  clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, desfazer ? 7000 : 3500);
}


/* ===== calendário mensal reutilizável ===== */
function navMes(ym, acaoNome) {
  return `<div class="mnav"><button class="btn sec sm" data-a="${acaoNome}" data-k="${ymMais(ym, -1)}" aria-label="Mês anterior">‹</button><b>${nomeMes(ym)}</b><button class="btn sec sm" data-a="${acaoNome}" data-k="${ymMais(ym, 1)}" aria-label="Próximo mês">›</button></div>`;
}
// cel(data) devolve {cls, html}
function gradeMes(ym, acaoDia, cel) {
  const ini = ym + '-01'; const [y, m] = ym.split('-').map(Number); const t = hoje();
  let d = semanaIni(ini); const fim = ym + '-' + pad(diasNoMes(y, m));
  let h = `<div class="cal">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x => `<span class="wk">${x}</span>`).join('')}`;
  while (d <= fim || pd(d).getDay() !== 1) {
    const c = cel(d) || {};
    h += `<button class="d ${d.slice(0,7) !== ym ? 'out' : ''} ${d === t ? 'hj' : ''} ${c.cls || ''}" data-a="${acaoDia}" data-k="${d}"><span>${+d.slice(8)}</span>${c.html || ''}</button>`;
    d = addDias(d, 1);
  }
  return h + '</div>';
}
const voltarMais = () => `<button class="btn lnk" data-a="ir" data-k="mais" style="padding:0;min-height:36px">‹ Mais</button>`;

/* ===== cartões de crédito e formas de pagamento ===== */
const cartoes = () => [...D.cartoes.values()].sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
const nomeCartao = id => (D.cartoes.get(id) || {nome: 'Cartão'}).nome;
const formaDe = g => g.conta === 'cartao' ? 'c:' + g.cartao : (g.conta || 'salario');
const nomeForma = f => f && f.startsWith('c:') ? nomeCartao(f.slice(2)) : (CONTAS[f] || f);
const opcoesPag = () => [['salario', 'Salário'], ['caju', 'Caju'], ...cartoes().map(c => ['c:' + c.id, c.nome])];
function segPag(val, name) {
  name = name || 'forma';
  return `<div class="dias" data-pag="${name}">${opcoesPag().map(([k, t]) => `<button type="button" class="chip ${k === val ? 'on' : ''}" data-v="${esc(k)}">${esc(t)}</button>`).join('')}</div><input type="hidden" name="${name}" value="${esc(val)}">`;
}
// mês (AAAA-MM) da fatura em que entra uma compra feita na data
function faturaDe(cid, data) {
  const c = D.cartoes.get(cid); if (!c || !data) return String(data || '').slice(0, 7);
  const [y, m, d] = data.split('-').map(Number);
  const fech = Number(c.fechamento) || 1, venc = Number(c.vencimento) || 1;
  let fy = y, fm = m; if (d >= Math.min(fech, diasNoMes(y, m))) { fm++; if (fm > 12) { fm = 1; fy++; } }
  let vy = fy, vm = fm; if (venc <= fech) { vm++; if (vm > 12) { vm = 1; vy++; } }
  return vy + '-' + pad(vm);
}
function aplicarForma(o, forma) {
  const r = {...o};
  if (forma && forma.startsWith('c:')) { r.conta = 'cartao'; r.cartao = forma.slice(2); r.fatura = faturaDe(r.cartao, r.data); }
  else { r.conta = forma || 'salario'; delete r.cartao; delete r.fatura; }
  return r;
}
function datasFatura(cid, ym) {
  const c = D.cartoes.get(cid) || {}; const [y, m] = ym.split('-').map(Number);
  const venc = Number(c.vencimento) || 1, fech = Number(c.fechamento) || 1;
  const vence = ym + '-' + pad(Math.min(venc, diasNoMes(y, m)));
  const ymF = venc > fech ? ym : ymMais(ym, -1); const [fy, fm] = ymF.split('-').map(Number);
  return {vence, fecha: ymF + '-' + pad(Math.min(fech, diasNoMes(fy, fm)))};
}
const faturaTotal = (cid, ym) => soma([...D.gastos.values()].filter(g => g.conta === 'cartao' && g.cartao === cid && g.fatura === ym));
// diferença para bater com o valor do app do banco (saldo que já estava na fatura)
function salvarAjusteFatura(cid, ym, total) {
  const id = 'aj_' + cid + '_' + ym, atual = D.gastos.get(id);
  const semAj = Math.round((faturaTotal(cid, ym) - (atual ? Number(atual.valor) || 0 : 0)) * 100) / 100;
  const dif = Math.round((total - semAj) * 100) / 100;
  if (!dif) { if (atual) del('gastos', id); return; }
  put('gastos', {...(atual || {}), id, nome: 'Saldo que já estava na fatura', valor: dif, categoria: '', data: addDias(datasFatura(cid, ym).fecha, -1), status: 'pendente', comentario: 'Ajuste para bater com o app do banco', conta: 'cartao', cartao: cid, fatura: ym, excecao: false, ajuste: true});
}
const faturaPaga = (cid, ym) => !!(D.faturas.get(cid + '_' + ym) || {}).pago;
function statusFatura(cid, ym) {
  if (faturaPaga(cid, ym)) return {t: 'Paga', cls: 'pago'};
  const {vence, fecha} = datasFatura(cid, ym), t = hoje();
  if (t > vence) return {t: 'Atrasada', cls: 'atrasada'};
  if (t >= fecha) return {t: 'Fechada', cls: 'pendente'};
  return {t: 'Aberta', cls: 'guardado'};
}
