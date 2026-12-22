import { forceSimulation, forceLink, forceManyBody, forceX, forceY, forceCollide } from 'd3-force';

// Grafo da operação, no estilo "mapa mental": cada área com seus itens, tudo ligado.
const areas = {
  Vendas: ['WhatsApp', 'Pedidos', 'Clientes'],
  Estoque: ['Produtos', 'Entregas'],
  Financeiro: ['Cobrança', 'Caixa'],
  Gestão: ['Painel', 'Prazos'],
  Sistemas: ['Planilhas', 'ERP']
};
const colors = { Vendas: '#c9c9d1', Estoque: '#c9c9d1', Financeiro: '#c9c9d1', Gestão: '#c9c9d1', Sistemas: '#c9c9d1' };
const bridges = [['WhatsApp', 'Pedidos'], ['Pedidos', 'Cobrança'], ['Pedidos', 'Produtos'], ['Painel', 'Caixa'], ['ERP', 'Produtos'], ['Planilhas', 'Prazos']];

// Pontos apagados que se espalham atrás do texto (posições em fração da área).
const random = seed => { const v = Math.sin(seed * 12.9898) * 43758.5453; return v - Math.floor(v); };
const ghosts = Array.from({ length: 34 }, (_, i) => ({ x: random(i + 1) * .66, y: .08 + random(i + 71) * .86, r: 1.4 + (i % 4) * .5, phase: i }));
const ghostLinks = ghosts.flatMap((a, i) => ghosts.slice(i + 1).filter(b => Math.hypot(a.x - b.x, (a.y - b.y) * .6) < .13).map(b => [a, b]));

