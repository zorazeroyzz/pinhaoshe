/**
 * photographer.js - Photographer listing page logic
 *
 * Tab bar page displaying a filterable, sortable list of photographers.
 * Data source: /utils/mock.js (mockPhotographers)
 *
 * Features:
 *  - Search by name or tags
 *  - Category tag filtering
 *  - Multiple sort modes
 *  - Pull-down refresh
 *  - Navigation to photographer detail
 */

const { mockPhotographers } = require('../../utils/mock');

// Category filter tag definitions
const CATEGORY_TAGS = [
  { id: 'all', name: '全部' },
  { id: 'cosplay', name: 'Cosplay' },
  { id: 'jk', name: 'JK' },
  { id: 'lolita', name: 'Lolita' },
  { id: 'hanfu', name: '汉服' },
  { id: 'pengpai', name: '棚拍' },
  { id: 'waijing', name: '外景' },
  { id: 'manzhan', name: '漫展跟拍' }
];

// Sort option definitions
const SORT_OPTIONS = [
  { id: 'default', name: '综合排序' },
  { id: 'rating', name: '好评优先' },
  { id: 'price_asc', name: '价格最低' },
  { id: 'orders', name: '接单最多' }
];

// Maps category filter IDs to matching tag keywords
const CATEGORY_TAG_MAP = {
  all: null,
  cosplay: 'Cosplay',
  jk: 'JK',
  lolita: 'Lolita',
  hanfu: '汉服',
  pengpai: '棚拍',
  waijing: '外景',
  manzhan: '漫展跟拍'
};

