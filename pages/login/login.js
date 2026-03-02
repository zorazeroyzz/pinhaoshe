const app = getApp();
const util = require('../../utils/util.js');

Page({
  data: {
    mode: 'login',
    phone: '',
    verifyCode: '',
    nickname: '',
    selectedRole: '',
    phoneError: '',
    codeBtnText: '获取验证码',
    codeBtnDisabled: false,
    isSubmitting: false,
    agreedToTerms: false,
    formVisible: false
  },

  // Countdown timer reference
  _countdownTimer: null,

  onLoad: function () {
    // Trigger entrance animation after a short delay
    setTimeout(() => {
      this.setData({ formVisible: true });
    }, 200);
  },

  onUnload: function () {
    // Clean up countdown timer if page is closed
    if (this._countdownTimer) {
      clearInterval(this._countdownTimer);
      this._countdownTimer = null;
    }
  },

  /**
   * Switch between login and register modes via the tab buttons.
   */
  switchMode: function (e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === this.data.mode) return;

    this.setData({
      mode: mode,
      phoneError: '',
      verifyCode: '',
      nickname: '',
      selectedRole: ''
    });
  },

  /**
   * Switch mode via the bottom hint link.
   */
  switchModeFromHint: function () {
    const newMode = this.data.mode === 'login' ? 'register' : 'login';
    this.setData({
      mode: newMode,
      phoneError: '',
      verifyCode: '',
      nickname: '',
      selectedRole: ''
    });
  },

  /**
   * Handle phone number input and perform live validation.
   */
  onPhoneInput: function (e) {
    const value = e.detail.value;
    let phoneError = '';

    if (value.length > 0 && value.length === 11) {
      if (!util.isValidPhone(value)) {
        phoneError = '请输入正确的手机号格式';
      }
    }

    this.setData({
      phone: value,
      phoneError: phoneError
    });
  },

  /**
   * Clear the phone number input.
   */
  clearPhone: function () {
    this.setData({
      phone: '',
      phoneError: ''
    });
  },

  /**
   * Handle verification code input.
   */
  onCodeInput: function (e) {
    this.setData({ verifyCode: e.detail.value });
  },

  /**
   * Handle nickname input (register mode only).
   */
  onNicknameInput: function (e) {
    this.setData({ nickname: e.detail.value });
  },

  /**
   * Select a role during registration.
   */
  selectRole: function (e) {
    const role = e.currentTarget.dataset.role;
    this.setData({ selectedRole: role });
  },

  /**
   * Toggle agreement checkbox.
   */
  toggleAgreement: function () {
    this.setData({ agreedToTerms: !this.data.agreedToTerms });
  },

  /**
   * Request a verification code with a 60-second cooldown.
   */
  getVerifyCode: function () {
    if (this.data.codeBtnDisabled) return;

    const phone = this.data.phone;

    if (!phone || phone.length !== 11) {
      util.showToast('请先输入手机号');
      return;
    }

    if (!util.isValidPhone(phone)) {
      this.setData({ phoneError: '请输入正确的手机号格式' });
      return;
    }

    // Start the cooldown countdown
    let countdown = 60;
    this.setData({
      codeBtnDisabled: true,
      codeBtnText: countdown + 's'
    });

    this._countdownTimer = setInterval(() => {
      countdown--;
      if (countdown <= 0) {
        clearInterval(this._countdownTimer);
        this._countdownTimer = null;
        this.setData({
          codeBtnDisabled: false,
          codeBtnText: '获取验证码'
        });
      } else {
        this.setData({ codeBtnText: countdown + 's' });
      }
    }, 1000);

    // Mock: show a toast indicating the code was sent
    util.showToast('验证码已发送');
  },

  /**
   * Validate the form fields and return true if everything is valid.
   */
  _validateForm: function () {
    const { mode, phone, verifyCode, nickname, selectedRole, agreedToTerms } = this.data;

    if (!agreedToTerms) {
      util.showToast('请先同意用户协议');
      return false;
    }

    if (!phone || phone.length !== 11) {
      util.showToast('请输入11位手机号');
      return false;
    }

    if (!util.isValidPhone(phone)) {
      this.setData({ phoneError: '请输入正确的手机号格式' });
      return false;
    }

    if (!verifyCode || verifyCode.length < 4) {
      util.showToast('请输入验证码');
      return false;
    }

    if (mode === 'register') {
      if (!nickname || nickname.trim().length === 0) {
        util.showToast('请输入昵称');
        return false;
      }

      if (!selectedRole) {
        util.showToast('请选择身份');
        return false;
      }
    }

    return true;
  },

  /**
   * Handle form submission for both login and register.
   */
  handleSubmit: function () {
    if (this.data.isSubmitting) return;
    if (!this._validateForm()) return;

    this.setData({ isSubmitting: true });

    const { mode, phone, nickname, selectedRole } = this.data;

    // Simulate a network request with a delay
    setTimeout(() => {
      const userData = {
        id: util.generateId(),
        phone: phone,
        nickname: mode === 'register' ? nickname.trim() : ('用户' + phone.slice(-4)),
        role: mode === 'register' ? selectedRole : 'user',
        avatarUrl: '',
        createTime: Date.now(),
        isLoggedIn: true
      };

      // Persist user data to local storage
      try {
        wx.setStorageSync('userInfo', userData);
        wx.setStorageSync('token', 'mock_token_' + userData.id);
      } catch (err) {
        util.showToast('存储失败，请重试');
        this.setData({ isSubmitting: false });
        return;
      }

      // Notify app instance of the login
      if (app.setLoginInfo && typeof app.setLoginInfo === 'function') {
        app.setLoginInfo(userData);
      }

      this.setData({ isSubmitting: false });

      const successMsg = mode === 'login' ? '登录成功' : '注册成功';
      wx.showToast({
        title: successMsg,
        icon: 'success',
        duration: 1500,
        complete: function () {
          setTimeout(() => {
            wx.navigateBack({ delta: 1 });
          }, 1500);
        }
      });
    }, 1200);
  },

  /**
   * Navigate to the Terms of Service page.
   */
  viewTerms: function () {
    wx.showModal({
      title: '用户协议',
      content: '《拼好摄用户协议》内容将在正式版中展示。',
      showCancel: false,
      confirmText: '我知道了',
      confirmColor: '#e94560'
    });
  },

  /**
   * Navigate to the Privacy Policy page.
   */
  viewPrivacy: function () {
    wx.showModal({
      title: '隐私政策',
      content: '《拼好摄隐私政策》内容将在正式版中展示。',
      showCancel: false,
      confirmText: '我知道了',
      confirmColor: '#e94560'
    });
  }
});
