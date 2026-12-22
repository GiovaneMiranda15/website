// Exemplos de modelo: painel, pedidos, vendas, conferência e portal do cliente.
// Tudo fictício e só em memória. Sem estilos inline (CSP): larguras usam <progress> e SVG.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f#]/g, '');
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const ic = d => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { ok: 'M5 13l4 4L19 7', x: 'M6 6l12 12M18 6L6 18', go: 'M5 12h14M13 6l6 6-6 6', warn: 'M12 9v4M12 17h.01M10.3 3.9L2.4 18a2 2 0 001.7 3h15.8a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z', search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3', plus: 'M12 5v14M5 12h14', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', chat: 'M4 5h16v11H9l-5 4z', bolt: 'M13 3L5 14h6l-1 7 8-11h-6z' };

const CATALOG = [
  { id: 'refri', name: 'Refrigerante 2L (fardo c/6)', price: 38, keys: ['refri', 'refrigerante', 'cola', 'guarana'] },
  { id: 'cerveja', name: 'Cerveja lata (cx c/12)', price: 52, keys: ['cerveja', 'cerva', 'cerv'] },
  { id: 'agua', name: 'Água 1,5L (fardo c/6)', price: 14, keys: ['agua'] },
  { id: 'suco', name: 'Suco 1L (cx c/12)', price: 61, keys: ['suco'] },
  { id: 'energ', name: 'Energético (cx c/8)', price: 96, keys: ['energ', 'energetico'] },
];
const CLIENTS = ['Mercado Exemplo', 'Padaria Modelo', 'Conveniência Teste', 'Empório Fictício', 'Bar Demonstração', 'Lanchonete Amostra', 'Restaurante Piloto'];
const STAGES = ['Novo', 'Separando', 'Faturado', 'Entregue'];
const STAGE_CLASS = { Novo: 'new', Separando: 'warn', Faturado: 'info', Entregue: 'ok' };
const line = (id, q) => ({ ...CATALOG.find(c => c.id === id), q });
const total = o => o.items.reduce((s, i) => s + i.price * i.q, 0);

