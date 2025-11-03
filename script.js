// Global variables
let cart = [];
let products = [
    {
        id: 1,
        name: "Record Paper",
        price: 10,
        description: "7 sheets of record paper",
        icon: "fas fa-file-alt",
        category: "paper"
    },
    {
        id: 2,
        name: "Blue Pen",
        price: 10,
        description: "Smooth writing blue pen",
        icon: "fas fa-pen",
        category: "writing"
    },
    {
        id: 3,
        name: "Black Pen",
        price: 10,
        description: "Smooth writing black pen",
        icon: "fas fa-pen",
        category: "writing"
    },
    {
        id: 4,
        name: "Red Pen",
        price: 10,
        description: "Smooth writing red pen",
        icon: "fas fa-pen",
        category: "writing"
    },
    {
        id: 5,
        name: "Gel Pen",
        price: 15,
        description: "Premium gel pen for smooth writing",
        icon: "fas fa-pen-fancy",
        category: "writing"
    },
    {
        id: 6,
        name: "Scale",
        price: 10,
        description: "15cm plastic scale",
        icon: "fas fa-ruler",
        category: "tools"
    },
    {
        id: 7,
        name: "Eraser",
        price: 5,
        description: "Soft white eraser",
        icon: "fas fa-eraser",
        category: "writing"
    },
    {
        id: 8,
        name: "Pencil",
        price: 5,
        description: "HB pencil with eraser",
        icon: "fas fa-pencil-alt",
        category: "writing"
    },
    {
        id: 9,
        name: "Sharpener",
        price: 8,
        description: "Metal pencil sharpener",
        icon: "fas fa-cut",
        category: "tools"
    },
    {
        id: 10,
        name: "Stapler",
        price: 25,
        description: "Mini stapler with pins",
        icon: "fas fa-thumbtack",
        category: "tools"
    },
    {
        id: 11,
        name: "Sticky Notes",
        price: 20,
        description: "Pack of 100 sticky notes",
        icon: "fas fa-sticky-note",
        category: "paper"
    },
    {
        id: 12,
        name: "Notebook",
        price: 30,
        description: "100 pages spiral notebook",
        icon: "fas fa-book",
        category: "paper"
    }
];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    updateCartCount();
    setupEventListeners();
    setMinDate();
});

// Set minimum date for pickup (today)
function setMinDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('pickup-date').min = today;
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            document.getElementById(targetId).scrollIntoView({ behavior: 'smooth' });
            
            // Update active nav link
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Printing form calculations
    document.getElementById('copies').addEventListener('input', calculatePrintCost);
    document.getElementById('print-type').addEventListener('change', calculatePrintCost);
    document.getElementById('paper-size').addEventListener('change', calculatePrintCost);

    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });

    // Checkout form submission
    document.getElementById('checkout-form').addEventListener('submit', function(e) {
        e.preventDefault();
        placeOrder();
    });
}

// Load products into the grid
function loadProducts() {
    const productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';

    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <div class="product-image">
            <i class="${product.icon}"></i>
        </div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <div class="product-price">₹${product.price}</div>
            <p class="product-description">${product.description}</p>
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="decreaseQuantity(${product.id})">-</button>
                <span class="quantity-display" id="qty-${product.id}">0</span>
                <button class="quantity-btn" onclick="increaseQuantity(${product.id})">+</button>
            </div>
            <button class="btn btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
        </div>
    `;
    return card;
}

// Quantity controls
function increaseQuantity(productId) {
    const display = document.getElementById(`qty-${productId}`);
    let quantity = parseInt(display.textContent) || 0;
    display.textContent = quantity + 1;
}

function decreaseQuantity(productId) {
    const display = document.getElementById(`qty-${productId}`);
    let quantity = parseInt(display.textContent) || 0;
    if (quantity > 0) {
        display.textContent = quantity - 1;
    }
}

// Add product to cart
function addToCart(productId = null) {
    if (productId) {
        // Add stationary product
        const product = products.find(p => p.id === productId);
        const quantity = parseInt(document.getElementById(`qty-${productId}`).textContent) || 0;
        
        if (quantity > 0) {
            const existingItem = cart.find(item => item.id === productId && item.type === 'product');
            
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({
                    id: productId,
                    name: product.name,
                    price: product.price,
                    quantity: quantity,
                    type: 'product'
                });
            }
            
            // Reset quantity display
            document.getElementById(`qty-${productId}`).textContent = '0';
            updateCartCount();
            updateCartDisplay();
            showNotification(`${product.name} added to cart!`);
        }
    } else {
        // Add printing service
        const fileInput = document.getElementById('document-upload');
        const copies = parseInt(document.getElementById('copies').value);
        const printType = document.getElementById('print-type').value;
        const paperSize = document.getElementById('paper-size').value;
        
        if (!fileInput.files[0]) {
            showNotification('Please select a document to print', 'error');
            return;
        }
        
        if (copies <= 0) {
            showNotification('Please enter a valid number of copies', 'error');
            return;
        }
        
        const fileName = fileInput.files[0].name;
        const totalCost = calculatePrintCost();
        
        cart.push({
            id: Date.now(),
            name: `Printing: ${fileName}`,
            price: totalCost,
            quantity: 1,
            type: 'printing',
            details: {
                fileName: fileName,
                copies: copies,
                printType: printType,
                paperSize: paperSize,
                file: fileInput.files[0]
            }
        });
        
        // Reset form
        fileInput.value = '';
        document.getElementById('copies').value = '1';
        updateCartCount();
        updateCartDisplay();
        showNotification('Printing job added to cart!');
    }
}

// Calculate printing cost
function calculatePrintCost() {
    const copies = parseInt(document.getElementById('copies').value) || 0;
    const printType = document.getElementById('print-type').value;
    const paperSize = document.getElementById('paper-size').value;
    
    let costPerPage = 0;
    
    // Base cost per page
    if (printType === 'black-white') {
        costPerPage = 2;
    } else if (printType === 'color') {
        costPerPage = 5;
    }
    
    // Additional cost for A3 size
    if (paperSize === 'a3') {
        costPerPage += 3;
    }
    
    const totalCost = costPerPage * copies;
    document.getElementById('print-cost').textContent = `Total Cost: ₹${totalCost}`;
    
    return totalCost;
}

// Update cart count
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = totalItems;
}

// Update cart display
function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #6c757d;">Your cart is empty</p>';
        updateCartSummary();
        return;
    }
    
    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        if (item.type === 'printing') {
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Copies: ${item.details.copies} | Type: ${item.details.printType} | Size: ${item.details.paperSize}</p>
                </div>
                <div class="cart-item-price">₹${item.price}</div>
                <button class="btn btn-secondary" onclick="removeFromCart(${index})">Remove</button>
            `;
        } else {
            cartItem.innerHTML = `
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Quantity: ${item.quantity}</p>
                </div>
                <div class="cart-item-price">₹${item.price * item.quantity}</div>
                <button class="btn btn-secondary" onclick="removeFromCart(${index})">Remove</button>
            `;
        }
        
        cartItems.appendChild(cartItem);
    });
    
    updateCartSummary();
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartCount();
    updateCartDisplay();
    showNotification('Item removed from cart');
}

