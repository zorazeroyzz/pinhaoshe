// app.js - 拼好摄小程序入口
App({
  onLaunch() {
    // 检查登录状态
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.globalData.userInfo = userInfo;
      this.globalData.isLoggedIn = true;
    }
  },

  globalData: {
    userInfo: null,
    isLoggedIn: false,
    baseUrl: 'https://api.pinhaoshe.com', // 后端API地址（需替换为实际地址）
    version: '1.0.0'
  },

  // 检查登录状态，未登录则跳转登录页
  checkLogin(callback) {
    if (this.globalData.isLoggedIn) {
      callback && callback();
    } else {
      wx.navigateTo({
        url: '/pages/login/login'
      });
    }
  },

  // 设置登录信息
  setLoginInfo(userInfo) {
    this.globalData.userInfo = userInfo;
    this.globalData.isLoggedIn = true;
    wx.setStorageSync('userInfo', userInfo);
  },

  // 退出登录
  logout() {
    this.globalData.userInfo = null;
    this.globalData.isLoggedIn = false;
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('token');
  }
});
