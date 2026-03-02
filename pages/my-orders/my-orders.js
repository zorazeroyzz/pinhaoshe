/**
 * My Orders Page Logic
 * "拼好摄" WeChat Mini Program
 *
 * Displays and manages user's booking orders with tab-based filtering.
 * Orders are loaded from local storage (key: 'myOrders').
 * Sample data is seeded on first load when storage is empty.
 */

const app = getApp();
const util = require('../../utils/util');

// Status configuration map for consistent labeling and display
const STATUS_CONFIG = {
  pending: { label: '待确认', order: 0 },
  confirmed: { label: '已确认', order: 1 },
  completed: { label: '已完成', order: 2 },
  cancelled: { label: '已取消', order: 3 }
};

Page({

  /**
   * Page data
   */
  data: {
    // Tab definitions
    tabs: [
      { key: 'all', label: '全部' },
      { key: 'pending', label: '待确认' },
      { key: 'confirmed', label: '已确认' },
      { key: 'completed', label: '已完成' },
      { key: 'cancelled', label: '已取消' }
    ],
    activeTab: 'all',

    // Orders data
    allOrders: [],
    filteredOrders: [],

    // UI state
    loading: true
  },

  /**
   * Lifecycle: page load
   * Check login status, then load orders from storage.
   */
  onLoad() {
    app.checkLogin(() => {
      this.loadOrders();
    });
  },

  /**
   * Lifecycle: page show (e.g. returning from another page)
   * Refresh the order list to pick up any external changes.
   */
  onShow() {
    if (app.globalData.isLoggedIn) {
      this.loadOrders();
    }
  },

  /**
   * Pull-down refresh handler
   */
  onPullDownRefresh() {
    this.loadOrders();
    wx.stopPullDownRefresh();
  },

  // ==================== Data Loading ====================

  /**
   * Load orders from local storage.
   * Seeds sample data on first run if storage is empty.
   */
  loadOrders() {
    this.setData({ loading: true });

    // Simulate a brief loading delay for realistic UX
    setTimeout(() => {
      let orders = wx.getStorageSync('myOrders');

      // Seed sample orders if none exist
      if (!orders || !Array.isArray(orders) || orders.length === 0) {
        orders = this.generateSampleOrders();
        wx.setStorageSync('myOrders', orders);
      }

      // Process orders for display (add computed display fields)
      const processedOrders = orders.map(order => this.processOrder(order));

      // Sort: newest first (by creation time)
      processedOrders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));

      this.setData({
        allOrders: processedOrders,
        loading: false
      });

      // Apply current tab filter
      this.filterOrders();
    }, 300);
  },

  /**
   * Process a raw order object into a display-ready format.
   * Adds formatted date, weekday, price display, and status label.
   */
  processOrder(order) {
    const statusLabel = STATUS_CONFIG[order.status]
      ? STATUS_CONFIG[order.status].label
      : order.status;

    return {
      ...order,
      statusLabel,
      dateDisplay: util.formatDate(order.bookingDate, 'YYYY-MM-DD'),
      weekDay: util.getWeekDay(order.bookingDate),
      priceDisplay: util.formatPrice(order.price)
    };
  },

  // ==================== Tab Filtering ====================

  /**
   * Handle tab change events.
   * Updates active tab and re-filters the order list.
   */
  onTabChange(e) {
    const key = e.currentTarget.dataset.key;
    if (key === this.data.activeTab) return;

    this.setData({ activeTab: key });
    this.filterOrders();
  },

  /**
   * Filter orders based on the currently active tab.
   */
  filterOrders() {
    const { allOrders, activeTab } = this.data;

    let filtered;
    if (activeTab === 'all') {
      filtered = allOrders;
    } else {
      filtered = allOrders.filter(order => order.status === activeTab);
    }

    this.setData({ filteredOrders: filtered });
  },

  // ==================== Order Actions ====================

  /**
   * Cancel an order.
   * Shows a confirmation dialog, then updates the order status to 'cancelled'.
   */
  async onCancelOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    const confirmed = await util.showConfirm('确定要取消此预约吗？取消后需重新预约。');

    if (!confirmed) return;

    this.updateOrderStatus(orderId, 'cancelled');
    util.showToast('预约已取消');
  },

  /**
   * Contact photographer action.
   * Navigates to the photographer detail page or triggers contact flow.
   */
  onContactPhotographer(e) {
    const orderId = e.currentTarget.dataset.id;
    const order = this.findOrderById(orderId);

    if (!order) return;

    // Navigate to photographer detail for contact options
    if (order.photographerId) {
      wx.navigateTo({
        url: '/pages/photographer-detail/photographer-detail?id=' + order.photographerId
      });
    } else {
      util.showToast('暂无摄影师联系方式');
    }
  },

  /**
   * Review / rate a completed order.
   * Placeholder: navigates or shows a toast if review page is not yet built.
   */
  onReviewOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    // Placeholder navigation; replace with actual review page when available
    util.showToast('评价功能即将上线');
  },

  /**
   * Re-book (or book again) from an existing order.
   * Navigates to the booking page pre-filled with photographer info.
   */
  onRebookOrder(e) {
    const orderId = e.currentTarget.dataset.id;
    const order = this.findOrderById(orderId);

    if (!order) return;

    if (order.photographerId) {
      wx.navigateTo({
        url: '/pages/booking/booking?photographerId=' + order.photographerId
      });
    } else {
      util.showToast('无法获取摄影师信息');
    }
  },

  // ==================== Helper Methods ====================

  /**
   * Find an order by its unique ID from the allOrders list.
   */
  findOrderById(id) {
    return this.data.allOrders.find(order => order.id === id) || null;
  },

  /**
   * Update the status of an order by ID.
   * Persists the change to local storage and refreshes the display list.
   */
  updateOrderStatus(orderId, newStatus) {
    let rawOrders = wx.getStorageSync('myOrders') || [];

    rawOrders = rawOrders.map(order => {
      if (order.id === orderId) {
        return { ...order, status: newStatus };
      }
      return order;
    });

    // Persist updated orders to storage
    wx.setStorageSync('myOrders', rawOrders);

    // Re-process and refresh display
    const processedOrders = rawOrders.map(order => this.processOrder(order));
    processedOrders.sort((a, b) => new Date(b.createTime) - new Date(a.createTime));

    this.setData({ allOrders: processedOrders });
    this.filterOrders();
  },

  // ==================== Sample Data Generation ====================

  /**
   * Generate a set of sample orders for demonstration purposes.
   * Called when local storage is empty on first load.
   */
  generateSampleOrders() {
    const now = new Date();

    return [
      {
        id: 'ORD' + Date.now() + '001',
        orderNo: 'PHS20260301001',
        status: 'pending',
        photographerId: 'p001',
        photographerName: '林墨染',
        photographerAvatar: '/images/mock/avatar1.png',
        bookingDate: this.getDateOffset(now, 3),
        timeSlot: '14:00-16:00',
        requirement: 'JK制服写真，希望在樱花树下拍摄，风格偏日系清新',
        price: 599,
        createTime: this.getDateOffset(now, -1)
      },
      {
        id: 'ORD' + Date.now() + '002',
        orderNo: 'PHS20260228002',
        status: 'confirmed',
        photographerId: 'p002',
        photographerName: '苏晴摄影',
        photographerAvatar: '/images/mock/avatar2.png',
        bookingDate: this.getDateOffset(now, 5),
        timeSlot: '10:00-12:00',
        requirement: 'Lolita风格，室内棚拍，需要提供道具和背景布',
        price: 899,
        createTime: this.getDateOffset(now, -3)
      },
      {
        id: 'ORD' + Date.now() + '003',
        orderNo: 'PHS20260225003',
        status: 'completed',
        photographerId: 'p003',
        photographerName: '幻光工作室',
        photographerAvatar: '/images/mock/avatar3.png',
        bookingDate: this.getDateOffset(now, -7),
        timeSlot: '15:00-18:00',
        requirement: '古风汉服外景拍摄，地点在古镇，需要后期精修20张',
        price: 1299,
        createTime: this.getDateOffset(now, -10)
      },
      {
        id: 'ORD' + Date.now() + '004',
        orderNo: 'PHS20260220004',
        status: 'cancelled',
        photographerId: 'p004',
        photographerName: '星辰视觉',
        photographerAvatar: '/images/mock/avatar4.png',
        bookingDate: this.getDateOffset(now, -2),
        timeSlot: '09:00-11:00',
        requirement: 'Cosplay角色拍摄，原神角色还原，需要特效后期',
        price: 1599,
        createTime: this.getDateOffset(now, -14)
      },
      {
        id: 'ORD' + Date.now() + '005',
        orderNo: 'PHS20260215005',
        status: 'completed',
        photographerId: 'p005',
        photographerName: '光与影Photo',
        photographerAvatar: '/images/mock/avatar5.png',
        bookingDate: this.getDateOffset(now, -14),
        timeSlot: '13:00-15:00',
        requirement: '个人形象照，商务风格，白色背景，精修5张',
        price: 399,
        createTime: this.getDateOffset(now, -20)
      },
      {
        id: 'ORD' + Date.now() + '006',
        orderNo: 'PHS20260210006',
        status: 'pending',
        photographerId: 'p006',
        photographerName: '梦境映画',
        photographerAvatar: '/images/mock/avatar6.png',
        bookingDate: this.getDateOffset(now, 7),
        timeSlot: '16:00-18:00',
        requirement: '情侣写真，户外公园取景，自然温馨风格',
        price: 799,
        createTime: this.getDateOffset(now, 0)
      }
    ];
  },

  /**
   * Get an ISO date string offset by a given number of days from a base date.
   * Positive offset = future, negative offset = past.
   */
  getDateOffset(baseDate, dayOffset) {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + dayOffset);
    return date.toISOString().split('T')[0];
  }
});
