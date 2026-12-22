import './demo.css';
import { startDemo } from './demo.js';
import { startMind } from './mind.js';
import { startQuiz } from './quiz.js';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const toggle = $('.menu-toggle');
const menu = $('#menu');
function closeMenu(returnFocus = false) {
  toggle.setAttribute('aria-expanded', 'false');
  menu.classList.remove('open');
  if (returnFocus) toggle.focus();
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
  $('.site-header').classList.toggle('scrolled', open || scrollY > 10);
});
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
});
matchMedia('(min-width: 961px)').addEventListener('change', () => closeMenu());

// Cabeçalho ganha fundo ao rolar; o botão flutuante (mobile) aparece entre o hero e o contato.
const floating = $('.floating-cta');
function onScroll() {
  $('.site-header').classList.toggle('scrolled', scrollY > 10);
  const nearContact = $('#contato').getBoundingClientRect().top < innerHeight;
  const onDemo = ['#teste', '#demo'].some(id => { const box = $(id).getBoundingClientRect(); return box.top < innerHeight && box.bottom > 0; });
  floating.classList.toggle('hidden', scrollY < innerHeight * .7 || nearContact || onDemo);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (!reduced && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    observer.unobserve(entry.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(element => observer.observe(element));

}

const switcher = $('.switcher');
startMind($('.mind'), reduced);
startDemo($('#demo'), reduced);
startQuiz();
$$('[data-show]').forEach(button => button.addEventListener('click', () => {
  switcher.dataset.view = button.dataset.show;
  $$('[data-show]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
}));

// Inclinação 3D e reflexo que seguem o ponteiro (só mouse).
$$('.tilt').forEach(element => {
  element.addEventListener('pointermove', event => {
    if (reduced || event.pointerType !== 'mouse') return;
    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
    const max = element.classList.contains('screen') ? 3 : 7;
    element.style.setProperty('--x', `${x * 100}%`);
    element.style.setProperty('--y', `${y * 100}%`);
    element.style.setProperty('--ry', `${(x - .5) * max}deg`);
    element.style.setProperty('--rx', `${(.5 - y) * max}deg`);
  });
  element.addEventListener('pointerleave', () => {
    element.style.removeProperty('--rx');
    element.style.removeProperty('--ry');
  });
});

const drop = $('.drop-toggle');
const setDrop = open => drop.setAttribute('aria-expanded', String(open));
drop.addEventListener('click', () => setDrop(drop.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => { if (!event.target.closest('.has-drop') || event.target.closest('.drop a')) setDrop(false); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && drop.getAttribute('aria-expanded') === 'true') { setDrop(false); drop.focus(); } });
$('.has-drop').addEventListener('focusout', event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setDrop(false); });


// Briefing: só monta o link do WhatsApp; nada é enviado nem guardado pelo site.
$('#briefing').addEventListener('input', event => {
  if (event.target.name !== 'nome' || !event.target.value.trim()) return;
  document.getElementById('nome-erro').hidden = true;
  event.target.removeAttribute('aria-invalid');
});
$('#briefing').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget, data = Object.fromEntries(new FormData(form));
  const missing = !data.nome.trim();
  document.getElementById('nome-erro').hidden = !missing;
  form.nome.setAttribute('aria-invalid', String(missing));
  if (missing) { form.nome.focus(); return; }
  const text = [`Olá! Vim pelo site da GMTech Lab e quero o Raio-X da minha operação.`, `Nome: ${data.nome.trim()}`, data.empresa.trim() && `Empresa: ${data.empresa.trim()}`, `O que mais trava: ${data.dor}`, data.msg.trim() && `Detalhe: ${data.msg.trim()}`].filter(Boolean).join('\n');
  window.open(`https://wa.me/5567991936652?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});
