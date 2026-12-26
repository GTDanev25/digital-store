'use strict';
// Смени само тези три стойности
const CONFIG = {
  revolut: '[REVOLUT_PAYMENT_LINK]',
  script: '[APPS_SCRIPT_WEB_APP_URL]',
  email: '[SUPPORT_EMAIL]'
};

const PRODUCTS = [
  {id:'guide', type:'product', price:7, name:'Наръчник: Топ презентация за 30 минути', text:'Структура и дизайн на презентация, стъпка по стъпка.'},
  {id:'teacher', type:'product', price:12, name:'Пакет за учители: Пълен урок за 1 час', text:'Готов урок, който да проведеш в един учебен час.'},
  {id:'course', type:'product', price:24, name:'Мини-курс: HTML & CSS портфолио / CV с AI', text:'Изграждаш своя страница с помощта на AI, дори без опит.'},
  {id:'student', type:'bundle', price:12, name:'Student Starter Pack', text:'Наръчникът за презентации и базови слайдове.'},
  {id:'career', type:'bundle', price:32, name:'Creator / Career Bundle', text:'Мини-курсът, наръчникът и промптове.'}
];

const $ = s => document.querySelector(s);
const modal = $('#modal'), form = $('#form'), status = $('#status');
const isSet = v => !v.startsWith('[');
const codes = {};
let current;

PRODUCTS.forEach(p => {
  const el = document.createElement('article');
  el.className = 'item';
  el.innerHTML = `<div><h3>${p.name}</h3><p>${p.text}</p></div><span class="price">${p.price} €</span><button class="btn" type="button">Купи</button>`;
  el.querySelector('button').onclick = () => openModal(p);
  $(`.list[data-type="${p.type}"]`).append(el);
});

function newCode() {
  const n = crypto.getRandomValues(new Uint16Array(1))[0];
  return 'ORD-' + n.toString(16).toUpperCase().padStart(4, '0');
}

// Кодът се пази за продукта, за да не се смени след плащане
function getCode(id) {
  try {
    const saved = sessionStorage.getItem('code-' + id);
    if (saved) return saved;
  } catch {}
  codes[id] ||= newCode();
  try { sessionStorage.setItem('code-' + id, codes[id]); } catch {}
  return codes[id];
}

function openModal(p) {
  current = p;
  form.reset();
  status.textContent = '';
  $('#copyData').hidden = true;
  $('#send').disabled = false;
  const code = getCode(p.id);
  $('#mTitle').textContent = p.name;
  $('#price').textContent = p.price + ' €';
  $('#code').textContent = code;
  form.elements.product.value = p.name;
  form.elements.code.value = code;
  const pay = $('#pay');
  if (isSet(CONFIG.revolut)) pay.href = CONFIG.revolut;
  else {
    pay.removeAttribute('href');
    status.textContent = 'Плащането още не е настроено. Пиши на поддръжката.';
  }
  modal.showModal();
}

async function copy(text, button) {
  const label = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Копирано';
    setTimeout(() => button.textContent = label, 1800);
  } catch {
    prompt('Копирай ръчно:', text);
  }
}

const orderText = () => {
  const f = form.elements;
  return `Име: ${f.name.value}\nИмейл: ${f.email.value}\nПродукт: ${f.product.value} (${current.price} €)\nКод: ${f.code.value}\nСъгласие с условията: ${f.terms.checked ? 'да' : 'не'}`;
};

function fallback(message) {
  const to = isSet(CONFIG.email) ? CONFIG.email : 'имейла за поддръжка';
  status.textContent = `${message} Копирай данните и ги изпрати на ${to}.`;
  $('#copyData').hidden = false;
}

form.onsubmit = async e => {
  e.preventDefault();
  if (form.elements.website.value) return;
  if (!isSet(CONFIG.script)) return fallback('Формата още не е свързана.');
  $('#send').disabled = true;
  status.textContent = 'Изпращане…';
  const body = new URLSearchParams(new FormData(form));
  body.set('price', current.price);
  try {
    const res = await fetch(CONFIG.script, {method:'POST', body});
    const data = await res.json();
    if (!data.ok) throw new Error('rejected');
    status.textContent = 'Заявката е получена. Ще изпратя файла след проверка на плащането.';
  } catch {
    $('#send').disabled = false;
    fallback('Не получих потвърждение за заявката.');
  }
};

$('.close').onclick = () => modal.close();
$('#termsLink').onclick = () => modal.close();
$('#copyCode').onclick = e => copy($('#code').textContent, e.target);
$('#copyData').onclick = e => copy(orderText(), e.target);
$('#copyMail').onclick = e => copy(CONFIG.email, e.target);
$('#mail').textContent = CONFIG.email;
if (isSet(CONFIG.email)) $('#mail').href = 'mailto:' + CONFIG.email;
