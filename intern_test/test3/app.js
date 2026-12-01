
const API = 'https://dummyjson.com';

const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const catalogSearch = document.getElementById('catalogSearch');
const searchButton = document.getElementById('searchButton');
const categorySelect = document.getElementById('categorySelect');
const message = document.getElementById('message');
const emptyState = document.getElementById('emptyState');
const pagination = document.getElementById('pagination');

const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pageInfo = document.getElementById('pageInfo');
const resultCount = document.getElementById('resultCount');

const modal = document.getElementById('modal');
const modalBody = document.getElementById('modalBody');
const closeModal = document.getElementById('closeModal');
const modalOverlay = document.getElementById('modalOverlay');

const cartModal = document.getElementById('cartModal');
const cartBody = document.getElementById('cartBody');
const cartButton = document.getElementById('cartButton');
const closeCart = document.getElementById('closeCart');
const cartOverlay = document.getElementById('cartOverlay');
const cartCount = document.getElementById('cartCount');

const shopNow = document.getElementById('shopNow');

const LIMIT = 10;

let currentPage = 1;
let totalProducts = 0;
let currentSearch = '';
let currentCategory = '';
let isLoading = false;

let cart = [];

// --------------------------------------------------
// 1. LOAD CATEGORIES
// --------------------------------------------------

async function loadCategories() {
    try {
        const response = await fetch(`${API}/products/category-list`);

        if (!response.ok) {
            throw new Error('Failed to load categories');
        }

        const categories = await response.json();

        categories.forEach(category => {
            const option = document.createElement('option');

            option.value = category;
            option.textContent = category.replace(/-/g, ' ');

            categorySelect.appendChild(option);
        });

    } catch (error) {
        console.error('Category error:', error);
    }
}

// --------------------------------------------------
// 2. LOAD PRODUCTS
// --------------------------------------------------

