
// ======================================
// 1. KHỞI TẠO DỮ LIỆU
// ======================================

const KEYS = {
    products: "fashionProducts",
    orders: "fashionOrders",
    cart: "fashionCart",
    history: "fashionStockHistory"
};

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function money(value) {
    return Number(value || 0).toLocaleString("vi-VN") + "đ";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function createId() {
    return "SP" + Date.now() + Math.floor(Math.random() * 1000);
}

function initData() {
    if (!localStorage.getItem(KEYS.products)) {
        saveData(KEYS.products, [
            {
                id: "SP001",
                name: "Áo thun basic",
                category: "Áo",
                price: 150000,
                stock: 30,
                image: "https://placehold.co/400x400?text=Ao+thun"
            },
            {
                id: "SP002",
                name: "Quần jean nữ",
                category: "Quần",
                price: 280000,
                stock: 20,
                image: "https://placehold.co/400x400?text=Quan+jean"
            },
            {
                id: "SP003",
                name: "Váy thời trang",
                category: "Váy",
                price: 350000,
                stock: 15,
                image: "https://placehold.co/400x400?text=Vay"
            }
        ]);
    }

    if (!localStorage.getItem(KEYS.orders)) {
        saveData(KEYS.orders, []);
    }

    if (!localStorage.getItem(KEYS.cart)) {
        saveData(KEYS.cart, []);
    }

    if (!localStorage.getItem(KEYS.history)) {
        saveData(KEYS.history, []);
    }
}

initData();


// ======================================
// 2. TRANG BÁN HÀNG
// ======================================

function renderProducts(keyword = "") {
    const container = document.getElementById("productList");
    if (!container) return;

    const products = getData(KEYS.products);

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(keyword.toLowerCase()) ||
        p.category.toLowerCase().includes(keyword.toLowerCase())
    );

    if (!filtered.length) {
        container.innerHTML = "<p>Không tìm thấy sản phẩm.</p>";
        return;
    }

    container.innerHTML = filtered.map(p => `
        <div class="product-card">
            <img src="${escapeHTML(p.image || "")}"
                 alt="${escapeHTML(p.name)}"
                 onerror="this.src='https://placehold.co/400x400?text=No+Image'">

            <h3>${escapeHTML(p.name)}</h3>
            <p>${escapeHTML(p.category)}</p>
            <h3 class="price">${money(p.price)}</h3>

            <p>${p.stock > 0
                ? "Còn hàng: " + p.stock
                : "Hết hàng"}</p>

            <button class="btn"
                onclick="addToCart('${p.id}')"
                ${p.stock <= 0 ? "disabled" : ""}>
                Thêm vào giỏ
            </button>
        </div>
    `).join("");
}

function addToCart(id) {
    const products = getData(KEYS.products);
    const product = products.find(p => p.id === id);

    if (!product || product.stock <= 0) {
        alert("Sản phẩm đã hết hàng!");
        return;
    }

    const cart = getData(KEYS.cart);
    const item = cart.find(p => p.id === id);
    const quantity = item ? item.quantity : 0;

    if (quantity >= product.stock) {
        alert("Số lượng vượt quá tồn kho!");
        return;
    }

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: product.id,
            quantity: 1
        });
    }

    saveData(KEYS.cart, cart);
    renderCart();
}

function renderCart() {
    const container = document.getElementById("cartList");
    if (!container) return;

    const cart = getData(KEYS.cart);
    const products = getData(KEYS.products);

    let total = 0;

    container.innerHTML = cart.map(item => {
        const p = products.find(x => x.id === item.id);
        if (!p) return "";

        total += p.price * item.quantity;

        return `
            <div class="cart-item">
                <span>${escapeHTML(p.name)}</span>

                <button onclick="changeCart('${p.id}', -1)">-</button>

                <strong>${item.quantity}</strong>

                <button onclick="changeCart('${p.id}', 1)">+</button>

                <span>${money(p.price * item.quantity)}</span>

                <button onclick="removeCart('${p.id}')">Xóa</button>
            </div>
        `;
    }).join("");

    document.getElementById("cartTotal").textContent = money(total);
}

