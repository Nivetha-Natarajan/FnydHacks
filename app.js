(() => {
  const PRODUCTS = [
    {
      id: 'tote-bag',
      category: 'Everyday Carry',
      name: 'Tote Bag',
      description: 'Heavyweight 12oz organic cotton tote',
      pricePaise: 79900,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 13H5L6 7z"></path><path d="M9 7V5a3 3 0 0 1 6 0v2"></path></svg>',
    },
    {
      id: 'coffee-mug',
      category: 'Drinkware',
      name: 'Coffee Mug',
      description: '350ml matte stoneware mug',
      pricePaise: 34950,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"></path><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"></path><line x1="6" y1="2" x2="6" y2="4"></line><line x1="10" y1="2" x2="10" y2="4"></line><line x1="14" y1="2" x2="14" y2="4"></line></svg>',
    },
    {
      id: 'desk-lamp',
      category: 'Workspace',
      name: 'Desk Lamp',
      description: 'Warm LED lamp with touch dimmer',
      pricePaise: 149900,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2h6c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"></path></svg>',
    },
    {
      id: 'wireless-charger',
      category: 'Tech',
      name: 'Wireless Charger',
      description: '15W fast Qi charging dock',
      pricePaise: 129900,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"></rect><path d="M13 10l-2 3h3l-2 3"></path></svg>',
    },
    {
      id: 'steel-bottle',
      category: 'Drinkware',
      name: 'Water Bottle',
      description: '750ml double-wall vacuum flask',
      pricePaise: 64900,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2h4"></path><path d="M9 5h6l1 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l1-3z"></path></svg>',
    },
    {
      id: 'notebook',
      category: 'Stationery',
      name: 'Notebook',
      description: '192-page fountain-pen friendly paper',
      pricePaise: 29900,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
    },
  ];

  const inrFormatter = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const state = {
    cart: {}, // { [productId]: quantity }
    orderPlaced: false,
    validationMessage: '',
    confirmation: null,
  };

  const productListEl = document.getElementById('product-list');
  const productCountMetaEl = document.getElementById('product-count-meta');
  const cartListEl = document.getElementById('cart-list');
  const emptyCartEl = document.getElementById('empty-cart-message');
  const cartCountBadgeEl = document.getElementById('cart-count-badge');
  const headerCartSummaryEl = document.getElementById('header-cart-summary');
  const orderTotalEl = document.getElementById('order-total');
  const checkoutFormEl = document.getElementById('checkout-form');
  const customerNameInput = document.getElementById('customer-name');
  const validationErrorEl = document.getElementById('validation-error');
  const placeOrderBtn = document.getElementById('place-order-btn');
  const confirmationEl = document.getElementById('order-confirmation');

  function formatRupees(paise) {
    return `\u20B9${inrFormatter.format(paise / 100)}`;
  }

  function getCartItems() {
    return PRODUCTS.filter((product) => (state.cart[product.id] || 0) > 0).map(
      (product) => {
        const quantity = state.cart[product.id];
        return {
          ...product,
          quantity,
          lineTotalPaise: product.pricePaise * quantity,
        };
      }
    );
  }

  function calculateOrderTotalPaise(items) {
    return items.reduce((sum, item) => sum + item.lineTotalPaise, 0);
  }

  function generateOrderReference() {
    const randomPart = Math.random().toString(36).slice(2, 6).padEnd(4, '0').toUpperCase();
    const timePart = Date.now().toString(36).slice(-4).padStart(4, '0').toUpperCase();
    return `MM-${timePart}${randomPart}`;
  }

  function addItem(productId) {
    if (state.orderPlaced) return;
    state.cart[productId] = (state.cart[productId] || 0) + 1;
    state.validationMessage = '';
    render();
  }

  function updateQuantity(productId, nextQty) {
    if (state.orderPlaced) return;
    if (!Number.isInteger(nextQty) || nextQty <= 0) {
      delete state.cart[productId];
    } else {
      state.cart[productId] = nextQty;
    }
    state.validationMessage = '';
    render();
  }

  function removeItem(productId) {
    if (state.orderPlaced) return;
    delete state.cart[productId];
    state.validationMessage = '';
    render();
  }

  function resetCheckout() {
    state.cart = {};
    state.orderPlaced = false;
    state.validationMessage = '';
    state.confirmation = null;
    customerNameInput.value = '';
    render();
  }

  function renderProducts() {
    productCountMetaEl.textContent = `${PRODUCTS.length} items available`;
    productListEl.innerHTML = '';

    for (const product of PRODUCTS) {
      const li = document.createElement('li');
      li.className = 'product-item';
      li.dataset.testid = `product-${product.id}`;

      const top = document.createElement('div');
      top.className = 'product-top';

      const thumb = document.createElement('div');
      thumb.className = 'product-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      thumb.innerHTML = product.icon;

      const info = document.createElement('div');
      const catEl = document.createElement('span');
      catEl.className = 'product-category';
      catEl.textContent = product.category;

      const nameEl = document.createElement('div');
      nameEl.className = 'item-name';
      nameEl.textContent = product.name;

      const descEl = document.createElement('p');
      descEl.className = 'item-desc';
      descEl.textContent = product.description;

      info.append(catEl, nameEl, descEl);
      top.append(thumb, info);

      const bottom = document.createElement('div');
      bottom.className = 'product-bottom';

      const priceEl = document.createElement('div');
      priceEl.className = 'item-price';
      priceEl.textContent = formatRupees(product.pricePaise);

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'btn btn-primary btn-small';
      addBtn.textContent = 'Add to Cart';
      addBtn.disabled = state.orderPlaced;
      addBtn.dataset.testid = `add-${product.id}`;
      addBtn.addEventListener('click', () => addItem(product.id));

      bottom.append(priceEl, addBtn);
      li.append(top, bottom);
      productListEl.append(li);
    }
  }

  function renderCart() {
    const items = getCartItems();
    const totalPaise = calculateOrderTotalPaise(items);
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const unitLabel = `${totalUnits} ${totalUnits === 1 ? 'item' : 'items'}`;
    const formattedTotal = formatRupees(totalPaise);

    cartCountBadgeEl.textContent = unitLabel;
    headerCartSummaryEl.textContent = `Cart: ${unitLabel} \u2022 ${formattedTotal}`;
    orderTotalEl.textContent = formattedTotal;

    if (items.length === 0) {
      emptyCartEl.hidden = false;
      cartListEl.hidden = true;
      cartListEl.innerHTML = '';
      return;
    }

    emptyCartEl.hidden = true;
    cartListEl.hidden = false;
    cartListEl.innerHTML = '';

    for (const item of items) {
      const li = document.createElement('li');
      li.className = 'cart-item';
      li.dataset.testid = `cart-item-${item.id}`;

      const topRow = document.createElement('div');
      topRow.className = 'cart-item-top';

      const titleWrap = document.createElement('div');
      const nameEl = document.createElement('div');
      nameEl.className = 'item-name';
      nameEl.textContent = item.name;

      const unitEl = document.createElement('div');
      unitEl.className = 'item-unit-price';
      unitEl.textContent = `${formatRupees(item.pricePaise)} each`;
      titleWrap.append(nameEl, unitEl);

      const lineTotalEl = document.createElement('strong');
      lineTotalEl.dataset.testid = `line-total-${item.id}`;
      lineTotalEl.textContent = formatRupees(item.lineTotalPaise);

      topRow.append(titleWrap, lineTotalEl);

      const controlsRow = document.createElement('div');
      controlsRow.className = 'cart-item-controls';

      const qtyGroup = document.createElement('div');
      qtyGroup.className = 'qty-controls';

      const decBtn = document.createElement('button');
      decBtn.type = 'button';
      decBtn.className = 'btn btn-small';
      decBtn.textContent = '-';
      decBtn.setAttribute('aria-label', `Decrease quantity of ${item.name}`);
      decBtn.disabled = state.orderPlaced;
      decBtn.dataset.testid = `decrease-${item.id}`;
      decBtn.addEventListener('click', () => updateQuantity(item.id, item.quantity - 1));

      const qtyInput = document.createElement('input');
      qtyInput.type = 'number';
      qtyInput.min = '1';
      qtyInput.step = '1';
      qtyInput.className = 'qty-input';
      qtyInput.value = String(item.quantity);
      qtyInput.setAttribute('aria-label', `Quantity of ${item.name}`);
      qtyInput.disabled = state.orderPlaced;
      qtyInput.dataset.testid = `qty-input-${item.id}`;
      qtyInput.addEventListener('change', () => {
        const parsed = Number.parseInt(qtyInput.value, 10);
        if (!Number.isInteger(parsed) || parsed < 1) {
          qtyInput.value = String(state.cart[item.id] || 1);
          return;
        }
        updateQuantity(item.id, parsed);
      });

      const incBtn = document.createElement('button');
      incBtn.type = 'button';
      incBtn.className = 'btn btn-small';
      incBtn.textContent = '+';
      incBtn.setAttribute('aria-label', `Increase quantity of ${item.name}`);
      incBtn.disabled = state.orderPlaced;
      incBtn.dataset.testid = `increase-${item.id}`;
      incBtn.addEventListener('click', () => updateQuantity(item.id, item.quantity + 1));

      qtyGroup.append(decBtn, qtyInput, incBtn);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-small btn-danger-outline';
      removeBtn.textContent = 'Remove';
      removeBtn.disabled = state.orderPlaced;
      removeBtn.dataset.testid = `remove-${item.id}`;
      removeBtn.addEventListener('click', () => removeItem(item.id));

      controlsRow.append(qtyGroup, removeBtn);
      li.append(topRow, controlsRow);
      cartListEl.append(li);
    }
  }

  function renderValidationAndForm() {
    if (state.validationMessage) {
      validationErrorEl.textContent = state.validationMessage;
      validationErrorEl.hidden = false;
    } else {
      validationErrorEl.textContent = '';
      validationErrorEl.hidden = true;
    }

    customerNameInput.disabled = state.orderPlaced;
    placeOrderBtn.disabled = state.orderPlaced;
    placeOrderBtn.textContent = state.orderPlaced ? 'Order Placed' : 'Place Order';
  }

  function renderConfirmation() {
    if (!state.confirmation) {
      confirmationEl.hidden = true;
      confirmationEl.innerHTML = '';
      return;
    }

    const { reference, customerName, items, totalPaise } = state.confirmation;
    confirmationEl.hidden = false;
    confirmationEl.innerHTML = '';

    const mainCol = document.createElement('div');
    mainCol.className = 'confirmation-main';

    const header = document.createElement('div');
    header.className = 'confirmation-header';
    header.innerHTML =
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';

    const heading = document.createElement('h2');
    heading.textContent = 'Order Confirmed';
    header.append(heading);

    const refPara = document.createElement('p');
    refPara.className = 'confirmation-message';
    refPara.append('Thank you, ');
    const nameStrong = document.createElement('strong');
    nameStrong.textContent = customerName;
    refPara.append(nameStrong, '. Your ModernMart order reference is ');

    const refSpan = document.createElement('span');
    refSpan.className = 'confirmation-ref';
    refSpan.dataset.testid = 'order-reference';
    refSpan.textContent = reference;
    refPara.append(refSpan, '.');

    const itemList = document.createElement('ul');
    itemList.className = 'confirmation-items';
    for (const item of items) {
      const li = document.createElement('li');
      li.textContent = `${item.name} × ${item.quantity} — ${formatRupees(item.lineTotalPaise)}`;
      itemList.append(li);
    }

    mainCol.append(header, refPara, itemList);

    const sideCol = document.createElement('div');
    sideCol.className = 'confirmation-side';

    const totalPara = document.createElement('p');
    totalPara.className = 'confirmation-total';
    totalPara.append('Total Paid: ');
    const totalStrong = document.createElement('strong');
    totalStrong.dataset.testid = 'confirmed-total';
    totalStrong.textContent = formatRupees(totalPaise);
    totalPara.append(totalStrong);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn';
    resetBtn.dataset.testid = 'new-order-btn';
    resetBtn.textContent = 'Start New Order';
    resetBtn.addEventListener('click', resetCheckout);

    sideCol.append(totalPara, resetBtn);
    confirmationEl.append(mainCol, sideCol);
  }

  function render() {
    renderProducts();
    renderCart();
    renderValidationAndForm();
    renderConfirmation();
  }

  checkoutFormEl.addEventListener('submit', (event) => {
    event.preventDefault();

    // Prevent duplicate confirmations on double-click or repeat submission.
    if (state.orderPlaced) {
      return;
    }

    const items = getCartItems();
    const customerName = customerNameInput.value.trim();

    if (items.length === 0 && !customerName) {
      state.validationMessage =
        'Your cart is empty and Full Name is required. Add at least one item and enter your name.';
      renderValidationAndForm();
      return;
    }

    if (items.length === 0) {
      state.validationMessage =
        'Your cart is empty. Add at least one item before placing an order.';
      renderValidationAndForm();
      return;
    }

    if (!customerName) {
      state.validationMessage =
        'Full Name is required. Please enter your name before placing an order.';
      renderValidationAndForm();
      customerNameInput.focus();
      return;
    }

    state.orderPlaced = true;
    state.validationMessage = '';
    state.confirmation = {
      reference: generateOrderReference(),
      customerName,
      items,
      totalPaise: calculateOrderTotalPaise(items),
    };

    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  render();
})();