// Update cart summary
function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => {
        if (item.type === 'printing') {
            return sum + item.price;
        } else {
            return sum + (item.price * item.quantity);
        }
    }, 0);
    
    document.getElementById('subtotal').textContent = `₹${subtotal}`;
    document.getElementById('total').textContent = `₹${subtotal}`;
}

// Proceed to checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    // Update modal cart items
    const modalCartItems = document.getElementById('modal-cart-items');
    modalCartItems.innerHTML = '';
    
    cart.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.style.marginBottom = '0.5rem';
        itemDiv.style.padding = '0.5rem';
        itemDiv.style.borderBottom = '1px solid #dee2e6';
        
        if (item.type === 'printing') {
            itemDiv.innerHTML = `
                <strong>${item.name}</strong><br>
                <small>Copies: ${item.details.copies} | Type: ${item.details.printType} | Size: ${item.details.paperSize}</small><br>
                <strong>₹${item.price}</strong>
            `;
        } else {
            itemDiv.innerHTML = `
                <strong>${item.name}</strong><br>
                <small>Quantity: ${item.quantity}</small><br>
                <strong>₹${item.price * item.quantity}</strong>
            `;
        }
        
        modalCartItems.appendChild(itemDiv);
    });
    
    // Update modal total
    const total = cart.reduce((sum, item) => {
        if (item.type === 'printing') {
            return sum + item.price;
        } else {
            return sum + (item.price * item.quantity);
        }
    }, 0);
    
    document.getElementById('modal-total').textContent = `₹${total}`;
    
    // Show checkout modal
    document.getElementById('checkout-modal').style.display = 'block';
}

// Place order
function placeOrder() {
    const formData = new FormData(document.getElementById('checkout-form'));
    const orderData = {
        studentName: formData.get('student-name') || document.getElementById('student-name').value,
        studentId: formData.get('student-id') || document.getElementById('student-id').value,
        phone: formData.get('phone') || document.getElementById('phone').value,
        pickupDate: formData.get('pickup-date') || document.getElementById('pickup-date').value,
        pickupTime: formData.get('pickup-time') || document.getElementById('pickup-time').value,
        items: cart,
        total: cart.reduce((sum, item) => {
            if (item.type === 'printing') {
                return sum + item.price;
            } else {
                return sum + (item.price * item.quantity);
            }
        }, 0),
        orderId: generateOrderId()
    };
    
    // Store order in localStorage (in a real app, this would go to a database)
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(orderData);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Show success modal
    showSuccessModal(orderData);
    
    // Clear cart
    cart = [];
    updateCartCount();
    updateCartDisplay();
    
    // Close checkout modal
    document.getElementById('checkout-modal').style.display = 'none';
    
    // Reset form
    document.getElementById('checkout-form').reset();
}

// Generate order ID
function generateOrderId() {
    return 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
}

// Show success modal
function showSuccessModal(orderData) {
    const orderDetails = document.getElementById('order-details');
    orderDetails.innerHTML = `
        <p><strong>Order ID:</strong> ${orderData.orderId}</p>
        <p><strong>Name:</strong> ${orderData.studentName}</p>
        <p><strong>Student ID:</strong> ${orderData.studentId}</p>
        <p><strong>Pickup Date:</strong> ${orderData.pickupDate}</p>
        <p><strong>Pickup Time:</strong> ${orderData.pickupTime}</p>
        <p><strong>Total Amount:</strong> ₹${orderData.total}</p>
        <p><strong>Items:</strong></p>
        <ul>
            ${orderData.items.map(item => {
                if (item.type === 'printing') {
                    return `<li>${item.name} - ₹${item.price}</li>`;
                } else {
                    return `<li>${item.name} (Qty: ${item.quantity}) - ₹${item.price * item.quantity}</li>`;
                }
            }).join('')}
        </ul>
    `;
    
    document.getElementById('success-modal').style.display = 'block';
}

// Close success modal
function closeSuccessModal() {
    document.getElementById('success-modal').style.display = 'none';
}

// Show notification
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 3000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        ${type === 'error' ? 'background-color: #e74c3c;' : 'background-color: #27ae60;'}
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Smooth scrolling for navigation
function smoothScroll(targetId) {
    const target = document.getElementById(targetId);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
    }
} 