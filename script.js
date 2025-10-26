const originalPrices = menuOptions.map(item => item.price);

function formatBRL(value) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

const menuBtn = document.getElementById("menu-btn");
const discountsBtn = document.getElementById("discounts-btn");
const cartBtn = document.getElementById("cart-btn");
const filtersBtn = document.getElementById("filters-btn");

const titleBox = document.getElementById("title-box");
const menuContainer = document.getElementById("menu");
const menu = document.querySelector("#menu ul");

const discountsContainer = document.getElementById("discounts-container");
const applyDiscountBtn = document.getElementById("apply-discount");
const clearDiscountBtn = document.getElementById("clear-discount");

const cartContainer = document.getElementById("cart-container");
const cartProducts = document.getElementById("cart-products");
const cartTotal = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");

const filtersContainer = document.getElementById("filters-container");
const applyFilterBtn = document.getElementById("apply-filter");
const clearFilterBtn = document.getElementById("clear-filter");
const filterPrice = document.getElementById("filter-price");
const filterDiet = document.querySelectorAll('input[name="diet"]');

const headerButtons = document.querySelectorAll("header button");

let currentFilters = { maxPrice: Number(filterPrice ? filterPrice.value : 50), diet: null };

function renderMenu() {
    menu.innerHTML = "";

    let filtered = menuOptions.filter((item) => {
        const current = Number(item.price);
        const withinPrice = current <= currentFilters.maxPrice;
        const matchesDiet = !currentFilters.diet || item.diet === currentFilters.diet;
        return withinPrice && matchesDiet;
    });

    if (filtered.length === 0) {
        const li = document.createElement("li");
        li.className = "no-results";
        li.textContent = "Nenhum produto corresponde aos filtros.";
        menu.appendChild(li);
        return;
    }

    filtered.forEach((item) => {
        const idx = menuOptions.indexOf(item);
        const original = Number(originalPrices[idx]);
        const current = Number(item.price);

        const priceHTML = (current < original)
            ? `<p class="menu-price"><span class="original-price">${formatBRL(original)}</span><span class="price-arrow">→</span><span class="current-price">${formatBRL(current)}</span></p>`
            : `<p class="menu-price"><span class="current-price">${formatBRL(current)}</span></p>`;

        const li = document.createElement("li");
        li.innerHTML = `
            <img src="${item.src}" alt="${item.name}">
            <h3>${item.name}</h3>
            ${priceHTML}
        `;
        menu.appendChild(li);
    });
}

function closeAll() {
    titleBox.classList.remove("slide-up");
    menuContainer.classList.remove("show");
    discountsContainer.classList.remove("active");
    cartContainer.classList.remove("active");
    filtersContainer.classList.remove("active");

    discountsContainer.setAttribute("aria-hidden", "true");
    cartContainer.setAttribute("aria-hidden", "true");
    filtersContainer.setAttribute("aria-hidden", "true");

    headerButtons.forEach(b => b.classList.remove("pressed"));
}

menuBtn.addEventListener("click", () => {
    const isOpen = menuContainer.classList.contains("show");
    closeAll();

    if (!isOpen) {
        menuBtn.classList.add("pressed");
        titleBox.classList.add("slide-up");
        menuContainer.classList.add("show");
        renderMenu();
    }
});

discountsBtn.addEventListener("click", () => {
    const isOpen = discountsContainer.classList.contains("active");
    closeAll();

    if (!isOpen) {
        discountsBtn.classList.add("pressed");
        discountsContainer.classList.add("active");
        discountsContainer.setAttribute("aria-hidden", "false");
    }
});

discountsContainer.addEventListener("click", (e) => {
    if (e.target === discountsContainer) closeAll();
});

if (applyDiscountBtn) {
    applyDiscountBtn.addEventListener("click", () => {
        const selected = document.querySelector('input[name="discount"]:checked');
        if (!selected) return;

        const discountValue = parseInt(selected.value, 10);

        menuOptions.forEach((item, idx) => {
            const original = Number(originalPrices[idx]);
            const discounted = Math.round((original * (1 - discountValue / 100)) * 100) / 100;
            item.price = discounted;
        });

        renderMenu();
        renderCart();
        closeAll();
    });
}

