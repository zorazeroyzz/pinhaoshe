// pages/coser-detail/coser-detail.js
// Coser profile detail page - displays full profile, stats, bio, tags, and photo gallery

const { mockCosers } = require('../../utils/mock');
const { showToast, formatRelativeTime } = require('../../utils/util');

Page({
  data: {
    coser: null,         // Full coser profile object
    isFollowing: false,  // Whether the current user follows this coser
    photoUrls: [],       // Flat array of photo URLs for wx.previewImage
    loading: true        // Page loading state
  },

  /**
   * Lifecycle: Page load
   * Receives coser id via navigation options and loads mock data
   */
  onLoad(options) {
    const { id } = options;

    if (!id) {
      showToast('参数错误');
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    this._loadCoserData(id);
  },

  /**
   * Load coser data from mock source by id
   * @param {string} id - Coser identifier
   */
  _loadCoserData(id) {
    const coser = mockCosers.find(c => c.id === id);

    if (!coser) {
      showToast('未找到该Coser');
      setTimeout(() => wx.navigateBack(), 1500);
      return;
    }

    // Pre-compute formatted stat strings and photo URLs
    const photoUrls = (coser.photos || []).map(p => p.url);

    // Compute total photo count from the photos array
    const photoCount = coser.photos ? coser.photos.length : 0;

    this.setData({
      coser: {
        ...coser,
        followersFormatted: this._formatNumber(coser.followers || 0),
        likeCountFormatted: this._formatNumber(coser.likeCount || 0),
        photoCount: photoCount,
        photoCountFormatted: this._formatNumber(photoCount),
        // Enrich each photo with formatted relative time
        photos: (coser.photos || []).map(photo => ({
          ...photo,
          likesFormatted: this._formatNumber(photo.likes || 0),
          timeAgo: formatRelativeTime(photo.createTime)
        }))
      },
      photoUrls,
      loading: false
    });

    // Check local storage for follow state persistence
    this._loadFollowState(id);
  },

  /**
   * Format large numbers for compact display
   * e.g. 12800 -> "1.28万", 1500 -> "1500"
   * @param {number} num - Raw numeric value
   * @returns {string} Formatted display string
   */
  _formatNumber(num) {
    if (num === null || num === undefined) return '0';

    if (num >= 100000000) {
      // Hundreds of millions -> 亿
      const val = num / 100000000;
      return (val % 1 === 0 ? val.toFixed(0) : val.toFixed(2).replace(/\.?0+$/, '')) + '亿';
    }

    if (num >= 10000) {
      // Ten thousands -> 万
      const val = num / 10000;
      return (val % 1 === 0 ? val.toFixed(0) : val.toFixed(2).replace(/\.?0+$/, '')) + '万';
    }

    return String(num);
  },

  /**
   * Load persisted follow state from local storage
   * @param {string} coserId - Coser identifier
   */
  _loadFollowState(coserId) {
    try {
      const followMap = wx.getStorageSync('coser_follow_map') || {};
      this.setData({
        isFollowing: !!followMap[coserId]
      });
    } catch (e) {
      // Silently fail - default to not following
      console.warn('Failed to load follow state:', e);
    }
  },

  /**
   * Persist follow state to local storage
   * @param {string} coserId - Coser identifier
   * @param {boolean} isFollowing - New follow state
   */
  _saveFollowState(coserId, isFollowing) {
    try {
      const followMap = wx.getStorageSync('coser_follow_map') || {};
      if (isFollowing) {
        followMap[coserId] = true;
      } else {
        delete followMap[coserId];
      }
      wx.setStorageSync('coser_follow_map', followMap);
    } catch (e) {
      console.warn('Failed to save follow state:', e);
    }
  },

  /**
   * Toggle follow/unfollow state for the current coser
   */
  onToggleFollow() {
    const { coser, isFollowing } = this.data;
    if (!coser) return;

    const newState = !isFollowing;

    this.setData({ isFollowing: newState });
    this._saveFollowState(coser.id, newState);

    showToast(newState ? '已关注' : '已取消关注');

    // Simulate follower count change for immediate UI feedback
    const delta = newState ? 1 : -1;
    const newFollowers = (coser.followers || 0) + delta;

    this.setData({
      'coser.followers': newFollowers,
      'coser.followersFormatted': this._formatNumber(newFollowers)
    });
  },

  /**
   * Handle "私信" (direct message) button tap
   */
  onSendMessage() {
    showToast('私信功能即将上线');
  },

  /**
   * Preview a photo in full-screen image viewer
   * Uses wx.previewImage with the full photo URL list for swiping
   * @param {Object} e - Event with data-url attribute
   */
  onPreviewPhoto(e) {
    const { url } = e.currentTarget.dataset;
    const { photoUrls } = this.data;

    if (!url || !photoUrls.length) return;

    wx.previewImage({
      current: url,
      urls: photoUrls
    });
  },

  /**
   * Share page configuration for forwarding
   */
  onShareAppMessage() {
    const { coser } = this.data;
    if (!coser) return {};

    return {
      title: `${coser.name} - Coser主页 | 拼好摄`,
      path: `/pages/coser-detail/coser-detail?id=${coser.id}`,
      imageUrl: coser.cover || ''
    };
  },

  /**
   * Share to Moments (timeline) configuration
   */
  onShareTimeline() {
    const { coser } = this.data;
    if (!coser) return {};

    return {
      title: `${coser.name} - Coser主页 | 拼好摄`,
      query: `id=${coser.id}`,
      imageUrl: coser.cover || ''
    };
  }
});
