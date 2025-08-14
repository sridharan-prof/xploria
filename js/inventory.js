$(document).ready(function () {
  let stockData = JSON.parse(localStorage.getItem('stockData')) || [];
  const $stockTableBody = $('#stockTable tbody');
  const $stockForm = $('#stockForm');

  // Function to render table
function renderStock() {
  $stockTableBody.empty();

  if (stockData.length === 0) {
    $("<tr>")
      .append(
        $("<td>")
          .attr("colspan", 6)
          .addClass("text-center text-muted")
          .text("No stock data available")
      )
      .appendTo($stockTableBody);
    return;
  }

  stockData.forEach(item => {
    const $row = $("<tr>").attr("data-product-name", item.product);

    $("<td>").text(item.product).appendTo($row);
    $("<td>").text(item.category).appendTo($row);
    $("<td>").text(item.currentStock).appendTo($row);
    $("<td>").text(item.reorderThreshold).appendTo($row);
    $("<td>").text(item.unitPrice).appendTo($row);

    const $actions = $("<td>").addClass("text-end");
    $("<button>")
      .addClass("btn btn-sm btn-outline-primary edit-btn")
      .append($("<i>").addClass("bi bi-pencil"))
      .appendTo($actions);

    $("<button>")
      .addClass("btn btn-sm btn-outline-danger delete-btn ms-1")
      .append($("<i>").addClass("bi bi-trash"))
      .appendTo($actions);

    $actions.appendTo($row);

    $stockTableBody.append($row);
  });
}

  // Save to localStorage
  function saveStock() {
    localStorage.setItem('stockData', JSON.stringify(stockData));
  }


  // Edit handler
  $stockTableBody.on('click', '.edit-btn', function () {
    const product = $(this).closest('tr').data('product-name');
    const stock = stockData.find(v => v.product === product);
    if (!stock) return;

    // Fill the form with existing values
    $('#productName').val(stock.product);
    $('#category').val(stock.category);
    $('#currentStock').val(stock.currentStock);
    $('#reorderThreshold').val(stock.reorderThreshold);
    $('#unitPrice').val(stock.unitPrice);

    // Optional: Remove the old record so it can be replaced on save
    stockData = stockData.filter(v => v.product !== product);
    saveStock();
    renderStock();
  });

  // Form submit handler
  $stockForm.on('submit', function (e) {
    e.preventDefault();

    const product = $('#productName').val().trim();
    const category = $('#category').val().trim();
    const currentStock = parseInt($('#currentStock').val());
    const reorderThreshold = parseInt($('#reorderThreshold').val()); 
    const unitPrice = parseInt($('#unitPrice').val()); 

    if (!product || !category || currentStock < 0 || reorderThreshold < 0 || unitPrice < 0) {
      alert('Please enter valid values.');
      return;
    }

    const existingIndex = stockData.findIndex(item => item.product === product);
    if (existingIndex > -1) {
      stockData[existingIndex].currentStock += currentStock;
    } else {
      stockData.push({ product, category, currentStock, reorderThreshold, unitPrice });
    }

    saveStock();
    renderStock();
    this.reset();
  });

  // Initial render
  renderStock();
});

