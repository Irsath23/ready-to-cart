(() => {
  const DB_NAME = 'ready-to-cart-catalog';
  const DB_VERSION = 2;
  const DB_STORES = { categories: 'categories', products: 'products', inventory: 'inventory', meta: 'meta' };
  let dbPromise;

  function openDatabase() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(DB_STORES.categories)) db.createObjectStore(DB_STORES.categories, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(DB_STORES.products)) db.createObjectStore(DB_STORES.products, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(DB_STORES.inventory)) db.createObjectStore(DB_STORES.inventory, { keyPath: ['productId', 'storeId'] });
        if (!db.objectStoreNames.contains(DB_STORES.meta)) db.createObjectStore(DB_STORES.meta, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open the product database.'));
      request.onblocked = () => reject(new Error('Close other Ready to Cart tabs, then reload this page.'));
    });
    return dbPromise;
  }

  function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Database request failed.'));
    });
  }

  function transactionDone(transaction) {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = transaction.onerror = () => reject(transaction.error || new Error('Database update failed.'));
    });
  }

  async function reset(categories, seed, seedRevision = 2) {
    const db = await openDatabase();
    const transaction = db.transaction(Object.values(DB_STORES), 'readwrite');
    const done = transactionDone(transaction);
    const categoryStore = transaction.objectStore(DB_STORES.categories);
    const productStore = transaction.objectStore(DB_STORES.products);
    const inventoryStore = transaction.objectStore(DB_STORES.inventory);
    const metaStore = transaction.objectStore(DB_STORES.meta);
    categoryStore.clear(); productStore.clear(); inventoryStore.clear();
    categories.forEach((name, id) => categoryStore.put({ id, name }));
    seed.forEach((item) => {
      productStore.put({ id: item.id, barcode: item.barcode || '', sourceUrl: item.sourceUrl || '', demoPrice: !!item.demoPrice, name: item.name, brand: item.brand, unit: item.size, priceInr: item.price, imageUrl: item.image || '', description: item.desc || '', categoryId: item.cat, listed: true });
      inventoryStore.put({ productId: item.id, storeId: 's1', quantity: item.stock1 || 0 });
      inventoryStore.put({ productId: item.id, storeId: 's2', quantity: item.stock2 || 0 });
    });
    metaStore.put({ id: 'seedRevision', value: seedRevision });
    await done;
  }

  async function init(categories, seed, seedRevision = 2) {
    const db = await openDatabase();
    const transaction = db.transaction(Object.values(DB_STORES), 'readwrite');
    const done = transactionDone(transaction);
    const categoryStore = transaction.objectStore(DB_STORES.categories);
    const productStore = transaction.objectStore(DB_STORES.products);
    const inventoryStore = transaction.objectStore(DB_STORES.inventory);
    const metaStore = transaction.objectStore(DB_STORES.meta);
    const categoryRequest = categoryStore.getAll();
    const productRequest = productStore.getAll();
    const inventoryRequest = inventoryStore.getAll();
    const revisionRequest = metaStore.get('seedRevision');
    let remaining = 4;
    const addMissingSeedData = () => {
      remaining -= 1;
      if (remaining) return;
      const existingProducts = new Map(productRequest.result.map((item) => [item.id, item]));
      const inventoryKeys = new Set(inventoryRequest.result.map((item) => `${item.productId}:${item.storeId}`));
      const applySeedRevision = Number(revisionRequest.result?.value || 0) < seedRevision;
      categories.forEach((name, id) => categoryStore.put({ id, name }));
      seed.forEach((item) => {
        const existingProduct = existingProducts.get(item.id);
        if (!existingProduct) {
          productStore.put({ id: item.id, barcode: item.barcode || '', sourceUrl: item.sourceUrl || '', demoPrice: !!item.demoPrice, name: item.name, brand: item.brand, unit: item.size, priceInr: item.price, imageUrl: item.image || '', description: item.desc || '', categoryId: item.cat, listed: true });
        }
        if (existingProduct && applySeedRevision) productStore.put({ ...existingProduct, barcode: item.barcode || '', sourceUrl: item.sourceUrl || '', demoPrice: !!item.demoPrice, name: item.name, brand: item.brand, unit: item.size, priceInr: item.price, imageUrl: item.image || '', description: item.desc || '', categoryId: item.cat });
        ['s1', 's2'].forEach((storeId) => {
          if (!inventoryKeys.has(`${item.id}:${storeId}`)) inventoryStore.put({ productId: item.id, storeId, quantity: item[`stock${storeId.slice(1)}`] || 0 });
        });
      });
      if (applySeedRevision) metaStore.put({ id: 'seedRevision', value: seedRevision });
    };
    categoryRequest.onsuccess = addMissingSeedData;
    productRequest.onsuccess = addMissingSeedData;
    inventoryRequest.onsuccess = addMissingSeedData;
    revisionRequest.onsuccess = addMissingSeedData;
    await done;
  }

  async function getProducts() {
    const db = await openDatabase();
    const transaction = db.transaction([DB_STORES.products, DB_STORES.inventory], 'readonly');
    const done = transactionDone(transaction);
    const [products, inventory] = await Promise.all([
      requestResult(transaction.objectStore(DB_STORES.products).getAll()),
      requestResult(transaction.objectStore(DB_STORES.inventory).getAll())
    ]);
    await done;
    const stockByProduct = new Map();
    inventory.forEach((row) => {
      const stock = stockByProduct.get(row.productId) || { s1: 0, s2: 0 };
      stock[row.storeId] = row.quantity;
      stockByProduct.set(row.productId, stock);
    });
    return products.sort((a, b) => a.id - b.id).map((product) => ({
      id: product.id, barcode: product.barcode || '', sourceUrl: product.sourceUrl || '', demoPrice: !!product.demoPrice,
      name: product.name, brand: product.brand, size: product.unit,
      price: product.priceInr, icon: product.icon, image: product.imageUrl,
      desc: product.description, cat: product.categoryId, listed: product.listed,
      stock: stockByProduct.get(product.id) || { s1: 0, s2: 0 }
    }));
  }

  async function saveProduct(product) {
    const db = await openDatabase();
    const transaction = db.transaction([DB_STORES.products, DB_STORES.inventory], 'readwrite');
    const done = transactionDone(transaction);
    transaction.objectStore(DB_STORES.products).put({
      id: product.id, barcode: product.barcode || '', sourceUrl: product.sourceUrl || '', demoPrice: !!product.demoPrice,
      name: product.name, brand: product.brand, unit: product.size,
      priceInr: product.price, icon: product.icon || '', imageUrl: product.image || '',
      description: product.desc || '', categoryId: product.cat, listed: !!product.listed
    });
    const inventoryStore = transaction.objectStore(DB_STORES.inventory);
    ['s1', 's2'].forEach((storeId) => inventoryStore.put({ productId: product.id, storeId, quantity: Math.max(0, Number(product.stock?.[storeId]) || 0) }));
    await done;
  }

  async function setStock(productId, storeId, quantity) {
    if (!['s1', 's2'].includes(storeId)) throw new Error('Unknown store.');
    const db = await openDatabase();
    const transaction = db.transaction(DB_STORES.inventory, 'readwrite');
    const done = transactionDone(transaction);
    transaction.objectStore(DB_STORES.inventory).put({ productId: Number(productId), storeId, quantity: Math.max(0, Math.floor(Number(quantity) || 0)) });
    await done;
  }

  window.CatalogStore = { init, reset, getProducts, saveProduct, setStock };
})();

