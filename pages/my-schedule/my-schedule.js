/**
 * my-schedule.js
 * Schedule management page for photographers.
 * Handles calendar rendering, time slot CRUD, and local storage persistence.
 */

const { formatDate, getWeekDay, padZero, showToast, showConfirm } = require('../../utils/util');

/** Local storage key for persisting schedule data */
const STORAGE_KEY = 'mySchedule';

Page({

  // ======================== Page Data ========================

  data: {
    // Calendar state
    currentYear: 0,
    currentMonth: 0,
    weekDays: ['日', '一', '二', '三', '四', '五', '六'],
    calendarDays: [],

    // Selected day state
    selectedDate: '',       // Full date string 'YYYY-MM-DD'
    selectedDay: 0,         // Day number
    selectedMonth: 0,       // Month number
    selectedWeekDay: '',    // Weekday label e.g. '周三'

    // Time slots for the selected day
    daySlots: [],

    // Add-slot modal state
    showAddModal: false,
    newSlot: {
      startTime: '',
      endTime: '',
      price: ''
    },

    // Full schedule data map: { 'YYYY-MM-DD': [slot, ...] }
    scheduleMap: {}
  },

  // ======================== Lifecycle ========================

  onLoad() {
    this._checkLogin();
    this._initCalendar();
    this._loadScheduleData();
  },

  onShow() {
    // Refresh data each time the page is shown in case of external changes
    this._loadScheduleData();
    if (this.data.selectedDate) {
      this._refreshDaySlots();
    }
  },

  // ======================== Login Check ========================

  /**
   * Verify that the current user is logged in and has the photographer role.
   * Redirects to login page if not authenticated.
   */
  _checkLogin() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (!userInfo) {
        showToast('请先登录');
        setTimeout(() => {
          wx.redirectTo({ url: '/pages/login/login' });
        }, 1500);
        return;
      }
      if (userInfo.role !== 'photographer') {
        showToast('仅摄影师可管理时间表');
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
        return;
      }
    } catch (e) {
      console.error('[my-schedule] Failed to check login:', e);
      showToast('登录状态异常');
      setTimeout(() => {
        wx.redirectTo({ url: '/pages/login/login' });
      }, 1500);
    }
  },

  // ======================== Calendar Logic ========================

  /**
   * Initialize the calendar to the current month and select today.
   */
  _initCalendar() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const today = now.getDate();

    this.setData({
      currentYear: year,
      currentMonth: month
    });

    this._buildCalendarGrid(year, month);

    // Auto-select today
    const todayStr = `${year}-${padZero(month)}-${padZero(today)}`;
    this._selectDate(todayStr, today, month);
  },

  /**
   * Build the calendar grid array for a given year/month.
   * Each cell is either an empty placeholder or a day object.
   */
  _buildCalendarGrid(year, month) {
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0=Sun
    const today = new Date();
    const todayStr = formatDate(today);
    const scheduleMap = this.data.scheduleMap;
    const selectedDate = this.data.selectedDate;

    const cells = [];

    // Leading empty cells for alignment
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ isEmpty: true });
    }

    // Day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${padZero(month)}-${padZero(d)}`;
      const dateObj = new Date(year, month - 1, d);
      const isPast = dateObj < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const hasSlots = !!(scheduleMap[dateStr] && scheduleMap[dateStr].length > 0);

      cells.push({
        day: d,
        dateStr: dateStr,
        isEmpty: false,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDate,
        isPast: isPast,
        hasSlots: hasSlots
      });
    }

    this.setData({ calendarDays: cells });
  },

  /**
   * Navigate to the previous month.
   */
  onPrevMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth--;
    if (currentMonth < 1) {
      currentMonth = 12;
      currentYear--;
    }
    this.setData({ currentYear, currentMonth });
    this._buildCalendarGrid(currentYear, currentMonth);
  },

  /**
   * Navigate to the next month.
   */
  onNextMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth++;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear++;
    }
    this.setData({ currentYear, currentMonth });
    this._buildCalendarGrid(currentYear, currentMonth);
  },

  /**
   * Handle tap on a calendar day cell.
   */
  onSelectDay(e) {
    const dayData = e.currentTarget.dataset.day;
    if (!dayData || dayData.isEmpty) return;

    this._selectDate(dayData.dateStr, dayData.day, this.data.currentMonth);
  },

  /**
   * Select a specific date and refresh the slots list.
   */
  _selectDate(dateStr, day, month) {
    const weekDay = getWeekDay(dateStr);

    this.setData({
      selectedDate: dateStr,
      selectedDay: day,
      selectedMonth: month,
      selectedWeekDay: weekDay
    });

    this._refreshDaySlots();
    this._buildCalendarGrid(this.data.currentYear, this.data.currentMonth);
  },

  // ======================== Schedule Data ========================

  /**
   * Load schedule data from local storage.
   * If no data exists, initialize with sample data for demonstration.
   */
  _loadScheduleData() {
    try {
      let scheduleMap = wx.getStorageSync(STORAGE_KEY);
      if (!scheduleMap || typeof scheduleMap !== 'object' || Object.keys(scheduleMap).length === 0) {
        scheduleMap = this._generateSampleData();
        wx.setStorageSync(STORAGE_KEY, scheduleMap);
      }
      this.setData({ scheduleMap });
      // Rebuild grid to reflect slot dots
      this._buildCalendarGrid(this.data.currentYear, this.data.currentMonth);
    } catch (e) {
      console.error('[my-schedule] Failed to load schedule data:', e);
      showToast('数据加载失败');
    }
  },

  /**
   * Persist the current schedule map to local storage.
   */
  _saveScheduleData() {
    try {
      wx.setStorageSync(STORAGE_KEY, this.data.scheduleMap);
    } catch (e) {
      console.error('[my-schedule] Failed to save schedule data:', e);
      showToast('数据保存失败');
    }
  },

  /**
   * Generate sample schedule data for the current month.
   * Provides a realistic starting point for new users.
   */
  _generateSampleData() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const map = {};

    // Helper to make a date key
    const makeKey = (d) => `${year}-${padZero(month)}-${padZero(d)}`;

    // Sample: day after tomorrow
    const day1 = now.getDate() + 2;
    const daysInMonth = new Date(year, month, 0).getDate();

    if (day1 <= daysInMonth) {
      map[makeKey(day1)] = [
        {
          id: 'sample_1',
          startTime: '09:00',
          endTime: '12:00',
          price: '599',
          status: 'available',
          bookedBy: ''
        },
        {
          id: 'sample_2',
          startTime: '14:00',
          endTime: '17:00',
          price: '699',
          status: 'booked',
          bookedBy: '小明'
        }
      ];
    }

    // Sample: 5 days from now
    const day2 = now.getDate() + 5;
    if (day2 <= daysInMonth) {
      map[makeKey(day2)] = [
        {
          id: 'sample_3',
          startTime: '10:00',
          endTime: '13:00',
          price: '799',
          status: 'available',
          bookedBy: ''
        }
      ];
    }

    // Sample: 8 days from now
    const day3 = now.getDate() + 8;
    if (day3 <= daysInMonth) {
      map[makeKey(day3)] = [
        {
          id: 'sample_4',
          startTime: '08:00',
          endTime: '11:00',
          price: '499',
          status: 'available',
          bookedBy: ''
        },
        {
          id: 'sample_5',
          startTime: '13:00',
          endTime: '16:00',
          price: '599',
          status: 'available',
          bookedBy: ''
        },
        {
          id: 'sample_6',
          startTime: '18:00',
          endTime: '20:00',
          price: '399',
          status: 'booked',
          bookedBy: '小红'
        }
      ];
    }

    return map;
  },

  /**
   * Refresh the displayed time slots for the currently selected day.
   */
  _refreshDaySlots() {
    const { selectedDate, scheduleMap } = this.data;
    const slots = scheduleMap[selectedDate] || [];
    this.setData({ daySlots: slots });
  },

  // ======================== Slot Management ========================

  /**
   * Show the add-slot modal and reset form fields.
   */
  onShowAddModal() {
    this.setData({
      showAddModal: true,
      newSlot: {
        startTime: '',
        endTime: '',
        price: ''
      }
    });
  },

  /**
   * Hide the add-slot modal.
   */
  onHideAddModal() {
    this.setData({ showAddModal: false });
  },

  /**
   * Prevent event bubbling (used by the modal content area).
   */
  preventBubble() {
    // Intentionally empty: catches tap events to prevent closing the modal
  },

  /**
   * Handle start time picker change.
   */
  onStartTimeChange(e) {
    this.setData({ 'newSlot.startTime': e.detail.value });
  },

  /**
   * Handle end time picker change.
   */
  onEndTimeChange(e) {
    this.setData({ 'newSlot.endTime': e.detail.value });
  },

  /**
   * Handle price input change.
   */
  onPriceInput(e) {
    this.setData({ 'newSlot.price': e.detail.value });
  },

  /**
   * Validate and confirm adding a new time slot.
   */
  onConfirmAdd() {
    const { newSlot, selectedDate, scheduleMap } = this.data;

    // --- Validation ---

    if (!newSlot.startTime) {
      showToast('请选择开始时间');
      return;
    }
    if (!newSlot.endTime) {
      showToast('请选择结束时间');
      return;
    }

    // Ensure end time is after start time
    if (newSlot.endTime <= newSlot.startTime) {
      showToast('结束时间须晚于开始时间');
      return;
    }

    // Ensure minimum 1 hour duration
    const startParts = newSlot.startTime.split(':').map(Number);
    const endParts = newSlot.endTime.split(':').map(Number);
    const startMinutes = startParts[0] * 60 + startParts[1];
    const endMinutes = endParts[0] * 60 + endParts[1];
    if (endMinutes - startMinutes < 60) {
      showToast('时段不得少于1小时');
      return;
    }

    if (!newSlot.price || isNaN(Number(newSlot.price)) || Number(newSlot.price) <= 0) {
      showToast('请输入有效价格');
      return;
    }

    // Check for time overlap with existing slots
    const existingSlots = scheduleMap[selectedDate] || [];
    const hasOverlap = existingSlots.some((slot) => {
      const existStart = this._timeToMinutes(slot.startTime);
      const existEnd = this._timeToMinutes(slot.endTime);
      return startMinutes < existEnd && endMinutes > existStart;
    });

    if (hasOverlap) {
      showToast('与已有时段冲突');
      return;
    }

    // --- Create new slot ---

    const slot = {
      id: 'slot_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
      startTime: newSlot.startTime,
      endTime: newSlot.endTime,
      price: Number(newSlot.price).toString(),
      status: 'available',
      bookedBy: ''
    };

    // Insert into schedule map and sort by start time
    if (!scheduleMap[selectedDate]) {
      scheduleMap[selectedDate] = [];
    }
    scheduleMap[selectedDate].push(slot);
    scheduleMap[selectedDate].sort((a, b) => {
      return this._timeToMinutes(a.startTime) - this._timeToMinutes(b.startTime);
    });

    this.setData({ scheduleMap });
    this._saveScheduleData();
    this._refreshDaySlots();
    this._buildCalendarGrid(this.data.currentYear, this.data.currentMonth);

    // Close modal and show success
    this.setData({ showAddModal: false });
    showToast('添加成功');
  },

  /**
   * Delete a time slot after user confirmation.
   */
  async onDeleteSlot(e) {
    const slotId = e.currentTarget.dataset.id;
    const { selectedDate, scheduleMap } = this.data;

    const confirmed = await showConfirm('确定要删除该时段吗？删除后不可恢复。');
    if (!confirmed) return;

    const slots = scheduleMap[selectedDate] || [];
    const updatedSlots = slots.filter((s) => s.id !== slotId);

    if (updatedSlots.length === 0) {
      delete scheduleMap[selectedDate];
    } else {
      scheduleMap[selectedDate] = updatedSlots;
    }

    this.setData({ scheduleMap });
    this._saveScheduleData();
    this._refreshDaySlots();
    this._buildCalendarGrid(this.data.currentYear, this.data.currentMonth);

    showToast('已删除');
  },

  // ======================== Utility Helpers ========================

  /**
   * Convert a 'HH:MM' time string to total minutes since midnight.
   * @param {string} timeStr - Time in 'HH:MM' format
   * @returns {number} Total minutes
   */
  _timeToMinutes(timeStr) {
    const parts = timeStr.split(':').map(Number);
    return parts[0] * 60 + parts[1];
  }
});
