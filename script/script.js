const header = document.querySelector(".header");
const navbar = document.querySelector("#main-nav");
const mobileMenu = window.matchMedia("(max-width: 768px)");
const panels = Array.from(header.querySelectorAll("button[aria-controls]"), (button) => ({
    button,
    panel: document.getElementById(button.getAttribute("aria-controls")),
}));

function setPanel({ button, panel }, open) {
    panel.classList.toggle("active", open);
    button.setAttribute("aria-expanded", String(open));
}

function openPanel(entry) {
    for (const item of panels) {
        setPanel(item, item === entry);
    }
}

for (const entry of panels) {
    entry.button.addEventListener("click", () => {
        const open = !entry.panel.classList.contains("active");
        openPanel(open ? entry : null);
    });
}

document.addEventListener("click", (event) => {
    for (const entry of panels) {
        if (!entry.button.contains(event.target) && !entry.panel.contains(event.target)) {
            setPanel(entry, false);
        }
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        const openPanelEntry = panels.find(({ panel }) => panel.classList.contains("active"));
        if (openPanelEntry) {
            setPanel(openPanelEntry, false);
            openPanelEntry.button.focus();
        }
    }
});

const menuPanel = panels.find(({ panel }) => panel === navbar);
const cartPanelEntry = panels.find(({ panel }) => panel.id === "header-cart");
const searchPanelEntry = panels.find(({ panel }) => panel.id === "header-search");

mobileMenu.addEventListener("change", () => setPanel(menuPanel, false));
navbar.addEventListener("click", (event) => {
    if (event.target.closest("a") && mobileMenu.matches) {
        setPanel(menuPanel, false);
        menuPanel.button.focus({ preventScroll: true });
    }
});

const navigationLinks = document.querySelectorAll(".navbar a, .footer .links a");
const sections = Array.from(navbar.querySelectorAll("a"), (link) => document.querySelector(link.hash));
let currentSection;

function updateCurrentSection() {
    const marker = header.getBoundingClientRect().bottom + 20;
    const visibleSections = sections.filter((section) => section.getBoundingClientRect().top <= marker);
    const atBottom = window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2;
    const section = atBottom ? sections.at(-1) : visibleSections.at(-1) || sections[0];

    if (section === currentSection) return;
    currentSection = section;

    for (const link of navigationLinks) {
        const active = link.hash === "#" + section.id;
        link.classList.toggle("active", active);
        if (active) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    }
}

window.addEventListener("scroll", updateCurrentSection, { passive: true });
window.addEventListener("resize", updateCurrentSection);
window.addEventListener("load", updateCurrentSection);
updateCurrentSection();

/*! product catalog start */
const productCatalog = Array.isArray(window.RESTAURANT_PRODUCTS) ? window.RESTAURANT_PRODUCTS : [];
const productGrid = document.querySelector("#product-grid");
const featuredGrid = document.querySelector("#featured-grid");
const categoryFilters = document.querySelector("#category-filters");
const catalogStatus = document.querySelector("#catalog-status");
const productSearch = document.querySelector("#product-search");
const menuSearchForm = document.querySelector("#menu-search-form");
const headerSearchForm = document.querySelector("#header-search");
const headerSearchInput = document.querySelector("#search-box");
const footerSearchForm = document.querySelector("#footer-search-form");
const footerSearchInput = document.querySelector("#footer-search");

let activeCategory = "Tümü";
let searchTerm = "";

const priceFormatter = new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: 2,
});

function formatPrice(value) {
    return priceFormatter.format(Number(value) || 0);
}

