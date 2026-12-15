// Meu 2027: navegação e início
function vMais() {
  const itens = [
    {k:'metas', t:'Metas', s:'Progresso do mês e visão do ano'},
    {k:'habitos', t:'Hábitos', s:'Registro diário, histórico em lista e calendário'},
    {k:'saude', t:'Saúde', s:'Treinos com cargas, evolução dos exercícios e alimentação'},
    {k:'invest', t:'Investimentos', s:'FIIs do mês, carteira, proventos e outros investimentos'},
    {k:'livros', t:'Livros', s:'Lendo agora, meta do ano, notas e citações'},
    {k:'wishlist', t:'Wishlist', s:'Desejos por prioridade, quanto já juntou e o que comprou'},
    {k:'musica', t:'Música', s:'Álbuns ouvidos, lista para ouvir e artistas do ano'},
    {k:'ajustes', t:'Ajustes', s:'Tamanho da tela, dias de treino, orçamento e backup'}
  ];
  return `<header class="top"><h1>Mais</h1></header>` + itens.map(i => `<button class="card meta" data-a="ir" data-k="${i.k}"><div class="row"><b>${i.t}</b><span class="mut">›</span></div><small>${i.s}</small></button>`).join('');
}

const ROTAS = {hoje: vHoje, financeiro: vFin, metas: vMetas, calendario: vCal, mais: vMais, habitos: vHabitos, faculdade: vFac, saude: vSaude, invest: vInvest, livros: vLivros, wishlist: vWish, musica: vMusica, ajustes: vAjustes};
const ABA_DE = {habitos: 'mais', metas: 'mais', saude: 'mais', invest: 'mais', livros: 'mais', wishlist: 'mais', musica: 'mais', ajustes: 'mais'};

function render() {
  const aba = ABA_DE[S.tab] || S.tab;
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === aba));
  if (!carregado) { $('#main').innerHTML = `<div class="load">${aviso ? esc(aviso) : 'Carregando seus dados…'}</div>`; return; }
  const chAntes = document.querySelector('.chips'); const sx = chAntes ? chAntes.scrollLeft : null;
  $('#main').innerHTML = (ROTAS[S.tab] || vHoje)();
  const ch = document.querySelector('.chips');
  if (ch) { const on = ch.querySelector('.on'); if (sx !== null && render.ultimaTab === S.tab) ch.scrollLeft = sx; else if (on) ch.scrollLeft = on.offsetLeft - ch.offsetLeft - 16; }
  render.ultimaTab = S.tab;
}

function irPara(tab) { if (!ROTAS[tab]) tab = 'hoje'; if (location.hash !== '#' + tab) location.hash = tab; else { S.tab = tab; render(); window.scrollTo(0, 0); } }
window.addEventListener('hashchange', () => { const t = location.hash.slice(1); S.tab = ROTAS[t] ? t : 'hoje'; fechar(); render(); window.scrollTo(0, 0); });
{ const t = location.hash.slice(1); if (ROTAS[t]) S.tab = t; }
A.ir = k => irPara(k);

document.addEventListener('click', e => {
  if (e.target.closest('[data-fechar]')) { fechar(); return; }
  const t = e.target.closest('#tabs button'); if (t) { irPara(t.dataset.tab); return; }
  const el = e.target.closest('#main [data-a]'); if (!el) return;
  const f = A[el.dataset.a]; if (f) { e.stopPropagation(); f(el.dataset.k); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('#main [role=button][data-a]')) { e.preventDefault(); e.target.click(); } });

// virada do dia com o app aberto
let diaAtual = hoje();
setInterval(() => { if (hoje() !== diaAtual) { diaAtual = hoje(); if (iniciado) gerarFixos(ymRef()); render(); } }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && hoje() !== diaAtual) { diaAtual = hoje(); if (iniciado) gerarFixos(ymRef()); render(); } });

/* ================= PWA ================= */
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalarEvt = e; render(); });
if (!(window.claude && window.claude.use) && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

render();
iniciarArmazenamento();
