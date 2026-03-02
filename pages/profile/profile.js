/**
 * Profile Page (Personal Center)
 * "拼好摄" WeChat Mini Program
 *
 * Tab bar page displaying user information, stats,
 * and navigation menus. Content adapts based on
 * login state and user role (photographer / coser / user).
 */

// Role label mapping
const ROLE_LABELS = {
  photographer: '摄影师',
  coser: 'Coser',
  user: '用户'
};

// Stats configuration for each role
const STATS_CONFIG = {
  photographer: [
    { key: 'worksCount', label: '作品数' },
    { key: 'ordersCount', label: '接单数' },
    { key: 'rating', label: '评分' }
  ],
  coser: [
    { key: 'worksCount', label: '作品数' },
    { key: 'fansCount', label: '粉丝数' },
    { key: 'likesCount', label: '获赞数' }
  ],
  user: [
    { key: 'bookingCount', label: '预约数' },
    { key: 'followCount', label: '关注数' },
    { key: 'favoriteCount', label: '收藏数' }
  ]
};

Page({
  /**
   * Page data
   */
  data: {
    isLoggedIn: false,
    userInfo: {},
    roleLabel: '',
    maskedPhone: '',
    statsConfig: []
  },

  /**
   * Lifecycle: page load
   * Initial data fetch from global state
   */
  onLoad() {
    this._refreshUserData();
  },

  /**
   * Lifecycle: page show (called every time the page becomes visible)
   * Re-sync user data in case it was updated on another page
   */
  onShow() {
    this._refreshUserData();
  },

  /**
   * Pull-down refresh handler
   */
  onPullDownRefresh() {
    this._refreshUserData();
    wx.stopPullDownRefresh();
  },

  // ==============================================================
  // Private helpers
  // ==============================================================

  /**
   * Refresh all user-related data from app.globalData
   * and update the page state accordingly.
   */
  _refreshUserData() {
    const app = getApp();
    const globalData = app.globalData || {};
    const userInfo = globalData.userInfo || null;
    const isLoggedIn = !!(userInfo && userInfo.nickname);

    if (isLoggedIn) {
      const role = userInfo.role || 'user';
      const roleLabel = ROLE_LABELS[role] || ROLE_LABELS.user;
      const maskedPhone = this._maskPhone(userInfo.phone);
      const statsConfig = this._buildStats(role, userInfo);

      this.setData({
        isLoggedIn: true,
        userInfo,
        roleLabel,
        maskedPhone,
        statsConfig
      });
    } else {
      this.setData({
        isLoggedIn: false,
        userInfo: {},
        roleLabel: '',
        maskedPhone: '',
        statsConfig: []
      });
    }
  },

  /**
   * Mask a phone number for display (e.g., 13812341234 -> 138****1234)
   * @param {string} phone - raw phone number
   * @returns {string} masked phone or empty string
   */
  _maskPhone(phone) {
    if (!phone || phone.length < 7) return '';
    return phone.substring(0, 3) + '****' + phone.substring(phone.length - 4);
  },

  /**
   * Build stats array for the current user role,
   * pulling values from userInfo with fallback to 0.
   * @param {string} role - user role key
   * @param {object} userInfo - user data object
   * @returns {Array} stats config with values
   */
  _buildStats(role, userInfo) {
    const config = STATS_CONFIG[role] || STATS_CONFIG.user;
    return config.map(function (item) {
      let value = userInfo[item.key];
      // Format rating to one decimal if it's the rating field
      if (item.key === 'rating' && typeof value === 'number') {
        value = value.toFixed(1);
      }
      return {
        label: item.label,
        value: value !== undefined && value !== null ? value : 0
      };
    });
  },

  // ==============================================================
  // Navigation handlers
  // ==============================================================

  /**
   * Navigate to login page (guest state)
   */
  goLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  /**
   * Navigate to edit profile page
   */
  goEditProfile() {
    wx.navigateTo({
      url: '/pages/edit-profile/edit-profile'
    });
  },

  /**
   * Navigate to my orders page
   */
  goMyOrders() {
    wx.navigateTo({
      url: '/pages/my-orders/my-orders'
    });
  },

  /**
   * Navigate to my schedule page (photographer only)
   */
  goMySchedule() {
    wx.navigateTo({
      url: '/pages/my-schedule/my-schedule'
    });
  },

  /**
   * Show "coming soon" toast for features under development
   */
  onComingSoon() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none',
      duration: 1500
    });
  },

  // ==============================================================
  // Logout
  // ==============================================================

  /**
   * Handle logout with confirmation dialog.
   * Calls app.logout() and refreshes page data.
   */
  handleLogout() {
    const that = this;

    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      confirmText: '退出',
      confirmColor: '#e94560',
      cancelText: '取消',
      success(res) {
        if (res.confirm) {
          const app = getApp();

          // Call app-level logout if available
          if (app.logout && typeof app.logout === 'function') {
            app.logout();
          } else {
            // Fallback: clear user data manually
            if (app.globalData) {
              app.globalData.userInfo = null;
            }
            wx.removeStorageSync('userInfo');
            wx.removeStorageSync('token');
          }

          // Refresh page to reflect logged-out state
          that._refreshUserData();

          wx.showToast({
            title: '已退出登录',
            icon: 'success',
            duration: 1500
          });
        }
      }
    });
  }
});
