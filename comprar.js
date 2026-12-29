// Página de compra: preço por país e o botão que abre o pagamento da Paddle. O segredo sorteado aqui é o que mostra a chave em obrigado.html.
(function () {
  const { V, idioma, L, ouvir } = window.PaginaVenda, $ = (id) => document.getElementById(id);
  const PRECOS = { br: 'R$ 29,20', uk: '£4.99', eu: '€5.89', world: 'US$ 5.89' }, aberta = !!(V.aberta && V.token && V.preco);
  const reg = (navigator.language || '').toLowerCase(), euro = /^(de|fr|es|it|nl|pt|el|fi|sk|sl|et|lv|lt|ga|mt|hr)(-(de|at|fr|es|it|nl|be|pt|gr|fi|sk|si|ee|lv|lt|ie|mt|hr))?$/;
  let regiao = reg === 'pt-br' || reg === 'pt' ? 'br' : reg === 'en-gb' ? 'uk' : euro.test(reg) ? 'eu' : 'world', total = 0;
  const NOMES = { mac: 'Mac', windows: 'Windows' };
  function escreve() {
    $('valor').textContent = L(PRECOS[regiao].replace(/(£|€|US\$ )(\d+)\.(\d+)/, '$1$2,$3'), PRECOS[regiao].replace(',', '.'));
    document.querySelectorAll('.paises button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.r === regiao)));
    $('comprar').hidden = !aberta; $('espera').hidden = aberta;
    $('comprar').textContent = L('Comprar agora', 'Buy now'); $('espera').textContent = L('Avise-me quando abrir', 'Tell me when it opens');
    if (!aberta) $('aviso').textContent = L('A venda ainda não abriu. Deixe o seu e-mail e avisamos uma vez.', 'Sales are not open yet. Leave your e-mail and we will write once.');
    const n = total ? total.toLocaleString(idioma() === 'pt' ? 'pt-BR' : 'en-GB') + ' ' : '';
    $('q-skills').textContent = n ? n + L('skills testadas', 'tested skills') : L('Skills de IA testadas', 'Tested AI skills');
    const p = (V.programas || []).map((x) => NOMES[x]).filter(Boolean);
    $('q-programa').textContent = (p.length ? L('Para ', 'For ') + p.join(L(' e ', ' and ')) + '. ' : '') + L('Funciona também sem internet.', 'Works offline too.');
  }
  document.querySelectorAll('.paises button').forEach((b) => { b.onclick = () => { regiao = b.dataset.r; escreve(); }; });
  ouvir(escreve);
  fetch('status.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((s) => { if (s && s.aprovadas > 0) { total = s.aprovadas; escreve(); } }).catch(() => {});
  if (!aberta) return;

  const aviso = (t) => { $('aviso').textContent = t; }, b64 = (b) => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  let vezes = 0, ligada = null, pago = false, atual = '';
  const paddle = () => (ligada = ligada || new Promise((bom, ruim) => {
    // qualquer falha (bloqueio, arquivo vazio ou demora) limpa tudo, para o próximo toque começar do zero
    const s = document.createElement('script'); let acabou = false; const falhou = (e) => { if (acabou) return; acabou = true; clearTimeout(prazo); ligada = null; s.remove(); ruim(e); };
    const prazo = setTimeout(() => falhou(Error('Paddle não respondeu')), 15000);
    s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js' + (vezes ? '?nova=' + Date.now() : ''); vezes++;   // depois de falhar, não reaproveita o arquivo ruim guardado pelo navegador
    s.onerror = () => falhou(Error('Paddle não carregou'));
    s.onload = () => { if (acabou) return; try {
      if (V.ambiente === 'sandbox') window.Paddle.Environment.set('sandbox');
      window.Paddle.Initialize({ token: V.token, eventCallback: (e) => {
        if (e.name === 'checkout.completed') { pago = true; try { localStorage.setItem('skillastrum-compra', atual); } catch (x) { /* a chave chega também por e-mail */ } location.href = 'obrigado.html'; }
        if (e.name === 'checkout.closed' && !pago) { $('comprar').disabled = false; aviso(L('Nada foi cobrado. Quando quiser, é só tocar de novo.', 'Nothing was charged. Tap again whenever you like.')); }
        if (e.name === 'checkout.error') { $('comprar').disabled = false; aviso(L('O pagamento não abriu direito. Tente de novo.', 'The payment did not open properly. Please try again.')); }
      } }); acabou = true; clearTimeout(prazo); bom(window.Paddle);
    } catch (e) { falhou(e); } };
    document.head.append(s);
  }));
  $('comprar').onclick = async () => {
    $('comprar').disabled = true; aviso(L('Abrindo o pagamento seguro…', 'Opening secure payment…'));
    try {
      const P = await paddle(), segredo = b64(crypto.getRandomValues(new Uint8Array(32)));
      const pedido = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(segredo))), (x) => x.toString(16).padStart(2, '0')).join('');
      atual = segredo;
      P.Checkout.open({ items: [{ priceId: V.preco, quantity: 1 }], customData: { pedido, idioma: idioma() }, settings: { displayMode: 'overlay', theme: 'dark', locale: idioma() === 'pt' ? 'pt-BR' : 'en' } });
      aviso('');
    } catch (e) { $('comprar').disabled = false; aviso(L('O pagamento não abriu. Confira a internet ou o bloqueador de anúncios e tente de novo.', 'The payment did not open. Check your connection or ad blocker and try again.')); }
  };
})();
