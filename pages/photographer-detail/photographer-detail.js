/**
 * pages/photographer-detail/photographer-detail.js
 * Photographer Detail Page Logic for 拼好摄
 *
 * Loads photographer data from mock data, computes derived display values
 * (rating stars, schedule dates, service list), and handles user interactions
 * including portfolio image preview, time slot booking navigation, and the
 * fixed bottom booking button.
 */

const { mockPhotographers } = require('../../utils/mock');
const { formatDate, getWeekDay, formatPrice, showToast } = require('../../utils/util');

Page({

  /**
   * Page data
   */
  data: {
    // Core photographer object from mock data
    photographer: null,

    // Loading state flag
    loading: true,

    // Pre-computed rating stars string (e.g. "★★★★★")
    ratingStars: '',

    // Derived service list for display
    services: [],

    // Processed schedule dates with display strings and weekday labels
    scheduleDates: []
  },

  /**
   * Lifecycle: onLoad
   * Receives photographer id from page options and loads the matching data.
   */
  onLoad(options) {
    const { id } = options;

    if (!id) {
      this.setData({ loading: false });
      showToast('缺少摄影师信息');
      return;
    }

    this._loadPhotographer(id);
  },

  /**
   * Load photographer data by id from mock data source.
   * In production this would be replaced with an API call.
   * @param {string} id - Photographer id
   */
  _loadPhotographer(id) {
    // Simulate a brief loading delay for realistic UX
    wx.showNavigationBarLoading();

    setTimeout(() => {
      const photographer = mockPhotographers.find(p => p.id === id);

      wx.hideNavigationBarLoading();

      if (!photographer) {
        this.setData({ loading: false, photographer: null });
        showToast('摄影师不存在');
        return;
      }

      // Build the rating stars string based on the numeric rating
      const ratingStars = this._buildRatingStars(photographer.rating);

      // Build the service pricing list from photographer data
      const services = this._buildServiceList(photographer);

      // Build the schedule preview (next 3 available dates)
      const scheduleDates = this._buildScheduleDates(photographer.schedule);

      this.setData({
        photographer,
        ratingStars,
        services,
        scheduleDates,
        loading: false
      });

      // Update the navigation bar title with the photographer's name
      wx.setNavigationBarTitle({
        title: photographer.name
      });
    }, 300);
  },

  /**
   * Build a unicode star string from a numeric rating.
   * Full stars for each whole number, half star equivalent shown as full
   * for simplicity (e.g. 4.9 -> "★★★★★").
   * @param {number} rating - Rating value (0-5)
   * @returns {string} Unicode star string
   */
  _buildRatingStars(rating) {
    const fullStars = Math.round(rating);
    const emptyStars = 5 - fullStars;
    return '\u2605'.repeat(fullStars) + '\u2606'.repeat(emptyStars);
  },

  /**
   * Build a structured service list for display.
   * Derives services from photographer specialties and pricing.
   * @param {Object} photographer - Photographer data object
   * @returns {Array} Service list with name, desc, price, unit
   */
  _buildServiceList(photographer) {
    const basePrice = photographer.price;
    const unit = photographer.priceUnit || '组';

    // Build service items from specialties with staggered pricing
    const services = (photographer.specialties || []).map((specialty, index) => {
      // First specialty uses base price; subsequent ones increment
      const priceOffset = index * 100;
      return {
        name: specialty,
        desc: this._getServiceDescription(specialty),
        price: basePrice + priceOffset,
        unit: unit
      };
    });

    // Ensure at least one service entry exists
    if (services.length === 0) {
      services.push({
        name: '标准拍摄',
        desc: '含精修照片，可选室内/户外',
        price: basePrice,
        unit: unit
      });
    }

    return services;
  },

  /**
   * Get a description string for a given specialty/service name.
   * @param {string} specialty - Service specialty name
   * @returns {string} Human-readable description
   */
  _getServiceDescription(specialty) {
    const descriptions = {
      'Cosplay棚拍': '专业影棚拍摄，含灯光布景，精修15张',
      '外景写真': '户外自然光拍摄，含场景踩点，精修20张',
      '漫展跟拍': '全程漫展跟拍记录，含抓拍与摆拍，精修30张',
      '特效后期': '含CG级特效合成后期处理，精修10张',
      'CG风格': '游戏CG画面风格还原拍摄，精修12张',
      '概念摄影': '创意概念主题拍摄，含策划方案，精修15张',
      '日系写真': '日系清新自然风格拍摄，精修20张',
      '校园风': '校园场景青春主题拍摄，精修18张',
      '小清新': '小清新文艺风格写真，精修15张'
    };
    return descriptions[specialty] || '专业拍摄服务，含后期精修';
  },

  /**
   * Build schedule dates for display, limited to the next 3 dates.
   * Formats date strings and adds weekday labels.
   * @param {Object} schedule - Schedule object keyed by date strings
   * @returns {Array} Processed schedule date entries
   */
  _buildScheduleDates(schedule) {
    if (!schedule) return [];

    // Sort dates chronologically and take the first 3
    const dates = Object.keys(schedule).sort().slice(0, 3);

    return dates.map(dateStr => {
      const dateDisplay = formatDate(dateStr, 'MM-DD');
      const weekday = getWeekDay(dateStr);
      const slots = schedule[dateStr] || [];

      return {
        date: dateStr,
        dateDisplay,
        weekday,
        slots
      };
    });
  },

  /**
   * Handle portfolio photo tap - opens full-screen image preview.
   * @param {Object} e - Tap event with data-index
   */
  onPortfolioTap(e) {
    const { index } = e.currentTarget.dataset;
    const photos = this.data.photographer.photos;

    if (!photos || photos.length === 0) return;

    wx.previewImage({
      current: photos[index],
      urls: photos,
      fail: () => {
        showToast('图片预览失败');
      }
    });
  },

  /**
   * Handle time slot tap - navigates to booking page for available slots,
   * shows toast for already booked slots.
   * @param {Object} e - Tap event with data-date, data-time, data-price, data-status
   */
  onSlotTap(e) {
    const { date, time, price, status } = e.currentTarget.dataset;

    if (status === 'booked') {
      showToast('该时段已被预约');
      return;
    }

    const photographerId = this.data.photographer.id;

    wx.navigateTo({
      url: `/pages/booking/booking?photographerId=${photographerId}&date=${date}&time=${time}&price=${price}`
    });
  },

  /**
   * Handle the fixed bottom "立即预约" button tap.
   * Scrolls to the schedule section or navigates to booking with default params.
   */
  onBookNow() {
    const { scheduleDates, photographer } = this.data;

    // Find the first available slot across all schedule dates
    let firstAvailable = null;

    for (const dateEntry of scheduleDates) {
      for (const slot of dateEntry.slots) {
        if (slot.status === 'available') {
          firstAvailable = {
            date: dateEntry.date,
            time: slot.time,
            price: slot.price
          };
          break;
        }
      }
      if (firstAvailable) break;
    }

    if (firstAvailable) {
      wx.navigateTo({
        url: `/pages/booking/booking?photographerId=${photographer.id}&date=${firstAvailable.date}&time=${firstAvailable.time}&price=${firstAvailable.price}`
      });
    } else {
      showToast('暂无可预约时段');
    }
  },

  /**
   * Handle the error state "返回" button tap.
   */
  onGoBack() {
    if (getCurrentPages().length > 1) {
      wx.navigateBack();
    } else {
      wx.switchTab({ url: '/pages/index/index' });
    }
  },

  /**
   * Lifecycle: onShareAppMessage
   * Enable sharing with photographer name and cover image.
   */
  onShareAppMessage() {
    const { photographer } = this.data;
    if (!photographer) return {};

    return {
      title: `${photographer.name} - 拼好摄专业摄影师`,
      path: `/pages/photographer-detail/photographer-detail?id=${photographer.id}`,
      imageUrl: photographer.cover
    };
  },

  /**
   * Lifecycle: onShareTimeline
   * Enable sharing to WeChat Moments.
   */
  onShareTimeline() {
    const { photographer } = this.data;
    if (!photographer) return {};

    return {
      title: `${photographer.name} - 拼好摄`,
      query: `id=${photographer.id}`,
      imageUrl: photographer.cover
    };
  }
});
