// booking.js - Booking confirmation page logic
// Handles form validation, image upload, and order creation

const app = getApp();
const util = require('../../utils/util.js');
const { mockPhotographers } = require('../../utils/mock.js');

Page({
  data: {
    // Page state
    loading: true,
    isSubmitting: false,

    // Photographer data
    photographer: null,
    photographerId: '',

    // Booking parameters (received via options)
    date: '',
    time: '',
    price: 0,

    // Computed display values
    displayDate: '',
    weekDay: '',
    displayPrice: '0.00',

    // Form fields
    contactName: '',
    contactPhone: '',
    requirements: '',
    referenceImages: []
  },

  onLoad: function (options) {
    // Check login status first; redirect if not logged in
    app.checkLogin(() => {
      this._initPageData(options);
    });

    // If already logged in, initialize immediately
    // (checkLogin calls the callback synchronously when logged in)
    if (!app.globalData.isLoggedIn) {
      return;
    }
  },

  onShow: function () {
    // Re-check login each time the page is shown (user may have logged in)
    if (app.globalData.isLoggedIn && this.data.loading && this.data.photographerId) {
      this._initPageData({
        photographerId: this.data.photographerId,
        date: this.data.date,
        time: this.data.time,
        price: this.data.price
      });
    }
  },

  /**
   * Initialize page data from navigation options.
   * Loads photographer info from mock data and pre-fills user info.
   */
  _initPageData: function (options) {
    const { photographerId, date, time, price } = options || {};

    if (!photographerId || !date || !time || !price) {
      util.showToast('预约参数缺失');
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }

    // Find photographer from mock data
    const photographer = mockPhotographers.find(p => p.id === photographerId);
    if (!photographer) {
      util.showToast('摄影师信息不存在');
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
      return;
    }

    // Parse and format the price
    const numericPrice = parseFloat(price);
    const displayPrice = util.formatPrice(numericPrice);

    // Format the date display
    const displayDate = util.formatDate(date, 'YYYY年MM月DD日');
    const weekDay = util.getWeekDay(date);

    // Pre-fill user contact info if available
    const userInfo = app.globalData.userInfo || {};
    const contactName = userInfo.nickname || '';
    const contactPhone = userInfo.phone || '';

    this.setData({
      loading: false,
      photographer: photographer,
      photographerId: photographerId,
      date: date,
      time: time,
      price: numericPrice,
      displayDate: displayDate,
      weekDay: weekDay,
      displayPrice: displayPrice,
      contactName: contactName,
      contactPhone: contactPhone
    });
  },

  // ============================================================
  // Form Input Handlers
  // ============================================================

  /**
   * Handle contact name input changes.
   */
  onContactNameInput: function (e) {
    this.setData({ contactName: e.detail.value });
  },

  /**
   * Handle contact phone input changes.
   */
  onContactPhoneInput: function (e) {
    this.setData({ contactPhone: e.detail.value });
  },

  /**
   * Handle shooting requirements textarea input.
   */
  onRequirementsInput: function (e) {
    this.setData({ requirements: e.detail.value });
  },

  // ============================================================
  // Image Upload Handlers
  // ============================================================

  /**
   * Open the image picker to choose reference images.
   * Maximum 3 images total.
   */
  onChooseImage: function () {
    const remaining = 3 - this.data.referenceImages.length;
    if (remaining <= 0) {
      util.showToast('最多上传3张参考图片');
      return;
    }

    wx.chooseMedia({
      count: remaining,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const newImages = res.tempFiles.map(file => file.tempFilePath);
        this.setData({
          referenceImages: this.data.referenceImages.concat(newImages)
        });
      },
      fail: () => {
        // User cancelled or failed - no action needed
      }
    });
  },

  /**
   * Preview a reference image in full screen.
   */
  onPreviewImage: function (e) {
    const index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.referenceImages[index],
      urls: this.data.referenceImages
    });
  },

  /**
   * Remove a reference image by index.
   */
  onRemoveImage: function (e) {
    const index = e.currentTarget.dataset.index;
    const images = this.data.referenceImages.slice();
    images.splice(index, 1);
    this.setData({ referenceImages: images });
  },

  // ============================================================
  // Form Validation
  // ============================================================

  /**
   * Validate all required form fields.
   * Returns true if valid, false otherwise (shows toast on failure).
   */
  _validateForm: function () {
    const { contactName, contactPhone } = this.data;

    if (!contactName || contactName.trim().length === 0) {
      util.showToast('请输入联系人姓名');
      return false;
    }

    if (!contactPhone || contactPhone.length === 0) {
      util.showToast('请输入联系电话');
      return false;
    }

    if (!/^1[3-9]\d{9}$/.test(contactPhone)) {
      util.showToast('请输入正确的手机号');
      return false;
    }

    return true;
  },

  // ============================================================
  // Booking Confirmation
  // ============================================================

  /**
   * Main confirm handler.
   * Validates form, shows confirmation dialog, creates order,
   * saves to local storage, and navigates to success.
   */
  onConfirmBooking: function () {
    if (this.data.isSubmitting) return;

    // Step 1: Validate form
    if (!this._validateForm()) return;

    // Step 2: Show confirmation dialog
    const { photographer, displayDate, time, displayPrice } = this.data;
    const confirmMsg = `摄影师：${photographer.name}\n日期：${displayDate}\n时段：${time}\n费用：¥${displayPrice}\n\n确认提交预约？`;

    util.showConfirm(confirmMsg, '确认预约').then((confirmed) => {
      if (!confirmed) return;
      this._submitOrder();
    });
  },

  /**
   * Submit the order: generate order data, save to local storage,
   * show success modal, then navigate to my-orders page.
   */
  _submitOrder: function () {
    this.setData({ isSubmitting: true });

    // Simulate a brief network delay for realistic UX
    setTimeout(() => {
      // Generate a unique order ID
      const orderId = util.generateId();

      // Build the order object
      const order = {
        id: orderId,
        photographerId: this.data.photographerId,
        photographerName: this.data.photographer.name,
        photographerAvatar: this.data.photographer.avatar,
        date: this.data.date,
        time: this.data.time,
        price: this.data.price,
        contactName: this.data.contactName.trim(),
        contactPhone: this.data.contactPhone,
        requirements: this.data.requirements.trim(),
        referenceImages: this.data.referenceImages,
        status: 'pending',
        createTime: util.formatDate(new Date(), 'YYYY-MM-DD HH:mm'),
        createTimestamp: Date.now()
      };

      // Save order to local storage (append to existing orders list)
      try {
        const orders = wx.getStorageSync('myOrders') || [];
        orders.unshift(order);
        wx.setStorageSync('myOrders', orders);
      } catch (err) {
        this.setData({ isSubmitting: false });
        util.showToast('保存订单失败，请重试');
        return;
      }

      this.setData({ isSubmitting: false });

      // Show success modal with order number
      wx.showModal({
        title: '预约成功',
        content: `您的预约已提交成功！\n\n订单编号：${orderId}\n\n摄影师将尽快确认您的预约，请留意消息通知。`,
        showCancel: false,
        confirmText: '查看订单',
        confirmColor: '#e94560',
        success: () => {
          // Navigate to my-orders page
          wx.navigateTo({
            url: '/pages/my-orders/my-orders'
          });
        }
      });
    }, 800);
  }
});