export function startMind(figure, reduced) {
  const canvas = figure.querySelector('canvas');
  const context = canvas.getContext('2d');
  const nodes = [{ id: 'Sua operação', radius: 13, color: '#8b5cf6', label: 2, fx: 0, fy: 0 }];
  const links = [];
  for (const [area, items] of Object.entries(areas)) {
    const color = colors[area];
    nodes.push({ id: area, radius: 9, color, label: 2 });
    links.push({ source: 'Sua operação', target: area, distance: 120 });
    items.forEach((item, i) => {
      nodes.push({ id: item, radius: 5, color, label: 1 });
      links.push({ source: area, target: item, distance: 74 });
      if (i === 0) {
        nodes.push({ id: `${item}-0`, radius: 2.2, color, label: 0 });
        links.push({ source: item, target: `${item}-0`, distance: 34 });
      }
    });
  }
  for (const [source, target] of bridges) links.push({ source, target, distance: 110, bridge: true });

  const simulation = forceSimulation(nodes)
    .force('link', forceLink(links).id(d => d.id).distance(d => d.distance).strength(d => d.bridge ? .04 : .5))
    .force('charge', forceManyBody().strength(d => d.label ? -340 : -40))
    .force('collide', forceCollide(d => d.radius + (d.fx === 0 ? 56 : d.label === 2 ? 36 : d.label ? 24 : 4)).iterations(2))
    .force('x', forceX(0).strength(.055))
    .force('y', forceY(0).strength(.055))
    .stop();
  simulation.tick(260);

  const near = new Map(nodes.map(n => [n, new Set([n])]));
  for (const link of links) { near.get(link.source).add(link.target); near.get(link.target).add(link.source); }

  let width = 0, height = 0, view = { x: 0, y: 0, sx: 1, sy: 1 }, wide = true, hover = null, held = null, visible = true, frame = 0;

  const drift = (seed, time) => reduced ? [0, 0] : [Math.sin(time / 2400 + seed) * 3, Math.cos(time / 2900 + seed * 1.7) * 3];
  const at = (n, time) => { const [dx, dy] = drift(n.index, time); return [view.x + n.x * view.sx + dx, view.y + n.y * view.sy + dy]; };
  // Quanto mais perto do texto (à esquerda), mais apagado.
  const fade = x => wide ? Math.min(1, Math.max(.1, (x / width - .22) / .34)) : 1;

  function draw(time) {
    context.clearRect(0, 0, width, height);
    const focus = held || hover;

    if (wide) {
      context.lineWidth = 1;
      const place = g => { const [dx, dy] = drift(g.phase, time); return [g.x * width + dx * 2, g.y * height + dy * 2]; };
      context.strokeStyle = '#ffffff0f';
      for (const [a, b] of ghostLinks) { context.beginPath(); context.moveTo(...place(a)); context.lineTo(...place(b)); context.stroke(); }
      context.fillStyle = '#ffffff2e';
      for (const g of ghosts) { context.beginPath(); context.arc(...place(g), g.r, 0, 2 * Math.PI); context.fill(); }
    }

    links.forEach((link, i) => {
      const [ax, ay] = at(link.source, time), [bx, by] = at(link.target, time);
      const lit = focus && (link.source === focus || link.target === focus);
      context.globalAlpha = (focus && !lit ? .12 : 1) * fade((ax + bx) / 2);
      context.strokeStyle = lit ? '#a78bfa' : link.bridge ? '#ffffff1c' : '#ffffff29';
      context.lineWidth = lit ? 1.6 : 1;
      context.beginPath(); context.moveTo(ax, ay); context.lineTo(bx, by); context.stroke();
      if (!reduced && link.bridge && !focus) {
        const t = (time / 3200 + i * .173) % 1;
        context.fillStyle = '#a78bfa';
        context.beginPath(); context.arc(ax + (bx - ax) * t, ay + (by - ay) * t, 1.9, 0, 2 * Math.PI); context.fill();
      }
    });

    context.textAlign = 'center';
    context.textBaseline = 'top';
    for (const node of nodes) {
      const [x, y] = at(node, time);
      const lit = !focus || near.get(focus).has(node);
      const radius = node.radius * (wide ? 1.15 : .9) * (node === focus ? 1.35 : 1);
      context.globalAlpha = (lit ? 1 : .16) * fade(x);
      context.shadowColor = node.color;
      context.shadowBlur = node === focus || node === nodes[0] ? 18 : 0;
      context.fillStyle = node === focus ? '#a78bfa' : node.color;
      context.beginPath(); context.arc(x, y, radius, 0, 2 * Math.PI); context.fill();
      context.shadowBlur = 0;
      // Só as áreas ficam sempre nomeadas; os itens aparecem ao explorar.
      if (!node.label || (node.label === 1 && !(focus && near.get(focus).has(node)))) continue;
      context.font = `${node.label === 2 ? 650 : 400} ${node.label === 2 ? (wide ? 14 : 12) : 12}px "GM Sans", system-ui, sans-serif`;
      context.fillStyle = node.label === 2 ? '#ffffff' : '#d4d4d8';
      context.lineWidth = 3; context.strokeStyle = '#0a0a0ccc';
      context.strokeText(node.id, x, y + radius + 5);
      context.fillText(node.id, x, y + radius + 5);
    }
    context.globalAlpha = 1;
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    wide = width > 960;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const reachX = Math.max(...nodes.map(n => Math.abs(n.x))), reachY = Math.max(...nodes.map(n => Math.abs(n.y)));
    const halfW = wide ? Math.min(width * .24, 390) : width / 2 - 40;
    const halfH = wide ? Math.min(height * .36, 340) : height / 2 - 40;
    view = { x: wide ? width * .73 : width / 2, y: height * (wide ? .52 : .5), sx: halfW / reachX, sy: halfH / reachY };
    draw(0);
  }

  const point = event => {
    const box = canvas.getBoundingClientRect();
    return [(event.clientX - box.left - view.x) / view.sx, (event.clientY - box.top - view.y) / view.sy];
  };
  const pick = event => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left, y = event.clientY - box.top;
    let found = null, best = 30;
    for (const n of nodes) {
      const distance = n.label ? Math.hypot(view.x + n.x * view.sx - x, view.y + n.y * view.sy - y) : Infinity;
      if (distance < best) { best = distance; found = n; }
    }
    return found;
  };
  const release = () => {
    if (!held) return;
    held.fx = held.fy = held === nodes[0] ? 0 : null;
    held = null;
    simulation.alphaTarget(0);
  };
  canvas.addEventListener('pointerdown', event => {
    held = pick(event);
    if (!held) return;
    canvas.setPointerCapture(event.pointerId);
    held.fx = held.x; held.fy = held.y;
    simulation.alphaTarget(.25).alpha(.4);
  });
  canvas.addEventListener('pointermove', event => {
    if (held) [held.fx, held.fy] = point(event);
    else hover = pick(event);
    canvas.classList.toggle('over', Boolean(held || hover));
    if (reduced) { if (held) simulation.tick(3); draw(0); }
  });
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => { hover = null; if (reduced) draw(0); });

  new ResizeObserver(resize).observe(canvas);
  document.fonts.ready.then(() => draw(0));
  if (reduced) return;

  function loop(time) {
    if (simulation.alpha() > .01 || held) simulation.tick();
    draw(time);
    frame = visible ? requestAnimationFrame(loop) : 0;
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !frame) frame = requestAnimationFrame(loop);
  }).observe(figure);
}