function escapeHTML(value) {
    const replacements = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
    };
    return String(value).replace(/[&<>"']/g, (character) => replacements[character]);
}

function normalizeText(value) {
    return String(value).toLocaleLowerCase("tr-TR").trim();
}

function getProduct(productId) {
    return productCatalog.find((product) => product.id === productId);
}

function productCard(product) {
    const oldPrice = product.oldPrice
        ? `<span class="old-price">${formatPrice(product.oldPrice)}</span>`
        : "";

    return `
        <article class="product-card" data-product-id="${escapeHTML(product.id)}">
            <div class="product-card__media">
                <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy" />
                <span class="product-card__badge">${escapeHTML(product.category)}</span>
            </div>
            <div class="product-card__body">
                <h3>${escapeHTML(product.name)}</h3>
                <p class="product-card__description">${escapeHTML(product.description)}</p>
                <div class="product-card__price">
                    <strong>${formatPrice(product.price)}</strong>
                    ${oldPrice}
                </div>
                <button type="button" class="btn add-to-cart" data-add-to-cart="${escapeHTML(product.id)}">
                    <i class="fas fa-cart-plus" aria-hidden="true"></i> Sepete Ekle
                </button>
            </div>
        </article>
    `;
}

function getFilteredProducts() {
    const term = normalizeText(searchTerm);

    return productCatalog.filter((product) => {
        const categoryMatches = activeCategory === "Tümü" || product.category === activeCategory;
        const searchableText = normalizeText(`${product.name} ${product.category} ${product.description}`);
        const searchMatches = !term || searchableText.includes(term);
        return categoryMatches && searchMatches;
    });
}

function updateCategoryButtons() {
    if (!categoryFilters) return;

    categoryFilters.querySelectorAll("button[data-category]").forEach((button) => {
        const active = button.dataset.category === activeCategory;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
    });
}

function renderProducts() {
    if (!productGrid) return;

    const products = getFilteredProducts();
    productGrid.innerHTML = products.length
        ? products.map(productCard).join("")
        : '<p class="empty-state">Aramanızla eşleşen ürün bulunamadı. Farklı bir kelime veya kategori deneyin.</p>';

    if (catalogStatus) {
        catalogStatus.textContent = products.length
            ? `${products.length} ürün gösteriliyor.`
            : "Sonuç bulunamadı.";
    }
}

function renderFeaturedProducts() {
    if (!featuredGrid) return;

    const featured = productCatalog.filter((product) => product.featured);
    const products = (featured.length ? featured : productCatalog).slice(0, 3);
    featuredGrid.innerHTML = products.map(productCard).join("");
}

function renderCategoryFilters() {
    if (!categoryFilters) return;

    const categories = ["Tümü", ...new Set(productCatalog.map((product) => product.category))];
    categoryFilters.innerHTML = categories
        .map((category, index) => `
            <button type="button"
                class="filter-btn${index === 0 ? " active" : ""}"
                data-category="${escapeHTML(category)}"
                aria-pressed="${index === 0}">
                ${escapeHTML(category)}
            </button>
        `)
        .join("");
}

function applySearch(value, shouldScroll = true) {
    searchTerm = String(value).trim();
    activeCategory = "Tümü";

    if (productSearch) productSearch.value = searchTerm;
    updateCategoryButtons();
    renderProducts();
    openPanel(null);

    if (shouldScroll) {
        document.querySelector("#menu").scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

if (productGrid && categoryFilters) {
    renderCategoryFilters();
    renderProducts();

    categoryFilters.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-category]");
        if (!button) return;

        activeCategory = button.dataset.category;
        updateCategoryButtons();
        renderProducts();
    });

    productSearch.addEventListener("input", (event) => {
        searchTerm = event.target.value;

        if (searchTerm.trim()) {
            activeCategory = "Tümü";
            updateCategoryButtons();
        }

        renderProducts();
    });

    menuSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        applySearch(productSearch.value, false);
    });

    headerSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        applySearch(headerSearchInput.value);
    });

    footerSearchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        applySearch(footerSearchInput.value);
    });
}

renderFeaturedProducts();
/*! product catalog end */

/*! cart start */
const cartItems = document.querySelector("#cart-items");
const cartButton = document.querySelector("#cart-btn");
const cartCount = document.querySelector("#cart-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartDelivery = document.querySelector("#cart-delivery");
const cartTotal = document.querySelector("#cart-total");
const cartClear = document.querySelector("#cart-clear");
const CART_STORAGE_KEY = "restaurant.cart.v1";
const DELIVERY_FEE = 29.9;
const FREE_DELIVERY_THRESHOLD = 300;

function loadCart() {
    try {
        const stored = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
        if (!Array.isArray(stored)) return [];

        const merged = new Map();

        for (const item of stored) {
            if (!item || typeof item.id !== "string") continue;

            const quantity = Math.floor(Number(item.quantity));
            if (!Number.isFinite(quantity) || quantity <= 0) continue;
            if (!productCatalog.some((product) => product.id === item.id)) continue;

            merged.set(item.id, (merged.get(item.id) || 0) + quantity);
        }

        return Array.from(merged, ([id, quantity]) => ({ id, quantity }));
    } catch {
        return [];
    }
}

let cart = loadCart();

function saveCart() {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
        // Storage kapalıysa sepet yalnızca bu sayfa açıkken çalışır.
    }
}

function getCartTotals() {
    const subtotal = cart.reduce((sum, item) => {
        const product = getProduct(item.id);
        return product ? sum + product.price * item.quantity : sum;
    }, 0);
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const delivery = subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;

    return { subtotal, count, delivery, total: subtotal + delivery };
}

