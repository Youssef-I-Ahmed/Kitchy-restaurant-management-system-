const DEMO_DATA_KEY = "kitchy-demo-data-v2";
const DEMO_MODE_KEY = "kitchy-demo-mode";
const DEMO_TOKEN_PREFIX = "demo-token";

const now = new Date();
const hoursAgo = (hours) => new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();
const daysAgo = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

const demoUsers = [
  {
    _id: "user-admin",
    name: "Demo Admin",
    email: "admin@kitchy.demo",
    role: "admin",
    is_active: true,
    phone: "+20 100 000 0001",
    createdAt: daysAgo(20),
  },
  {
    _id: "user-manager",
    name: "Demo Manager",
    email: "manager@kitchy.demo",
    role: "manager",
    is_active: true,
    phone: "+20 100 000 0002",
    createdAt: daysAgo(18),
  },
  {
    _id: "user-cashier",
    name: "Demo Cashier",
    email: "cashier@kitchy.demo",
    role: "cashier",
    is_active: true,
    phone: "+20 100 000 0003",
    createdAt: daysAgo(15),
  },
  {
    _id: "user-kitchen",
    name: "Demo Kitchen",
    email: "kitchen@kitchy.demo",
    role: "kitchen",
    is_active: true,
    phone: "+20 100 000 0004",
    createdAt: daysAgo(14),
  },
  {
    _id: "user-cashier-2",
    name: "Mona Cashier",
    email: "mona.cashier@kitchy.demo",
    role: "cashier",
    is_active: true,
    phone: "+20 100 000 0005",
    createdAt: daysAgo(10),
  },
];

const demoCategories = [
  { _id: "cat-main", name: "Main Dishes", parent: null, createdAt: daysAgo(30) },
  { _id: "cat-pizza", name: "Pizza", parent: "cat-main", createdAt: daysAgo(29) },
  { _id: "cat-burger", name: "Burgers", parent: "cat-main", createdAt: daysAgo(28) },
  { _id: "cat-app", name: "Appetizers", parent: null, createdAt: daysAgo(27) },
  { _id: "cat-drinks", name: "Drinks", parent: null, createdAt: daysAgo(26) },
  { _id: "cat-hot", name: "Hot Drinks", parent: "cat-drinks", createdAt: daysAgo(25) },
  { _id: "cat-cold", name: "Cold Drinks", parent: "cat-drinks", createdAt: daysAgo(24) },
  { _id: "cat-dessert", name: "Desserts", parent: null, createdAt: daysAgo(23) },
];

const demoProducts = [
  {
    _id: "prod-margherita",
    name: "Margherita Pizza",
    category: "cat-pizza",
    price: 135,
    cost: 72,
    description: "Classic tomato, mozzarella and basil pizza.",
    is_available: true,
    createdAt: daysAgo(16),
  },
  {
    _id: "prod-chicken-pizza",
    name: "BBQ Chicken Pizza",
    category: "cat-pizza",
    price: 175,
    cost: 98,
    description: "Chicken, BBQ sauce, onions and mozzarella.",
    is_available: true,
    createdAt: daysAgo(15),
  },
  {
    _id: "prod-beef-burger",
    name: "Classic Beef Burger",
    category: "cat-burger",
    price: 150,
    cost: 82,
    description: "Beef patty, cheddar, lettuce and special sauce.",
    is_available: true,
    createdAt: daysAgo(14),
  },
  {
    _id: "prod-chicken-burger",
    name: "Crispy Chicken Burger",
    category: "cat-burger",
    price: 140,
    cost: 76,
    description: "Crispy chicken fillet with garlic mayo.",
    is_available: true,
    createdAt: daysAgo(13),
  },
  {
    _id: "prod-fries",
    name: "Loaded Fries",
    category: "cat-app",
    price: 85,
    cost: 38,
    description: "Fries topped with cheese sauce and crispy bites.",
    is_available: true,
    createdAt: daysAgo(12),
  },
  {
    _id: "prod-espresso",
    name: "Espresso",
    category: "cat-hot",
    price: 45,
    cost: 16,
    description: "Strong single shot espresso.",
    is_available: true,
    createdAt: daysAgo(11),
  },
  {
    _id: "prod-iced-latte",
    name: "Iced Latte",
    category: "cat-cold",
    price: 70,
    cost: 28,
    description: "Cold espresso with milk and ice.",
    is_available: true,
    createdAt: daysAgo(10),
  },
  {
    _id: "prod-cheesecake",
    name: "Lotus Cheesecake",
    category: "cat-dessert",
    price: 95,
    cost: 42,
    description: "Creamy cheesecake with lotus topping.",
    is_available: false,
    createdAt: daysAgo(9),
  },
];

