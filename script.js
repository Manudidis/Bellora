
/* ==========================================
   BELLORA LUXURY BEAUTY STORE
   Complete Shopping & Customer Experience
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // STORAGE
    // =====================================

    const getData = (key, fallback) => {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    };

    const saveData = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    };

    let cart = getData("bellora_cart", []);
    let wishlist = getData("bellora_wishlist", []);
    let reviews = getData("bellora_reviews", []);
    let points = getData("bellora_points", 0);
    let orders = getData("bellora_orders", []);
    let customer = getData("bellora_customer", null);
    let usedCoupons = getData("bellora_used_coupons", []);

    const products = [
        { name: "Hydrating Face Serum", price: 2500 },
        { name: "Luxury Lipstick", price: 1800 },
        { name: "Signature Perfume", price: 4500 },
        { name: "Beauty Makeup Set", price: 3200 }
    ];

    let activeCategory = "all";
    let currentRating = 5;
    let activeCoupon = null;

    const money = amount =>
        "Rs. " + Number(amount).toLocaleString("en-LK");

    const safe = value =>
        String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    // =====================================
    // NOTIFICATION SYSTEM
    // =====================================

    const notify = message => {
        let toast = document.getElementById("bellora-toast");

        if (!toast) {
            toast = document.createElement("div");
            toast.id = "bellora-toast";
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.classList.add("show");

        clearTimeout(window.belloraToastTimer);

        window.belloraToastTimer = setTimeout(() => {
            toast.classList.remove("show");
        }, 2800);
    };

    // =====================================
    // CREATE WEBSITE SECTIONS
    // =====================================

    const style = document.createElement("style");

    style.textContent = `
        .bellora-panel {
            background: #fffdf9;
            border: 1px solid #eadcc8;
            padding: 25px;
            margin: 25px auto;
            max-width: 1100px;
            color: #55443d;
            border-radius: 8px;
        }

        .bellora-panel h2 {
            font-family: 'Playfair Display', serif;
            color: #9d7840;
            margin-bottom: 18px;
        }

        .bellora-panel button,
        .bellora-modal button {
            background: linear-gradient(135deg,#d7b979,#a98242);
            border: none;
            color: white;
            padding: 11px 20px;
            cursor: pointer;
            margin: 5px;
            border-radius: 3px;
            font-family: 'Poppins', sans-serif;
        }

        .bellora-panel input,
        .bellora-panel textarea,
        .bellora-modal input,
        .bellora-modal textarea,
        .bellora-modal select {
            width: 100%;
            padding: 12px;
            margin: 8px 0;
            border: 1px solid #e3d5c3;
            background: white;
            font-family: 'Poppins', sans-serif;
        }

        .bellora-modal {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(30,20,15,.65);
            z-index: 5000;
            justify-content: center;
            align-items: center;
            padding: 15px;
        }

        .bellora-modal.active {
            display: flex;
        }

        .bellora-modal-content {
            background: #fffdf9;
            padding: 30px;
            width: 100%;
            max-width: 550px;
            max-height: 85vh;
            overflow-y: auto;
            border-radius: 8px;
        }

        .bellora-modal h2 {
            font-family: 'Playfair Display',serif;
            color: #9d7840;
        }

        .cart-row {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            padding: 12px 0;
            border-bottom: 1px solid #eadcc8;
            align-items: center;
        }

        .cart-row button {
            padding: 5px 10px;
        }

        .bellora-stars {
            color: #c6a15b;
            font-size: 22px;
            cursor: pointer;
        }

        .bellora-offer {
            background: linear-gradient(120deg,#55443d,#9d7840);
            color: white;
            text-align: center;
            padding: 35px 15px;
            margin: 30px 0;
        }

        .bellora-offer h2 {
            color: #f4dfb1;
            font-family: 'Playfair Display',serif;
        }

        .bellora-review {
            padding: 18px;
            margin: 12px 0;
            background: #faf7f1;
            border-left: 3px solid #c6a15b;
        }

        .bellora-product-actions {
            display: flex;
            justify-content: center;
            flex-wrap: wrap;
            gap: 5px;
        }

        .bellora-wish {
            background: #fff !important;
            color: #a98242 !important;
            border: 1px solid #c6a15b !important;
        }

        .bellora-filter {
            padding: 10px;
            border: 1px solid #d7b979;
            background: white;
            margin: 5px;
            cursor: pointer;
            color: #80643c;
        }

        #bellora-toast {
            position: fixed;
            bottom: 25px;
            right: 20px;
            background: #55443d;
            color: white;
            padding: 15px 24px;
            z-index: 6000;
            opacity: 0;
            transform: translateY(20px);
            transition: .3s;
            pointer-events: none;
            border-left: 3px solid #d7b979;
        }

        #bellora-toast.show {
            opacity: 1;
            transform: translateY(0);
        }

        .bellora-bonus {
            color: #9d7840;
            font-weight: 600;
            background: #f7efe2;
            padding: 15px;
            margin: 15px 0;
        }

        @media(max-width:600px) {
            .bellora-modal-content {
                padding: 18px;
            }
            .cart-row {
                flex-wrap: wrap;
            }
        }
    `;

    document.head.appendChild(style);

    // =====================================
    // PROMOTIONAL BANNER
    // =====================================

    const hero = document.querySelector(".hero");

    const offerBanner = document.createElement("section");

    offerBanner.className = "bellora-offer";

    offerBanner.innerHTML = `
        <p>✨ A LITTLE BEAUTY, A LITTLE LUXURY ✨</p>
        <h2>Season of Beauty</h2>
        <p>Enjoy 10% OFF your first eligible order!</p>
        <p>Use code: <strong>GLOW10</strong></p>
        <button onclick="document.getElementById('products').scrollIntoView({behavior:'smooth'})">
            EXPLORE OFFERS
        </button>
        <small style="display:block;margin-top:10px">
            Promotional offer subject to eligibility and terms.
        </small>
    `;

    if (hero) hero.after(offerBanner);

    // =====================================
    // SEARCH AND CATEGORY FILTER
    // =====================================

    const productSection = document.querySelector("#products");

    const searchPanel = document.createElement("div");

    searchPanel.className = "bellora-panel";

    searchPanel.innerHTML = `
        <h2>Find Your Beauty Favourite</h2>

        <input type="search"
            id="bellora-search"
            placeholder="Search your favourite products...">

        <div style="margin-top:12px">
            <button class="bellora-filter" data-category="all">All</button>
            <button class="bellora-filter" data-category="skincare">Skincare</button>
            <button class="bellora-filter" data-category="makeup">Makeup</button>
            <button class="bellora-filter" data-category="fragrance">Fragrance</button>
        </div>
    `;

    if (productSection) {
        productSection.insertBefore(
            searchPanel,
            productSection.querySelector(".product-container")
        );
    }

    const productCards = [
        ...document.querySelectorAll(".product-card")
    ];

    productCards.forEach((card, index) => {

        card.dataset.category =
            ["skincare", "makeup", "fragrance", "makeup"][index]
            || "other";

        const name = card.querySelector("h3")?.textContent.trim();

        const product = products.find(p => p.name === name);

        if (product) {
            const button = card.querySelector("button");

            if (button) {
                button.insertAdjacentHTML(
                    "afterend",
                    `<button class="bellora-wish"
                        onclick="toggleWishlist('${safe(name)}')">
                        ♡ Wishlist
                    </button>`
                );
            }
        }

    });

    function filterProducts() {

        const search = (
            document.getElementById("bellora-search")?.value || ""
        ).toLowerCase();

        productCards.forEach(card => {

            const name = card.querySelector("h3")?.textContent.toLowerCase() || "";

            const category = card.dataset.category;

            const matchesSearch = name.includes(search);

            const matchesCategory =
                activeCategory === "all" ||
                category === activeCategory;

            card.style.display =
                matchesSearch && matchesCategory ? "" : "none";
        });
    }

    document.getElementById("bellora-search")
        ?.addEventListener("input", filterProducts);

    searchPanel.querySelectorAll("[data-category]")
        .forEach(button => {

            button.addEventListener("click", () => {

                activeCategory = button.dataset.category;

                filterProducts();

            });

        });

    // =====================================
    // WISHLIST
    // =====================================

    window.toggleWishlist = name => {

        if (wishlist.includes(name)) {
            wishlist = wishlist.filter(item => item !== name);
            notify("Removed from your wishlist.");
        } else {
            wishlist.push(name);
            notify("Added to your wishlist! ♡");
        }

        saveData("bellora_wishlist", wishlist);

        renderWishlist();
    };

    // =====================================
    // SHOPPING CART
    // =====================================

    const cartButton = document.querySelector(".cart");

    if (cartButton) {
        cartButton.innerHTML = `🛍️ My Cart (<span id="cart-count">0</span>)`;
        cartButton.style.cursor = "pointer";

        cartButton.addEventListener("click", openCart);
    }

    window.addToCart = (name, price) => {

        price = Number(price);

        if (!Number.isFinite(price) || price <= 0) {
            notify("Invalid product price.");
            return;
        }

        const existing = cart.find(item => item.name === name);

        if (existing) {
            existing.quantity++;
        } else {
            cart.push({
                name,
                price,
                quantity: 1
            });
        }

        saveData("bellora_cart", cart);

        updateCartCount();

        notify(name + " added to your cart! ♡");
    };

    function updateCartCount() {

        const count = cart.reduce(
            (sum, item) => sum + item.quantity,
            0
        );

        const element = document.getElementById("cart-count");

        if (element) element.textContent = count;
    }

    function getSubtotal() {

        return cart.reduce(
            (sum, item) =>
                sum + item.price * item.quantity,
            0
        );
    }

    window.changeQuantity = (index, amount) => {

        cart[index].quantity += amount;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }

        saveData("bellora_cart", cart);

        renderCart();
        updateCartCount();
    };

    window.removeCartItem = index => {

        cart.splice(index, 1);

        saveData("bellora_cart", cart);

        renderCart();
        updateCartCount();

        notify("Product removed.");
    };

    // =====================================
    // CART MODAL
    // =====================================

    const cartModal = document.createElement("div");

    cartModal.className = "bellora-modal";
    cartModal.id = "bellora-cart-modal";

    cartModal.innerHTML = `
        <div class="bellora-modal-content">

            <h2>Your Shopping Bag 🛍️</h2>

            <div id="bellora-cart-items"></div>

            <div id="bellora-cart-total"></div>

            <div style="margin-top:15px">
                <input id="bellora-coupon"
                    placeholder="Enter coupon code">

                <button onclick="applyCoupon()">
                    Apply Coupon
                </button>
            </div>

            <p id="bellora-coupon-message"></p>

            <div style="margin-top:20px">
                <button onclick="checkout()">PROCEED TO CHECKOUT</button>

                <button class="bellora-wish"
                    onclick="closeCart()">
                    Continue Shopping
                </button>
            </div>

        </div>
    `;

    document.body.appendChild(cartModal);

    window.openCart = () => {
        cartModal.classList.add("active");
        renderCart();
    };

    window.closeCart = () => {
        cartModal.classList.remove("active");
    };

    function renderCart() {

        const items = document.getElementById("bellora-cart-items");

        if (!cart.length) {
            items.innerHTML = "<p>Your shopping bag is empty. Start exploring Bellora!</p>";
        } else {

            items.innerHTML = cart.map((item, index) => `

                <div class="cart-row">

                    <div>
                        <strong>${safe(item.name)}</strong>
                        <p>${money(item.price)} each</p>
                    </div>

                    <div>
                        <button onclick="changeQuantity(${index},-1)">−</button>

                        ${item.quantity}

                        <button onclick="changeQuantity(${index},1)">+</button>
                    </div>

                    <strong>${money(item.price * item.quantity)}</strong>

                    <button onclick="removeCartItem(${index})">Remove</button>

                </div>

            `).join("");

        }

        const subtotal = getSubtotal();

        const discount = calculateDiscount(subtotal);

        document.getElementById("bellora-cart-total").innerHTML = `

            <p>Subtotal: ${money(subtotal)}</p>

            <p>Discount: ${money(discount)}</p>

            <h3 style="color:#9d7840;margin-top:12px">
                Total: ${money(subtotal - discount)}
            </h3>

            <p>Estimated delivery: Rs. 350</p>

        `;
    }

    // =====================================
    // COUPON SYSTEM
    // =====================================

    const coupons = {
        GLOW10: 10,
        BELLO20: 20
    };

    window.applyCoupon = () => {

        const code = document.getElementById("bellora-coupon")
            .value.trim().toUpperCase();

        const message = document.getElementById("bellora-coupon-message");

        if (!cart.length) {
            message.textContent = "Add products before using a coupon.";
            return;
        }

        if (!coupons[code]) {
            message.textContent = "Invalid coupon code.";
            return;
        }

        if (usedCoupons.includes(code)) {
            message.textContent = "This coupon has already been used.";
            return;
        }

        activeCoupon = code;

        message.textContent =
            code + " applied! You receive " + coupons[code] + "% off.";

        renderCart();
    };

    function calculateDiscount(subtotal) {

        if (!activeCoupon || !coupons[activeCoupon]) return 0;

        return subtotal * coupons[activeCoupon] / 100;
    }

    // =====================================
    // CHECKOUT
    // =====================================

    const checkoutModal = document.createElement("div");

    checkoutModal.className = "bellora-modal";
    checkoutModal.id = "bellora-checkout-modal";

    checkoutModal.innerHTML = `
        <div class="bellora-modal-content">

            <h2>Complete Your Order</h2>

            <form id="bellora-checkout-form">

                <input name="name" placeholder="Full Name" required>

                <input name="email" type="email"
                    placeholder="Email Address" required>

                <input name="phone" type="tel"
                    placeholder="Phone Number" required>

                <textarea name="address"
                    placeholder="Delivery Address" required></textarea>

                <input name="city" placeholder="City" required>

                <label>Payment Method</label>

                <select name="payment" required>
                    <option value="">Select payment method</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                </select>

                <div id="checkout-summary"></div>

                <button type="submit">PLACE MY ORDER</button>

                <button type="button" class="bellora-wish"
                    onclick="closeCheckout()">
                    Cancel
                </button>

            </form>

        </div>
    `;

    document.body.appendChild(checkoutModal);

    window.checkout = () => {

        if (!cart.length) {
            notify("Your shopping cart is empty.");
            return;
        }

        closeCart();

        const subtotal = getSubtotal();

        const discount = calculateDiscount(subtotal);

        const delivery = 350;

        document.getElementById("checkout-summary").innerHTML = `

            <div class="bellora-bonus">
                Subtotal: ${money(subtotal)}<br>
                Discount: ${money(discount)}<br>
                Delivery: ${money(delivery)}<br>
                Total: ${money(subtotal - discount + delivery)}
            </div>

        `;

        checkoutModal.classList.add("active");
    };

    window.closeCheckout = () => {
        checkoutModal.classList.remove("active");
    };

    document.getElementById("bellora-checkout-form")
        .addEventListener("submit", event => {

            event.preventDefault();

            const form = new FormData(event.target);

            const subtotal = getSubtotal();

            const discount = calculateDiscount(subtotal);

            const total = subtotal - discount + 350;

            const order = {
                id: "BEL" + Date.now(),
                customer: form.get("name"),
                email: form.get("email"),
                phone: form.get("phone"),
                address: form.get("address"),
                city: form.get("city"),
                payment: form.get("payment"),
                items: [...cart],
                total,
                date: new Date().toLocaleString()
            };

            orders.push(order);

            saveData("bellora_orders", orders);

            customer = {
                name: order.customer,
                email: order.email
            };

            saveData("bellora_customer", customer);

            // Earn 1 point for every Rs. 100 spent
            const earned = Math.floor(total / 100);

            points += earned;

            saveData("bellora_points", points);

            if (activeCoupon) {
                usedCoupons.push(activeCoupon);
                saveData("bellora_used_coupons", usedCoupons);
            }

            cart = [];

            saveData("bellora_cart", cart);

            activeCoupon = null;

            updateCartCount();

            closeCheckout();

            event.target.reset();

            notify("Thank you! Your order has been placed.");

            renderLoyalty();

            showOrderConfirmation(order, earned);
        });

    // =====================================
    // ORDER CONFIRMATION
    // =====================================

    function showOrderConfirmation(order, earned) {

        const modal = document.createElement("div");

        modal.className = "bellora-modal active";

        modal.innerHTML = `

            <div class="bellora-modal-content"
                style="text-align:center">

                <h2>Thank You for Shopping! ♡</h2>

                <p>Your Bellora order has been recorded.</p>

                <div class="bellora-bonus">

                    Order Number: ${safe(order.id)}<br><br>

                    Total: ${money(order.total)}<br><br>

                    Loyalty Points Earned: ${earned}

                </div>

                <p>We appreciate your love and support!</p>

                <button id="bellora-confirm-close">
                    CONTINUE SHOPPING
                </button>

            </div>

        `;

        document.body.appendChild(modal);

        modal.querySelector("#bellora-confirm-close")
            .addEventListener("click", () => modal.remove());
    }

    // =====================================
    // LOYALTY PROGRAMME
    // =====================================

    const loyaltySection = document.createElement("section");

    loyaltySection.className = "bellora-panel";

    loyaltySection.id = "bellora-loyalty";

    loyaltySection.innerHTML = `

        <h2>♡ Bellora Beauty Rewards</h2>

        <p>Every purchase brings you closer to a special reward.</p>

        <div class="bellora-bonus">

            <h3>Your Loyalty Points</h3>

            <h1 id="bellora-points">0</h1>

            <p id="bellora-tier">Bronze Member</p>

            <p>Earn 1 point for every Rs. 100 spent.</p>

            <p>100 points = Rs. 100 discount.</p>

        </div>

        <div id="bellora-progress"></div>

        <button onclick="redeemPoints()">
            REDEEM 100 POINTS
        </button>

        <p id="bellora-reward-message"></p>

    `;

    const aboutSection = document.querySelector("#about");

    if (aboutSection) {
        aboutSection.before(loyaltySection);
    }

    function renderLoyalty() {

        const tier =
            points >= 2000 ? "Gold Member ✨" :
            points >= 500 ? "Silver Member ♡" :
            "Bronze Member";

        document.getElementById("bellora-points").textContent = points;

        document.getElementById("bellora-tier").textContent = tier;

        document.getElementById("bellora-progress").textContent =
            points < 500
                ? `${500 - points} more points to Silver Membership`
                : points < 2000
                ? `${2000 - points} more points to Gold Membership`
                : "Congratulations! You are a Gold Member!";
    }

    window.redeemPoints = () => {

        if (points < 100) {
            notify("You need at least 100 points.");
            return;
        }

        points -= 100;

        saveData("bellora_points", points);

        // Save the reward as a coupon for the next order
        saveData("bellora_reward_credit", 100);

        document.getElementById("bellora-reward-message").textContent =
            "Congratulations! Rs. 100 reward credit saved for your next order.";

        renderLoyalty();

        notify("100 loyalty points redeemed!");
    };

    // =====================================
    // SEASONAL BONUS OFFERS
    // =====================================

    const bonusSection = document.createElement("section");

    bonusSection.className = "bellora-panel";

    bonusSection.innerHTML = `

        <h2>Seasonal Beauty Offers ✨</h2>

        <p>Celebrate every season with a little extra beauty.</p>

        <div class="bellora-bonus">
            <h3>🌸 Spring Glow</h3>
            <p>Special skincare promotions.</p>
            <strong>Code: GLOW10</strong>
        </div>

        <div class="bellora-bonus">
            <h3>🎀 Beauty Celebration</h3>
            <p>Enjoy an extra discount on selected purchases.</p>
            <strong>Code: BELLO20</strong>
        </div>

        <small>
            These are sample promotional campaigns.
            Actual availability and dates should be confirmed by the store.
        </small>

    `;

    if (productSection) {
        productSection.after(bonusSection);
    }

    // =====================================
    // CUSTOMER REVIEWS
    // =====================================

    const reviewSection = document.createElement("section");

    reviewSection.className = "bellora-panel";

    reviewSection.id = "bellora-reviews";

    reviewSection.innerHTML = `

        <h2>What Our Customers Say ♡</h2>

        <p>Real beauty, real experiences.</p>

        <div id="bellora-average"></div>

        <div id="bellora-review-list"></div>

        <h3 style="margin-top:25px">Share Your Experience</h3>

        <form id="bellora-review-form">

            <input name="name"
                placeholder="Your Name" required>

            <select name="product" required>
                <option value="">Choose a product</option>
                ${products.map(p =>
                    `<option value="${safe(p.name)}">${safe(p.name)}</option>`
                ).join("")}
            </select>

            <label>Your Rating</label>

            <div class="bellora-stars" id="rating-stars">
                ★★★★★
            </div>

            <textarea name="comment"
                placeholder="Write your review..."
                required></textarea>

            <button type="submit">SUBMIT REVIEW</button>

        </form>

    `;

    const contactSection = document.querySelector("#contact");

    if (contactSection) {
        contactSection.before(reviewSection);
    }

    const stars = document.getElementById("rating-stars");

    stars.innerHTML = [1,2,3,4,5].map(n => `
        <span data-rating="${n}">★</span>
    `).join("");

    stars.querySelectorAll("span").forEach(star => {

        star.addEventListener("click", () => {

            currentRating = Number(star.dataset.rating);

            stars.querySelectorAll("span").forEach(item => {
                item.style.opacity =
                    Number(item.dataset.rating) <= currentRating ? "1" : "0.3";
            });

        });

    });

    document.getElementById("bellora-review-form")
        .addEventListener("submit", event => {

            event.preventDefault();

            const form = new FormData(event.target);

            reviews.push({
                name: form.get("name"),
                product: form.get("product"),
                comment: form.get("comment"),
                rating: currentRating,
                date: new Date().toLocaleDateString()
            });

            saveData("bellora_reviews", reviews);

            event.target.reset();

            currentRating = 5;

            stars.querySelectorAll("span").forEach(item => {
                item.style.opacity = "1";
            });

            renderReviews();

            notify("Thank you for sharing your experience!");
        });

    function renderReviews() {

        const list = document.getElementById("bellora-review-list");

        const average = reviews.length
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;

        document.getElementById("bellora-average").innerHTML = `
            <div class="bellora-bonus">
                <h2>${average ? average.toFixed(1) : "—"} / 5 ⭐</h2>
                <p>${reviews.length} customer review(s)</p>
            </div>
        `;

        list.innerHTML = reviews.length
            ? reviews.map(review => `

                <div class="bellora-review">

                    <strong>${safe(review.name)}</strong>

                    <p style="color:#c6a15b">
                        ${"★".repeat(review.rating)}
                        ${"☆".repeat(5 - review.rating)}
                    </p>

                    <p>${safe(review.product)}</p>

                    <p>${safe(review.comment)}</p>

                    <small>${safe(review.date)}</small>

                </div>

            `).join("")
            : "<p>Be the first to share your Bellora experience!</p>";
    }

    // =====================================
    // WISHLIST SECTION
    // =====================================

    const wishlistSection = document.createElement("section");

    wishlistSection.className = "bellora-panel";

    wishlistSection.innerHTML = `

        <h2>♡ My Beauty Wishlist</h2>

        <div id="bellora-wishlist-items"></div>

    `;

    if (productSection) {
        productSection.after(wishlistSection);
    }

    function renderWishlist() {

        const area = document.getElementById("bellora-wishlist-items");

        area.innerHTML = wishlist.length
            ? wishlist.map(name => {

                const product = products.find(p => p.name === name);

                if (!product) return "";

                return `
                    <div class="cart-row">

                        <strong>${safe(name)}</strong>

                        <span>${money(product.price)}</span>

                        <button onclick="addToCart('${safe(name)}',${product.price})">
                            Add to Cart
                        </button>

                        <button onclick="toggleWishlist('${safe(name)}')">
                            Remove
                        </button>

                    </div>
                `;

            }).join("")
            : "<p>Your wishlist is waiting for your favourite products! ♡</p>";
    }

    // =====================================
    // NEWSLETTER SUBSCRIPTION
    // =====================================

    const newsletter = document.createElement("section");

    newsletter.className = "bellora-panel";

    newsletter.innerHTML = `

        <h2>Join the Bellora Beauty Club ♡</h2>

        <p>Subscribe to hear about new arrivals, beauty tips and exclusive offers.</p>

        <form id="bellora-newsletter">

            <input type="email"
                placeholder="Enter your email address"
                required>

            <button type="submit">SUBSCRIBE</button>

        </form>

    `;

    if (contactSection) {
        contactSection.after(newsletter);
    }

    document.getElementById("bellora-newsletter")
        .addEventListener("submit", event => {

            event.preventDefault();

            const email = event.target.querySelector("input").value;

            let subscribers = getData("bellora_subscribers", []);

            if (subscribers.includes(email)) {
                notify("You are already subscribed!");
                return;
            }

            subscribers.push(email);

            saveData("bellora_subscribers", subscribers);

            event.target.reset();

            notify("Welcome to the Bellora Beauty Club! ♡");
        });

    // =====================================
    // MY ACCOUNT
    // =====================================

    const accountSection = document.createElement("section");

    accountSection.className = "bellora-panel";

    accountSection.innerHTML = `

        <h2>My Bellora Account</h2>

        <div id="bellora-account-info"></div>

        <button onclick="showOrderHistory()">
            MY ORDER HISTORY
        </button>

        <button class="bellora-wish"
            onclick="showAccountDetails()">
            CUSTOMER DETAILS
        </button>

    `;

    if (loyaltySection) {
        loyaltySection.after(accountSection);
    }

    function renderAccount() {

        const area = document.getElementById("bellora-account-info");

        area.innerHTML = customer
            ? `<p>Welcome back, ${safe(customer.name)} ♡</p>
               <p>${safe(customer.email)}</p>`
            : "<p>Complete your first order to create your customer profile.</p>";
    }

    window.showAccountDetails = () => {

        if (!customer) {
            notify("Your account will be created after your first order.");
            return;
        }

        alert(
            "Customer: " + customer.name +
            "\nEmail: " + customer.email
        );
    };

    window.showOrderHistory = () => {

        if (!orders.length) {
            notify("No orders found yet.");
            return;
        }

        const history = orders.map(order =>
            order.id + " - " + money(order.total)
        ).join("\n");

        alert("Your Bellora Orders:\n\n" + history);
    };

    // =====================================
    // INITIALIZE WEBSITE
    // =====================================

    updateCartCount();

    renderCart();

    renderLoyalty();

    renderReviews();

    renderWishlist();

    renderAccount();

    console.log("BELLORA BEAUTY STORE INITIALIZED!");

});