function renderCart() {
    if (!cartItems) return;

    const { subtotal, count, delivery, total } = getCartTotals();

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Sepetiniz boş. Menüden lezzetli bir şeyler ekleyin.</p>';
    } else {
        cartItems.innerHTML = cart
            .map((item) => {
                const product = getProduct(item.id);
                if (!product) return "";

                return `
                    <article class="cart-item" data-cart-id="${escapeHTML(product.id)}">
                        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" />
                        <div class="content">
                            <h3>${escapeHTML(product.name)}</h3>
                            <div class="price">${formatPrice(product.price)}</div>
                            <div class="quantity-control" aria-label="${escapeHTML(product.name)} adedi">
                                <button type="button" data-cart-action="decrease" aria-label="Adet azalt">−</button>
                                <span>${item.quantity}</span>
                                <button type="button" data-cart-action="increase" aria-label="Adet artır">+</button>
                            </div>
                            <strong class="line-total">${formatPrice(product.price * item.quantity)}</strong>
                        </div>
                        <button type="button" class="cart-remove" data-cart-action="remove" aria-label="${escapeHTML(product.name)} ürününü sepetten çıkar">
                            <i class="fas fa-trash" aria-hidden="true"></i>
                        </button>
                    </article>
                `;
            })
            .join("");
    }

    if (cartCount) {
        cartCount.textContent = count;
        cartCount.hidden = count === 0;
    }

    if (cartButton) {
        cartButton.setAttribute("aria-label", count ? `Sepet, ${count} ürün` : "Sepet");
    }

    if (cartSubtotal) cartSubtotal.textContent = formatPrice(subtotal);
    if (cartDelivery) {
        cartDelivery.textContent = delivery === 0
            ? (subtotal > 0 ? "Ücretsiz" : formatPrice(0))
            : formatPrice(delivery);
    }
    if (cartTotal) cartTotal.textContent = formatPrice(total);
    if (cartClear) cartClear.disabled = cart.length === 0;
}

function addToCart(productId) {
    if (!getProduct(productId)) return;

    const item = cart.find((cartItem) => cartItem.id === productId);
    if (item) {
        item.quantity += 1;
    } else {
        cart.push({ id: productId, quantity: 1 });
    }

    saveCart();
    renderCart();

    if (cartPanelEntry) openPanel(cartPanelEntry);
}

function changeQuantity(productId, change) {
    const item = cart.find((cartItem) => cartItem.id === productId);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter((cartItem) => cartItem.id !== productId);
    }

    saveCart();
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter((item) => item.id !== productId);
    saveCart();
    renderCart();
}

function clearCart() {
    cart = [];
    saveCart();
    renderCart();
}

if (cartItems) {
    cartItems.addEventListener("click", (event) => {
        const actionButton = event.target.closest("button[data-cart-action]");
        if (!actionButton) return;

        const cartLine = actionButton.closest("[data-cart-id]");
        if (!cartLine) return;

        const productId = cartLine.dataset.cartId;

        if (actionButton.dataset.cartAction === "increase") changeQuantity(productId, 1);
        if (actionButton.dataset.cartAction === "decrease") changeQuantity(productId, -1);
        if (actionButton.dataset.cartAction === "remove") removeFromCart(productId);
    });
}

document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-to-cart]");
    if (!addButton) return;

    addToCart(addButton.dataset.addToCart);
});

if (cartClear) {
    cartClear.addEventListener("click", clearCart);
}

if (cartPanelEntry) {
    cartPanelEntry.panel.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", () => setPanel(cartPanelEntry, false));
    });
}

renderCart();
/*! cart end */

const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#contact-status");

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const fields = new FormData(contactForm);
    const name = fields.get("name").trim();
    const email = fields.get("email").trim();
    const phone = fields.get("phone").trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (!name) {
        contactStatus.textContent = "Lütfen adınızı ve soyadınızı yazın.";
        contactForm.elements.namedItem("name").focus();
        return;
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        contactStatus.textContent = "Lütfen geçerli bir e-posta adresi yazın.";
        contactForm.elements.namedItem("email").focus();
        return;
    }

    if (!/^\+?[0-9 ()-]+$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
        contactStatus.textContent = "Lütfen geçerli bir telefon numarası yazın.";
        contactForm.elements.namedItem("phone").focus();
        return;
    }

    const record = { name, email, phone, createdAt: new Date().toISOString() };

    try {
        const id = crypto.getRandomValues(new Uint32Array(4)).join("-");
        localStorage.setItem("restaurant.contact." + id, JSON.stringify(record));
    } catch {
        contactStatus.textContent = "Bilgiler tarayıcıya kaydedilemedi.";
        return;
    }

    contactForm.reset();
    contactStatus.textContent = "Bilgileriniz bu tarayıcıya kaydedildi.";
});