Page({
  data: {
    // UI configuration
    categoryTags: CATEGORY_TAGS,
    sortOptions: SORT_OPTIONS,

    // Filter & sort state
    searchKeyword: '',
    activeCategory: 'all',
    activeSortId: 'default',
    scrollIntoTag: '',

    // Data
    photographerList: [],  // full list with computed fields
    filteredList: [],       // after filter + sort

    // Loading state
    isLoading: false,
    isRefreshing: false
  },

  onLoad() {
    this.initData();
  },

  onShow() {
    // Ensure tab bar highlight is correct when returning to this page
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 1 });
    }
  },

  /**
   * Initialize the photographer list from mock data.
   * Computes display-ready fields (e.g., rating stars string).
   */
  initData() {
    const list = this.preparePhotographerData(mockPhotographers);
    this.setData({
      photographerList: list,
      filteredList: list
    });
  },

  /**
   * Transform raw photographer records into display-ready objects.
   * Adds computed fields: ratingStars (unicode star string).
   */
  preparePhotographerData(rawList) {
    return rawList.map(item => ({
      ...item,
      ratingStars: this.generateStars(item.rating)
    }));
  },

  /**
   * Generate a unicode star string from a numeric rating.
   * e.g., 4.7 => "★★★★★" (rounds to nearest 0.5)
   * Full stars for each whole number, half-star threshold at 0.25
   */
  generateStars(rating) {
    const fullStars = Math.floor(rating);
    const remainder = rating - fullStars;
    let stars = '';

    for (let i = 0; i < fullStars && i < 5; i++) {
      stars += '\u2605'; // ★
    }

    // Add a half star visually as a full star if remainder >= 0.25
    if (fullStars < 5 && remainder >= 0.25) {
      stars += '\u2605';
    }

    // Fill remaining with empty stars
    while (stars.length < 5) {
      stars += '\u2606'; // ☆
    }

    return stars;
  },

  /**
   * Apply current search, category, and sort filters to the full list.
   * This is the single source of truth for the displayed list.
   */
  applyFilters() {
    const { photographerList, searchKeyword, activeCategory, activeSortId } = this.data;
    let result = [...photographerList];

    // 1. Search filter: match name, tags, specialties, or description
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.trim().toLowerCase();
      result = result.filter(item => {
        const nameMatch = item.name.toLowerCase().includes(keyword);
        const tagMatch = item.tags.some(t => t.toLowerCase().includes(keyword));
        const specialtyMatch = item.specialties.some(s => s.toLowerCase().includes(keyword));
        const descMatch = item.description.toLowerCase().includes(keyword);
        const cityMatch = item.city.toLowerCase().includes(keyword);
        return nameMatch || tagMatch || specialtyMatch || descMatch || cityMatch;
      });
    }

    // 2. Category filter
    if (activeCategory !== 'all') {
      const tagKeyword = CATEGORY_TAG_MAP[activeCategory];
      if (tagKeyword) {
        const kw = tagKeyword.toLowerCase();
        result = result.filter(item => {
          const inTags = item.tags.some(t => t.toLowerCase().includes(kw));
          const inSpecialties = item.specialties.some(s => s.toLowerCase().includes(kw));
          return inTags || inSpecialties;
        });
      }
    }

    // 3. Sort
    switch (activeSortId) {
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'price_asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'orders':
        result.sort((a, b) => b.orderCount - a.orderCount);
        break;
      case 'default':
      default:
        // Default: weighted composite score (rating * 0.4 + normalized orders * 0.6)
        result.sort((a, b) => {
          const scoreA = a.rating * 0.4 + (a.orderCount / 1000) * 0.6;
          const scoreB = b.rating * 0.4 + (b.orderCount / 1000) * 0.6;
          return scoreB - scoreA;
        });
        break;
    }

    this.setData({ filteredList: result });
  },

  // ========== Event handlers ==========

  /**
   * Handle search input with debounce.
   */
  onSearchInput(e) {
    const value = e.detail.value;
    this.setData({ searchKeyword: value });

    // Debounce search: clear previous timer
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    this._searchTimer = setTimeout(() => {
      this.applyFilters();
    }, 300);
  },

  /**
   * Handle search confirm (keyboard "search" button).
   */
  onSearchConfirm() {
    if (this._searchTimer) {
      clearTimeout(this._searchTimer);
    }
    this.applyFilters();
  },

  /**
   * Clear search input and reapply filters.
   */
  clearSearch() {
    this.setData({ searchKeyword: '' });
    this.applyFilters();
  },

  /**
   * Handle category tag tap.
   */
  onCategoryTap(e) {
    const id = e.currentTarget.dataset.id;
    if (id === this.data.activeCategory) return;

    this.setData({
      activeCategory: id,
      scrollIntoTag: 'tag-' + id
    });
    this.applyFilters();
  },

  /**
   * Handle sort option tap.
   */
  onSortTap(e) {
    const id = e.currentTarget.dataset.id;
    if (id === this.data.activeSortId) return;

    this.setData({ activeSortId: id });
    this.applyFilters();
  },

  /**
   * Navigate to photographer detail page.
   */
  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;

    wx.navigateTo({
      url: '/pages/photographer-detail/photographer-detail?id=' + id
    });
  },

  /**
   * Pull-down refresh handler.
   * Simulates a network reload with a brief delay.
   */
  onPullDownRefresh() {
    this.setData({ isRefreshing: true });

    // Simulate network delay
    setTimeout(() => {
      this.initData();
      this.applyFilters();
      this.setData({ isRefreshing: false });

      wx.showToast({
        title: '已刷新',
        icon: 'success',
        duration: 1000
      });
    }, 800);
  },

  /**
   * Scroll to bottom handler.
   * In a real app this would load the next page of results.
   * With mock data, it simply shows a brief loading indicator.
   */
  onReachBottom() {
    // No-op for mock data: all records loaded at once
  },

  /**
   * Reset all filters to default state.
   */
  resetFilters() {
    this.setData({
      searchKeyword: '',
      activeCategory: 'all',
      activeSortId: 'default',
      scrollIntoTag: 'tag-all'
    });
    this.applyFilters();
  },

  /**
   * Page sharing configuration.
   */
  onShareAppMessage() {
    return {
      title: '拼好摄 - 找到你的专属二次元摄影师',
      path: '/pages/photographer/photographer'
    };
  },

  onShareTimeline() {
    return {
      title: '拼好摄 - 找到你的专属二次元摄影师'
    };
  }
});