const demoInventory = [
  { _id: "inv-margherita", product: "prod-margherita", quantity: 24, threshold: 8 },
  { _id: "inv-chicken-pizza", product: "prod-chicken-pizza", quantity: 7, threshold: 10 },
  { _id: "inv-beef-burger", product: "prod-beef-burger", quantity: 18, threshold: 8 },
  { _id: "inv-chicken-burger", product: "prod-chicken-burger", quantity: 4, threshold: 8 },
  { _id: "inv-fries", product: "prod-fries", quantity: 30, threshold: 10 },
  { _id: "inv-espresso", product: "prod-espresso", quantity: 55, threshold: 15 },
  { _id: "inv-iced-latte", product: "prod-iced-latte", quantity: 20, threshold: 10 },
  { _id: "inv-cheesecake", product: "prod-cheesecake", quantity: 0, threshold: 6 },
];

const demoOrders = [
  {
    _id: "ord-1001",
    orderNumber: "ORD-1001",
    cashier: "user-cashier",
    status: "pending",
    createdAt: hoursAgo(1),
    items: [
      { product: "prod-margherita", quantity: 2, unit_price: 135 },
      { product: "prod-iced-latte", quantity: 2, unit_price: 70 },
    ],
  },
  {
    _id: "ord-1002",
    orderNumber: "ORD-1002",
    cashier: "user-cashier",
    status: "preparing",
    createdAt: hoursAgo(3),
    items: [
      { product: "prod-beef-burger", quantity: 1, unit_price: 150 },
      { product: "prod-fries", quantity: 1, unit_price: 85 },
    ],
  },
  {
    _id: "ord-1003",
    orderNumber: "ORD-1003",
    cashier: "user-cashier-2",
    status: "ready",
    createdAt: hoursAgo(6),
    items: [
      { product: "prod-chicken-pizza", quantity: 1, unit_price: 175 },
      { product: "prod-espresso", quantity: 2, unit_price: 45 },
    ],
  },
  {
    _id: "ord-1004",
    orderNumber: "ORD-1004",
    cashier: "user-cashier-2",
    status: "completed",
    createdAt: hoursAgo(8),
    items: [
      { product: "prod-chicken-burger", quantity: 2, unit_price: 140 },
      { product: "prod-fries", quantity: 2, unit_price: 85 },
    ],
  },
  {
    _id: "ord-1005",
    orderNumber: "ORD-1005",
    cashier: "user-cashier",
    status: "completed",
    createdAt: daysAgo(1),
    items: [
      { product: "prod-margherita", quantity: 1, unit_price: 135 },
      { product: "prod-cheesecake", quantity: 1, unit_price: 95 },
    ],
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function createInitialStore() {
  return {
    users: clone(demoUsers),
    categories: clone(demoCategories),
    products: clone(demoProducts),
    inventory: clone(demoInventory),
    orders: clone(demoOrders),
    counters: {
      user: 100,
      category: 100,
      product: 100,
      inventory: 100,
      order: 1006,
    },
  };
}

function readBody(options = {}) {
  if (!options.body) {
    return {};
  }

  try {
    return JSON.parse(options.body);
  } catch {
    return {};
  }
}

function getStore() {
  try {
    const saved = localStorage.getItem(DEMO_DATA_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // keep fallback below
  }

  const freshStore = createInitialStore();
  saveStore(freshStore);
  return freshStore;
}

function saveStore(store) {
  localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(store));
}

function nextId(store, key, prefix) {
  const current = Number(store.counters?.[key] || 1);
  store.counters = { ...store.counters, [key]: current + 1 };
  return `${prefix}-${current}`;
}

function currentUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function categoryById(store, id) {
  return store.categories.find((category) => category._id === id) || null;
}

function productById(store, id) {
  return store.products.find((product) => product._id === id) || null;
}

function userById(store, id) {
  return store.users.find((user) => user._id === id) || null;
}

function productCount(store, categoryId) {
  return store.products.filter((product) => product.category === categoryId).length;
}

function withCategoryMeta(store, category) {
  const parent = category.parent ? categoryById(store, category.parent) : null;

  return {
    ...category,
    parent: parent ? { _id: parent._id, name: parent.name } : null,
    productsCount: productCount(store, category._id),
  };
}

function withProductMeta(store, product) {
  const category = categoryById(store, product.category);

  return {
    ...product,
    category: category ? { _id: category._id, name: category.name } : null,
    profit_margin: Number(product.price || 0) - Number(product.cost || 0),
  };
}

function withInventoryMeta(store, item) {
  const product = productById(store, item.product);
  const category = product?.category ? categoryById(store, product.category) : null;

  return {
    ...item,
    product: product
      ? {
          ...product,
          category: category ? { _id: category._id, name: category.name } : null,
        }
      : null,
    low_stock_threshold: item.threshold,
  };
}

function orderTotal(order) {
  return order.items.reduce((sum, item) => {
    return sum + Number(item.unit_price || item.price || 0) * Number(item.quantity || 0);
  }, 0);
}

function withOrderMeta(store, order) {
  const cashier = userById(store, order.cashier);

  return {
    ...order,
    cashier: cashier ? { _id: cashier._id, name: cashier.name, email: cashier.email } : null,
    items: order.items.map((item) => {
      const product = productById(store, item.product);
      return {
        ...item,
        product: product ? { _id: product._id, name: product.name, price: product.price } : item.product,
        price: item.unit_price,
      };
    }),
    total_amount: orderTotal(order),
  };
}

function getPath(url) {
  try {
    return new URL(url).pathname.replace(/.*\/api/, "");
  } catch {
    return String(url).replace(/.*\/api/, "");
  }
}

function ok(payload, message = "Demo request completed") {
  return Promise.resolve({ message, ...payload });
}

function fail(message = "Demo request failed") {
  return Promise.reject(new Error(message));
}

function requireDemoLogin() {
  const user = currentUser();
  if (!user) {
    throw new Error("Demo session expired. Please login again.");
  }
  return user;
}

export function isDemoMode() {
  return localStorage.getItem(DEMO_MODE_KEY) === "true" || getTokenIsDemo();
}

function getTokenIsDemo() {
  return String(localStorage.getItem("token") || "").startsWith(DEMO_TOKEN_PREFIX);
}

export function resetDemoData() {
  const freshStore = createInitialStore();
  saveStore(freshStore);
  return freshStore;
}

export function clearDemoSession() {
  localStorage.removeItem(DEMO_MODE_KEY);
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function startDemoSession(role = "manager", shouldReset = false) {
  const safeRole = ["admin", "manager", "cashier", "kitchen"].includes(role) ? role : "manager";
  const store = shouldReset ? resetDemoData() : getStore();
  const user = store.users.find((item) => item.role === safeRole) || store.users[0];

  localStorage.setItem(DEMO_MODE_KEY, "true");
  localStorage.setItem("token", `${DEMO_TOKEN_PREFIX}-${safeRole}`);
  localStorage.setItem("user", JSON.stringify(user));

  return user;
}

export function getRoleFromDemoEmail(email = "") {
  const value = email.trim().toLowerCase();
  const match = value.match(/^(admin|manager|cashier|kitchen)@kitchy\.demo$/);
  return match ? match[1] : "";
}

export async function demoRequest(url, options = {}) {
  const method = String(options.method || "GET").toUpperCase();
  const path = getPath(url);
  const body = readBody(options);
  const store = getStore();

  if (path === "/auth/login" && method === "POST") {
    const foundUser = store.users.find(
      (item) => item.email.toLowerCase() === String(body.email || "").toLowerCase()
    );

    if (!foundUser) {
      return fail("Demo user not found. Use admin@kitchy.demo, manager@kitchy.demo, cashier@kitchy.demo, or kitchen@kitchy.demo.");
    }

    localStorage.setItem(DEMO_MODE_KEY, "true");
    localStorage.setItem("token", `${DEMO_TOKEN_PREFIX}-${foundUser.role}`);
    localStorage.setItem("user", JSON.stringify(foundUser));

    return ok({ token: `${DEMO_TOKEN_PREFIX}-${foundUser.role}`, data: { user: foundUser } }, "Demo login success");
  }

  if (path === "/auth/change-password" && method === "POST") {
    requireDemoLogin();
    return ok({}, "Password changed in demo mode");
  }

  if (path === "/auth/register" && method === "POST") {
    const activeUser = requireDemoLogin();
    if (activeUser.role !== "admin") {
      return fail("Only admin can create users in this demo.");
    }

    if (!body.name || !body.email || !body.role) {
      return fail("Name, email and role are required.");
    }

    const exists = store.users.some(
      (item) => item.email.toLowerCase() === String(body.email).toLowerCase()
    );

    if (exists) {
      return fail("Email already exists in demo data.");
    }

    const newUser = {
      _id: nextId(store, "user", "user"),
      name: body.name,
      email: body.email,
      role: body.role,
      is_active: true,
      phone: body.phone || "",
      createdAt: new Date().toISOString(),
    };

    store.users.push(newUser);
    saveStore(store);
    return ok({ data: { user: newUser } }, "User created in demo mode");
  }

  requireDemoLogin();

  if (path === "/categories" && method === "GET") {
    return ok({ data: { categories: store.categories.map((item) => withCategoryMeta(store, item)) } });
  }

  if (path === "/categories" && method === "POST") {
    const category = {
      _id: nextId(store, "category", "cat"),
      name: body.name,
      parent: body.parent || null,
      createdAt: new Date().toISOString(),
    };
    store.categories.push(category);
    saveStore(store);
    return ok({ data: { category: withCategoryMeta(store, category) } });
  }

  const categoryMatch = path.match(/^\/categories\/([^/]+)$/);
  if (categoryMatch && method === "PUT") {
    const category = categoryById(store, categoryMatch[1]);
    if (!category) return fail("Category not found.");
    category.name = body.name ?? category.name;
    category.parent = body.parent || null;
    saveStore(store);
    return ok({ data: { category: withCategoryMeta(store, category) } });
  }

  if (categoryMatch && method === "DELETE") {
    const id = categoryMatch[1];
    store.categories = store.categories.filter((item) => item._id !== id);
    store.categories = store.categories.map((item) => (item.parent === id ? { ...item, parent: null } : item));
    store.products = store.products.map((item) => (item.category === id ? { ...item, category: null } : item));
    saveStore(store);
    return ok({});
  }

  if (path === "/products" && method === "GET") {
    return ok({ data: { products: store.products.map((item) => withProductMeta(store, item)) } });
  }

  if (path === "/products" && method === "POST") {
    const product = {
      _id: nextId(store, "product", "prod"),
      name: body.name,
      category: body.category || null,
      price: Number(body.price || 0),
      cost: Number(body.cost || body.price || 0),
      description: body.description || "",
      is_available: body.is_available !== false,
      createdAt: new Date().toISOString(),
    };
    store.products.push(product);
    store.inventory.push({
      _id: nextId(store, "inventory", "inv"),
      product: product._id,
      quantity: 0,
      threshold: 10,
    });
    saveStore(store);
    return ok({ data: { product: withProductMeta(store, product) } });
  }

  const productMatch = path.match(/^\/products\/([^/]+)$/);
  if (productMatch && method === "PUT") {
    const product = productById(store, productMatch[1]);
    if (!product) return fail("Product not found.");
    product.name = body.name ?? product.name;
    product.category = body.category || null;
    product.price = Number(body.price ?? product.price);
    product.cost = Number(body.cost ?? product.cost);
    product.description = body.description ?? product.description;
    product.is_available = body.is_available !== false;
    saveStore(store);
    return ok({ data: { product: withProductMeta(store, product) } });
  }

  if (productMatch && method === "DELETE") {
    const id = productMatch[1];
    store.products = store.products.filter((item) => item._id !== id);
    store.inventory = store.inventory.filter((item) => item.product !== id);
    saveStore(store);
    return ok({});
  }

  if (path === "/inventory" && method === "GET") {
    return ok({ data: { inventory: store.inventory.map((item) => withInventoryMeta(store, item)) } });
  }

  if (path === "/inventory/restock" && method === "POST") {
    const inventoryItem = store.inventory.find((item) => item.product === body.productId);
    if (!inventoryItem) return fail("Inventory item not found.");
    inventoryItem.quantity = Number(inventoryItem.quantity || 0) + Number(body.quantity || 0);
    saveStore(store);
    return ok({ data: { inventory: withInventoryMeta(store, inventoryItem) } });
  }

  if (path === "/orders" && method === "GET") {
    return ok({ data: { orders: store.orders.map((item) => withOrderMeta(store, item)) } });
  }

  if (path === "/orders" && method === "POST") {
    const user = currentUser();
    const orderItems = Array.isArray(body.items) ? body.items : [];
    const cleanItems = orderItems.map((item) => {
      const product = productById(store, item.product);
      return {
        product: item.product,
        quantity: Number(item.quantity || 1),
        unit_price: Number(product?.price || 0),
      };
    });

    const orderIdNumber = store.counters?.order || 1006;
    const newOrder = {
      _id: `ord-${orderIdNumber}`,
      orderNumber: `ORD-${orderIdNumber}`,
      cashier: user?._id || "user-cashier",
      status: "pending",
      createdAt: new Date().toISOString(),
      items: cleanItems,
    };
    store.counters = { ...store.counters, order: orderIdNumber + 1 };
    store.orders.unshift(newOrder);

    cleanItems.forEach((item) => {
      const inv = store.inventory.find((row) => row.product === item.product);
      if (inv) inv.quantity = Math.max(0, Number(inv.quantity || 0) - Number(item.quantity || 0));
    });

    saveStore(store);
    return ok({ data: { order: withOrderMeta(store, newOrder) } });
  }

  const orderStatusMatch = path.match(/^\/orders\/([^/]+)\/status$/);
  if (orderStatusMatch && method === "PATCH") {
    const order = store.orders.find((item) => item._id === orderStatusMatch[1]);
    if (!order) return fail("Order not found.");
    order.status = body.status || order.status;
    saveStore(store);
    return ok({ data: { order: withOrderMeta(store, order) } });
  }

  const orderMatch = path.match(/^\/orders\/([^/]+)$/);
  if (orderMatch && method === "PUT") {
    const order = store.orders.find((item) => item._id === orderMatch[1]);
    if (!order) return fail("Order not found.");
    order.items = (Array.isArray(body.items) ? body.items : []).map((item) => {
      const product = productById(store, item.product);
      return {
        product: item.product,
        quantity: Number(item.quantity || 1),
        unit_price: Number(product?.price || 0),
      };
    });
    saveStore(store);
    return ok({ data: { order: withOrderMeta(store, order) } });
  }

  if (orderMatch && method === "DELETE") {
    store.orders = store.orders.filter((item) => item._id !== orderMatch[1]);
    saveStore(store);
    return ok({});
  }

  if (path === "/users" && method === "GET") {
    return ok({ data: { users: store.users } });
  }

  const userMatch = path.match(/^\/users\/([^/]+)$/);
  if (userMatch && method === "GET") {
    const user = userById(store, userMatch[1]);
    if (!user) return fail("User not found.");
    return ok({ data: { user } });
  }

  if (userMatch && method === "PUT") {
    const user = userById(store, userMatch[1]);
    if (!user) return fail("User not found.");
    user.name = body.name ?? user.name;
    user.phone = body.phone ?? user.phone;
    user.role = body.role ?? user.role;
    user.is_active = body.is_active !== false;
    saveStore(store);
    return ok({ data: { user } });
  }

  if (userMatch && method === "DELETE") {
    const user = userById(store, userMatch[1]);
    if (!user) return fail("User not found.");
    user.is_active = false;
    saveStore(store);
    return ok({});
  }

  return fail(`No demo handler for ${method} ${path}`);
}
