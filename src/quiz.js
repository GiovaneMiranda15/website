// Teste rápido: tudo acontece no navegador, nada é enviado nem guardado.
const TIPS = {
  vendas: ['Vendas', 'orçamento sem retorno é venda que esfria. Vale acompanhar cada um até a resposta.'],
  pedidos: ['Pedidos', 'digitar de novo gasta tempo e abre espaço para erro. Vale registrar uma vez só.'],
  status: ['Atendimento', 'o cliente espera enquanto alguém procura. Vale deixar o andamento visível.'],
  cobranca: ['Financeiro', 'atraso que ninguém vê demora a ser cobrado. Vale ter os vencimentos à vista.'],
  gestao: ['Gestão', 'sem números do mês, a decisão sai no palpite. Vale ter um painel simples.'],
  dono: ['Autonomia', 'se só uma pessoa sabe, a ausência dela trava tudo. Vale registrar o processo.'],
};

export function startQuiz() {
  const $ = id => document.getElementById(id);
  const form = $('quiz'), send = $('quiz-send'), redo = $('quiz-redo');
  let shown = false;
  redo.addEventListener('click', () => { form.reset(); shown = false; form.dispatchEvent(new Event('change')); form.querySelector('input').focus(); });
  form.addEventListener('change', () => {
    const answers = [...new FormData(form)];
    const total = Object.keys(TIPS).length, done = answers.length === total;
    const weak = answers.filter(([, v]) => v !== '0').sort((a, b) => b[1] - a[1]).map(([k]) => TIPS[k]);
    $('quiz-bar').value = answers.length;
    $('quiz-title').textContent = !done ? 'Continue respondendo' : !weak.length ? 'Base bem organizada' : weak.length === 1 ? '1 ponto para melhorar' : `${weak.length} pontos para melhorar`;
    $('quiz-text').textContent = !done ? `${answers.length} de ${total} respondidas.` : weak.length ? 'É por aqui que vale começar a olhar:' : 'O próximo ganho pode estar em detalhes. Vale uma conversa.';
    $('quiz-list').replaceChildren(...(done ? weak : []).map(([area, tip]) => {
      const item = document.createElement('li'), name = document.createElement('b');
      name.textContent = area;
      item.append(name, tip);
      return item;
    }));
    send.hidden = !done;
    redo.hidden = !done;
    const first = done && !shown;
    shown ||= done;
    if (first && matchMedia('(max-width: 860px)').matches) $('quiz-title').scrollIntoView({ block: 'start' });
    const message = `Olá! Fiz o teste no site da GMTech Lab. Pontos para melhorar: ${weak.map(w => w[0]).join(', ') || 'nenhum em destaque'}.`;
    send.href = `https://wa.me/5567991936652?text=${encodeURIComponent(message)}`;
  });
}