function changeCart(id, amount) {
    const cart = getData(KEYS.cart);
    const products = getData(KEYS.products);
    const product = products.find(p => p.id === id);
    const item = cart.find(p => p.id === id);

    if (!item || !product) return;

    const newQuantity = item.quantity + amount;

    if (newQuantity > product.stock) {
        alert("Không đủ hàng trong kho!");
        return;
    }

    if (newQuantity <= 0) {
        removeCart(id);
        return;
    }

    item.quantity = newQuantity;
    saveData(KEYS.cart, cart);
    renderCart();
}

function removeCart(id) {
    const cart = getData(KEYS.cart).filter(p => p.id !== id);
    saveData(KEYS.cart, cart);
    renderCart();
}


// ======================================
// 3. THANH TOÁN VÀ TẠO ĐƠN HÀNG
// ======================================

function checkout() {

function checkout() {
    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();
    const method = document.getElementById("paymentMethod").value;

    let cart = getData(KEYS.cart);
    let products = getData(KEYS.products);

    if (!name || !phone || !address) {
        alert("Vui lòng nhập đầy đủ thông tin!");
        return;
    }

    if (!/^[0-9]{9,11}$/.test(phone)) {
        alert("Số điện thoại không hợp lệ!");
        return;
    }

    if (!cart.length) {
        alert("Giỏ hàng đang trống!");
        return;
    }

    // Kiểm tra số lượng tồn kho
    for (const item of cart) {
        const p = products.find(x => x.id === item.id);

        if (!p) {
            alert("Sản phẩm không còn tồn tại!");
            return;
        }

        if (item.quantity > p.stock) {
            alert(
                "Sản phẩm: " + p.name +
                "\nSố lượng đặt: " + item.quantity +
                "\nSố lượng còn: " + p.stock
            );
            return;
        }
    }

    let total = 0;
    const orderItems = [];

    cart.forEach(item => {
        const p = products.find(x => x.id === item.id);

        total += p.price * item.quantity;

        orderItems.push({
            id: p.id,
            name: p.name,
            price: p.price,
            quantity: item.quantity
        });

        p.stock -= item.quantity;
    });

    const orders = getData(KEYS.orders);

    const order = {
        id: "DH" + Date.now(),
        customer: name,
        phone: phone,
        address: address,
        items: orderItems,
        total: total,
        paymentMethod: method,
        paymentStatus: "Chưa thanh toán",
        status: "Chờ xác nhận",
        date: new Date().toLocaleString("vi-VN"),
        createdAt: Date.now()
    };

    orders.push(order);

    saveData(KEYS.products, products);
    saveData(KEYS.orders, orders);
    saveData(KEYS.cart, []);

    orderItems.forEach(item => {
        addStockHistory(
            item.id,
            "Bán hàng",
            item.quantity,
            order.id
        );
    });

    alert(
        "ĐẶT HÀNG THÀNH CÔNG!\n" +
        "Mã đơn: " + order.id +
        "\nTổng tiền: " + money(total) +
        "\nPhương thức: " + method
    );

    document.getElementById("customerName").value = "";
    document.getElementById("customerPhone").value = "";
    document.getElementById("customerAddress").value = "";

    renderProducts();
    renderCart();
}

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();

    let cart = getData(KEYS.cart);
    let products = getData(KEYS.products);

    if (!name || !phone || !address) {
        alert("Vui lòng nhập đầy đủ thông tin khách hàng!");
        return;
    }

    if (!/^[0-9]{9,11}$/.test(phone)) {
        alert("Số điện thoại không hợp lệ!");
        return;
    }

    if (!cart.length) {
        alert("Giỏ hàng đang trống!");
        return;
    }

    // Kiểm tra tồn kho trước khi thanh toán
    for (const item of cart) {
        const p = products.find(x => x.id === item.id);

        if (!p || item.quantity > p.stock) {
            alert("Sản phẩm không đủ tồn kho. Vui lòng kiểm tra lại!");
            return;
        }
    }

    let total = 0;
    const orderItems = [];

    cart.forEach(item => {
        const p = products.find(x => x.id === item.id);

        total += p.price * item.quantity;

        orderItems.push({
            id: p.id,
            name: p.name,
            price: p.price,
            quantity: item.quantity
        });

        p.stock -= item.quantity;
    });

    const orders = getData(KEYS.orders);

    const order = {
        id: "DH" + Date.now(),
        customer: name,
        phone: phone,
        address: address,
        items: orderItems,
        total: total,
        status: "Chờ xác nhận",
        date: new Date().toLocaleString("vi-VN")
    };

    orders.push(order);

    saveData(KEYS.products, products);
    saveData(KEYS.orders, orders);
    saveData(KEYS.cart, []);

    orderItems.forEach(item => {
        addStockHistory(item.id, "Bán hàng", item.quantity, order.id);
    });

    alert("Đặt hàng thành công! Mã đơn: " + order.id);

    document.getElementById("customerName").value = "";
    document.getElementById("customerPhone").value = "";
    document.getElementById("customerAddress").value = "";

    renderProducts();
    renderCart();
}


