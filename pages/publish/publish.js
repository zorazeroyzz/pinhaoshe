// pages/publish/publish.js
// Publish page logic for 拼好摄 Mini Program
// Supports photo publishing (Coser/User) and service listing publishing (Photographer)

const app = getApp();
const { showToast, generateId } = require('../../utils/util');

Page({
  /**
   * Page data
   */
  data: {
    // User state
    userRole: 'coser', // 'photographer', 'coser', or 'user'

    // Publish mode: 'work' for photo works, 'service' for photographer service listings
    publishMode: 'work',

    // === Work publish fields ===
    imageList: [],            // Array of local temp file paths for uploaded images
    maxImageCount: 9,         // Maximum images allowed for work publish
    title: '',                // Work title
    description: '',          // Work description
    characterName: '',        // Character name tag (e.g., 雷电将军)
    seriesName: '',           // Series / IP name (e.g., 原神)
    tags: [],                 // Array of custom tag strings
    customTagInput: '',       // Current custom tag input value

    // Preset IP/series tags for quick selection
    presetSeries: [
      '原神', '崩坏星穹铁道', '明日方舟', '蔚蓝档案',
      '碧蓝航线', 'Fate', '东方Project', 'VOCALOID',
      'JK', 'Lolita', '汉服', '原创'
    ],

    // === Service publish fields (photographer only) ===
    serviceTitle: '',         // Service listing title
    servicePrice: '',         // Price per session
    serviceCity: '',          // City name string for display
    cityValue: [],            // Region picker bound value [province, city, district]
    serviceDesc: '',          // Service description
    sampleImages: [],         // Sample photo paths for service listing
    maxSampleCount: 6,        // Maximum sample images allowed
    serviceTags: [],          // Service type tags
    serviceTagInput: '',      // Current service tag input value

    // Preset service type tags
    presetServiceTags: [
      'Cosplay棚拍', '外景写真', '漫展跟拍', 'JK写真',
      'Lolita写真', '汉服写真', '特效后期', '证件照',
      '情侣写真', '闺蜜写真', '个人写真'
    ],

    // UI state
    isSubmitting: false       // Submission loading state
  },

  /**
   * Lifecycle: page load
   * Check login status and determine user role
   */
  onLoad() {
    app.checkLogin(() => {
      this.initUserRole();
    });
  },

  /**
   * Lifecycle: page show (re-entering via tab bar etc.)
   * Re-check login and refresh role in case user profile changed
   */
  onShow() {
    if (!app.globalData.isLoggedIn) {
      app.checkLogin();
      return;
    }
    this.initUserRole();
  },

  /**
   * Initialize user role from global data and set default publish mode
   */
  initUserRole() {
    const userInfo = app.globalData.userInfo;
    if (!userInfo) return;

    const role = userInfo.role || 'user';
    this.setData({
      userRole: role,
      // Only photographer gets service mode option; others default to work
      publishMode: 'work'
    });
  },

  // ============================================================
  // Photographer Mode Tab Switching
  // ============================================================

  /**
   * Switch between work publish and service publish modes
   */
  switchPublishMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.publishMode) return;
    this.setData({ publishMode: mode });
  },

  // ============================================================
  // Image Upload Handlers (Work Mode)
  // ============================================================

  /**
   * Open media picker to choose images for work publish
   */
  chooseImage() {
    const remaining = this.data.maxImageCount - this.data.imageList.length;
    if (remaining <= 0) {
      showToast('最多上传' + this.data.maxImageCount + '张照片');
      return;
    }

    wx.chooseMedia({
      count: remaining,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const newPaths = res.tempFiles.map(file => file.tempFilePath);
        this.setData({
          imageList: this.data.imageList.concat(newPaths)
        });
      },
      fail: (err) => {
        // User cancelled - no action needed
        if (err.errMsg && err.errMsg.indexOf('cancel') === -1) {
          showToast('选择图片失败');
        }
      }
    });
  },

  /**
   * Remove an image from the work image list by index
   */
  removeImage(e) {
    const index = e.currentTarget.dataset.index;
    const imageList = this.data.imageList;
    imageList.splice(index, 1);
    this.setData({ imageList });
  },

  /**
   * Preview images in fullscreen viewer
   */
  previewImage(e) {
    const index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.imageList[index],
      urls: this.data.imageList
    });
  },

  // ============================================================
  // Image Upload Handlers (Service Mode)
  // ============================================================

  /**
   * Open media picker to choose sample images for service listing
   */
  chooseSampleImage() {
    const remaining = this.data.maxSampleCount - this.data.sampleImages.length;
    if (remaining <= 0) {
      showToast('最多上传' + this.data.maxSampleCount + '张样片');
      return;
    }

    wx.chooseMedia({
      count: remaining,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const newPaths = res.tempFiles.map(file => file.tempFilePath);
        this.setData({
          sampleImages: this.data.sampleImages.concat(newPaths)
        });
      },
      fail: (err) => {
        if (err.errMsg && err.errMsg.indexOf('cancel') === -1) {
          showToast('选择图片失败');
        }
      }
    });
  },

  /**
   * Remove a sample image from the service listing by index
   */
  removeSampleImage(e) {
    const index = e.currentTarget.dataset.index;
    const sampleImages = this.data.sampleImages;
    sampleImages.splice(index, 1);
    this.setData({ sampleImages });
  },

  /**
   * Preview sample images in fullscreen viewer
   */
  previewSampleImage(e) {
    const index = e.currentTarget.dataset.index;
    wx.previewImage({
      current: this.data.sampleImages[index],
      urls: this.data.sampleImages
    });
  },

  // ============================================================
  // Work Form Input Handlers
  // ============================================================

  /**
   * Handle title input changes
   */
  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  /**
   * Handle description input changes
   */
  onDescInput(e) {
    this.setData({ description: e.detail.value });
  },

  /**
   * Handle character name input changes
   */
  onCharacterInput(e) {
    this.setData({ characterName: e.detail.value });
  },

  /**
   * Handle series/IP name input changes
   */
  onSeriesInput(e) {
    this.setData({ seriesName: e.detail.value });
  },

  /**
   * Select a preset series tag (acts as a toggle, clears if same is tapped)
   */
  selectPresetSeries(e) {
    const series = e.currentTarget.dataset.series;
    this.setData({
      seriesName: this.data.seriesName === series ? '' : series
    });
  },

  // ============================================================
  // Custom Tag Management (Work Mode)
  // ============================================================

  /**
   * Handle custom tag input changes
   */
  onCustomTagInput(e) {
    this.setData({ customTagInput: e.detail.value });
  },

  /**
   * Add a custom tag from the input field
   */
  addCustomTag() {
    const tagText = this.data.customTagInput.trim();
    if (!tagText) {
      showToast('请输入标签内容');
      return;
    }
    if (this.data.tags.indexOf(tagText) !== -1) {
      showToast('标签已存在');
      return;
    }
    if (this.data.tags.length >= 10) {
      showToast('最多添加10个标签');
      return;
    }

    this.setData({
      tags: this.data.tags.concat([tagText]),
      customTagInput: ''
    });
  },

  /**
   * Remove a custom tag by index
   */
  removeTag(e) {
    const index = e.currentTarget.dataset.index;
    const tags = this.data.tags;
    tags.splice(index, 1);
    this.setData({ tags });
  },

  // ============================================================
  // Service Form Input Handlers
  // ============================================================

  /**
   * Handle service title input
   */
  onServiceTitleInput(e) {
    this.setData({ serviceTitle: e.detail.value });
  },

  /**
   * Handle service price input, allowing only valid numeric values
   */
  onServicePriceInput(e) {
    let value = e.detail.value;
    // Remove non-numeric characters except decimal point
    value = value.replace(/[^\d.]/g, '');
    // Ensure only one decimal point
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }
    // Limit to 2 decimal places
    if (parts.length === 2 && parts[1].length > 2) {
      value = parts[0] + '.' + parts[1].substring(0, 2);
    }
    this.setData({ servicePrice: value });
  },

  /**
   * Handle region picker change for service city
   */
  onCityChange(e) {
    const region = e.detail.value; // [province, city, district]
    // Display format: city name (or province if municipality)
    const displayCity = region[1] || region[0];
    this.setData({
      cityValue: region,
      serviceCity: displayCity
    });
  },

  /**
   * Handle service description input
   */
  onServiceDescInput(e) {
    this.setData({ serviceDesc: e.detail.value });
  },

  // ============================================================
  // Service Tag Management
  // ============================================================

  /**
   * Handle service tag input changes
   */
  onServiceTagInput(e) {
    this.setData({ serviceTagInput: e.detail.value });
  },

  /**
   * Toggle a preset service tag on/off
   */
  toggleServiceTag(e) {
    const tag = e.currentTarget.dataset.tag;
    const tags = this.data.serviceTags.slice();
    const idx = tags.indexOf(tag);

    if (idx !== -1) {
      tags.splice(idx, 1);
    } else {
      if (tags.length >= 10) {
        showToast('最多选择10个标签');
        return;
      }
      tags.push(tag);
    }

    this.setData({ serviceTags: tags });
  },

  /**
   * Add a custom service tag from input
   */
  addServiceTag() {
    const tagText = this.data.serviceTagInput.trim();
    if (!tagText) {
      showToast('请输入标签内容');
      return;
    }
    if (this.data.serviceTags.indexOf(tagText) !== -1) {
      showToast('标签已存在');
      return;
    }
    if (this.data.serviceTags.length >= 10) {
      showToast('最多添加10个标签');
      return;
    }

    this.setData({
      serviceTags: this.data.serviceTags.concat([tagText]),
      serviceTagInput: ''
    });
  },

  /**
   * Remove a service tag by index
   */
  removeServiceTag(e) {
    const index = e.currentTarget.dataset.index;
    const tags = this.data.serviceTags;
    tags.splice(index, 1);
    this.setData({ serviceTags: tags });
  },

  // ============================================================
  // Form Validation
  // ============================================================

  /**
   * Validate work publish form fields
   * @returns {boolean} true if valid
   */
  validateWorkForm() {
    if (this.data.imageList.length === 0) {
      showToast('请至少上传一张照片');
      return false;
    }
    if (!this.data.title.trim()) {
      showToast('请输入作品标题');
      return false;
    }
    if (this.data.title.trim().length < 2) {
      showToast('标题至少2个字符');
      return false;
    }
    return true;
  },

  /**
   * Validate service publish form fields
   * @returns {boolean} true if valid
   */
  validateServiceForm() {
    if (!this.data.serviceTitle.trim()) {
      showToast('请输入服务标题');
      return false;
    }
    if (this.data.serviceTitle.trim().length < 2) {
      showToast('服务标题至少2个字符');
      return false;
    }
    if (!this.data.servicePrice || parseFloat(this.data.servicePrice) <= 0) {
      showToast('请输入有效的价格');
      return false;
    }
    if (parseFloat(this.data.servicePrice) > 99999) {
      showToast('价格不能超过99999');
      return false;
    }
    if (!this.data.serviceCity) {
      showToast('请选择服务城市');
      return false;
    }
    if (!this.data.serviceDesc.trim()) {
      showToast('请输入服务描述');
      return false;
    }
    if (this.data.serviceDesc.trim().length < 10) {
      showToast('服务描述至少10个字符');
      return false;
    }
    return true;
  },

  // ============================================================
  // Form Submission
  // ============================================================

  /**
   * Handle submit button tap
   * Validates form, constructs payload, and submits
   */
  handleSubmit() {
    if (this.data.isSubmitting) return;

    // Re-check login before submitting
    if (!app.globalData.isLoggedIn) {
      app.checkLogin();
      return;
    }

    const isServiceMode = this.data.publishMode === 'service';

    // Run validation for the active form
    if (isServiceMode) {
      if (!this.validateServiceForm()) return;
    } else {
      if (!this.validateWorkForm()) return;
    }

    this.setData({ isSubmitting: true });

    // Build submission payload
    let payload;

    if (isServiceMode) {
      payload = {
        id: generateId(),
        type: 'service',
        title: this.data.serviceTitle.trim(),
        price: parseFloat(this.data.servicePrice),
        city: this.data.serviceCity,
        cityRegion: this.data.cityValue,
        description: this.data.serviceDesc.trim(),
        sampleImages: this.data.sampleImages,
        tags: this.data.serviceTags,
        userId: app.globalData.userInfo.id,
        createTime: new Date().toISOString()
      };
    } else {
      payload = {
        id: generateId(),
        type: 'work',
        title: this.data.title.trim(),
        description: this.data.description.trim(),
        images: this.data.imageList,
        characterName: this.data.characterName.trim(),
        seriesName: this.data.seriesName.trim(),
        tags: this.data.tags,
        userId: app.globalData.userInfo.id,
        createTime: new Date().toISOString()
      };
    }

    // Simulate API call (replace with real API in production)
    // In production: use api.post('/publish', payload) and upload images first
    this.submitToServer(payload);
  },

  /**
   * Submit data to server (mock implementation)
   * In production, this would upload images first then POST the form data
   * @param {Object} payload - The constructed submission data
   */
  submitToServer(payload) {
    // Simulate network delay for realistic UX
    setTimeout(() => {
      this.setData({ isSubmitting: false });

      const successMsg = payload.type === 'service'
        ? '接单信息发布成功'
        : '作品发布成功';

      wx.showToast({
        title: successMsg,
        icon: 'success',
        duration: 2000
      });

      // Reset form after successful submission
      this.resetForm();

      // Navigate back after a short delay to let user see the toast
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        });
      }, 1500);
    }, 1500);
  },

  /**
   * Reset all form fields to initial state
   */
  resetForm() {
    this.setData({
      // Work fields
      imageList: [],
      title: '',
      description: '',
      characterName: '',
      seriesName: '',
      tags: [],
      customTagInput: '',

      // Service fields
      serviceTitle: '',
      servicePrice: '',
      serviceCity: '',
      cityValue: [],
      serviceDesc: '',
      sampleImages: [],
      serviceTags: [],
      serviceTagInput: ''
    });
  },

  /**
   * Lifecycle: share configuration
   */
  onShareAppMessage() {
    return {
      title: '来拼好摄发布你的作品吧！',
      path: '/pages/index/index'
    };
  }
});
