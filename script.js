const products = [
    {
        id: 1,
        name: "Lavender & Bergamot",
        price: 32.00,
        image: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&q=80&w=600",
        description: "A calming blend of French lavender and citrusy bergamot."
    },
    {
        id: 2,
        name: "Midnight Oud",
        price: 45.00,
        image: "https://images.unsplash.com/photo-1596433809252-260c2745dfdd?auto=format&fit=crop&q=80&w=600",
        description: "Deep, mysterious woody notes with a hint of spice."
    },
    {
        id: 3,
        name: "Golden Santal",
        price: 38.00,
        image: "https://images.unsplash.com/photo-1572726710708-21bc915e9569?auto=format&fit=crop&q=80&w=600",
        description: "Creamy sandalwood paired with amber and musk."
    },
    {
        id: 4,
        name: "Wild Rose & Fig",
        price: 35.00,
        image: "https://images.unsplash.com/photo-1605651202774-7d573fd3f12d?auto=format&fit=crop&q=80&w=600",
        description: "A romantic bouquet of garden roses and sweet fig."
    },
    {
        id: 5,
        name: "Cedarwood & Pine",
        price: 28.00,
        image: "https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&q=80&w=600",
        description: "Fresh forest scents to bring nature indoors."
    },
    {
        id: 6,
        name: "Vanilla Bean",
        price: 30.00,
        image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=600",
        description: "Warm, comforting vanilla with a touch of bourbon."
    }
];

let cart = JSON.parse(localStorage.getItem('candle_cart')) || [];

// DOM Elements
const productGrid = document.getElementById('product-grid');
const cartCount = document.getElementById('cart-count');
const cartBtn = document.getElementById('cart-btn');
const themeToggle = document.getElementById('theme-toggle');
const homeLink = document.getElementById('home-link');
const pages = document.querySelectorAll('.page-section');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartSummary = document.getElementById('cart-summary');
const cartEmptyMsg = document.getElementById('cart-empty-msg');
const checkoutBtn = document.getElementById('checkout-btn');
const orderItems = document.getElementById('order-items');
const orderTotal = document.getElementById('order-total');

// Initialize
function init() {
    renderProducts();
    updateCartUI();
    setupEventListeners();
    initPayPal();
}

function renderProducts() {
    if (!productGrid) return;
    productGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <span class="product-price">$${product.price.toFixed(2)}</span>
                <button class="btn btn-outline full-width" onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
}

// Navigation
function showPage(pageId) {
    pages.forEach(page => {
        page.classList.remove('active');
        if (page.id === pageId) {
            page.classList.add('active');
        }
    });
    window.scrollTo(0, 0);
    
    if (pageId === 'cart-page') renderCart();
    if (pageId === 'checkout-page') renderCheckout();
}

// Cart Logic
window.addToCart = function(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    showToast(`${product.name} added to cart`);
};

window.removeFromCart = function(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartUI();
    renderCart();
};

function saveCart() {
    localStorage.setItem('candle_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = count;
}

function renderCart() {
    if (cart.length === 0) {
        cartEmptyMsg.classList.remove('hidden');
        cartSummary.classList.add('hidden');
        cartItemsContainer.innerHTML = '';
    } else {
        cartEmptyMsg.classList.add('hidden');
        cartSummary.classList.remove('hidden');
        
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <h3>${item.name}</h3>
                    <p>$${item.price.toFixed(2)} x ${item.quantity}</p>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
                </div>
                <div class="cart-item-total">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `).join('');
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartSubtotal.textContent = `$${total.toFixed(2)}`;
    }
}

function renderCheckout() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    orderTotal.textContent = `$${total.toFixed(2)}`;
    
    orderItems.innerHTML = cart.map(item => `
        <div class="summary-line">
            <span>${item.name} (x${item.quantity})</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
    `).join('');
}

// UI Helpers
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.getElementById('toast-container').appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// PayPal Integration
function initPayPal() {
    if (window.paypal) {
        paypal.Buttons({
            createOrder: function(data, actions) {
                const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                return actions.order.create({
                    purchase_units: [{
                        amount: { value: total.toFixed(2) }
                    }]
                });
            },
            onApprove: function(data, actions) {
                return actions.order.capture().then(function(details) {
                    alert('Transaction completed by ' + details.payer.name.given_name);
                    cart = [];
                    saveCart();
                    updateCartUI();
                    showPage('home-page');
                });
            }
        }).render('#paypal-button-container');
    }
}

// Event Listeners
function setupEventListeners() {
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
    });

    cartBtn.addEventListener('click', () => showPage('cart-page'));
    homeLink.addEventListener('click', () => showPage('home-page'));
    checkoutBtn.addEventListener('click', () => showPage('checkout-page'));
    document.getElementById('back-to-shop')?.addEventListener('click', () => showPage('home-page'));
}

// Toast Styles
const style = document.createElement('style');
style.textContent = `
    #toast-container {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        z-index: 2000;
    }
    .toast {
        background-color: var(--accent-color);
        color: white;
        padding: 1rem 2rem;
        margin-top: 0.5rem;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
    }
    @keyframes slideIn {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
    }
`;
document.head.appendChild(style);

init();
