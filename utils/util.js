// utils/util.js - 通用工具函数

/**
 * 格式化日期
 */
const formatDate = (date, format = 'YYYY-MM-DD') => {
  if (typeof date === 'string') date = new Date(date);
  const year = date.getFullYear();
  const month = padZero(date.getMonth() + 1);
  const day = padZero(date.getDate());
  const hour = padZero(date.getHours());
  const minute = padZero(date.getMinutes());

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute);
};

const padZero = (num) => (num < 10 ? '0' + num : '' + num);

/**
 * 格式化相对时间
 */
const formatRelativeTime = (dateStr) => {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = (now - date) / 1000;

  if (diff < 60) return '刚刚';
  if (diff < 3600) return Math.floor(diff / 60) + '分钟前';
  if (diff < 86400) return Math.floor(diff / 3600) + '小时前';
  if (diff < 2592000) return Math.floor(diff / 86400) + '天前';
  return formatDate(date);
};

/**
 * 手机号验证
 */
const isValidPhone = (phone) => /^1[3-9]\d{9}$/.test(phone);

/**
 * 生成随机ID
 */
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
};

/**
 * 防抖
 */
const debounce = (fn, delay = 300) => {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
};

/**
 * 节流
 */
const throttle = (fn, delay = 300) => {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn.apply(this, args);
    }
  };
};

/**
 * 显示Toast
 */
const showToast = (title, icon = 'none') => {
  wx.showToast({ title, icon, duration: 2000 });
};

/**
 * 显示确认弹窗
 */
const showConfirm = (content, title = '提示') => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      confirmColor: '#e94560',
      success(res) {
        resolve(res.confirm);
      }
    });
  });
};

/**
 * 价格格式化
 */
const formatPrice = (price) => {
  return parseFloat(price).toFixed(2);
};

/**
 * 获取星期几
 */
const getWeekDay = (date) => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return days[new Date(date).getDay()];
};

module.exports = {
  formatDate,
  formatRelativeTime,
  isValidPhone,
  generateId,
  debounce,
  throttle,
  showToast,
  showConfirm,
  formatPrice,
  getWeekDay,
  padZero
};
