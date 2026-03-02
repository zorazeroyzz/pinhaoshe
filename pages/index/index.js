/**
 * pages/index/index.js
 * Home / Discovery Feed Page for 拼好摄
 *
 * Features:
 * - Waterfall (masonry) layout with two balanced columns
 * - Category tab filtering
 * - Pull-down refresh
 * - Scroll-to-bottom load more
 * - Like toggle with animation
 * - Search bar interaction
 */

const { mockFeedPhotos, categories } = require('../../utils/mock');

/** Number of items to load per batch */
const PAGE_SIZE = 6;

/**
 * Format a number for compact display (e.g. 1200 -> "1.2k")
 * @param {number} num - The raw number
 * @returns {string} Formatted string
 */
function formatLikes(num) {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return String(num);
}

/**
 * Prepare a photo item for display by computing aspect ratio and formatted likes.
 * @param {Object} item - Raw photo data from mock
 * @returns {Object} Enriched photo item
 */
function enrichPhotoItem(item) {
  // Compute aspect ratio percentage for padding-bottom trick
  const aspectRatio = item.height && item.width
    ? ((item.height / item.width) * 100).toFixed(2)
    : '133.33'; // Default 4:3 fallback

  return {
    ...item,
    aspectRatio,
    likesText: formatLikes(item.likes),
    liked: false
  };
}

