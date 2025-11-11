// Flower data
const flowers = [
    { id: 1, name: 'Malle', image: 'images/malle.jpg' },
    { id: 2, name: 'Jaji', image: 'images/jaji.jpg' },
    { id: 3, name: 'Kanakam', image: 'images/kanakam.jpg' },
    { id: 4, name: 'Chamundi', image: 'images/chamundi.jpg' },
    { id: 5, name: 'Rose', image: 'images/rose.jpg' },
    { id: 6, name: 'Gulabi', image: 'images/gulabi.jpg' }
];

// UPI ID for QR code (user should replace this with their actual UPI ID)
const UPI_ID = 'your-upi-id@paytm'; // Replace with actual UPI ID

// Cart state
let cart = [];

// Initialize the page
document.addEventListener('DOMContentLoaded', () => {
    loadCart();
    renderFlowers();
    setupEventListeners();
    updateCartUI();
});

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('pskFlowersCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('pskFlowersCart', JSON.stringify(cart));
}

// Render flowers grid
function renderFlowers() {
    const flowersGrid = document.getElementById('flowersGrid');
    flowersGrid.innerHTML = '';

    flowers.forEach(flower => {
        const flowerCard = document.createElement('div');
        flowerCard.className = 'flower-card';
        flowerCard.innerHTML = `
            <img src="${flower.image}" alt="${flower.name}" class="flower-image" onerror="this.src='https://via.placeholder.com/250x250?text=${flower.name}'">
            <div class="flower-info">
                <h3 class="flower-name">${flower.name}</h3>
                <button class="add-to-cart-btn" onclick="addToCart(${flower.id})">
                    Add to Cart
                </button>
            </div>
        `;
        flowersGrid.appendChild(flowerCard);
    });
}

// Add flower to cart
function addToCart(flowerId) {
    const flower = flowers.find(f => f.id === flowerId);
    if (!flower) return;

    const existingItem = cart.find(item => item.id === flowerId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: flower.id,
            name: flower.name,
            image: flower.image,
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    
    // Show cart if it's closed
    document.getElementById('cartSection').classList.add('active');
}

// Remove item from cart
function removeFromCart(flowerId) {
    cart = cart.filter(item => item.id !== flowerId);
    saveCart();
    updateCartUI();
}

// Update quantity
function updateQuantity(flowerId, change) {
    const item = cart.find(item => item.id === flowerId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(flowerId);
    } else {
        saveCart();
        updateCartUI();
    }
}

// Clear cart
function clearCart() {
    if (cart.length === 0) return;
    
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveCart();
        updateCartUI();
    }
}

// Update cart UI
function updateCartUI() {
    const cartItems = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    
    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items display
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image" onerror="this.src='https://via.placeholder.com/60x60?text=${item.name}'">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        <button class="remove-item-btn" onclick="removeFromCart(${item.id})">Remove</button>
                    </div>
                </div>
            </div>
        `).join('');
    }
}

// Generate QR code
function generateQRCode() {
    const qrContainer = document.getElementById('qrCodeContainer');
    qrContainer.innerHTML = '';
    
    // Create UPI payment URL
    const upiUrl = `upi://pay?pa=${UPI_ID}&pn=PSK Flowers&am=&cu=INR&tn=Flower Purchase`;
    
    // Generate QR code using qrcode.js library
    new QRCode(qrContainer, {
        text: upiUrl,
        width: 256,
        height: 256,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });
}

// Setup event listeners
function setupEventListeners() {
    // Cart toggle
    document.getElementById('cartToggle').addEventListener('click', () => {
        document.getElementById('cartSection').classList.toggle('active');
    });

    // Close cart
    document.getElementById('closeCart').addEventListener('click', () => {
        document.getElementById('cartSection').classList.remove('active');
    });

    // Clear cart
    document.getElementById('clearCart').addEventListener('click', clearCart);

    // Checkout button
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        generateQRCode();
        document.getElementById('paymentSection').classList.add('active');
    });

    // Close payment
    document.getElementById('closePayment').addEventListener('click', () => {
        document.getElementById('paymentSection').classList.remove('active');
    });

    // Close payment on background click
    document.getElementById('paymentSection').addEventListener('click', (e) => {
        if (e.target.id === 'paymentSection') {
            document.getElementById('paymentSection').classList.remove('active');
        }
    });
}

// Make functions globally available for onclick handlers
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;

