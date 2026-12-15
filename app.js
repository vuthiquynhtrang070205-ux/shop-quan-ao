
/* ==========================================
   FASHION STORE - APP.JS
   Giỏ hàng - Đặt hàng - Tồn kho - LocalStorage
========================================== */

"use strict";

/* ==========================================
   1. CẤU HÌNH VÀ DỮ LIỆU
========================================== */

const STORAGE_KEYS = {
    products: "fashion_products",
    cart: "fashion_cart",
    orders: "fashion_orders"
};

// Dữ liệu sản phẩm mẫu
const defaultProducts = [
    {
        id: 1,
        name: "Áo sơ mi nữ thanh lịch",
        price: 250000,
        image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=600",
        stock: 20,
        category: "Áo"
    },
    {
        id: 2,
        name: "Váy nữ thời trang",
        price: 450000,
        image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600",
        stock: 15,
        category: "Váy"
    },
    {
        id: 3,
        name: "Áo khoác nữ hiện đại",
        price: 520000,
        image: "https://images.unsplash.com/photo-1548126032-079a0fb0099d?w=600",
        stock: 12,
        category: "Áo khoác"
    },
    {
        id: 4,
        name: "Quần jean nữ",
        price: 350000,
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
        stock: 18,
        category: "Quần"
    },
    {
        id: 5,
        name: "Túi xách nữ cao cấp",
        price: 390000,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
        stock: 10,
        category: "Phụ kiện"
    },
    {
        id: 6,
        name: "Áo thun basic",
        price: 180000,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
        stock: 25,
        category: "Áo"
    },
    {
        id: 7,
        name: "Giày sneaker thời trang",
        price: 650000,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
        stock: 8,
        category: "Giày"
    },
    {
        id: 8,
        name: "Váy dự tiệc",
        price: 580000,
        image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600",
        stock: 7,
        category: "Váy"
    }
];

// Đọc dữ liệu LocalStorage
function readStorage(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error("Lỗi đọc LocalStorage:", error);
        return fallback;
    }
}

// Lưu dữ liệu LocalStorage
function saveStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Khởi tạo dữ liệu nếu chưa có
let products = readStorage(STORAGE_KEYS.products, null);

if (!Array.isArray(products)) {
    products = defaultProducts;
    saveStorage(STORAGE_KEYS.products, products);
}

let cart = readStorage(STORAGE_KEYS.cart, []);
let orders = readStorage(STORAGE_KEYS.orders, []);

if (!Array.isArray(cart)) cart = [];
if (!Array.isArray(orders)) orders = [];


/* ==========================================
   2. CÁC HÀM TIỆN ÍCH
========================================== */

// Định dạng tiền Việt Nam
function formatMoney(amount) {
    return Number(amount || 0).toLocaleString("vi-VN") + "đ";
}

// Làm sạch nội dung trước khi đưa vào HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Lấy sản phẩm theo ID
function getProduct(productId) {
    return products.find(p => String(p.id) === String(productId));
}

// Lưu dữ liệu sản phẩm
function saveProducts() {
    saveStorage(STORAGE_KEYS.products, products);
}

// Lưu giỏ hàng
function saveCart() {
    saveStorage(STORAGE_KEYS.cart, cart);
}

// Lưu đơn hàng
function saveOrders() {
    saveStorage(STORAGE_KEYS.orders, orders);
}