async function loadProducts() {
    if (isLoading) return;

    isLoading = true;

    message.textContent = 'Loading products...';
    message.className = 'message';

    productGrid.innerHTML = '';
    emptyState.classList.add('hidden');
    pagination.classList.add('hidden');

    try {
        let url;

        const skip = (currentPage - 1) * LIMIT;

        if (currentSearch) {
            url = `${API}/products/search?q=${encodeURIComponent(currentSearch)}&limit=${LIMIT}&skip=${skip}`;
        } else if (currentCategory) {
            url = `${API}/products/category/${encodeURIComponent(currentCategory)}?limit=${LIMIT}&skip=${skip}`;
        } else {
            url = `${API}/products?limit=${LIMIT}&skip=${skip}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Unable to fetch products');
        }

        const data = await response.json();

        totalProducts = data.total;

        renderProducts(data.products);

        updatePagination(data.total);

        resultCount.textContent = `${data.total} products found`;

        message.textContent = '';

        if (data.products.length === 0) {
            emptyState.classList.remove('hidden');
            pagination.classList.add('hidden');
        }

    } catch (error) {
        console.error(error);

        message.textContent =
            'Oops! We could not load products. Please try again.';

        message.className = 'message error';

        productGrid.innerHTML = '';
        pagination.classList.add('hidden');
        emptyState.classList.add('hidden');

    } finally {
        isLoading = false;
    }
}

// --------------------------------------------------
// 3. PRICE CALCULATION
// --------------------------------------------------

function calculateDiscountedPrice(price, discountPercentage) {
    return Number(
        (price - (price * discountPercentage / 100)).toFixed(2)
    );
}

// --------------------------------------------------
// 4. RENDER PRODUCTS
// --------------------------------------------------

function renderProducts(products) {
    productGrid.innerHTML = '';

    if (products.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    products.forEach(product => {
        const card = document.createElement('article');

        card.className = 'product-card';

        const discountedPrice = calculateDiscountedPrice(
            product.price,
            product.discountPercentage
        );

        card.innerHTML = `
            <div class="product-image-wrapper">

                <span class="discount-badge">
                    -${product.discountPercentage.toFixed(1)}%
                </span>

                <img
                    src="${product.thumbnail}"
                    alt="${product.title}"
                    class="product-image"
                    loading="lazy"
                >

            </div>

            <div class="product-info">

                <div class="product-category">
                    ${product.category}
                </div>

                <h3 class="product-title">
                    ${product.title}
                </h3>

                <div class="rating">
                    ★ ${product.rating}
                    <span>Rating</span>
                </div>

                <div class="price-row">

                    <span class="original-price">
                        $${product.price.toFixed(2)}
                    </span>

                    <span class="discounted-price">
                        $${discountedPrice.toFixed(2)}
                    </span>

                </div>

                ${
                    product.stock < 10
                    ? `<div class="stock-warning">
                        Only ${product.stock} left!
                    </div>`
                    : ''
                }

                <button class="add-cart-btn">
                    ♡ Add to Cart
                </button>

            </div>
        `;

        // Card click opens details
        card.addEventListener('click', event => {
            if (event.target.closest('.add-cart-btn')) {
                event.stopPropagation();
                addToCart(product);
                return;
            }

            openProductDetails(product.id);
        });

        productGrid.appendChild(card);
    });
}

// --------------------------------------------------
// 5. PAGINATION
// --------------------------------------------------

function updatePagination(total) {
    const totalPages = Math.ceil(total / LIMIT);

    pagination.classList.remove('hidden');

    pageInfo.textContent =
        `Page ${currentPage} of ${totalPages || 1}`;

    prevBtn.disabled = currentPage === 1;

    nextBtn.disabled =
        currentPage >= totalPages || totalPages === 0;
}

nextBtn.addEventListener('click', () => {
    if (currentPage * LIMIT < totalProducts) {
        currentPage++;
        loadProducts();
    }
});

prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
        currentPage--;
        loadProducts();
    }
});

// --------------------------------------------------
// 6. SEARCH
// --------------------------------------------------

function performSearch() {
    currentSearch = catalogSearch.value.trim();

    searchInput.value = currentSearch;

    currentCategory = '';
    categorySelect.value = '';

    currentPage = 1;

    loadProducts();
}

searchButton.addEventListener('click', performSearch);

catalogSearch.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        performSearch();
    }
});

searchInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        catalogSearch.value = searchInput.value;
        performSearch();
    }
});

// --------------------------------------------------
// 7. CATEGORY FILTER
// --------------------------------------------------

categorySelect.addEventListener('change', () => {
    currentCategory = categorySelect.value;

    currentSearch = '';
    catalogSearch.value = '';
    searchInput.value = '';

    currentPage = 1;

    loadProducts();
});

// --------------------------------------------------
// 8. PRODUCT DETAILS
// --------------------------------------------------

async function openProductDetails(id) {
    modal.classList.remove('hidden');

    modalBody.innerHTML = 'Loading product details...';

    try {
        const response = await fetch(`${API}/products/${id}`);

        if (!response.ok) {
            throw new Error('Unable to load product details');
        }

        const product = await response.json();

        const discountedPrice = calculateDiscountedPrice(
            product.price,
            product.discountPercentage
        );

        modalBody.innerHTML = `
            <div class="modal-product">

                <div>
                    <img
                        src="${product.thumbnail}"
                        alt="${product.title}"
                        class="modal-image"
                    >
                </div>

                <div class="modal-details">

                    <div class="product-category">
                        ${product.category}
                    </div>

                    <h2>${product.title}</h2>

                    <div class="rating">
                        ★ ${product.rating}
                    </div>

                    <p>${product.description}</p>

                    <div class="price-row">

                        <span class="modal-original">
                            $${product.price.toFixed(2)}
                        </span>

                        <span class="modal-price">
                            $${discountedPrice.toFixed(2)}
                        </span>

                    </div>

                    ${
                        product.stock < 10
                        ? `<div class="stock-warning">
                            Only ${product.stock} left!
                        </div>`
                        : ''
                    }

                    <div class="modal-meta">

                        <div><strong>Brand:</strong> ${product.brand || 'N/A'}</div>

                        <div><strong>Stock:</strong> ${product.stock}</div>

                        <div><strong>SKU:</strong> ${product.sku || 'N/A'}</div>

                        <div><strong>Warranty:</strong> ${product.warrantyInformation || 'N/A'}</div>

                        <div><strong>Shipping:</strong> ${product.shippingInformation || 'N/A'}</div>

                        <div><strong>Return policy:</strong> ${product.returnPolicy || 'N/A'}</div>

                    </div>

                    <button class="modal-add-btn" id="modalAddCart">
                        Add to Cart
                    </button>

                </div>

            </div>
        `;

        document.getElementById('modalAddCart')
            .addEventListener('click', () => {
                addToCart(product);
            });

    } catch (error) {
        console.error(error);

        modalBody.innerHTML = `
            <div class="message error">
                Unable to load product details.
            </div>
        `;
    }
}

// --------------------------------------------------
// 9. CLOSE PRODUCT MODAL
// --------------------------------------------------

closeModal.addEventListener('click', () => {
    modal.classList.add('hidden');
});

modalOverlay.addEventListener('click', () => {
    modal.classList.add('hidden');
});

// --------------------------------------------------
// 10. CART
// --------------------------------------------------

function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        if (existingItem.quantity >= product.stock) {
            alert('Maximum available stock reached.');
            return;
        }

        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCartCount();

    renderCart();

    alert(`${product.title} added to cart!`);
}

function updateCartCount() {
    const count = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = count;
}

function renderCart() {
    cartBody.innerHTML = '';

    if (cart.length === 0) {
        cartBody.innerHTML = `
            <div class="cart-empty">
                Your shopping bag is empty.
            </div>
        `;

        return;
    }

    cart.forEach(item => {
        const itemElement = document.createElement('div');

        itemElement.className = 'cart-item';

        const price = calculateDiscountedPrice(
            item.price,
            item.discountPercentage
        );

        itemElement.innerHTML = `
            <img src="${item.thumbnail}" alt="${item.title}">

            <div class="cart-item-info">

                <h4>${item.title}</h4>

                <p>$${price.toFixed(2)}</p>

                <div class="cart-quantity">

                    <button class="decrease">−</button>

                    <span>${item.quantity}</span>

                    <button class="increase">+</button>

                </div>

            </div>

            <button class="cart-remove">
                Remove
            </button>
        `;

        itemElement.querySelector('.decrease')
            .addEventListener('click', () => {
                changeQuantity(item.id, -1);
            });

        itemElement.querySelector('.increase')
            .addEventListener('click', () => {
                changeQuantity(item.id, 1);
            });

        itemElement.querySelector('.cart-remove')
            .addEventListener('click', () => {
                removeFromCart(item.id);
            });

        cartBody.appendChild(itemElement);
    });

    const total = cart.reduce((sum, item) => {
        const price = calculateDiscountedPrice(
            item.price,
            item.discountPercentage
        );

        return sum + price * item.quantity;
    }, 0);

    const totalElement = document.createElement('div');

    totalElement.className = 'cart-total';

    totalElement.innerHTML = `
        <span>Total</span>
        <span>$${total.toFixed(2)}</span>
    `;

    cartBody.appendChild(totalElement);
}

function changeQuantity(id, amount) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        removeFromCart(id);
        return;
    }

    if (item.quantity > item.stock) {
        item.quantity = item.stock;
        alert('Maximum available stock reached.');
    }

    updateCartCount();
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);

    updateCartCount();
    renderCart();
}

cartButton.addEventListener('click', () => {
    renderCart();
    cartModal.classList.remove('hidden');
});

closeCart.addEventListener('click', () => {
    cartModal.classList.add('hidden');
});

cartOverlay.addEventListener('click', () => {
    cartModal.classList.add('hidden');
});

// --------------------------------------------------
// 11. HERO BUTTON
// --------------------------------------------------

shopNow.addEventListener('click', () => {
    document.getElementById('catalog')
        .scrollIntoView({ behavior: 'smooth' });
});

// --------------------------------------------------
// 12. HOME RESET
// --------------------------------------------------

document.getElementById('homeLink').addEventListener('click', event => {
    event.preventDefault();

    currentPage = 1;
    currentSearch = '';
    currentCategory = '';

    searchInput.value = '';
    catalogSearch.value = '';
    categorySelect.value = '';

    loadProducts();
});

// --------------------------------------------------
// 13. ESCAPE KEY
// --------------------------------------------------

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        modal.classList.add('hidden');
        cartModal.classList.add('hidden');
    }
});

// --------------------------------------------------
// 14. INITIALIZE
// --------------------------------------------------

async function init() {
    await loadCategories();
    await loadProducts();
}

init();