// ======================================
// 4. ĐĂNG NHẬP ADMIN
// ======================================

function adminLogin() {
    const user = document.getElementById("adminUser").value;
    const pass = document.getElementById("adminPass").value;

    if (user === "admin" && pass === "123456") {
        sessionStorage.setItem("fashionAdmin", "true");
        openAdmin();
    } else {
        document.getElementById("loginError").textContent =
            "Tên đăng nhập hoặc mật khẩu không đúng!";
    }
}

function openAdmin() {
    const login = document.getElementById("loginBox");
    const panel = document.getElementById("adminPanel");

    if (!login || !panel) return;

    const loggedIn = sessionStorage.getItem("fashionAdmin") === "true";

    login.hidden = loggedIn;
    panel.hidden = !loggedIn;

    if (loggedIn) {
        renderDashboard();
        renderAdminProducts();
        renderStock();
        renderOrders();
        renderStockHistory();
    }
}

function adminLogout() {
    sessionStorage.removeItem("fashionAdmin");
    location.reload();
}


// ======================================
// 5. ĐIỀU HƯỚNG ADMIN
// ======================================

function showSection(sectionId) {
    document.querySelectorAll(".admin-section").forEach(section => {
        section.hidden = section.id !== sectionId;
    });

    renderDashboard();
    renderAdminProducts();
    renderStock();
    renderOrders();
    renderStockHistory();
}


// ======================================
// 6. THÊM VÀ SỬA SẢN PHẨM
// ======================================

function resetProductForm() {
    document.getElementById("productForm").reset();
    document.getElementById("productId").value = "";
}

document.getElementById("productForm")?.addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("productId").value;

    const product = {
        id: id || createId(),
        name: document.getElementById("productName").value.trim(),
        category: document.getElementById("productCategory").value.trim(),
        price: Number(document.getElementById("productPrice").value),
        stock: Number(document.getElementById("productStock").value),
        image: document.getElementById("productImage").value.trim()
    };

    if (!product.name || !product.category ||
        !Number.isFinite(product.price) || product.price < 0 ||
        !Number.isInteger(product.stock) || product.stock < 0) {
        alert("Thông tin sản phẩm không hợp lệ!");
        return;
    }

    const products = getData(KEYS.products);
    const oldProduct = products.find(p => p.id === id);

    if (oldProduct) {
        const difference = product.stock - oldProduct.stock;

        Object.assign(oldProduct, product);

        if (difference !== 0) {
            addStockHistory(
                id,
                difference > 0 ? "Điều chỉnh tăng" : "Điều chỉnh giảm",
                Math.abs(difference),
                "Cập nhật sản phẩm"
            );
        }
    } else {
        products.push(product);

        if (product.stock > 0) {
            addStockHistory(product.id, "Nhập kho", product.stock, "Sản phẩm mới");
        }
    }

    saveData(KEYS.products, products);

    resetProductForm();
    renderAdminProducts();
    renderProducts();
    renderDashboard();
    renderStock();
    alert("Lưu sản phẩm thành công!");
});

function editProduct(id) {
    const p = getData(KEYS.products).find(x => x.id === id);
    if (!p) return;

    document.getElementById("productId").value = p.id;
    document.getElementById("productName").value = p.name;
    document.getElementById("productCategory").value = p.category;
    document.getElementById("productPrice").value = p.price;
    document.getElementById("productStock").value = p.stock;
    document.getElementById("productImage").value = p.image || "";

    showSection("products");
}

