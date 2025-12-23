import { config } from './config.js'; // Токены и Chat ID для Telegram API

// ============ Работа с localStorage ============
function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const count = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartCountEl = document.getElementById('cart-count');
  if (cartCountEl) cartCountEl.textContent = count;
}

// ============ Добавление товара ============
function addToCart(product) {
  let cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart(cart);
}

// ============ Удаление товара ============
function removeFromCart(productId) {
  let cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
}

// ============ Изменение количества ============
function updateQuantity(productId, change) {
  let cart = getCart();
  const item = cart.find((p) => p.id === productId);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      cart = cart.filter((p) => p.id !== productId);
    }
  }
  saveCart(cart);
}

// ============ Рендер корзины ============
function renderCartPage() {
  const cartContainer = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');

  if (!cartContainer || !totalEl) return;

  const cart = getCart();
  cartContainer.innerHTML = '';

  if (cart.length === 0) {
    cartContainer.innerHTML =
      '<p class="empty-cart">Товаров пока не добавлено :(</p>';
    totalEl.textContent = '0 руб.';
    updateOrderButtonState();
    return;
  }

  let total = 0;

  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    const div = document.createElement('div');
    div.classList.add('cart-item');
    div.innerHTML = `
      <div class="cart-item-name">${item.name}</div>
      <div class="cart-item_right">
        <div class="cart-item-controls">
          <button class="qty-btn minus" data-id="${item.id}">-</button>
          <span class="qty">${item.quantity}</span>
          <button class="qty-btn plus" data-id="${item.id}">+</button>
        </div>
        <div class="cart-item-price">${itemTotal} руб.</div>
      </div>
    `;

    cartContainer.appendChild(div);
  });

  totalEl.textContent = `${total} руб.`;

  // кнопки + и -
  document.querySelectorAll('.qty-btn.plus').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateQuantity(btn.dataset.id, 1);
      renderCartPage();
    });
  });

  document.querySelectorAll('.qty-btn.minus').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateQuantity(btn.dataset.id, -1);
      renderCartPage();
    });
  });

  updateOrderButtonState();
}

// ============ Обновление кнопки заказа и подсказки ============
function updateOrderButtonState() {
  const cart = getCart();
  const btn = document.querySelector('.cart-button_send');
  let hint = document.getElementById('order-hint');

  if (!btn) return;

  if (!hint) {
    hint = document.createElement('p');
    hint.id = 'order-hint';
    hint.style.color = 'red';
    hint.style.fontSize = '14px';
    hint.style.marginTop = '8px';
    btn.parentNode.insertBefore(hint, btn.nextSibling);
  }

  if (cart.length === 0) {
    btn.disabled = true;
    btn.classList.add('disabled');
    hint.textContent = 'Добавьте товары в корзину, чтобы оформить заказ';
  } else {
    btn.disabled = false;
    btn.classList.remove('disabled');
    hint.textContent = '';
  }
}

// ============ Вспомогательная функция для сообщений над input ============
function showInputError(input, message) {
  let error = input.previousElementSibling;
  if (!error || !error.classList.contains('input-error')) {
    error = document.createElement('div');
    error.classList.add('input-error');
    error.style.color = 'red';
    error.style.fontSize = '13px';
    error.style.marginBottom = '4px';
    input.parentNode.insertBefore(error, input);
  }
  error.textContent = message;
}

function clearInputErrors() {
  document.querySelectorAll('.input-error').forEach((el) => el.remove());
}

// ============ Отправка заказа в Telegram ============
async function sendOrder() {
  clearInputErrors();

  const cart = getCart();
  if (cart.length === 0) {
    alert('Корзина пуста! Добавьте товары, чтобы оформить заказ.');
    return;
  }

  // Данные формы
  const name = document.getElementById('name');
  const phone = document.getElementById('phone');
  const street = document.getElementById('street');
  const building = document.getElementById('building');
  const flat = document.getElementById('flat');
  const corpus = document.getElementById('corpus');
  const entrance = document.getElementById('entrance');
  const floor = document.getElementById('floor');
  const code = document.getElementById('code');
  const comment = document.getElementById('comment');
  const persons = document.getElementById('persons');
  const payment = document.querySelector("input[name='payment']:checked");

  let hasError = false;

  // Проверка обязательных полей
  if (!name.value.trim()) {
    showInputError(name, 'Введите имя');
    hasError = true;
  }
  if (!phone.value.trim()) {
    showInputError(phone, 'Введите телефон');
    hasError = true;
  }
  if (!street.value.trim()) {
    showInputError(street, 'Введите улицу');
    hasError = true;
  }
  if (!building.value.trim()) {
    showInputError(building, 'Введите дом');
    hasError = true;
  }

  if (hasError) return; // не отправляем заказ

  // Собираем заказ
  let cartText = '';
  let total = 0;
  cart.forEach((item) => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    cartText += `${item.name} — ${item.quantity} шт. × ${item.price} руб. = ${itemTotal} руб.\n`;
  });

  const message = `
<b>Новый заказ</b>
👤 Имя: ${name.value}
📞 Телефон: ${phone.value}

📍 Адрес:
Улица: ${street.value}, Дом: ${building.value}, Кв: ${
    flat.value || '-'
  }, Корпус: ${corpus.value || '-'}, Подъезд: ${entrance.value || '-'}, Этаж: ${
    floor.value || '-'
  }, Домофон: ${code.value || '-'}

👥 Количество персон: ${persons.value || '-'}
💳 Оплата: ${payment?.value || '-'}

📝 Комментарий: ${comment.value || '-'}

🛒 Заказ:
${cartText}

💰 Итого: ${total} руб.
`;

  // 🔴 Настройка: Токен и id чатов создаются в ./config.js как экспортируемый объект
  const TOKEN = config.TELEGRAM_TOKEN;
  const CHAT_IDS = config.CHAT_IDS;

  try {
    for (const chatId of CHAT_IDS) {
      await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'HTML',
        }),
      });
    }
    alert('Заказ успешно отправлен!');
    localStorage.removeItem('cart');
    renderCartPage();
  } catch (err) {
    console.error(err);
    alert('Ошибка при отправке заказа.');
  }
}

// ============ Инициализация ============
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();

  document.querySelectorAll('.add-to-cart').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = {
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: parseInt(btn.dataset.price),
      };
      addToCart(product);
      renderCartPage();
    });
  });

  const cartBtn = document.querySelector('.cart-btn');
  if (cartBtn) {
    cartBtn.addEventListener('click', () => {
      window.location.href = '/cart.html';
    });
  }

  renderCartPage();
});
