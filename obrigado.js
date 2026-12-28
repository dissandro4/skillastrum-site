// Depois do pagamento: espera o servidor confirmar, mostra a chave e os programas. Serve também para quem volta com a chave do e-mail.
(function () {
  const { V, L, ouvir } = window.PaginaVenda, $ = (id) => document.getElementById(id), NOMES = { 'mac-apple': ['Mac com chip Apple', 'Mac with Apple chip'], 'mac-intel': ['Mac com Intel', 'Mac with Intel'], windows: ['Windows', 'Windows'] };
  let segredo = null, dados = null, estado = 'esperando', copiado = false; try { segredo = localStorage.getItem('skillastrum-compra'); } catch (e) { /* sem memória: usa a chave do e-mail */ }
  if (!segredo) estado = 'pedir';
  const FRASES = {
    esperando: [['Confirmando o pagamento', 'Estamos confirmando com a Paddle. Costuma levar alguns segundos.'], ['Confirming your payment', 'We are confirming with Paddle. It usually takes a few seconds.']],
    demorou: [['Ainda confirmando', 'Está demorando mais que o normal. Se você pagou, a chave chega também por e-mail. Pode fechar esta página ou colar a chave aqui.'], ['Still confirming', 'This is taking longer than usual. If you paid, your key also arrives by e-mail. You can close this page or paste the key here.']],
    pedir: [['Sua compra', 'Cole a chave para ver os programas e baixar de novo.'], ['Your purchase', 'Paste your key to see the programs and download again.']],
    pronta: [['Pronto. Esta é a sua chave.', 'Ela também foi para o seu e-mail.'], ['All set. This is your key.', 'We also sent it to your e-mail.']],
    devolvida: [['Compra devolvida', 'Esta chave foi desligada porque o valor foi devolvido.'], ['Purchase refunded', 'This key was turned off because the payment was refunded.']] };
  function escreve() {
    const f = FRASES[estado][L(0, 1)]; $('titulo').textContent = f[0]; $('linha').textContent = f[1];
    $('pronta').hidden = estado !== 'pronta'; $('tenho').hidden = estado !== 'pedir' && estado !== 'demorou'; $('chave-ceu').classList.toggle('acesa', estado === 'pronta');
    $('copiar').textContent = copiado ? L('Copiada', 'Copied') : L('Copiar chave', 'Copy key');
    if (estado !== 'pronta') return;
    $('chave').textContent = dados.chave; $('codigo').textContent = dados.venda;
    $('baixar').replaceChildren(...(dados.baixar || []).filter((b) => NOMES[b.qual] && b.url.startsWith(V.servidor + '/')).map((b) => { const a = document.createElement('a'); a.className = 'acao'; a.href = b.url; a.textContent = NOMES[b.qual][L(0, 1)]; return a; }));
    $('baixar-nota').textContent = $('baixar').childElementCount ? L('Os botões valem por 24 horas. Depois, abra esta página de novo com a sua chave.', 'These buttons last 24 hours. After that, open this page again with your key.') : L('O programa ainda não está nesta página. Escreva para suporte@skillastrum.com e enviamos o seu.', 'The program is not on this page yet. Write to suporte@skillastrum.com and we will send yours.');
  }
  const pergunta = async (corpo) => { const r = await fetch(V.servidor + '/entrega', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(15000) }); if (r.status !== 200 && r.status !== 404) throw Error('servidor ' + r.status); return r.json(); };
  async function espera() {
    const fim = Date.now() + 90000;
    while (Date.now() < fim) {
      try { const j = await pergunta({ segredo }); if (j.estado === 'pronta' || j.estado === 'devolvida') { dados = j; estado = j.estado; escreve(); return; } } catch (e) { /* tenta de novo */ }
      if (estado === 'pronta') return; await new Promise((r) => setTimeout(r, 2500));
    }
    estado = 'demorou'; escreve();
  }
  $('copiar').onclick = async () => {
    try { await navigator.clipboard.writeText(dados.chave); copiado = true; escreve(); setTimeout(() => { copiado = false; escreve(); }, 2000); }
    catch (e) { getSelection().selectAllChildren($('chave')); }
  };
  $('tenho').onsubmit = async (e) => {
    e.preventDefault(); const m = $('cole').value.match(/sk_[A-Za-z0-9_-]{20,64}/), erro = (t) => { $('erro').textContent = t; };
    if (!m) return erro(L('A chave começa com sk_ e está no e-mail da compra.', 'The key starts with sk_ and is in your purchase e-mail.'));
    erro(L('Abrindo…', 'Opening…'));
    try { const j = await pergunta({ chave: m[0] }); if (j.estado === 'pronta' || j.estado === 'devolvida') { dados = j; estado = j.estado; erro(''); escreve(); } else erro(L('Não achamos esta chave. Confira se copiou inteira.', 'We could not find this key. Check that you copied all of it.')); }
    catch (x) { erro(L('Sem resposta agora. Tente de novo em um minuto.', 'No answer right now. Try again in a minute.')); }
  };
  ouvir(escreve); if (segredo) espera();
})();
