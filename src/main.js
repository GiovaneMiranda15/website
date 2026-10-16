const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
function closeMenu(returnFocus = false) {
  toggle.setAttribute('aria-expanded', 'false');
  menu.classList.remove('open');
  if (returnFocus) toggle.focus();
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
});
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
});
matchMedia('(min-width: 901px)').addEventListener('change', () => closeMenu());
const slides = [
  ['dashboard.png', 'Visão geral da operação', 'dashboard de vendas'],
  ['orders.png', 'Acompanhamento de pedidos', 'lista de pedidos'],
  ['products.png', 'Organização de produtos', 'cadastro de produtos'],
  ['cashier.png', 'Visão do caixa', 'controle de caixa']
];
let current = 0;
const dots = [...document.querySelectorAll('[data-slide]')];
function showSlide(index) {
  current = (index + slides.length) % slides.length;
  const [file, title, description] = slides[current];
  const image = document.querySelector('#demo-image');
  image.src = `/assets/${file}`;
  image.alt = `Tela ilustrativa de ${description} com dados fictícios`;
  document.querySelector('#demo-caption').textContent = `0${current + 1} / ${title}`;
  dots.forEach((dot, i) => { if (i === current) dot.setAttribute('aria-current', 'true'); else dot.removeAttribute('aria-current'); });
}
document.querySelector('#previous').addEventListener('click', () => showSlide(current - 1));
document.querySelector('#next').addEventListener('click', () => showSlide(current + 1));
dots.forEach(dot => dot.addEventListener('click', () => showSlide(Number(dot.dataset.slide))));
document.querySelector('.carousel-controls').addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault(); showSlide(current + (event.key === 'ArrowRight' ? 1 : -1)); dots[current].focus();
  }
});
