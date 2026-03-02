/**
 * pages/schedule/schedule.js
 * Schedule Viewing Page for 拼好摄 (PinHaoShe)
 *
 * Displays a full monthly calendar for a photographer, highlights dates
 * with available/booked slots, and lets users pick a time slot to book.
 *
 * Receives `photographerId` via page options (query parameter).
 * Loads photographer data and schedule from /utils/mock.js (mockPhotographers).
 * Uses utility functions from /utils/util.js (formatDate, getWeekDay, padZero).
 */

const { mockPhotographers } = require('../../utils/mock');
const { formatDate, getWeekDay, padZero } = require('../../utils/util');

Page({
  /**
   * Page data
   */
  data: {
    loading: true,

    // Photographer info
    photographerId: '',
    photographer: null,
    schedule: {},

    // Calendar state
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    currentYear: 0,
    currentMonth: 0,       // 1-based month number
    calendarDays: [],       // Array of day cell objects for the grid
    todayStr: '',           // 'YYYY-MM-DD' string for today

    // Selected date state
    selectedDate: '',       // 'YYYY-MM-DD' of the currently selected day
    selectedDateDisplay: '',// Formatted display string, e.g. "3月5日 周三"
    selectedSlots: []       // Slots for the selected date
  },

  /**
   * Lifecycle: called when the page loads.
   * Extracts photographerId from options, loads data, and initializes calendar.
   */
  onLoad(options) {
    const { photographerId } = options;

    if (!photographerId) {
      this.setData({ loading: false });
      return;
    }

    this.setData({ photographerId });
    this._loadPhotographerData(photographerId);
  },

  /**
   * Load photographer data from mock source and initialize the calendar.
   * @param {string} id - The photographer's unique ID
   */
  _loadPhotographerData(id) {
    // Simulate a brief network delay for realistic UX
    setTimeout(() => {
      const photographer = mockPhotographers.find(p => p.id === id);

      if (!photographer) {
        this.setData({ loading: false, photographer: null });
        return;
      }

      const schedule = photographer.schedule || {};
      const now = new Date();
      const todayStr = formatDate(now, 'YYYY-MM-DD');

      this.setData({
        photographer,
        schedule,
        todayStr,
        currentYear: now.getFullYear(),
        currentMonth: now.getMonth() + 1,
        loading: false
      });

      // Build the calendar grid for the current month
      this._buildCalendar();

      // Auto-select today if it has slots, otherwise select the first date with available slots
      this._autoSelectDate();
    }, 300);
  },

  /**
   * Build the calendar grid for the current year/month.
   * Calculates the number of days, the starting weekday offset,
   * and creates day cell objects with availability dot indicators.
   */
  _buildCalendar() {
    const { currentYear, currentMonth, schedule, todayStr, selectedDate } = this.data;

    // Number of days in the current month
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

    // Day of week for the 1st of the month (0=Sunday, 6=Saturday)
    const firstDayOfWeek = new Date(currentYear, currentMonth - 1, 1).getDay();

    const calendarDays = [];

    // Add empty placeholder cells for the offset before day 1
    for (let i = 0; i < firstDayOfWeek; i++) {
      calendarDays.push({
        key: 'empty-' + i,
        isEmpty: true,
        day: '',
        dateStr: '',
        isPast: false,
        isToday: false,
        isSelected: false,
        dotType: ''
      });
    }

    // Add actual day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentYear}-${padZero(currentMonth)}-${padZero(d)}`;
      const isPast = this._isDatePast(dateStr);
      const isToday = dateStr === todayStr;
      const isSelected = dateStr === selectedDate;
      const dotType = this._getDotType(dateStr, isPast);

      calendarDays.push({
        key: dateStr,
        isEmpty: false,
        day: d,
        dateStr,
        isPast,
        isToday,
        isSelected,
        dotType
      });
    }

    this.setData({ calendarDays });
  },

  /**
   * Determine whether a date string is in the past (before today).
   * @param {string} dateStr - Date in 'YYYY-MM-DD' format
   * @returns {boolean}
   */
  _isDatePast(dateStr) {
    const { todayStr } = this.data;
    return dateStr < todayStr;
  },

  /**
   * Determine the dot type for a calendar day cell.
   * - 'available': at least one slot with status 'available'
   * - 'fully-booked': has slots but all are 'booked'
   * - '': no schedule data for this date
   * @param {string} dateStr - Date in 'YYYY-MM-DD' format
   * @param {boolean} isPast - Whether the date is in the past
   * @returns {string} dotType
   */
  _getDotType(dateStr, isPast) {
    if (isPast) return '';

    const { schedule } = this.data;
    const slots = schedule[dateStr];

    if (!slots || slots.length === 0) return '';

    const hasAvailable = slots.some(s => s.status === 'available');
    return hasAvailable ? 'available' : 'fully-booked';
  },

  /**
   * Auto-select an appropriate date after calendar is built:
   * 1. If today has slots, select today.
   * 2. Otherwise, select the nearest future date with available slots.
   * 3. If no future dates have slots in this month, select nothing (clear selection).
   */
  _autoSelectDate() {
    const { schedule, todayStr, currentYear, currentMonth } = this.data;
    const monthPrefix = `${currentYear}-${padZero(currentMonth)}`;

    // Gather all dates in this month that have schedule data
    const datesWithSlots = Object.keys(schedule)
      .filter(d => d.startsWith(monthPrefix) && !this._isDatePast(d))
      .sort();

    if (datesWithSlots.length > 0) {
      // Prefer today if it has slots
      if (datesWithSlots.includes(todayStr)) {
        this._selectDate(todayStr);
      } else {
        // Select the nearest future date with slots
        this._selectDate(datesWithSlots[0]);
      }
    } else {
      // No slots in this month - select today if it is in this month, otherwise clear
      if (todayStr.startsWith(monthPrefix) && !this._isDatePast(todayStr)) {
        this._selectDate(todayStr);
      } else {
        this.setData({
          selectedDate: '',
          selectedDateDisplay: '',
          selectedSlots: []
        });
      }
    }
  },

  /**
   * Select a date: update state, rebuild calendar highlights, and load slots.
   * @param {string} dateStr - Date in 'YYYY-MM-DD' format
   */
  _selectDate(dateStr) {
    if (!dateStr) return;

    const { schedule } = this.data;
    const slots = schedule[dateStr] || [];

    // Build display string, e.g. "3月5日 周三"
    const dateObj = new Date(dateStr.replace(/-/g, '/'));
    const month = dateObj.getMonth() + 1;
    const day = dateObj.getDate();
    const weekday = getWeekDay(dateStr.replace(/-/g, '/'));
    const selectedDateDisplay = `${month}月${day}日 ${weekday}`;

    this.setData({
      selectedDate: dateStr,
      selectedDateDisplay,
      selectedSlots: slots
    });

    // Rebuild calendar to update selection highlight
    this._buildCalendar();
  },

  // ============================================================
  // Event Handlers
  // ============================================================

  /**
   * Navigate to the previous month.
   */
  onPrevMonth() {
    let { currentYear, currentMonth } = this.data;

    if (currentMonth === 1) {
      currentMonth = 12;
      currentYear -= 1;
    } else {
      currentMonth -= 1;
    }

    this.setData({ currentYear, currentMonth });
    this._buildCalendar();
    this._autoSelectDate();
  },

  /**
   * Navigate to the next month.
   */
  onNextMonth() {
    let { currentYear, currentMonth } = this.data;

    if (currentMonth === 12) {
      currentMonth = 1;
      currentYear += 1;
    } else {
      currentMonth += 1;
    }

    this.setData({ currentYear, currentMonth });
    this._buildCalendar();
    this._autoSelectDate();
  },

  /**
   * Handle tap on a calendar day cell.
   * Ignore taps on empty cells and past dates.
   */
  onDayTap(e) {
    const { dateStr, isPast, isEmpty } = e.currentTarget.dataset;

    // Guard: ignore empty cells and past dates
    if (isEmpty || isPast === true || isPast === 'true' || !dateStr) return;

    this._selectDate(dateStr);
  },

  /**
   * Handle tap on a time slot card.
   * Only available (non-booked) slots are actionable.
   * Navigates to the booking page with required parameters.
   */
  onSlotTap(e) {
    const { time, price, status } = e.currentTarget.dataset;

    // Guard: only allow tapping available slots
    if (status !== 'available') return;

    const { photographerId, selectedDate } = this.data;

    wx.navigateTo({
      url: `/pages/booking/booking?photographerId=${photographerId}&date=${selectedDate}&time=${time}&price=${price}`
    });
  },

  /**
   * Handle tap on the photographer mini card.
   * Navigate back to the photographer detail page.
   */
  onPhotographerTap() {
    const { photographerId } = this.data;
    wx.navigateTo({
      url: `/pages/photographer-detail/photographer-detail?id=${photographerId}`
    });
  },

  /**
   * Handle tap on the "go back" button in error state.
   */
  onGoBack() {
    wx.navigateBack({ delta: 1 });
  },

  /**
   * Pull-to-refresh: reload photographer data.
   */
  onPullDownRefresh() {
    const { photographerId } = this.data;

    if (photographerId) {
      this.setData({ loading: true });
      this._loadPhotographerData(photographerId);
    }

    wx.stopPullDownRefresh();
  },

  /**
   * Share configuration for the schedule page.
   */
  onShareAppMessage() {
    const { photographer } = this.data;
    const name = photographer ? photographer.name : '摄影师';
    return {
      title: `查看${name}的拍摄档期 - 拼好摄`,
      path: `/pages/schedule/schedule?photographerId=${this.data.photographerId}`
    };
  }
});
