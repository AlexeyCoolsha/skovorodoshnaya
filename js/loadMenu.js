// Загружаем Excel-файл при старте страницы
let menuUrl = '/assets/data/menu.xls';

fetch(menuUrl)
  .then((response) => response.arrayBuffer())
  .then((data) => {
    const workbook = XLSX.read(data, { type: 'array' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

    renderMenu(jsonData);
  });

function renderMenu(data) {
  const categories = {};
  const popular = [];

  data.forEach((item) => {
    if (item['популярный товар'] === 'да') {
      popular.push(item);
    }

    if (!categories[item['категория']]) {
      categories[item['категория']] = [];
    }
    categories[item['категория']].push(item);
  });

  const menuContainer = document.getElementById('menu');
  menuContainer.innerHTML = '';

  // ---- Популярные блюда ----
  if (popular.length > 0) {
    const popularBlock = document.createElement('div');
    popularBlock.classList.add('container');
    const title = document.createElement('h3');
    title.textContent = 'Популярные блюда';
    popularBlock.appendChild(title);

    const grid = document.createElement('div');
    grid.classList.add('menu__grid');

    popular.forEach((product) => {
      renderCard(product, grid);
    });

    popularBlock.appendChild(grid);
    menuContainer.appendChild(popularBlock);
  }

  // ---- Остальные категории ----
  for (let category in categories) {
    const categoryBlock = document.createElement('div');
    categoryBlock.classList.add('container');

    const title = document.createElement('h3');
    title.textContent = category;
    categoryBlock.appendChild(title);

    const grid = document.createElement('div');
    grid.classList.add('menu__grid');

    categories[category].forEach((product) => {
      renderCard(product, grid);
    });

    categoryBlock.appendChild(grid);
    menuContainer.appendChild(categoryBlock);
  }
}

function renderCard(product, grid) {
  const item = document.createElement('div');
  item.classList.add('menu__item');
  item.id = `product-${product['nameid']}`;

  let notAvailableLabel = '';
  let buttonBlock = '';

  if (product['в наличии'] === 'нет') {
    notAvailableLabel = `<div class="not-available">Нет в наличии</div>`;
  } else {
    buttonBlock = `
      <button 
        class="btn add-to-cart" 
        data-id="${product['nameid']}" 
        data-name="${product['название']}" 
        data-price="${product['цена']}">
        В корзину
      </button>`;
  }

  // Загружаем картинку и проверяем существование
  const imgPath = `/assets/img/dishes/${product['nameid']}.webp`;
  const fallback = '/assets/img/dishes/no-image.webp';

  const img = new Image();
  img.src = imgPath;

  img.onload = () => {
    item.innerHTML = getCardHTML(
      product,
      imgPath,
      notAvailableLabel,
      buttonBlock
    );
    attachCartHandler(item, product);
  };
  img.onerror = () => {
    item.innerHTML = getCardHTML(
      product,
      fallback,
      notAvailableLabel,
      buttonBlock
    );
    attachCartHandler(item, product);
  };

  grid.appendChild(item);
}

function getCardHTML(product, imgSrc, notAvailableLabel, buttonBlock) {
  return `
    <div class="menu__item__photo">
      <img src="${imgSrc}" alt="${product['название']}" />
      ${notAvailableLabel}
    </div>
    <div class="menu__item__inner">
      <h4>${product['название']}</h4>
      <p class="menu__item-description">${product['описание']}</p>
      <div class="menu__item__bottom">
        <p class="price">${product['цена']} руб.</p>
        ${buttonBlock}
      </div>
    </div>
  `;
}

// Навешиваем событие на кнопку "В корзину"
function attachCartHandler(item, product) {
  const btn = item.querySelector('.add-to-cart');
  if (!btn) return; // товара нет в наличии

  btn.addEventListener('click', () => {
    const productData = {
      id: product['nameid'],
      name: product['название'],
      price: parseInt(product['цена']),
    };
    addToCart(productData); // функция из cart.js
  });
}