// Hiển thị thông báo
function showToast(message) {
    let toast = document.getElementById("toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


/* ==========================================
   3. HIỂN THỊ SẢN PHẨM
========================================== */

function renderProducts() {
    const productList = document.getElementById("product-list");

    if (!productList) return;

    if (products.length === 0) {
        productList.innerHTML = "<p>Hiện chưa có sản phẩm nào.</p>";
        return;
    }

    productList.innerHTML = products.map(product => {
        const stock = Number(product.stock) || 0;

        return `
            <div class="product-card">
                <img
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.name)}"
                    onerror="this.src='https://placehold.co/400x400?text=Fashion+Store'"
                >

                <h3>${escapeHTML(product.name)}</h3>

                <p>${formatMoney(product.price)}</p>

                <p style="font-size:12px;color:#718096;">
                    ${stock > 0 ? "Còn " + stock + " sản phẩm" : "Hết hàng"}
                </p>

                <button
                    type="button"
                    onclick="addToCart(${Number(product.id)})"
                    ${stock <= 0 ? "disabled" : ""}
                    style="${stock <= 0 ? "opacity:0.5;cursor:not-allowed;" : ""}"
                >
                    ${stock > 0 ? "Thêm vào giỏ hàng" : "Hết hàng"}
                </button>
            </div>
        `;
    }).join("");
}


/* ==========================================
   4. THÊM SẢN PHẨM VÀO GIỎ HÀNG
========================================== */

function addToCart(productId) {
    const product = getProduct(productId);

    if (!product) {
        showToast("Không tìm thấy sản phẩm!");
        return;
    }

    const stock = Number(product.stock) || 0;

    if (stock <= 0) {
        showToast("Sản phẩm đã hết hàng!");
        return;
    }

    const existingItem = cart.find(
        item => String(item.id) === String(productId)
    );

    const currentQuantity = existingItem
        ? Number(existingItem.quantity)
        : 0;

    if (currentQuantity >= stock) {
        showToast("Số lượng trong giỏ đã đạt giới hạn tồn kho!");
        return;
    }

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            quantity: 1
        });
    }

    saveCart();
    renderCart();

    showToast("Đã thêm sản phẩm vào giỏ hàng!");
}


/* ==========================================
   5. TĂNG SỐ LƯỢNG
========================================== */

function increaseQuantity(productId) {
    const item = cart.find(
        item => String(item.id) === String(productId)
    );

    const product = getProduct(productId);

    if (!item || !product) return;

    if (item.quantity >= Number(product.stock)) {
        showToast("Không đủ hàng trong kho!");
        return;
    }

    item.quantity++;

    saveCart();
    renderCart();
}


/* ==========================================
   6. GIẢM SỐ LƯỢNG
========================================== */

function decreaseQuantity(productId) {
    const item = cart.find(
        item => String(item.id) === String(productId)
    );

    if (!item) return;

    item.quantity--;

    if (item.quantity <= 0) {
        cart = cart.filter(
            item => String(item.id) !== String(productId)
        );
    }

    saveCart();
    renderCart();
}


/* ==========================================
   7. XÓA SẢN PHẨM KHỎI GIỎ
========================================== */

function removeFromCart(productId) {
    cart = cart.filter(
        item => String(item.id) !== String(productId)
    );

    saveCart();
    renderCart();

    showToast("Đã xóa sản phẩm khỏi giỏ hàng!");
}


/* ==========================================
   8. HIỂN THỊ GIỎ HÀNG
========================================== */