Page({
  data: {
    // Category state
    categories: [],
    activeCategory: 'all',

    // Search state
    searchKeyword: '',

    // Waterfall columns
    leftColumn: [],
    rightColumn: [],

    // Loading state
    loading: true,
    loadingMore: false,
    noMore: false,

    // Pagination tracking
    currentPage: 0,
    allPhotos: [] // Filtered photo pool
  },

  // Track cumulative column heights for balanced distribution
  _leftHeight: 0,
  _rightHeight: 0,

  // ========== Lifecycle ==========

  onLoad() {
    this.setData({ categories });
    this._loadFeed(true);
  },

  onShow() {
    // Refresh likes state if returning from detail page
    // (In production, sync with server or local cache)
  },

  /**
   * Pull-down refresh handler (enabled in page config)
   */
  onPullDownRefresh() {
    this._loadFeed(true).then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * Reach-bottom handler for infinite scroll
   */
  onReachBottom() {
    if (this.data.loadingMore || this.data.noMore) return;
    this._loadMorePhotos();
  },

  /**
   * Share configuration for the page
   */
  onShareAppMessage() {
    return {
      title: '拼好摄 - 发现精彩Cosplay作品',
      path: '/pages/index/index'
    };
  },

  // ========== Data Loading ==========

  /**
   * Load (or reload) the entire feed.
   * Filters photos by active category, resets pagination, and distributes
   * the first batch into the two-column waterfall layout.
   * @param {boolean} isRefresh - Whether this is a fresh load / refresh
   * @returns {Promise}
   */
  _loadFeed(isRefresh = false) {
    if (isRefresh) {
      this.setData({ loading: true });
    }

    return new Promise((resolve) => {
      // Simulate network delay for realistic UX
      setTimeout(() => {
        // Filter photos by the active category
        const filteredPhotos = this._filterByCategory(mockFeedPhotos);

        // Enrich all items with display data
        const allPhotos = filteredPhotos.map(enrichPhotoItem);

        // Reset state
        this._leftHeight = 0;
        this._rightHeight = 0;

        // Take first page
        const firstBatch = allPhotos.slice(0, PAGE_SIZE);
        const { leftColumn, rightColumn } = this._distributeToColumns(firstBatch);

        this.setData({
          allPhotos,
          leftColumn,
          rightColumn,
          currentPage: 1,
          loading: false,
          loadingMore: false,
          noMore: allPhotos.length <= PAGE_SIZE
        });

        resolve();
      }, isRefresh ? 600 : 300);
    });
  },

  /**
   * Load the next page of photos into the waterfall columns.
   */
  _loadMorePhotos() {
    const { allPhotos, currentPage, leftColumn, rightColumn } = this.data;
    const startIndex = currentPage * PAGE_SIZE;

    // Check if we've exhausted all data
    if (startIndex >= allPhotos.length) {
      this.setData({ noMore: true });
      return;
    }

    this.setData({ loadingMore: true });

    // Simulate network delay
    setTimeout(() => {
      const nextBatch = allPhotos.slice(startIndex, startIndex + PAGE_SIZE);
      const distributed = this._distributeToColumns(nextBatch);

      this.setData({
        leftColumn: leftColumn.concat(distributed.leftColumn),
        rightColumn: rightColumn.concat(distributed.rightColumn),
        currentPage: currentPage + 1,
        loadingMore: false,
        noMore: startIndex + PAGE_SIZE >= allPhotos.length
      });
    }, 500);
  },

  /**
   * Distribute an array of photo items into left/right columns,
   * balancing by cumulative estimated height.
   * @param {Array} items - Photo items to distribute
   * @returns {{leftColumn: Array, rightColumn: Array}}
   */
  _distributeToColumns(items) {
    const leftColumn = [];
    const rightColumn = [];

    items.forEach((item) => {
      // Estimate rendered height based on aspect ratio
      // aspect ratio is height/width * 100 (percentage)
      const estimatedHeight = parseFloat(item.aspectRatio) + 20; // +20 for footer

      if (this._leftHeight <= this._rightHeight) {
        leftColumn.push(item);
        this._leftHeight += estimatedHeight;
      } else {
        rightColumn.push(item);
        this._rightHeight += estimatedHeight;
      }
    });

    return { leftColumn, rightColumn };
  },

  /**
   * Filter mock photos by the currently active category.
   * The 'all' category returns everything. Other categories filter by
   * matching keywords in the title.
   * @param {Array} photos - The full photo pool
   * @returns {Array} Filtered photos
   */
  _filterByCategory(photos) {
    const { activeCategory } = this.data;
    if (activeCategory === 'all') return photos;

    // Map category IDs to keywords for filtering
    const categoryKeywords = {
      cosplay: ['cos', 'Cos', 'COS'],
      jk: ['JK', 'jk', '制服'],
      lolita: ['Lolita', 'lolita', '洛丽塔'],
      hanfu: ['汉服', '古风'],
      genshin: ['原神', '甘雨', '雷电', '纳西妲', '钟离', '胡桃'],
      starrail: ['崩铁', '崩坏', '星穹', '银狼', '星铁'],
      arknights: ['方舟', '明日方舟', '阿米娅'],
      bluearchive: ['蔚蓝档案', '蔚蓝', '爱丽丝']
    };

    const keywords = categoryKeywords[activeCategory] || [];
    if (keywords.length === 0) return photos;

    return photos.filter((photo) =>
      keywords.some((kw) => photo.title.includes(kw))
    );
  },

  // ========== Event Handlers ==========

  /**
   * Category tab tap - switch filter and reload feed.
   */
  onCategoryTap(e) {
    const { id } = e.currentTarget.dataset;
    if (id === this.data.activeCategory) return;

    this.setData({ activeCategory: id });
    this._loadFeed(true);
  },

  /**
   * Photo card tap - navigate to coser detail page.
   */
  onPhotoTap(e) {
    const { id } = e.currentTarget.dataset;

    wx.navigateTo({
      url: `/pages/coser-detail/coser-detail?photoId=${id}`
    });
  },

  /**
   * Like button tap - toggle the liked state for a photo.
   * Uses catchtap to prevent event bubbling to the card tap handler.
   */
  onLikeTap(e) {
    const { id } = e.currentTarget.dataset;

    // Find and update the item in both columns
    const updateColumn = (columnKey) => {
      const column = this.data[columnKey];
      const index = column.findIndex((item) => item.id === id);

      if (index !== -1) {
        const item = column[index];
        const newLiked = !item.liked;
        const newLikes = newLiked ? item.likes + 1 : item.likes - 1;

        this.setData({
          [`${columnKey}[${index}].liked`]: newLiked,
          [`${columnKey}[${index}].likes`]: newLikes,
          [`${columnKey}[${index}].likesText`]: formatLikes(newLikes)
        });

        // Haptic feedback
        wx.vibrateShort({ type: 'light' });
        return true;
      }
      return false;
    };

    // Try left column first, then right
    if (!updateColumn('leftColumn')) {
      updateColumn('rightColumn');
    }
  },

  /**
   * Search input handler - debounced keyword tracking.
   */
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  /**
   * Search confirm (keyboard submit) handler.
   */
  onSearchConfirm() {
    const keyword = this.data.searchKeyword.trim();
    if (!keyword) return;

    wx.showToast({
      title: `搜索: ${keyword}`,
      icon: 'none',
      duration: 1500
    });

    // In production, navigate to a search results page or filter locally
    // wx.navigateTo({ url: `/pages/search/search?keyword=${keyword}` });
  },

  /**
   * Search bar tap handler (for cases where the entire bar is tapped).
   */
  onSearchTap() {
    // Input already handles focus; this is a no-op placeholder
    // Could navigate to dedicated search page in production
  },

  /**
   * Filter button tap handler.
   */
  onFilterTap() {
    wx.showToast({
      title: '筛选功能开发中',
      icon: 'none',
      duration: 1500
    });
  },

  /**
   * Image load error handler - set a fallback image.
   */
  onImageError(e) {
    const { col, index } = e.currentTarget.dataset;
    const columnKey = col === 'left' ? 'leftColumn' : 'rightColumn';

    // Set a gradient placeholder as fallback (via transparent 1x1 pixel)
    this.setData({
      [`${columnKey}[${index}].url`]: '/images/mock/photo1.png'
    });
  }
});