function deleteProduct(id) {
    if (!confirm("Bạn có chắc chắn muốn xóa sản phẩm này?")) return;

    const products = getData(KEYS.products);
    const orders = getData(KEYS.orders);
    const cart = getData(KEYS.cart);

    const hasPendingOrder = orders.some(order =>
        ["Chờ xác nhận", "Đã xác nhận"].includes(order.status) &&
        order.items.some(item => item.id === id)
    );

    if (hasPendingOrder) {
        alert("Không thể xóa sản phẩm đang có trong đơn hàng chưa hoàn tất!");
        return;
    }

    saveData(KEYS.products, products.filter(p => p.id !== id));
    saveData(KEYS.cart, cart.filter(p => p.id !== id));

    renderAdminProducts();
    renderProducts();
    renderCart();
    renderDashboard();
    renderStock();
}


// ======================================
// 7. HIỂN THỊ DANH SÁCH SẢN PHẨM ADMIN
// ======================================

function renderAdminProducts() {
    const tbody = document.getElementById("adminProductList");
    if (!tbody) return;

    const products = getData(KEYS.products);

    tbody.innerHTML = products.map(p => `
        <tr>
            <td>
                <img class="table-image"
                     src="${escapeHTML(p.image || "")}"
                     alt="${escapeHTML(p.name)}">
            </td>
            <td>${escapeHTML(p.name)}</td>
            <td>${escapeHTML(p.category)}</td>
            <td>${money(p.price)}</td>
            <td>${p.stock}</td>
            <td>
                <button onclick="editProduct('${p.id}')">Sửa</button>
                <button class="danger"
                        onclick="deleteProduct('${p.id}')">Xóa</button>
            </td>
        </tr>
    `).join("");
}


// ======================================
// 8. QUẢN LÝ NHẬP VÀ XUẤT KHO
// ======================================

function addStockHistory(id, type, quantity, note) {
    const products = getData(KEYS.products);
    const p = products.find(x => x.id === id);

    const history = getData(KEYS.history);

    history.unshift({
        id: id,
        name: p ? p.name : id,
        type: type,
        quantity: quantity,
        note: note,
        date: new Date().toLocaleString("vi-VN")
    });

    saveData(KEYS.history, history);
}

document.getElementById("stockForm")?.addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("stockProduct").value;
    const type = document.getElementById("stockType").value;
    const quantity = Number(document.getElementById("stockQuantity").value);
    const note = document.getElementById("stockNote").value;

    const products = getData(KEYS.products);
    const p = products.find(x => x.id === id);

    if (!p || !Number.isInteger(quantity) || quantity <= 0) {
        alert("Vui lòng chọn sản phẩm và nhập số lượng hợp lệ!");
        return;
    }

    if (type === "import") {
        p.stock += quantity;
    } else {
        if (quantity > p.stock) {
            alert("Số lượng xuất vượt quá tồn kho!");
            return;
        }
        p.stock -= quantity;
    }

    saveData(KEYS.products, products);

    addStockHistory(
        id,
        type === "import" ? "Nhập kho" : "Xuất kho",
        quantity,
        note
    );

    this.reset();

    renderStock();
    renderStockHistory();
    renderAdminProducts();
    renderProducts();
    renderDashboard();

    alert("Cập nhật kho thành công!");
});

function renderStock() {
    const select = document.getElementById("stockProduct");
    if (!select) return;

    const products = getData(KEYS.products);
    const selected = select.value;

    select.innerHTML = '<option value="">Chọn sản phẩm</option>' +
        products.map(p => `
            <option value="${p.id}">
                ${escapeHTML(p.name)} - Tồn: ${p.stock}
            </option>
        `).join("");

    if (products.some(p => p.id === selected)) {
        select.value = selected;
    }
}

function renderStockHistory() {
    const tbody = document.getElementById("stockHistory");
    if (!tbody) return;

    const history = getData(KEYS.history);

    tbody.innerHTML = history.map(h => `
        <tr>
            <td>${escapeHTML(h.date)}</td>
            <td>${escapeHTML(h.name)}</td>
            <td>${escapeHTML(h.type)}</td>
            <td>${h.quantity}</td>
            <td>${escapeHTML(h.note)}</td>
        </tr>
    `).join("");
}


