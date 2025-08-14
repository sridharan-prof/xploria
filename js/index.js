$(document).ready(() => {
  const productSelect = $('#product');
  const priceInput = $('#price');
  const billingForm = $('#billingForm');
  const quantityInput = $('#quantity');
  const cartTableBody = $('#cartTable tbody');
  const totalAmountCell = $('#totalAmount');
  const phoneInput = $('#phone');
  const emailInput = $('#email');

  let cart = JSON.parse(localStorage.getItem('cart') || '[]');
  let products = JSON.parse(localStorage.getItem('stockData') || '[]'); // Dynamic from localStorage

  // Load saved customer data
  phoneInput.val(localStorage.getItem('customerPhone') || '');
  emailInput.val(localStorage.getItem('customerEmail') || '');

  // Initialize Select2
  productSelect.select2({
    placeholder: '-- Select Product --',
    allowClear: true,
    width: 'resolve'
  });

  function showMsg(msg, type = "error") {
      $.toast({
          text: msg,
          icon: type,
          position: "top-right",
          loader: false,
          hideAfter: 4000
      });
  }

  // Populate product dropdown
  function loadProducts() {
    productSelect.empty().append('<option value="" data-price="0">-- Select Product --</option>');
    if (products.length === 0) {
      showMsg('No products found in localStorage.');
      return;
    }
    products.forEach(prod => {
      productSelect.append(
        `<option value="${prod.product}" data-price="${prod.unitPrice}">${prod.product}</option>`
      );
    });
  }
  loadProducts();

  // Validation patterns
  const phoneRegex = /^[6-9]\d{9}$/;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,}$/;

  function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  function renderCart() {
    cartTableBody.empty();
    let total = 0;
    cart.forEach((item, index) => {
      const subtotal = item.unitPrice * item.quantity;
      total += subtotal;
      cartTableBody.append(`
        <tr>
          <td>${item.product}</td>
          <td>${item.quantity}</td>
          <td>₹${item.unitPrice.toFixed(2)}</td>
          <td>₹${subtotal.toFixed(2)}</td>
          <td>
            <button class="btn btn-danger btn-sm remove-btn" data-index="${index}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `);
    });
    totalAmountCell.text(`₹${total.toFixed(2)}`);

    // Remove item handler
    $('.remove-btn').off('click').on('click', function () {
      const idx = parseInt($(this).data('index'));
      cart.splice(idx, 1);
      saveCart();
      renderCart();
      showMsg('Item removed from cart.', 'warning');
    });
  }

  function showError(input, message) {
    input.siblings('.error-message').text(message);
    input.addClass('is-invalid');
  }

  function clearError(input) {
    input.siblings('.error-message').text('');
    input.removeClass('is-invalid');
  }

  function validatePhoneField() {
    const phone = phoneInput.val().trim();
    if (!phoneRegex.test(phone)) {
      showError(phoneInput, 'Enter a valid 10-digit mobile number starting with 0-9.');
      return false;
    }
    clearError(phoneInput);
    return true;
  }

  function validateEmailField() {
    const email = emailInput.val().trim();
    if (!emailRegex.test(email)) {
      showError(emailInput, 'Enter a valid email address.');
      return false;
    }
    clearError(emailInput);
    return true;
  }

  phoneInput.on('input blur', validatePhoneField);
  emailInput.on('input blur', validateEmailField);

  // Product price update
  productSelect.on('change', function () {
    const selectedOption = this.options[this.selectedIndex];
    const price = selectedOption ? parseFloat($(selectedOption).data('price')) || 0 : 0;
    priceInput.val(`₹${price.toFixed(2)}`);
  });

  // Add product to cart
  billingForm.on('submit', function (e) {
    e.preventDefault();

    if (!validatePhoneField() || !validateEmailField()) return;

    localStorage.setItem('customerPhone', phoneInput.val().trim());
    localStorage.setItem('customerEmail', emailInput.val().trim());

    const product = productSelect.val();
    if (!product) {
      showMsg('Please select a product.', 'error');
      return;
    }

    const selectedOption = productSelect[0].options[productSelect[0].selectedIndex];
    const unitPrice = parseFloat($(selectedOption).data('price')) || 0;
    const quantity = parseInt(quantityInput.val(), 10) || 1;

    if (quantity < 1) {
      showMsg('Quantity must be at least 1.', 'error');
      return;
    }

    const existingIndex = cart.findIndex(item => item.product === product);
    if (existingIndex > -1) {
      cart[existingIndex].quantity += quantity;
    } else {
      cart.push({ product, unitPrice, quantity });
    }

    saveCart();
    renderCart();

    // Toat message
    showMsg(`${product} added to cart.`, 'success');

    billingForm[0].reset();
    productSelect.val(null).trigger('change');
    priceInput.val('₹0.00');

  });

  // Cancel cart
  $('#cancelBtn').on('click', function () {
    if (confirm('Are you sure you want to clear the cart?')) {
      cart = [];
      saveCart();
      localStorage.removeItem('customerPhone');
      localStorage.removeItem('customerEmail');
      renderCart();
      phoneInput.val('');
      emailInput.val('');
      showMsg('Cart cleared.', 'info');
    }
  });

  // Print bill
  $('#printBtn').on('click', function () {
    const printContents = $('#cartTable').prop('outerHTML');
    const phone = phoneInput.val();
    const email = emailInput.val();
    const newWindow = window.open('', '', 'width=800,height=600');
    newWindow.document.write(`
      <html>
        <head>
          <title>Print Bill</title>
          <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet" />
          <style>
            body { padding: 20px; font-family: Arial, sans-serif; }
            h2 { text-align: center; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; }
            th { background-color: #d1e7dd; }
            tfoot td { font-weight: bold; }
          </style>
        </head>
        <body>
          <h2>Supermarket Bill</h2>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Email:</strong> ${email}</p>
          ${printContents}
        </body>
      </html>
    `);
    newWindow.document.close();
    newWindow.focus();
    newWindow.print();
  });

  // Initial render
  renderCart();
});