function seed() {
  const mk = (n, client, stage, items, pay, date) => ({ n, client, stage, items, pay, date, log: [[date, 'Pedido recebido pelo WhatsApp'], ...(STAGES.indexOf(stage) > 0 ? [[date, 'Separação iniciada']] : []), ...(STAGES.indexOf(stage) > 1 ? [[date, 'Faturado']] : []), ...(stage === 'Entregue' ? [[date, 'Entregue e conferido']] : [])] });
  return {
    orders: [
      mk(1052, 'Restaurante Piloto', 'Novo', [line('agua', 20), line('suco', 4)], 'Boleto', '14/06'),
      mk(1051, 'Lanchonete Amostra', 'Novo', [line('refri', 12), line('energ', 2)], 'Pix', '14/06'),
      mk(1050, 'Mercado Exemplo', 'Separando', [line('cerveja', 10), line('refri', 20)], 'Boleto', '13/06'),
      mk(1049, 'Padaria Modelo', 'Separando', [line('agua', 15)], 'Pix', '13/06'),
      mk(1048, 'Conveniência Teste', 'Faturado', [line('energ', 6), line('cerveja', 8), line('suco', 6)], 'Boleto', '12/06'),
      mk(1047, 'Empório Fictício', 'Faturado', [line('suco', 10), line('agua', 10)], 'Pix', '12/06'),
      mk(1046, 'Bar Demonstração', 'Entregue', [line('cerveja', 30)], 'Boleto', '11/06'),
      mk(1045, 'Mercado Exemplo', 'Entregue', [line('refri', 24), line('agua', 12)], 'Pix', '10/06'),
      mk(1044, 'Padaria Modelo', 'Entregue', [line('agua', 20), line('suco', 5)], 'Pix', '09/06'),
      mk(1043, 'Restaurante Piloto', 'Entregue', [line('cerveja', 16)], 'Boleto', '08/06'),
      mk(1042, 'Bar Demonstração', 'Entregue', [line('cerveja', 20), line('energ', 3)], 'Boleto', '07/06'),
      mk(1041, 'Lanchonete Amostra', 'Entregue', [line('refri', 10)], 'Pix', '06/06'),
    ],
    leads: [
      { id: 1, co: 'Mercadinho Horizonte', who: 'Ana', value: 4800, src: 'WhatsApp', stage: 0, next: 'Ligar 15/06', log: [['14/06', 'Pediu orçamento pelo WhatsApp']] },
      { id: 2, co: 'Atacado Pedra Azul', who: 'Carlos', value: 12500, src: 'Indicação', stage: 1, next: 'Visita 16/06', log: [['12/06', 'Primeira conversa'], ['13/06', 'Enviou lista de produtos']] },
      { id: 3, co: 'Rede Mini Preço', who: 'Bia', value: 21000, src: 'Instagram', stage: 1, next: 'Retornar 17/06', log: [['10/06', 'Chegou pelo Instagram']] },
      { id: 4, co: 'Lanchonete Ponto Certo', who: 'Rui', value: 3200, src: 'WhatsApp', stage: 2, next: 'Cobrar resposta 15/06', log: [['09/06', 'Proposta enviada']] },
      { id: 5, co: 'Hotel Fazenda Modelo', who: 'Lia', value: 9800, src: 'Indicação', stage: 2, next: 'Revisar valores 18/06', log: [['08/06', 'Reunião feita'], ['11/06', 'Proposta enviada']] },
      { id: 6, co: 'Emporium Amostra', who: 'Téo', value: 6400, src: 'WhatsApp', stage: 3, next: 'Primeiro pedido 20/06', log: [['05/06', 'Fechou o contrato']] },
    ],
    tasks: [['Ligar para Mercadinho Horizonte', false], ['Enviar tabela atualizada ao Atacado Pedra Azul', false], ['Cobrar resposta da Lanchonete Ponto Certo', true]],
    docs: [
      { id: 'L-301', client: 'Mercado Exemplo', value: 1240, checks: { Cliente: 1, Valor: 1, Impostos: 1, Duplicidade: 1 } },
      { id: 'L-302', client: 'Padaria Modelo', value: 680, checks: { Cliente: 1, Valor: 1, Impostos: 0, Duplicidade: 1 }, note: 'Imposto diferente do cadastrado' },
      { id: 'L-303', client: 'Conveniência Teste', value: 2115, checks: { Cliente: 1, Valor: 1, Impostos: 1, Duplicidade: 1 } },
      { id: 'L-304', client: 'Empório Fictício', value: 940, checks: { Cliente: 0, Valor: 1, Impostos: 1, Duplicidade: 1 }, note: 'Endereço de cobrança ausente' },
      { id: 'L-305', client: 'Bar Demonstração', value: 1530, checks: { Cliente: 1, Valor: 1, Impostos: 1, Duplicidade: 1 } },
      { id: 'L-306', client: 'Lanchonete Amostra', value: 410, checks: { Cliente: 1, Valor: 1, Impostos: 1, Duplicidade: 0 }, note: 'Possível duplicidade com L-298' },
    ],
    docsSent: false,
  };
}

