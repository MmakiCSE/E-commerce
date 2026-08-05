// E-Commerce State Management Engine
class StoreEngine {
  constructor() {
    this.cart = JSON.parse(localStorage.getItem('techCart')) || [];
    this.vatRate = 0.14; // 14% localized VAT
    this.init();
  }

  init() {
    this.updateCartUI();
    this.bindCartButtons();
    this.bindFilters();
    this.bindCheckout();
    this.bindReviews();
    this.bindContactRouting();
  }

  // --- Cart Engine ---
  addToCart(id, name, price) {
    const item = this.cart.find(i => i.id === id);
    if (item) item.qty++;
    else this.cart.push({ id, name, price: parseFloat(price), qty: 1 });
    
    this.saveCart();
    this.updateCartUI();
    this.showToast(`${name} added to secure cart.`);
  }

  saveCart() { 
    localStorage.setItem('techCart', JSON.stringify(this.cart)); 
  }

  updateCartUI() {
    const counters = document.querySelectorAll('.cart-counter');
    const totalQty = this.cart.reduce((sum, item) => sum + item.qty, 0);
    counters.forEach(c => c.innerText = totalQty);

    const checkoutList = document.getElementById('checkout-list');
    const subtotalEl = document.getElementById('checkout-subtotal');
    const vatEl = document.getElementById('checkout-vat');
    const totalEl = document.getElementById('checkout-total');

    if (checkoutList && subtotalEl && vatEl && totalEl) {
      checkoutList.innerHTML = '';
      let subtotal = 0;
      
      this.cart.forEach(item => {
        subtotal += item.price * item.qty;
        checkoutList.innerHTML += `
          <li class="list-group-item d-flex justify-content-between glass-card mb-2">
            <div>
              <h6 class="my-0 text-white">${item.name}</h6>
              <small class="text-muted">Qty: ${item.qty}</small>
            </div>
            <span class="text-neon">BWP ${(item.price * item.qty).toFixed(2)}</span>
          </li>`;
      });

      const vat = subtotal * this.vatRate;
      const total = subtotal + vat;
      
      subtotalEl.innerText = `BWP ${subtotal.toFixed(2)}`;
      vatEl.innerText = `BWP ${vat.toFixed(2)}`;
      totalEl.innerText = `BWP ${total.toFixed(2)}`;
    }
  }

  bindCartButtons() {
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const card = e.currentTarget.closest('.product-card');
        if (card) {
          this.addToCart(card.dataset.id, card.dataset.name, card.dataset.price);
        }
      });
    });
  }

  // --- Dynamic Filtering ---
  bindFilters() {
    const filterLinks = document.querySelectorAll('.cat-filter');
    filterLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const category = e.target.dataset.cat;
        document.querySelectorAll('.product-card').forEach(card => {
          const wrapper = card.parentElement;
          if (category === 'all' || card.dataset.category === category) {
            wrapper.style.display = 'block';
          } else {
            wrapper.style.display = 'none';
          }
        });
      });
    });
  }

  // --- Form & Checkout Validation ---
  bindCheckout() {
    const form = document.getElementById('payment-form');
    const cardInput = document.getElementById('cc-number');
    
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const cardNum = cardInput ? cardInput.value.replace(/\s/g, '') : '';
        
        if (!/^\d{16}$/.test(cardNum)) {
          alert('Invalid card format. Requires 16 digits.');
          return;
        }

        const terminal = document.getElementById('payment-terminal');
        if (terminal) {
          terminal.innerHTML = `
            <div class="text-center py-5">
              <i class="fa-solid fa-circle-check text-success" style="font-size: 4rem;"></i>
              <h3 class="text-white mt-3">Payment Successful</h3>
              <p class="text-muted">Order routed to dispatch. A receipt has been emailed.</p>
            </div>`;
        }

        this.cart = [];
        this.saveCart();
        this.updateCartUI();
      });
    }

    if (cardInput) {
      cardInput.addEventListener('input', (e) => {
        // Strip non-digits and group in 4s
        let val = e.target.value.replace(/\D/g, '').substring(0, 16);
        e.target.value = val.replace(/(.{4})/g, '$1 ').trim();
      });
    }
  }

  // --- Contact Routing Logic ---
  bindContactRouting() {
    const issueSelect = document.getElementById('issue-type');
    const dynamicPanel = document.getElementById('dynamic-advice-panel');
    
    if (!issueSelect || !dynamicPanel) return;

    issueSelect.addEventListener('change', (e) => {
      dynamicPanel.innerHTML = '';
      if (e.target.value === 'hardware') {
        dynamicPanel.innerHTML = '<div class="alert alert-info">For hardware upgrades (e.g., RAM/SSD installations), please have your device model number ready.</div>';
      } else if (e.target.value === 'software') {
        dynamicPanel.innerHTML = '<div class="alert alert-warning">Check our troubleshooting FAQ before submitting software logs.</div>';
      }
    });
  }

  // --- Interactive Review DOM ---
  bindReviews() {
    const stars = document.querySelectorAll('.star-select');
    let currentRating = 5;

    stars.forEach(star => {
      star.addEventListener('click', (e) => {
        currentRating = parseInt(e.target.dataset.val, 10);
        stars.forEach(s => {
          const val = parseInt(s.dataset.val, 10);
          s.style.color = val <= currentRating ? '#ffc107' : '#555';
        });
      });
    });

    const btn = document.getElementById('submit-review');
    if (btn) {
      btn.addEventListener('click', () => {
        const textEl = document.getElementById('review-text');
        const timeline = document.getElementById('review-timeline');
        
        if (!textEl || !timeline || !textEl.value.trim()) return;

        const html = `
          <div class="glass-card p-3 mb-3 border-start border-4 border-info">
            <div class="text-warning mb-1">${'★'.repeat(currentRating)}${'☆'.repeat(5 - currentRating)}</div>
            <p class="mb-0 text-white">"${textEl.value.trim()}"</p>
            <small class="text-muted">- Verified User (Just Now)</small>
          </div>`;

        timeline.insertAdjacentHTML('afterbegin', html);
        textEl.value = '';
      });
    }
  }

  showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'position-fixed bottom-0 end-0 m-3 p-3 glass-card text-white shadow';
    toast.style.zIndex = '1050';
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }
}

document.addEventListener('DOMContentLoaded', () => new StoreEngine());