// ======================================
// 9. QUẢN LÝ ĐƠN HÀNG
// ======================================

function renderOrders() {
    const tbody = document.getElementById("adminOrderList");
    if (!tbody) return;

    const orders = getData(KEYS.orders);

    tbody.innerHTML = orders.map(o => `
        <tr>
            <td>${escapeHTML(o.id)}</td>
            <td>${escapeHTML(o.customer)}</td>
            <td>${escapeHTML(o.phone)}</td>
            <td>${o.items.map(i =>
                escapeHTML(i.name) + " x " + i.quantity
            ).join("<br>")}</td>
            <td>${money(o.total)}</td>
            <td>${escapeHTML(o.status)}</td>
            <td>
                <select onchange="updateOrderStatus('${o.id}', this.value)">
                    ${["Chờ xác nhận", "Đã xác nhận", "Đang giao", "Hoàn thành", "Đã hủy"].map(s =>
                        `<option value="${s}" ${o.status === s ? "selected" : ""}>
                            ${s}
                        </option>`
                    ).join("")}
                </select>
            </td>
        </tr>
    `).join("");
}

function updateOrderStatus(id, status) {
    const orders = getData(KEYS.orders);
    const order = orders.find(o => o.id === id);

    if (!order) return;

    const terminal = ["Hoàn thành", "Đã hủy"];
    const oldStatus = order.status;

    if (terminal.includes(oldStatus)) {
        alert("Đơn hàng đã kết thúc, không thể thay đổi trạng thái!");
        renderOrders();
        return;
    }

    if (status === "Đã hủy") {
        const products = getData(KEYS.products);

        order.items.forEach(item => {
            const p = products.find(x => x.id === item.id);
            if (p) {
                p.stock += item.quantity;
                addStockHistory(
                    item.id,
                    "Hoàn kho do hủy đơn",
                    item.quantity,
                    order.id
                );
            }
        });

        saveData(KEYS.products, products);
    }

    order.status = status;
    saveData(KEYS.orders, orders);

    renderOrders();
    renderDashboard();
    renderStock();
    renderAdminProducts();
    renderStockHistory();
    renderProducts();
}


// ======================================
// 10. THỐNG KÊ KINH DOANH
// ======================================

function renderDashboard() {
    const products = getData(KEYS.products);
    const orders = getData(KEYS.orders);

    const completedOrders = orders.filter(o => o.status === "Hoàn thành");

    const revenue = completedOrders.reduce(
        (sum, o) => sum + Number(o.total), 0
    );

    const lowStock = products.filter(p => p.stock <= 5).length;

    const set = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    set("totalProducts", products.length);
    set("totalOrders", orders.length);
    set("totalRevenue", money(revenue));
    set("lowStock", lowStock);
}


// ======================================
// 11. KHỞI ĐỘNG TRANG
// ======================================

document.getElementById("searchProduct")?.addEventListener("input", e => {
    renderProducts(e.target.value);
});

if (document.getElementById("productList")) {
    renderProducts();
    renderCart();
}

if (document.getElementById("loginBox")) {
    openAdmin();
}

// Đồng bộ dữ liệu khi thay đổi từ tab khác
window.addEventListener("storage", () => {
    renderProducts();
    renderCart();
    renderDashboard();
    renderAdminProducts();
    renderStock();
    renderOrders();
    renderStockHistory();
});