if (clearDiscountBtn) {
    clearDiscountBtn.addEventListener("click", () => {
        menuOptions.forEach((item, idx) => {
            item.price = Number(originalPrices[idx]);
        });

        document.querySelectorAll('input[name="discount"]').forEach(r => r.checked = false);
        renderMenu();
        renderCart();
        closeAll();
    });
}

cartBtn.addEventListener("click", () => {
    const isOpen = cartContainer.classList.contains("active");
    closeAll();

    if (!isOpen) {
        cartBtn.classList.add("pressed");
        cartContainer.classList.add("active");
        cartContainer.setAttribute("aria-hidden", "false");
        renderCart();
    }
});

cartContainer.addEventListener("click", (e) => {
    if (e.target === cartContainer) closeAll();
});

function renderCart() {
    cartProducts.innerHTML = "";

    let filtered = menuOptions.filter(item => {
        const withinPrice = item.price <= currentFilters.maxPrice;
        const matchesDiet = !currentFilters.diet || item.diet === currentFilters.diet;
        return withinPrice && matchesDiet;
    });

    if (filtered.length === 0) {
        const p = document.createElement("p");
        p.className = "no-results";
        p.textContent = "Nenhum produto no carrinho com esses filtros.";
        cartProducts.appendChild(p);
        updateCartTotal();
        return;
    }

    filtered.forEach(item => {
        const label = document.createElement("label");
        label.className = "product";

        const idx = menuOptions.indexOf(item);
        const original = Number(originalPrices[idx]);
        const current = Number(item.price);

        const priceHTML = (current < original)
            ? `<span class="original-price">${formatBRL(original)}</span> → <span class="current-price">${formatBRL(current)}</span>`
            : `<span class="current-price">${formatBRL(current)}</span>`;

        label.innerHTML = `
            <span>${item.name} - ${priceHTML}</span>
            <input type="checkbox" value="${item.price}">
        `;

        cartProducts.appendChild(label);
    });

    updateCartTotal();
}

function updateCartTotal() {
    const checkboxes = cartProducts.querySelectorAll("input[type='checkbox']");
    let total = 0;

    checkboxes.forEach(cb => {
        if (cb.checked) total += Number(cb.value);
    });

    cartTotal.textContent = `Total: ${formatBRL(total)}`;
}

cartProducts.addEventListener("change", updateCartTotal);

checkoutBtn.addEventListener("click", () => {
    alert("Compra finalizada!");
    closeAll();
});

filtersBtn.addEventListener("click", () => {
    const isOpen = filtersContainer.classList.contains("active");
    closeAll();

    if (!isOpen) {
        filtersBtn.classList.add("pressed");
        filtersContainer.classList.add("active");
        filtersContainer.setAttribute("aria-hidden", "false");
    }
});

filtersContainer.addEventListener("click", (e) => {
    if (e.target === filtersContainer) closeAll();
});

applyFilterBtn.addEventListener("click", () => {
    const selectedDiet = document.querySelector('input[name="diet"]:checked');
    currentFilters.diet = selectedDiet ? selectedDiet.value : null;
    currentFilters.maxPrice = Number(filterPrice.value);

    renderMenu();
    renderCart();
    closeAll();
});

clearFilterBtn.addEventListener("click", () => {
    currentFilters = { maxPrice: 55, diet: null };
    document.querySelectorAll('input[name="diet"]').forEach(r => r.checked = false);
    if (filterPrice) filterPrice.value = 55;
    if (filterPrice.value) filterPriceValue.textContent = `Até R$${Number(filterPrice.value).toFixed(2)}`;

    renderMenu();
    renderCart();
    closeAll();
});

const filterPriceInput = document.getElementById("filter-price");
const filterPriceValue = document.getElementById("filter-price-value");

if (filterPriceInput && filterPriceValue) {
  const updatePriceText = () => {
    filterPriceValue.textContent = `Até ${formatBRL(filterPriceInput.value)}`;
  };
  filterPriceInput.addEventListener("input", updatePriceText);
  updatePriceText();
}

renderMenu();
renderCart();