function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");
    const cartCount = document.getElementById("cart-count");

    let total = 0;
    let totalQuantity = 0;

    cart = cart.filter(item => {
        const product = getProduct(item.id);
        return product && Number(item.quantity) > 0;
    });

    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <p style="text-align:center;padding:25px;color:#718096;">
                    Giỏ hàng của bạn đang trống.
                </p>
            `;
        } else {
            cartItems.innerHTML = cart.map(item => {
                const product = getProduct(item.id);

                const quantity = Number(item.quantity);
                const subtotal = Number(product.price) * quantity;

                total += subtotal;
                totalQuantity += quantity;

                return `
                    <div class="cart-item">

                        <img
                            src="${escapeHTML(product.image)}"
                            alt="${escapeHTML(product.name)}"
                            onerror="this.src='https://placehold.co/100x100?text=Product'"
                        >

                        <div style="flex:1;">
                            <h3>${escapeHTML(product.name)}</h3>
                            <p>${formatMoney(product.price)}</p>
                        </div>

                        <div style="display:flex;align-items:center;gap:10px;">

                            <button
                                type="button"
                                onclick="decreaseQuantity(${Number(product.id)})"
                                aria-label="Giảm số lượng"
                            >−</button>

                            <strong>${quantity}</strong>

                            <button
                                type="button"
                                onclick="increaseQuantity(${Number(product.id)})"
                                aria-label="Tăng số lượng"
                            >+</button>

                        </div>

                        <strong>${formatMoney(subtotal)}</strong>

                        <button
                            type="button"
                            onclick="removeFromCart(${Number(product.id)})"
                        >
                            Xóa
                        </button>

                    </div>
                `;
            }).join("");
        }
    }

    if (cartTotal) {
        cartTotal.textContent = "Tổng tiền: " + formatMoney(total);
    }

    if (cartCount) {
        cartCount.textContent = totalQuantity;
    }

    // Hỗ trợ trường hợp HTML dùng ID cart-count hoặc cart-count khác
    const countElement = document.getElementById("cart-count");
    if (countElement) countElement.textContent = totalQuantity;

    saveCart();
}


/* ==========================================
   9. KIỂM TRA TỒN KHO
========================================== */

function checkStock() {
    for (const item of cart) {
        const product = getProduct(item.id);

        if (!product) {
            return {
                success: false,
                message: "Có sản phẩm không còn tồn tại!"
            };
        }

        if (Number(item.quantity) > Number(product.stock)) {
            return {
                success: false,
                message: "Sản phẩm " + product.name +
                    " không đủ số lượng trong kho!"
            };
        }

        if (Number(item.quantity) <= 0) {
            return {
                success: false,
                message: "Số lượng sản phẩm không hợp lệ!"
            };
        }
    }

    return {
        success: true,
        message: "Kho hàng hợp lệ."
    };
}


/* ==========================================
   10. TẠO MÃ ĐƠN HÀNG
========================================== */

function generateOrderId() {
    return "DH" +
        Date.now().toString().slice(-10);
}


/* ==========================================
   11. ĐẶT HÀNG VÀ THANH TOÁN
========================================== */

function checkout(event) {
    event.preventDefault();

    if (cart.length === 0) {
        showToast("Giỏ hàng đang trống!");
        return;
    }

    const name = document.getElementById("customer-name")?.value.trim();
    const phone = document.getElementById("customer-phone")?.value.trim();
    const address = document.getElementById("customer-address")?.value.trim();
    const payment = document.getElementById("payment")?.value;
    const note = document.getElementById("order-note")?.value.trim() || "";

    // Kiểm tra thông tin khách hàng
    if (!name || !phone || !address || !payment) {
        showToast("Vui lòng nhập đầy đủ thông tin!");
        return;
    }

    // Kiểm tra số điện thoại Việt Nam
    if (!/^(0|\+84)[0-9]{9,10}$/.test(phone.replace(/\s/g, ""))) {
        showToast("Số điện thoại không hợp lệ!");
        return;
    }

    // Kiểm tra tồn kho
    const stockCheck = checkStock();

    if (!stockCheck.success) {
        showToast(stockCheck.message);
        renderProducts();
        renderCart();
        return;
    }

    // Tính tiền
    let subtotal = 0;

    const orderItems = cart.map(item => {
        const product = getProduct(item.id);

        const itemTotal = Number(product.price) * Number(item.quantity);

        subtotal += itemTotal;

        return {
            productId: product.id,
            productName: product.name,
            price: Number(product.price),
            quantity: Number(item.quantity),
            total: itemTotal
        };
    });

    const shippingFee = subtotal >= 500000 ? 0 : 30000;
    const total = subtotal + shippingFee;

    // Tạo đơn hàng
    const order = {
        id: generateOrderId(),
        customer: {
            name,
            phone,
            address
        },
        items: orderItems,
        subtotal,
        shippingFee,
        total,
        payment,
        note,
        status: "Chờ xác nhận",
        createdAt: new Date().toISOString()
    };

    // Trừ tồn kho
    orderItems.forEach(item => {
        const product = getProduct(item.productId);

        product.stock -= item.quantity;
    });

    // Lưu dữ liệu
    orders.push(order);

    saveProducts();
    saveOrders();

    // Xóa giỏ hàng
    cart = [];

    saveCart();

    // Cập nhật giao diện
    renderProducts();
    renderCart();

    // Thông báo
    showToast("Đặt hàng thành công! Mã đơn: " + order.id);

    // Reset biểu mẫu
    document.getElementById("checkout-form").reset();

    // Hiển thị thông tin đơn hàng
    alert(
        "ĐẶT HÀNG THÀNH CÔNG!\n\n" +
        "Mã đơn hàng: " + order.id + "\n" +
        "Khách hàng: " + name + "\n" +
        "Tạm tính: " + formatMoney(subtotal) + "\n" +
        "Phí vận chuyển: " + formatMoney(shippingFee) + "\n" +
        "Tổng thanh toán: " + formatMoney(total)
    );
}


/* ==========================================
   12. THÊM SẢN PHẨM MỚI
   Có thể gọi từ trang quản trị
========================================== */

function addProduct(newProduct) {
    if (!newProduct.name || Number(newProduct.price) < 0) {
        showToast("Thông tin sản phẩm không hợp lệ!");
        return false;
    }

    const product = {
        id: Date.now(),
        name: String(newProduct.name).trim(),
        price: Number(newProduct.price),
        image: newProduct.image || "https://placehold.co/400x400?text=Product",
        stock: Math.max(0, Number(newProduct.stock) || 0),
        category: newProduct.category || "Khác"
    };

    products.push(product);

    saveProducts();
    renderProducts();

    showToast("Đã thêm sản phẩm mới!");

    return true;
}


/* ==========================================
   13. CẬP NHẬT TỒN KHO
========================================== */

// Nhập thêm hàng vào kho
function importStock(productId, quantity) {
    const product = getProduct(productId);
    quantity = Number(quantity);

    if (!product || !Number.isInteger(quantity) || quantity <= 0) {
        showToast("Số lượng nhập không hợp lệ!");
        return false;
    }

    product.stock = Number(product.stock) + quantity;

    saveProducts();
    renderProducts();

    showToast("Nhập kho thành công!");

    return true;
}

// Điều chỉnh tồn kho
function updateStock(productId, newStock) {
    const product = getProduct(productId);
    newStock = Number(newStock);

    if (!product || !Number.isInteger(newStock) || newStock < 0) {
        showToast("Số lượng tồn kho không hợp lệ!");
        return false;
    }

    product.stock = newStock;

    saveProducts();
    renderProducts();

    showToast("Đã cập nhật tồn kho!");

    return true;
}

// Xóa sản phẩm
function deleteProduct(productId) {
    products = products.filter(
        product => String(product.id) !== String(productId)
    );

    cart = cart.filter(
        item => String(item.id) !== String(productId)
    );

    saveProducts();
    saveCart();

    renderProducts();
    renderCart();

    showToast("Đã xóa sản phẩm!");

    return true;
}


/* ==========================================
   14. LẤY DANH SÁCH ĐƠN HÀNG
========================================== */

function getOrders() {
    return orders;
}

// Tìm đơn hàng theo mã
function findOrder(orderId) {
    return orders.find(order => order.id === orderId);
}


/* ==========================================
   15. HỦY ĐƠN HÀNG
   Hoàn lại số lượng vào kho
========================================== */

function cancelOrder(orderId) {
    const order = findOrder(orderId);

    if (!order) {
        showToast("Không tìm thấy đơn hàng!");
        return false;
    }

    if (order.status === "Đã hủy") {
        showToast("Đơn hàng đã được hủy trước đó!");
        return false;
    }

    if (order.status === "Đã giao") {
        showToast("Không thể hủy đơn hàng đã giao!");
        return false;
    }

    // Hoàn hàng vào kho
    order.items.forEach(item => {
        const product = getProduct(item.productId);

        if (product) {
            product.stock = Number(product.stock) + Number(item.quantity);
        }
    });

    order.status = "Đã hủy";

    saveProducts();
    saveOrders();

    renderProducts();

    showToast("Đã hủy đơn và hoàn lại tồn kho!");

    return true;
}


/* ==========================================
   16. KHỞI CHẠY WEBSITE
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    // Hiển thị sản phẩm
    renderProducts();

    // Hiển thị giỏ hàng
    renderCart();

    // Xử lý biểu mẫu thanh toán
    const checkoutForm = document.getElementById("checkout-form");

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", checkout);
    }

    console.log("FASHION STORE đã khởi động!");
    console.log("Sản phẩm:", products);
    console.log("Giỏ hàng:", cart);
    console.log("Đơn hàng:", orders);

});