function checkout() {
    for (const item of cart) {
    const p = products.find(x => x.id === item.id);

    if (!p) {
        alert("Sản phẩm không còn tồn tại!");
        return;
    }

    if (item.quantity > p.stock) {
        alert(
            "Sản phẩm: " + p.name +
            "\nBạn đang đặt: " + item.quantity +
            "\nSố lượng còn lại: " + p.stock +
            "\nVui lòng giảm số lượng trong giỏ hàng!"
        );
        return;
    }
}
    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("customerAddress").value.trim();
    const method = document.getElementById("paymentMethod").value;

    let cart = getData(KEYS.cart);
    let products = getData(KEYS.products);

    if (!name || !phone || !address) {
        alert("Vui lòng nhập đầy đủ thông tin!");
        return;
    }

    if (!/^[0-9]{9,11}$/.test(phone)) {
        alert("Số điện thoại không hợp lệ!");
        return;
    }

    if (!cart.length) {
        alert("Giỏ hàng đang trống!");
        return;
    }

    for (const item of cart) {
        const p = products.find(x => x.id === item.id);

        if (!p || item.quantity > p.stock) {
            alert("Sản phẩm không đủ hàng!");
            return;
        }
    }

    let total = 0;
    const orderItems = [];

    cart.forEach(item => {
        const p = products.find(x => x.id === item.id);

        total += p.price * item.quantity;

        orderItems.push({
            id: p.id,
            name: p.name,
            price: p.price,
            quantity: item.quantity
        });

        p.stock -= item.quantity;
    });

    const order = {
        id: "DH" + Date.now(),
        customer: name,
        phone: phone,
        address: address,
        items: orderItems,
        total: total,
        paymentMethod: method,
        paymentStatus: "Chưa thanh toán",
        status: "Chờ xác nhận",
        date: new Date().toLocaleString("vi-VN"),
        createdAt: Date.now()
    };

    const orders = getData(KEYS.orders);
    orders.push(order);

    saveData(KEYS.products, products);
    saveData(KEYS.orders, orders);
    saveData(KEYS.cart, []);

    orderItems.forEach(item => {
        addStockHistory(item.id, "Bán hàng", item.quantity, order.id);
    });

    alert(
        "Đặt hàng thành công!\n" +
        "Mã đơn: " + order.id + "\n" +
        "Tổng thanh toán: " + money(total) + "\n" +
        "Phương thức: " + method
    );

    document.getElementById("customerName").value = "";
    document.getElementById("customerPhone").value = "";
    document.getElementById("customerAddress").value = "";

    renderProducts();
    renderCart();
}

function addStockHistory(id, type, quantity, note) {
    const products = getData(KEYS.products);
    const p = products.find(x => x.id === id);

    const history = getData(KEYS.history);

    history.unshift({
        id: id,
        name: p ? p.name : id,
        type: type,
        quantity: quantity,
        note: note,
        date: new Date().toLocaleString("vi-VN"),
        createdAt: Date.now()
    });

    saveData(KEYS.history, history);
}

function updatePaymentStatus(id, status) {
    const orders = getData(KEYS.orders);
    const order = orders.find(o => o.id === id);

    if (!order) return;

    if (order.status === "Đã hủy") {
        alert("Đơn hàng đã hủy không thể thanh toán!");
        renderDashboard();
        return;
    }

    order.paymentStatus = status;

    saveData(KEYS.orders, orders);

    renderDashboard();
    alert("Đã cập nhật trạng thái thanh toán!");
}

let revenueChartInstance = null;
let stockChartInstance = null;

function renderDashboard() {
    const products = getData(KEYS.products);
    const orders = getData(KEYS.orders);
    const history = getData(KEYS.history);

    const completedOrders = orders.filter(
        o => o.status === "Hoàn thành"
    );

    const revenue = completedOrders.reduce(
        (sum, o) => sum + Number(o.total), 0
    );

    const lowStock = products.filter(
        p => p.stock <= 5
    ).length;

    document.getElementById("totalProducts").textContent = products.length;
    document.getElementById("totalOrders").textContent = orders.length;
    document.getElementById("totalRevenue").textContent = money(revenue);
    document.getElementById("lowStock").textContent = lowStock;

    // Thống kê thanh toán
    const paid = orders
        .filter(o => o.paymentStatus === "Đã thanh toán")
        .reduce((sum, o) => sum + Number(o.total), 0);

    const unpaid = orders
        .filter(o => o.paymentStatus !== "Đã thanh toán" &&
                     o.status !== "Đã hủy")
        .reduce((sum, o) => sum + Number(o.total), 0);

    const total = orders
        .filter(o => o.status !== "Đã hủy")
        .reduce((sum, o) => sum + Number(o.total), 0);

    document.getElementById("paymentTotal").textContent = money(total);
    document.getElementById("paymentPaid").textContent = money(paid);
    document.getElementById("paymentUnpaid").textContent = money(unpaid);

    // Bảng thanh toán
    const paymentList = document.getElementById("paymentList");

    paymentList.innerHTML = orders.slice().reverse().map(o => `
        <tr>
            <td>${escapeHTML(o.id)}</td>
            <td>${escapeHTML(o.customer)}</td>
            <td>${money(o.total)}</td>
            <td>${escapeHTML(o.paymentMethod || "COD")}</td>
            <td>
                <select
                    onchange="updatePaymentStatus('${o.id}', this.value)"
                    ${o.status === "Đã hủy" ? "disabled" : ""}>
                    <option value="Chưa thanh toán"
                        ${o.paymentStatus !== "Đã thanh toán" ? "selected" : ""}>
                        Chưa thanh toán
                    </option>
                    <option value="Đã thanh toán"
                        ${o.paymentStatus === "Đã thanh toán" ? "selected" : ""}>
                        Đã thanh toán
                    </option>
                </select>
            </td>
        </tr>
    `).join("");

    // Biểu đồ 7 ngày gần nhất
    renderRevenueChart(orders);
    renderStockChart(history);
}