export function startDemo(root, reduced) {
  const S = seed();
  const view = $('#demo-view', root), live = $('#demo-live', root);
  let tab = 'painel', filter = 'Todos', query = '', draft = null, opener = null;
  const say = msg => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 30); toast(msg); };
  const toastEl = $('.demo-toast', root);
  document.body.append(toastEl); // fixo na janela, visível de qualquer ponto do exemplo
  let tt;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600); }

  // ---------- gráficos (SVG, sem estilo inline) ----------
  const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'], SERIES = [72, 84, 96, 91, 118, 148], REV = [61, 70, 79, 77, 99, 128];
  function area(vals, max, cls) {
    const W = 1000, H = 170, x = i => 16 + i * (W - 32) / (vals.length - 1), y = v => H - 12 - v / max * (H - 28);
    const d = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    return `<path class="a-${cls}" d="${d}L${x(vals.length - 1)} ${H - 12}L${x(0)} ${H - 12}Z"/><path class="l-${cls}" d="${d}"/>${vals.map((v, i) => `<circle class="p-${cls}" cx="${x(i)}" cy="${y(v)}" r="3.5"><title>${MONTHS[i]}: ${v}</title></circle>`).join('')}`;
  }
  const pending = () => S.orders.filter(o => o.stage === 'Novo').length;
  const open_ = () => S.orders.filter(o => o.stage !== 'Entregue').reduce((s, o) => s + total(o), 0);

  // ---------- módulos ----------
  const views = {
    painel() {
      const byStage = STAGES.map(s => [s, S.orders.filter(o => o.stage === s).length]);
      const maxS = Math.max(...byStage.map(b => b[1]), 1) + 1;
      const rev = S.orders.reduce((s, o) => s + total(o), 0);
      const top = [...CLIENTS].map(c => [c, S.orders.filter(o => o.client === c).reduce((s, o) => s + total(o), 0)]).sort((a, b) => b[1] - a[1]).slice(0, 4);
      const alerts = [];
      const count = 148 + S.orders.length - 12, money = 128000 + rev;
      const vs = (now, may) => `${now >= may ? '+' : '−'}${Math.abs(Math.round((now / may - 1) * 100))}% vs. maio`;
      if (pending()) alerts.push(['warn', pending() === 1 ? '1 pedido novo aguardando separação' : `${pending()} pedidos novos aguardando separação`, 'pedidos']);
      const bad = S.docs.filter(d => Object.values(d.checks).includes(0)).length;
      if (bad && !S.docsSent) alerts.push(['warn', bad === 1 ? '1 nota com pendência antes do envio' : `${bad} notas com pendência antes do envio`, 'conferencia']);
      return `<div class="m-head"><div><h3>Visão geral da operação</h3><p>Junho · dados fictícios que se atualizam conforme você usa as outras telas</p></div></div>
      <div class="kpis6">${[['Pedidos no mês', count, vs(count, SERIES[4]), 'up'], ['Faturamento', brl(money), vs(money, REV[4] * 1000), 'up'], ['Média por pedido', brl(Math.round(money / count)), vs(money / count, REV[4] * 1000 / SERIES[4]), 'up'], ['Em aberto', brl(open_()), `${S.orders.filter(o => o.stage !== 'Entregue').length} pedidos`, 'flat'], ['Aguardando separação', pending(), pending() ? 'Atenção' : 'Em dia', pending() ? 'warn' : 'up'], ['Tempo médio de separação', '3h10', '−40 min vs. maio', 'up']].map(([l, v, d, k]) => `<div class="kpi"><small>${l}</small><strong>${v}</strong><span class="d-${k}">${d}</span></div>`).join('')}</div>
      <div class="dgrid"><div class="box wide"><div class="box-h"><b>Pedidos e faturamento por mês</b><span class="legend"><i class="lg1"></i>Pedidos <i class="lg2"></i>Faturamento (mil R$)</span></div>
        <svg class="chart2" viewBox="0 0 1000 170" role="img" aria-label="Gráfico fictício: pedidos subiram de 72 em janeiro para ${count} em junho; faturamento de 61 mil para ${Math.round(money / 1000)} mil reais">${[45, 90, 135].map(y => `<path class="gl" d="M16 ${y}H984"/>`).join('')}${area([...REV.slice(0, 5), Math.round(money / 1000)], 160, 'b')}${area([...SERIES.slice(0, 5), count], 160, 'a')}</svg><p class="months" aria-hidden="true">${MONTHS.map(m => `<span>${m}</span>`).join('')}</p><p class="months">Maio: ${SERIES[4]} pedidos · R$ ${REV[4]} mil<b>Junho: ${count} pedidos · R$ ${Math.round(money / 1000)} mil</b></p></div>
        <div class="box"><div class="box-h"><b>Pedidos por etapa</b></div><ul class="bars">${byStage.map(([s, n]) => `<li><span>${s}</span><progress max="${maxS}" value="${n}" aria-label="${s}: ${n}"></progress><em>${n}</em></li>`).join('')}</ul></div>
        <div class="box"><div class="box-h"><b>Maiores clientes</b></div><ul class="bars">${top.map(([c, v]) => `<li><span>${esc(c)}</span><progress max="${top[0][1] || 1}" value="${v}" aria-label="${esc(c)}"></progress><em>${brl(v)}</em></li>`).join('')}</ul></div>
        <div class="box wide"><div class="box-h"><b>Precisa de atenção agora</b></div><ul class="alerts">${alerts.map(([k, t, go]) => `<li class="al-${k}">${ic(I.warn)}<span>${t}</span><button type="button" class="link" data-go="${go}">Abrir ${ic(I.go)}</button></li>`).join('')}</ul></div></div>`;
    },
    pedidos() {
      const list = S.orders.filter(o => (filter === 'Todos' || o.stage === filter) && (!query || fold(o.client + o.n).includes(fold(query))));
      return `<div class="m-head"><div><h3>Pedidos</h3><p>Cada pedido entra uma vez e acompanha a etapa até a entrega</p></div><button type="button" class="dbtn primary" data-new>${ic(I.plus)} Novo pedido</button></div>
      <div class="toolbar"><label class="search">${ic(I.search)}<span class="sr">Buscar pedido ou cliente</span><input type="search" placeholder="Buscar pedido ou cliente" value="${esc(query)}" data-q></label>
      <div class="chips" role="group" aria-label="Filtrar por etapa">${['Todos', ...STAGES].map(s => `<button type="button" aria-pressed="${s === filter}" data-f="${s}">${s}${s === 'Todos' ? '' : ` <b>${S.orders.filter(o => o.stage === s).length}</b>`}</button>`).join('')}</div></div>
      <div class="tablewrap"><table class="dt"><caption class="sr">Lista de pedidos de exemplo</caption><thead><tr><th scope="col">Pedido</th><th scope="col">Cliente</th><th scope="col" class="hm">Itens</th><th scope="col">Valor</th><th scope="col" class="hm">Pgto.</th><th scope="col">Etapa</th><th scope="col"><span class="sr">Ação</span></th></tr></thead><tbody>${list.length ? list.map(o => `<tr><td><button type="button" class="link" data-open="${o.n}">#${o.n}</button></td><td>${esc(o.client)}</td><td class="hm">${o.items.length}</td><td>${brl(total(o))}</td><td class="hm">${o.pay}</td><td><span class="status ${STAGE_CLASS[o.stage]}">${o.stage}</span></td><td>${o.stage !== 'Entregue' ? `<button type="button" class="dbtn sm" data-adv="${o.n}" aria-label="Avançar pedido ${o.n} para ${STAGES[STAGES.indexOf(o.stage) + 1]}">Avançar ${ic(I.go)}</button>` : ''}</td></tr>`).join('') : `<tr><td colspan="7" class="none">Nenhum pedido com esses filtros.</td></tr>`}</tbody></table></div>`;
    },
    novo() {
      const d = draft;
      return `<div class="m-head"><div><h3>Novo pedido</h3><p>Cole a mensagem do cliente e o sistema monta os itens. Sem digitar de novo.</p></div><button type="button" class="dbtn" data-go="pedidos">${ic(I.left)} Voltar</button></div>
      <div class="composer"><div><label for="wa">Mensagem do cliente (WhatsApp)</label><textarea id="wa" rows="5" data-wa>${esc(d.text)}</textarea><div class="row"><button type="button" class="dbtn" data-parse>${ic(I.bolt)} Interpretar mensagem</button><button type="button" class="link" data-sample>Usar outro exemplo</button></div>
        ${d.miss.length ? `<p class="warnline">${ic(I.warn)} Não reconheci: ${d.miss.map(esc).join('; ')}. Confira ou adicione abaixo.</p>` : ''}</div>
      <div><label for="cl">Cliente</label><select id="cl" data-cl>${CLIENTS.map(c => `<option ${c === d.client ? 'selected' : ''}>${c}</option>`).join('')}</select><label for="pg">Pagamento</label><select id="pg" data-pg><option ${d.pay === 'Pix' ? 'selected' : ''}>Pix</option><option ${d.pay === 'Boleto' ? 'selected' : ''}>Boleto</option></select></div></div>
      <table class="dt compact"><caption class="sr">Itens do pedido</caption><thead><tr><th scope="col">Produto</th><th scope="col">Qtd.</th><th scope="col">Unit.</th><th scope="col">Subtotal</th></tr></thead><tbody>${d.items.length ? d.items.map((it, i) => `<tr><td>${it.name}</td><td><span class="stepper"><button type="button" data-q="${i}:-1" aria-label="Diminuir ${it.name}">−</button><b>${it.q}</b><button type="button" data-q="${i}:1" aria-label="Aumentar ${it.name}">+</button></span></td><td>${brl(it.price)}</td><td>${brl(it.price * it.q)}</td></tr>`).join('') : `<tr><td colspan="4" class="none">Nenhum item ainda. Interprete a mensagem ou adicione um produto.</td></tr>`}</tbody></table>
      <div class="row between"><label class="inl" for="add">Adicionar produto <select id="add" data-add><option value="">Escolher…</option>${CATALOG.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label><div class="sum"><span>Total</span><strong>${brl(d.items.reduce((s, i) => s + i.price * i.q, 0))}</strong></div></div>
      <div class="row end"><button type="button" class="dbtn primary" data-save ${d.items.length ? '' : 'disabled'}>Lançar pedido ${ic(I.ok)}</button></div>`;
    },
    crm() {
      const cols = ['Novo contato', 'Em conversa', 'Proposta enviada', 'Fechado'];
      const pipe = S.leads.filter(l => l.stage < 3).reduce((s, l) => s + l.value, 0), won = S.leads.filter(l => l.stage === 3).length;
      return `<div class="m-head"><div><h3>Vendas em andamento</h3><p>Do primeiro contato ao fechamento, com a próxima ação sempre visível</p></div></div>
      <div class="kpis6 k3">${[['Em negociação', brl(pipe), `${S.leads.filter(l => l.stage < 3).length} oportunidades`], ['Fechados no mês', won, 'meta: 3'], ['Viraram clientes', Math.round(won / S.leads.length * 100) + '%', 'contato → cliente']].map(([l, v, d]) => `<div class="kpi"><small>${l}</small><strong>${v}</strong><span>${d}</span></div>`).join('')}</div>
      <div class="kanban">${cols.map((c, ci) => `<section aria-label="${c}"><h4>${c} <b>${S.leads.filter(l => l.stage === ci).length}</b></h4>${S.leads.filter(l => l.stage === ci).map(l => `<article class="lead"><button type="button" class="lead-t" data-lead="${l.id}">${esc(l.co)}</button><p>${esc(l.who)} · <span class="src">${l.src}</span></p><strong>${brl(l.value)}</strong><p class="next">${ic(I.chat)} ${l.next}</p><div class="mv">${ci > 0 ? `<button type="button" data-mv="${l.id}:-1" aria-label="Mover ${esc(l.co)} para ${cols[ci - 1]}">${ic(I.left)}</button>` : '<span></span>'}${ci < 3 ? `<button type="button" data-mv="${l.id}:1" aria-label="Mover ${esc(l.co)} para ${cols[ci + 1]}">${ic(I.right)}</button>` : ''}</div></article>`).join('')}</section>`).join('')}</div>
      <div class="box"><div class="box-h"><b>Tarefas de hoje</b></div><ul class="tasks">${S.tasks.map(([t, done], i) => `<li><label><input type="checkbox" data-task="${i}" ${done ? 'checked' : ''}> <span class="${done ? 'done' : ''}">${t}</span></label></li>`).join('')}</ul></div>`;
    },
    conferencia() {
      const bad = S.docs.filter(d => Object.values(d.checks).includes(0)), ready = S.docs.length - bad.length;
      return `<div class="m-head"><div><h3>Notas antes de enviar</h3><p>O sistema confere cada nota e mostra só as que têm problema, antes de chegarem ao cliente</p></div></div>
      <div class="box"><div class="box-h"><b>Notas de junho · ${ready} de ${S.docs.length} prontas</b><span class="status ${bad.length ? 'warn' : 'ok'}">${bad.length ? bad.length + ' com pendência' : 'Tudo certo'}</span></div><progress class="big" max="${S.docs.length}" value="${ready}" aria-label="${ready} de ${S.docs.length} notas prontas"></progress></div>
      <div class="tablewrap"><table class="dt"><caption class="sr">Notas para envio</caption><thead><tr><th scope="col">Nota</th><th scope="col">Cliente</th><th scope="col">Valor</th>${['Cliente', 'Valor', 'Impostos', 'Duplicidade'].map(c => `<th scope="col" class="hm">${c}</th>`).join('')}<th scope="col"><span class="sr">Ação</span></th></tr></thead><tbody>${S.docs.map(d => { const fail = Object.values(d.checks).includes(0); return `<tr class="${fail ? 'fail' : ''}"><td>${d.id}</td><td>${esc(d.client)}${fail ? `<small class="why">${d.note}</small>` : ''}</td><td>${brl(d.value)}</td>${Object.entries(d.checks).map(([k, v]) => `<td class="hm"><span class="chk ${v ? 'y' : 'n'}" role="img" aria-label="${k}: ${v ? 'ok' : 'pendente'}">${ic(v ? I.ok : I.x)}</span></td>`).join('')}<td>${fail ? `<button type="button" class="dbtn sm" data-fix="${d.id}">Corrigir</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
      <div class="row end"><button type="button" class="dbtn primary" data-send ${bad.length || S.docsSent ? 'disabled' : ''}>${S.docsSent ? 'Notas enviadas' : 'Enviar notas'} ${ic(I.ok)}</button></div>`;
    },
    portal() {
      const mine = S.orders.filter(o => o.client === 'Mercado Exemplo');
      return `<div class="m-head"><div><h3>Portal do cliente</h3><p>O que o seu cliente vê: pedidos, segunda via e contato, sem ligar para perguntar</p></div></div>
      <div class="phonewrap"><div class="phone" role="group" aria-label="Exemplo de portal no celular"><div class="phone-top"><small>Distribuidora Exemplo</small><b>Olá, Mercado Exemplo</b></div>
        <h4>Seus pedidos</h4>${mine.map(o => `<div class="pcard"><div class="row between"><b>#${o.n}</b><span class="status ${STAGE_CLASS[o.stage]}">${o.stage}</span></div><ol class="dots" aria-label="Etapa: ${o.stage}">${STAGES.map((s, i) => `<li class="${i <= STAGES.indexOf(o.stage) ? 'on' : ''}"><span class="sr">${s}</span></li>`).join('')}</ol><div class="row between"><small>${o.date}</small><b>${brl(total(o))}</b></div></div>`).join('')}
        <h4>Financeiro</h4><div class="pcard"><div class="row between"><span>Boleto do pedido #1050 vence 20/06</span><b>${brl(total(S.orders.find(o => o.n === 1050)))}</b></div><button type="button" class="dbtn sm full" data-toast="Exemplo: aqui abriria a segunda via do boleto">Segunda via do boleto</button></div>
        <button type="button" class="dbtn primary full" data-toast="Exemplo: aqui abriria a conversa no WhatsApp">${ic(I.chat)} Falar com a distribuidora</button></div>
      <ul class="why-list"><li><b>Menos ligações.</b> O cliente consulta sozinho o status e o boleto.</li><li><b>Mesmo dado.</b> Quando a equipe avança o pedido, o portal já mostra.</li><li><b>Ajustável.</b> Cores, textos e campos seguem o seu negócio.</li></ul></div>`;
    },
  };
  const TABS = [['painel', 'Visão do dono'], ['pedidos', 'Pedidos'], ['crm', 'Vendas'], ['conferencia', 'Notas'], ['portal', 'Área do cliente']];
  const base = id => id === 'novo' ? 'pedidos' : id;

  function paint(focusSel) {
    $$('[role=tab]', root).forEach(t => { const on = t.dataset.tab === base(tab); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    view.setAttribute('aria-labelledby', 'tab-' + base(tab));
    view.innerHTML = views[tab]();
    if (focusSel) { const el = $(focusSel, view); (el && !el.disabled ? el : view).focus(); }
    const pend = $('[data-badge="pedidos"]', root); if (pend) pend.textContent = pending() || '';
  }
  const go = (id, focus) => { const panel = $('.drawer', root); panel.hidden = true; panel.classList.remove('on'); tab = id; if (id === 'novo' && !draft) draft = blank(); paint(focus); };
  const SAMPLES = ['Boa tarde! Preciso de 6 fardos de refri, 3 cx de cerveja e 10 de água para amanhã', 'Oi, manda 2 caixas de suco e 4 energético, por favor', '12 água, 5 refrigerante e 2 caixas de cerveja'];
  let sampleI = 0;
  const blank = () => ({ text: SAMPLES[0], items: [], miss: [], client: CLIENTS[5], pay: 'Pix' });

  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const WORDS = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50 };
  const UNITS = /^(de|do|da|x|fardos?|cx|caixas?|un|unidades?|latas?|pacotes?|garrafas?)$/;
  // Procura pares quantidade + produto; o que sobrar é avisado, nunca descartado em silêncio.
  function parse(text) {
    const items = [], miss = [];
    const clean = plain(text)
      .replace(/(\d)\.(?=\d{3}\b)/g, '$1') // 1.000 → 1000
      .replace(/\b\d+(?:[.,]\d+)?\s*(?:l|ml|litros?)\b/g, ' ') // volume não é quantidade
      .replace(new RegExp(`\\b(${Object.keys(WORDS).join('|')})\\b`, 'g'), w => WORDS[w])
      .replace(/\b([2-5]0) e ([1-9])\b/g, (_, tens, one) => +tens + +one);
    const tokens = (clean.match(/\d+|[a-z]+|[,;+\n.!?]/g) || []).map(t => {
      if (/^\d+$/.test(t)) return { t, n: +t };
      if (/^([,;+\n.!?]|e|mais|tambem)$/.test(t)) return { t, stop: true };
      return { t, prod: CATALOG.find(c => c.keys.some(k => t === plain(k) || t === plain(k) + 's')) };
    });
    const pair = (from, step) => {
      for (let i = from + step; tokens[i]; i += step) {
        const x = tokens[i];
        if (x.n !== undefined) return x.used ? null : x;
        if (!UNITS.test(x.t)) return null;
      }
      return null;
    };
    const products = tokens.map((x, i) => [x, i]).filter(([x]) => x.prod);
    for (const step of [-1, 1]) products.forEach(([x, i]) => {
      if (x.used) return;
      const number = pair(i, step);
      if (!number || !number.n) return;
      number.used = x.used = true;
      const found = items.find(it => it.id === x.prod.id);
      found ? found.q += number.n : items.push({ ...x.prod, q: number.n });
    });
    tokens.forEach((x, i) => {
      if (x.used) return;
      if (x.prod) miss.push(`${x.t} (sem quantidade)`);
      if (x.n !== undefined) {
        const words = [x.t];
        for (let j = i + 1; tokens[j] && words.length < 4 && !tokens[j].stop && tokens[j].n === undefined && !tokens[j].used; j++) words.push(tokens[j].t);
        miss.push(words.join(' '));
      }
    });
    if (!items.length && !miss.length) miss.push(text.trim() || 'mensagem vazia');
    return { items, miss };
  }

  // ---------- gaveta de detalhe ----------
  const drawer = $('.drawer', root);
  function openDrawer(html, from) { opener = from; $('.drawer-body', drawer).innerHTML = html; drawer.hidden = false; drawer.classList.add('on'); $('.drawer-x', drawer).focus(); }
  function closeDrawer() { drawer.hidden = true; drawer.classList.remove('on'); opener?.focus(); }
  $('.drawer-x', drawer).addEventListener('click', closeDrawer);
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !drawer.hidden) { e.stopPropagation(); closeDrawer(); }
    if (e.key === 'Tab' && !drawer.hidden) { const f = $$('button, [href], input, select, textarea', drawer).filter(x => !x.disabled); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  const orderHTML = o => `<p class="eyebrow">Pedido #${o.n}</p><h3>${esc(o.client)}</h3><p class="muted">${o.date} · ${o.pay} · <span class="status ${STAGE_CLASS[o.stage]}">${o.stage}</span></p><table class="dt compact"><caption class="sr">Itens</caption><tbody>${o.items.map(i => `<tr><td>${i.name}</td><td>${i.q}×</td><td>${brl(i.price * i.q)}</td></tr>`).join('')}<tr class="tot"><td colspan="2">Total</td><td>${brl(total(o))}</td></tr></tbody></table><h4>Histórico</h4><ol class="timeline">${o.log.map(([d, t]) => `<li><b>${d}</b> ${t}</li>`).join('')}</ol>`;
  const leadHTML = l => `<p class="eyebrow">${l.src}</p><h3>${esc(l.co)}</h3><p class="muted">Contato: ${esc(l.who)} · Potencial ${brl(l.value)}</p><p class="next">${ic(I.chat)} Próxima ação: ${l.next}</p><h4>Histórico</h4><ol class="timeline">${l.log.map(([d, t]) => `<li><b>${d}</b> ${t}</li>`).join('')}</ol><button type="button" class="dbtn primary" data-logc="${l.id}">Registrar contato de hoje</button>`;

  // ---------- eventos ----------
  const tabsEl = $('[role=tablist]', root);
  tabsEl.addEventListener('click', e => { const t = e.target.closest('[role=tab]'); if (t) go(t.dataset.tab); });
  tabsEl.addEventListener('keydown', e => {
    const ts = $$('[role=tab]', tabsEl), i = ts.indexOf(document.activeElement); if (i < 0) return;
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ts.length - 1 }[e.key]; if (n === undefined) return;
    e.preventDefault(); const t = ts[(n + ts.length) % ts.length]; t.focus(); go(t.dataset.tab);
  });
  view.addEventListener('input', e => {
    if (e.target.matches('[data-q]')) { query = e.target.value; const pos = e.target.selectionStart; paint('[data-q]'); $('[data-q]', view).setSelectionRange(pos, pos); }
    if (e.target.matches('[data-wa]')) draft.text = e.target.value;
  });
  view.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-cl]')) draft.client = t.value;
    if (t.matches('[data-pg]')) draft.pay = t.value;
    if (t.matches('[data-add]') && t.value) { const p = CATALOG.find(c => c.id === t.value), ex = draft.items.find(i => i.id === p.id); ex ? ex.q++ : draft.items.push({ ...p, q: 1 }); paint('[data-add]'); }
    if (t.matches('[data-task]')) { S.tasks[+t.dataset.task][1] = t.checked; paint(); $(`[data-task="${t.dataset.task}"]`, view).focus(); }
  });
  view.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.go) go(d.go);
    else if (d.f) { filter = d.f; paint(`[data-f="${d.f}"]`); }
    else if ('new' in d) { draft = blank(); go('novo', '[data-parse]'); }
    else if (d.open) openDrawer(orderHTML(S.orders.find(o => o.n == d.open)), b);
    else if (d.adv) { const o = S.orders.find(x => x.n == d.adv); o.stage = STAGES[STAGES.indexOf(o.stage) + 1]; o.log.push(['15/06', { Separando: 'Separação iniciada', Faturado: 'Faturado', Entregue: 'Entregue e conferido' }[o.stage]]); say(`Pedido #${o.n} avançou para ${o.stage}.`); paint(`[data-adv="${o.n}"]`) ; if (!$(`[data-adv="${o.n}"]`, view)) $('[data-new]', view)?.focus(); }
    else if ('parse' in d) { const r = parse(draft.text); draft.items = r.items; draft.miss = r.miss; paint('[data-save]'); say(r.items.length === 1 ? '1 item reconhecido.' : `${r.items.length} itens reconhecidos.`); }
    else if ('sample' in d) { sampleI = (sampleI + 1) % SAMPLES.length; draft.text = SAMPLES[sampleI]; draft.items = []; draft.miss = []; paint('[data-parse]'); }
    else if (d.q && !b.dataset.f) { const [i, k] = d.q.split(':').map(Number); const it = draft.items[i]; it.q += k; if (it.q < 1) draft.items.splice(i, 1); paint(`[data-q="${d.q}"]`); }
    else if ('save' in d) { const n = Math.max(...S.orders.map(o => o.n)) + 1; S.orders.unshift({ n, client: draft.client, stage: 'Novo', items: draft.items.map(i => ({ ...i })), pay: draft.pay, date: '15/06', log: [['15/06', 'Pedido lançado a partir do WhatsApp']] }); draft = null; filter = 'Todos'; query = ''; say(`Pedido #${n} lançado.`); go('pedidos', `[data-open="${n}"]`); }
    else if (d.lead) openDrawer(leadHTML(S.leads.find(l => l.id == d.lead)), b);
    else if (d.mv) { const [id, k] = d.mv.split(':').map(Number); const l = S.leads.find(x => x.id === id); l.stage += k; l.log.push(['15/06', ['Novo contato', 'Em conversa', 'Proposta enviada', 'Fechado'][l.stage]]); say(`${l.co} movido para ${['Novo contato', 'Em conversa', 'Proposta enviada', 'Fechado'][l.stage]}.`); paint(`[data-mv="${id}:${k}"]`); if (!$(`[data-mv="${id}:${k}"]`, view)) $(`[data-lead="${id}"]`, view)?.focus(); }
    else if (d.fix) { const x = S.docs.find(z => z.id === d.fix); Object.keys(x.checks).forEach(k => { x.checks[k] = 1; }); say(`Nota ${x.id} corrigida.`); paint('[data-fix], [data-send]'); }
    else if ('send' in d) { S.docsSent = true; say('Notas enviadas.'); paint('[data-send]'); }
    else if (d.toast) toast(d.toast);
  });
  drawer.addEventListener('click', e => {
    const b = e.target.closest('[data-logc]'); if (!b) return;
    const l = S.leads.find(x => x.id == b.dataset.logc); l.log.push(['15/06', 'Contato registrado']); $('.drawer-body', drawer).innerHTML = leadHTML(l); $('[data-logc]', drawer).focus(); say('Contato registrado.');
  });

  $('[role=tablist]', root).innerHTML = TABS.map(([id, label]) => `<button type="button" role="tab" id="tab-${id}" data-tab="${id}" aria-controls="demo-view" aria-selected="false" tabindex="-1">${label}${id === 'pedidos' ? '<b class="badge" data-badge="pedidos"></b>' : ''}</button>`).join('');
  paint();
}
