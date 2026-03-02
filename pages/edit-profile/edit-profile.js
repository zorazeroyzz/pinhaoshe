/**
 * Edit Profile Page
 * "拼好摄" WeChat Mini Program
 *
 * Allows the logged-in user to modify their avatar, nickname,
 * city, bio, and skill tags. Phone number and role are displayed
 * as read-only fields since they are set during registration.
 */

const util = require('../../utils/util.js');

// Role label mapping (must stay in sync with profile page)
const ROLE_LABELS = {
  photographer: '摄影师',
  coser: 'Coser',
  user: '用户'
};

// Preset tag suggestions per role
const PRESET_TAGS = {
  photographer: ['Cosplay', 'JK', 'Lolita', '汉服', '棚拍', '外景', '漫展跟拍', '特效后期'],
  coser: ['原神', '崩铁', '明日方舟', '蔚蓝档案', 'JK', 'Lolita', '汉服', '古风'],
  user: []
};

Page({
  /**
   * Page data
   */
  data: {
    // Avatar
    avatarUrl: '',

    // Form fields
    nickname: '',
    maskedPhone: '',
    userRole: 'user',
    roleLabel: '',
    city: '',
    bio: '',
    bioLength: 0,

    // Tags
    selectedTags: [],
    presetTags: [],       // Array of { name: string, selected: boolean }
    customTagInput: '',

    // State
    isSaving: false
  },

  // Keep a reference to the raw phone for storage (never displayed unmasked)
  _rawPhone: '',

  // Store the full original userInfo for merging on save
  _originalUserInfo: null,

  /**
   * Lifecycle: page load
   * Verify login status and populate form with existing user data.
   */
  onLoad: function () {
    const app = getApp();

    // Redirect to login if not authenticated
    if (!app.globalData.isLoggedIn || !app.globalData.userInfo) {
      util.showToast('请先登录');
      setTimeout(function () {
        wx.navigateTo({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    this._initFormData(app.globalData.userInfo);
  },

  /**
   * Initialize all form fields from the provided userInfo object.
   * @param {Object} userInfo - the current user profile data
   */
  _initFormData: function (userInfo) {
    this._originalUserInfo = userInfo;
    this._rawPhone = userInfo.phone || '';

    var role = userInfo.role || 'user';
    var selectedTags = (userInfo.tags && Array.isArray(userInfo.tags))
      ? userInfo.tags.slice()
      : [];
    var bio = userInfo.bio || '';

    // Build the preset tag list with selection state
    var presets = PRESET_TAGS[role] || [];
    var presetTags = presets.map(function (tag) {
      return {
        name: tag,
        selected: selectedTags.indexOf(tag) !== -1
      };
    });

    this.setData({
      avatarUrl: userInfo.avatarUrl || userInfo.avatar || '',
      nickname: userInfo.nickname || '',
      maskedPhone: this._maskPhone(userInfo.phone),
      userRole: role,
      roleLabel: ROLE_LABELS[role] || ROLE_LABELS.user,
      city: userInfo.city || '',
      bio: bio,
      bioLength: bio.length,
      selectedTags: selectedTags,
      presetTags: presetTags
    });
  },

  /**
   * Mask a phone number for display (e.g., 13812345678 -> 138****5678).
   * @param {string} phone - raw phone number
   * @returns {string} masked phone or placeholder
   */
  _maskPhone: function (phone) {
    if (!phone || phone.length < 7) return '未绑定';
    return phone.substring(0, 3) + '****' + phone.substring(phone.length - 4);
  },

  // ==============================================================
  // Avatar
  // ==============================================================

  /**
   * Tap handler for avatar area. Opens the media picker to select
   * a new profile image from the album or camera.
   */
  onChangeAvatar: function () {
    var that = this;

    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: function (res) {
        if (res.tempFiles && res.tempFiles.length > 0) {
          var tempFilePath = res.tempFiles[0].tempFilePath;
          that.setData({ avatarUrl: tempFilePath });
        }
      },
      fail: function (err) {
        // User cancelled or permission denied; only show toast for real errors
        if (err.errMsg && err.errMsg.indexOf('cancel') === -1) {
          util.showToast('选择图片失败');
        }
      }
    });
  },

  // ==============================================================
  // Input handlers
  // ==============================================================

  /**
   * Nickname input handler
   */
  onNicknameInput: function (e) {
    this.setData({ nickname: e.detail.value });
  },

  /**
   * City input handler
   */
  onCityInput: function (e) {
    this.setData({ city: e.detail.value });
  },

  /**
   * Bio textarea input handler with live character count.
   */
  onBioInput: function (e) {
    var value = e.detail.value;
    this.setData({
      bio: value,
      bioLength: value.length
    });
  },

  // ==============================================================
  // Tag management
  // ==============================================================

  /**
   * Toggle a preset tag: add to selected if not present, remove if already selected.
   */
  onTogglePresetTag: function (e) {
    var tagName = e.currentTarget.dataset.tag;
    var selectedTags = this.data.selectedTags.slice();
    var presetTags = this.data.presetTags.slice();
    var tagIndex = selectedTags.indexOf(tagName);

    if (tagIndex !== -1) {
      // Remove from selected
      selectedTags.splice(tagIndex, 1);
    } else {
      // Add to selected
      if (selectedTags.length >= 10) {
        util.showToast('最多选择10个标签');
        return;
      }
      selectedTags.push(tagName);
    }

    // Update the preset list selection state
    for (var i = 0; i < presetTags.length; i++) {
      presetTags[i] = {
        name: presetTags[i].name,
        selected: selectedTags.indexOf(presetTags[i].name) !== -1
      };
    }

    this.setData({
      selectedTags: selectedTags,
      presetTags: presetTags
    });
  },

  /**
   * Remove a tag from the selected list (tapped on a filled pill).
   */
  onRemoveTag: function (e) {
    var tagName = e.currentTarget.dataset.tag;
    var selectedTags = this.data.selectedTags.slice();
    var presetTags = this.data.presetTags.slice();
    var tagIndex = selectedTags.indexOf(tagName);

    if (tagIndex !== -1) {
      selectedTags.splice(tagIndex, 1);
    }

    // Update the preset list selection state
    for (var i = 0; i < presetTags.length; i++) {
      presetTags[i] = {
        name: presetTags[i].name,
        selected: selectedTags.indexOf(presetTags[i].name) !== -1
      };
    }

    this.setData({
      selectedTags: selectedTags,
      presetTags: presetTags
    });
  },

  /**
   * Custom tag text input handler
   */
  onCustomTagInput: function (e) {
    this.setData({ customTagInput: e.detail.value });
  },

  /**
   * Add a custom tag from the input field.
   * Validates against duplicates and the maximum count.
   */
  onAddCustomTag: function () {
    var tagName = (this.data.customTagInput || '').trim();

    if (!tagName) return;

    // Check for duplicates
    if (this.data.selectedTags.indexOf(tagName) !== -1) {
      util.showToast('标签已存在');
      return;
    }

    // Check max limit
    if (this.data.selectedTags.length >= 10) {
      util.showToast('最多选择10个标签');
      return;
    }

    var selectedTags = this.data.selectedTags.slice();
    selectedTags.push(tagName);

    // Also check if this custom tag matches a preset and mark it
    var presetTags = this.data.presetTags.slice();
    for (var i = 0; i < presetTags.length; i++) {
      if (presetTags[i].name === tagName) {
        presetTags[i] = { name: presetTags[i].name, selected: true };
      }
    }

    this.setData({
      selectedTags: selectedTags,
      presetTags: presetTags,
      customTagInput: ''
    });
  },

  // ==============================================================
  // Save
  // ==============================================================

  /**
   * Validate required fields before saving.
   * @returns {boolean} true if all validations pass
   */
  _validateForm: function () {
    var nickname = (this.data.nickname || '').trim();

    if (!nickname) {
      util.showToast('请输入昵称');
      return false;
    }

    if (nickname.length < 2) {
      util.showToast('昵称至少2个字符');
      return false;
    }

    return true;
  },

  /**
   * Save button tap handler.
   * Validates the form, merges updated fields into userInfo,
   * persists to local storage and globalData, then navigates back.
   */
  onSave: function () {
    if (this.data.isSaving) return;
    if (!this._validateForm()) return;

    this.setData({ isSaving: true });

    var that = this;
    var app = getApp();

    // Build the updated user info object by merging changes into the original
    var updatedUserInfo = {};
    var original = this._originalUserInfo || {};

    // Copy all original fields first
    var keys = Object.keys(original);
    for (var i = 0; i < keys.length; i++) {
      updatedUserInfo[keys[i]] = original[keys[i]];
    }

    // Apply editable field updates
    updatedUserInfo.avatarUrl = this.data.avatarUrl;
    updatedUserInfo.nickname = this.data.nickname.trim();
    updatedUserInfo.city = (this.data.city || '').trim();
    updatedUserInfo.bio = (this.data.bio || '').trim();
    updatedUserInfo.tags = this.data.selectedTags.slice();

    // Simulate a short network delay for realistic UX
    setTimeout(function () {
      try {
        // Persist to local storage
        wx.setStorageSync('userInfo', updatedUserInfo);

        // Update app globalData
        app.globalData.userInfo = updatedUserInfo;

        that.setData({ isSaving: false });

        // Update the local reference for potential re-saves
        that._originalUserInfo = updatedUserInfo;

        wx.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 1500,
          complete: function () {
            setTimeout(function () {
              wx.navigateBack({ delta: 1 });
            }, 1500);
          }
        });
      } catch (err) {
        that.setData({ isSaving: false });
        util.showToast('保存失败，请重试');
      }
    }, 600);
  }
});
