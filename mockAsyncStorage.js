// mockAsyncStorage.js

// In-memory key-value store for mock (non-persistent)
let store = {};

const AsyncStorage = {
  /**
   * Get a value by key
   * @param {string} key
   * @returns {Promise<string|null>}
   */
  getItem: async (key) => {
    if (__DEV__) console.log(`🧠 [MockAsyncStorage] getItem("${key}")`);
    return store.hasOwnProperty(key) ? store[key] : null;
  },

  /**
   * Save a key-value pair
   * @param {string} key
   * @param {string} value
   * @returns {Promise<void>}
   */
  setItem: async (key, value) => {
    if (__DEV__) console.log(`💾 [MockAsyncStorage] setItem("${key}", value)`);
    store[key] = value;
  },

  /**
   * Remove a key
   * @param {string} key
   * @returns {Promise<void>}
   */
  removeItem: async (key) => {
    if (__DEV__) console.log(`🗑️ [MockAsyncStorage] removeItem("${key}")`);
    delete store[key];
  },

  /**
   * Clear all data
   * @returns {Promise<void>}
   */
  clear: async () => {
    if (__DEV__) console.log(`🧹 [MockAsyncStorage] clear()`);
    store = {};
  },

  /**
   * Get all keys (for debugging)
   * @returns {Promise<string[]>}
   */
  getAllKeys: async () => {
    if (__DEV__) console.log(`🔑 [MockAsyncStorage] getAllKeys()`);
    return Object.keys(store);
  },
};

export default AsyncStorage;
