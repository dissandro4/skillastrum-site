// Comum às páginas da compra: idioma (o mesmo guardado pelo site), nome do vendedor e rodapé.
(function () {
  const V = window.SKILLASTRUM_VENDA || {}, ouvintes = [];
  let l; try { l = localStorage.getItem('skillastrum-venda-idioma'); } catch (e) { /* sem memória */ }
  if (l !== 'pt' && l !== 'en') l = (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  function aplica(novo) {
    l = novo; document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
    document.querySelectorAll('[data-l]').forEach((e) => { e.hidden = e.dataset.l !== l; });
    document.querySelectorAll('[data-pt]').forEach((e) => { e.textContent = e.dataset[l]; });
    document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === l)));
    document.title = document.documentElement.dataset[l === 'pt' ? 'tituloPt' : 'tituloEn'] || document.title;
    ouvintes.forEach((f) => f(l));
  }
  document.querySelectorAll('.lang button').forEach((b) => { b.onclick = () => { try { localStorage.setItem('skillastrum-venda-idioma', b.dataset.v); } catch (e) { /* ok */ } aplica(b.dataset.v); }; });
  if (V.vendedor) document.querySelectorAll('[data-vendedor]').forEach((e) => { e.textContent = V.vendedor; });   // sem nome, fica o aviso escrito na página
  window.PaginaVenda = { V, idioma: () => l, L: (pt, en) => (l === 'pt' ? pt : en), ouvir: (f) => { ouvintes.push(f); f(l); } };
  aplica(l);
})();
