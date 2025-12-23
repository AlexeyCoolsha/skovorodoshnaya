let cart = [];

document.querySelectorAll('.add-to-cart').forEach((btn) => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    const price = parseInt(btn.dataset.price);
    cart.push({ name, price });
    document.getElementById('cart-count').textContent = cart.length;
  });
});

window.addEventListener('scroll', () => {
  const layers = document.querySelectorAll('.layer');
  const scrollTop = window.pageYOffset;

  layers.forEach((layer) => {
    const speed = layer.getAttribute('data-speed');
    const yPos = scrollTop * speed;

    layer.style.transform = `translateY(${yPos}px)`;
  });
});
