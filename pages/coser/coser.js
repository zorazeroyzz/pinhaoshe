/**
 * pages/coser/coser.js
 * Coser Listing Page Logic for 拼好摄
 *
 * Handles:
 * - Loading coser data from mock source
 * - Search filtering by name or tags
 * - Category tab filtering
 * - Pull-down refresh
 * - Navigation to coser detail page
 * - Follower count formatting (e.g., 1.2万)
 */

const { mockCosers } = require('../../utils/mock');

Page({
  /**
   * Page data
   */
  data: {
    // All cosers loaded from mock data
    allCosers: [],

    // Currently displayed cosers after search + filter
    filteredCosers: [],

    // Search input value
    searchKeyword: '',

    // Active filter tab id
    activeFilter: 'all',

    // Loading state for skeleton UI
    loading: true,

    // Filter tabs configuration
    filterTabs: [
      { id: 'all', name: '全部' },
      { id: 'genshin', name: '原神', match: '原神' },
      { id: 'starrail', name: '崩坏星穹铁道', match: '崩坏星穹铁道' },
      { id: 'arknights', name: '明日方舟', match: '明日方舟' },
      { id: 'bluearchive', name: '蔚蓝档案', match: '蔚蓝档案' },
      { id: 'lolita', name: 'Lolita', match: 'Lolita' },
      { id: 'jk', name: 'JK', match: 'JK' },
      { id: 'hanfu', name: '汉服', match: '汉服' },
      { id: 'gufeng', name: '古风', match: '古风' }
    ]
  },

  /**
   * Lifecycle: Called when page is first loaded.
   * Initializes mock data and applies formatting.
   */
  onLoad: function () {
    this.loadCosers();
  },

  /**
   * Lifecycle: Called every time the tab page is shown.
   * Re-applies filters in case data changed externally.
   */
  onShow: function () {
    // Ensure the tab bar highlight is correct for this page
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 2 });
    }
  },

  /**
   * Load cosers from mock data, format follower counts,
   * and apply current filters.
   */
  loadCosers: function () {
    this.setData({ loading: true });

    // Simulate a network request delay for realistic UX
    const timer = setTimeout(() => {
      // Deep copy and format each coser's follower count for display
      const formatted = mockCosers.map(coser => ({
        ...coser,
        followersText: this.formatFollowers(coser.followers)
      }));

      this.setData({
        allCosers: formatted,
        loading: false
      });

      // Apply any active search/filter
      this.applyFilters();
    }, 600);

    // Store the timer reference so we can clear it if needed
    this._loadTimer = timer;
  },

  /**
   * Format follower count for display.
   * Numbers >= 10000 are shown as "X.X万", otherwise raw number.
   * @param {number} count - Raw follower count
   * @returns {string} Formatted string
   */
  formatFollowers: function (count) {
    if (!count && count !== 0) return '0';
    if (count >= 10000) {
      const wan = (count / 10000).toFixed(1);
      // Remove trailing ".0" for clean display
      const cleaned = wan.endsWith('.0') ? wan.slice(0, -2) : wan;
      return cleaned + '万';
    }
    return String(count);
  },

  /**
   * Apply both search keyword and category filter to the full coser list.
   * Updates `filteredCosers` in data.
   */
  applyFilters: function () {
    const { allCosers, searchKeyword, activeFilter, filterTabs } = this.data;
    const keyword = searchKeyword.trim().toLowerCase();

    let result = allCosers;

    // Step 1: Apply category filter (unless "all" is selected)
    if (activeFilter !== 'all') {
      const activeTab = filterTabs.find(tab => tab.id === activeFilter);
      if (activeTab && activeTab.match) {
        const matchStr = activeTab.match;
        result = result.filter(coser =>
          coser.tags.some(tag => tag === matchStr)
        );
      }
    }

    // Step 2: Apply search keyword filter (matches name or any tag)
    if (keyword) {
      result = result.filter(coser => {
        const nameMatch = coser.name.toLowerCase().includes(keyword);
        const tagMatch = coser.tags.some(tag =>
          tag.toLowerCase().includes(keyword)
        );
        const cityMatch = coser.city.toLowerCase().includes(keyword);
        return nameMatch || tagMatch || cityMatch;
      });
    }

    this.setData({ filteredCosers: result });
  },

  /**
   * Handle search input changes with debouncing.
   * Triggers filter after a short delay to avoid excessive re-renders.
   */
  onSearchInput: function (e) {
    const value = e.detail.value;
    this.setData({ searchKeyword: value });

    // Debounce: clear previous timer and set a new one
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    this._searchTimer = setTimeout(() => {
      this.applyFilters();
    }, 300);
  },

  /**
   * Handle search confirmation (keyboard "search" button).
   */
  onSearchConfirm: function () {
    // Clear any pending debounce and filter immediately
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    this.applyFilters();
  },

  /**
   * Clear the search input and re-apply filters.
   */
  onClearSearch: function () {
    this.setData({ searchKeyword: '' });
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    this.applyFilters();
  },

  /**
   * Handle filter tab selection.
   * @param {Object} e - Tap event with data-id attribute
   */
  onFilterTap: function (e) {
    const id = e.currentTarget.dataset.id;
    if (id === this.data.activeFilter) return;

    this.setData({ activeFilter: id });
    this.applyFilters();

    // Haptic feedback for tab switch
    wx.vibrateShort({ type: 'light' }).catch(() => {});
  },

  /**
   * Handle coser card tap - navigate to detail page.
   * @param {Object} e - Tap event with data-id attribute
   */
  onCoserTap: function (e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;

    wx.navigateTo({
      url: '/pages/coser-detail/coser-detail?id=' + id
    });
  },

  /**
   * Handle image load error - replace with a fallback placeholder.
   * @param {Object} e - Error event with data-id attribute
   */
  onImageError: function (e) {
    const id = e.currentTarget.dataset.id;
    const { filteredCosers } = this.data;
    const index = filteredCosers.findIndex(c => c.id === id);

    if (index !== -1) {
      // Set a data URI placeholder or default image path
      this.setData({
        ['filteredCosers[' + index + '].cover']: '/images/mock/placeholder.png'
      });
    }
  },

  /**
   * Pull-down refresh handler.
   * Reloads all coser data from mock source.
   */
  onPullDownRefresh: function () {
    this.setData({
      searchKeyword: '',
      activeFilter: 'all'
    });

    this.loadCosers();

    // Stop the refresh animation after data loads
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 800);
  },

  /**
   * Page lifecycle: cleanup timers on unload.
   */
  onUnload: function () {
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    if (this._loadTimer) {
      clearTimeout(this._loadTimer);
    }
  },

  /**
   * Share configuration for the page.
   */
  onShareAppMessage: function () {
    return {
      title: '拼好摄 - 发现优秀Coser',
      path: '/pages/coser/coser'
    };
  },

  /**
   * Share to timeline configuration.
   */
  onShareTimeline: function () {
    return {
      title: '拼好摄 - 发现优秀Coser'
    };
  }
});