// ==================================
// BIỂU ĐỒ DOANH THU 7 NGÀY
// ==================================

function renderRevenueChart(orders) {
    const canvas = document.getElementById("revenueChart");
    if (!canvas || typeof Chart === "undefined") return;

    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - i);

        days.push({
            key: date.toLocaleDateString("en-CA"),
            label: date.toLocaleDateString("vi-VN", {
                day: "2-digit",
                month: "2-digit"
            }),
            revenue: 0
        });
    }

    orders.forEach(order => {
        if (order.status !== "Hoàn thành") return;

        const timestamp = Number(order.createdAt);
        if (!timestamp) return;

        const date = new Date(timestamp);
        const key = date.toLocaleDateString("en-CA");

        const day = days.find(d => d.key === key);

        if (day) {
            day.revenue += Number(order.total);
        }
    });

    if (revenueChartInstance) {
        revenueChartInstance.destroy();
    }

    revenueChartInstance = new Chart(canvas, {
        type: "bar",
        data: {
            labels: days.map(d => d.label),
            datasets: [{
                label: "Doanh thu (VNĐ)",
                data: days.map(d => d.revenue),
                backgroundColor: "#d6336c",
                borderRadius: 7,
                barThickness: 30
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                },
                tooltip: {
                    callbacks: {
                        label: context => money(context.raw)
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: value =>
                            Number(value).toLocaleString("vi-VN")
                    }
                }
            }
        }
    });
}


// ==================================
// BIỂU ĐỒ NHẬP - XUẤT KHO
// ==================================

function renderStockChart(history) {
    const canvas = document.getElementById("stockChart");
    if (!canvas || typeof Chart === "undefined") return;

    const days = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - i);

        days.push({
            key: date.toLocaleDateString("en-CA"),
            label: date.toLocaleDateString("vi-VN", {
                day: "2-digit",
                month: "2-digit"
            }),
            imported: 0,
            exported: 0
        });
    }

    history.forEach(item => {
        const timestamp = Number(item.createdAt);
        if (!timestamp) return;

        const date = new Date(timestamp);
        const key = date.toLocaleDateString("en-CA");
        const day = days.find(d => d.key === key);

        if (!day) return;

        if (item.type === "Nhập kho") {
            day.imported += Number(item.quantity);
        }

        if (["Xuất kho", "Bán hàng"].includes(item.type)) {
            day.exported += Number(item.quantity);
        }
    });

    if (stockChartInstance) {
        stockChartInstance.destroy();
    }

    stockChartInstance = new Chart(canvas, {
        type: "bar",
        data: {
            labels: days.map(d => d.label),
            datasets: [
                {
                    label: "Nhập kho",
                    data: days.map(d => d.imported),
                    backgroundColor: "#16a34a",
                    borderRadius: 5
                },
                {
                    label: "Xuất kho / Bán hàng",
                    data: days.map(d => d.exported),
                    backgroundColor: "#d6336c",
                    borderRadius: 5
                }
            ]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}
