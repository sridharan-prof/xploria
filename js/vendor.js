$(function () {
    // Storage key
    const STORAGE_KEY = 'vendors_v1';
    let vendors = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

    // DOM elements
    const $vendorTableBody = $('#vendorTableBody');
    const $vendorCount = $('#vendorCount');
    const $searchInput = $('#searchInput');
    const vendorModalEl = document.getElementById('vendorModal');
    const vendorModal = new bootstrap.Modal(vendorModalEl);
    const $vendorForm = $('#vendorForm');

    function saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(vendors));
    }

    function resetForm() {
        $vendorForm[0].reset();
        $('#vendorId').val('');
        $vendorForm.find('.error-message').text('');
        $vendorForm.find('.is-invalid').removeClass('is-invalid');
    }

    function phoneValid(phone) {
        return /^[6-9]\d{9}$/.test(phone.trim());
    }

    function emailValid(email) {
        if (!email) return true; // optional
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    }

    function renderTable(filter = '') {
        $vendorTableBody.empty();
        const q = filter.trim().toLowerCase();
        const rows = vendors.filter(v => {
            if (!q) return true;
                return (
                v.name.toLowerCase().includes(q) ||
                (v.contactPerson || '').toLowerCase().includes(q) ||
                (v.phone || '').includes(q) ||
                (v.email || '').toLowerCase().includes(q)
                );
    });

    for (const v of rows) {
        const tr = $(`
        <tr data-id="${v.id}">
            <td>${v.name}</td>
            <td>${v.contactPerson || ''}</td>
            <td>${v.phone || ''}</td>
            <td>${v.email || ''}</td>
            <td>${(v.address || '').substring(0, 60)}${(v.address && v.address.length > 60) ? '...' : ''}</td>
            <td class="text-end">
                <button class="btn btn-sm btn-outline-primary me-1 edit-btn"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-outline-danger delete-btn"><i class="bi bi-trash"></i></button>
            </td>
        </tr>
        `);
        $vendorTableBody.append(tr);
    }
}

    // Add vendor button
    $('#addVendorBtn').on('click', function () {
        resetForm();
        $('#vendorModalTitle').text('Add Vendor');
            vendorModal.show();
    });

    // Edit / Delete handlers
    $vendorTableBody.on('click', '.edit-btn', function () {
        const id = $(this).closest('tr').data('id');
        const vendor = vendors.find(v => v.id === id);
        if (!vendor) return;
        $('#vendorModalTitle').text('Edit Vendor');
        $('#vendorId').val(vendor.id);
        $('#vendorName').val(vendor.name);
        $('#contactPerson').val(vendor.contactPerson);
        $('#vendorPhone').val(vendor.phone);
        $('#vendorEmail').val(vendor.email);
        $('#vendorAddress').val(vendor.address);
        $('#vendorCategory').val(vendor.category);
        $('#vendorGstin').val(vendor.gstin);
        $('#vendorNotes').val(vendor.notes);
        vendorModal.show();
    });

    $vendorTableBody.on('click', '.delete-btn', function () {
        const $tr = $(this).closest('tr');
        const id = $tr.data('id');
        const vendor = vendors.find(v => v.id === id);
        if (!vendor) return;
        if (confirm(`Delete vendor "${vendor.name}"? This cannot be undone.`)) {
            vendors = vendors.filter(v => v.id !== id);
            saveToStorage();
            renderTable($searchInput.val());
        }
    });

    // Form submit (Add/Edit)
    $vendorForm.on('submit', function (e) {
        e.preventDefault();
        const id = $('#vendorId').val();
        const name = $('#vendorName').val().trim();
        const contactPerson = $('#contactPerson').val().trim();
        const phone = $('#vendorPhone').val().trim();
        const email = $('#vendorEmail').val().trim();
        const address = $('#vendorAddress').val().trim();
        const category = $('#vendorCategory').val().trim();
        const gstin = $('#vendorGstin').val().trim();
        const notes = $('#vendorNotes').val().trim();

        // Clear previous errors
        $vendorForm.find('.error-message').text('');
        $vendorForm.find('.is-invalid').removeClass('is-invalid');

        // Validation
        let ok = true;
        if (!name) {
            $('#vendorName').siblings('.error-message').text('Vendor name is required.');
            $('#vendorName').addClass('is-invalid');
            ok = false;
        }
        if (!phone) {
            $('#vendorPhone').siblings('.error-message').text('Phone is required.');
            $('#vendorPhone').addClass('is-invalid');
            ok = false;
        } else if (!phoneValid(phone)) {
            $('#vendorPhone').siblings('.error-message').text('Enter a valid 10-digit mobile number starting with 6-9.');
            $('#vendorPhone').addClass('is-invalid');
            ok = false;
        }
        if (email && !emailValid(email)) {
            $('#vendorEmail').siblings('.error-message').text('Enter a valid email.');
            $('#vendorEmail').addClass('is-invalid');
            ok = false;
        }
        if (!ok) return;

        if (id) {
            // Update
            const idx = vendors.findIndex(v => v.id === id);
            if (idx > -1) {
            vendors[idx] = { id, name, contactPerson, phone, email, address, category, gstin, notes };
            }
        } else {
            // Create
            const newVendor = {
            id: 'v_' + Date.now(),
            name, contactPerson, phone, email, address, category, gstin, notes
            };
            vendors.unshift(newVendor);
        }

        saveToStorage();
        vendorModal.hide();
        resetForm();
        renderTable($searchInput.val());
        });

        // Search
        $searchInput.on('input', function () {
            renderTable($(this).val());
        });
    // Initial render
    renderTable();
});

