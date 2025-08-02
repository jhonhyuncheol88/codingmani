export class CalendarController {
  constructor() {
    // StudentController 의존성 제거
  }

  // 주간 날짜 생성
  getWeekDates(selectedWeek) {
    const dates = [];
    const startOfWeek = new Date(selectedWeek);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(selectedWeek.getDate() - day);

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  }

  // 시간 슬롯 생성
  getTimeSlots() {
    const slots = [];
    for (let hour = 9; hour <= 23; hour++) {
      // 정시와 30분 슬롯 추가
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      slots.push(`${hour.toString().padStart(2, '0')}:30`);
    }
    return slots;
  }

  // 월간 달력 데이터 생성 (기본 - 현재 월)
  async getCalendarData(getClassCountByDate) {
    const currentDate = new Date();
    return this.getCalendarDataForMonth(currentDate.getFullYear(), currentDate.getMonth(), getClassCountByDate);
  }

  // 특정 월의 달력 데이터 생성
  async getCalendarDataForMonth(year, month, getClassCountByDate) {
    // 해당 월의 첫 번째 날과 마지막 날 계산
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(firstDay.getDate() - firstDay.getDay()); // 일요일부터 시작
    
    const calendarDays = [];
    const endDate = new Date(lastDay);
    endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay())); // 토요일까지
    
    const currentDate = new Date();
    
    // 달력 날짜 생성
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      // 시간표와 동일한 방식으로 날짜 문자열 생성
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      // 스토어에서 수업 수를 가져오기 (활성 학생만)
      let classCount = 0;
      try {
        classCount = await getClassCountByDate(dateStr);
      } catch (error) {
        console.error('수업 수 조회 실패:', error);
        classCount = 0;
      }
      
      calendarDays.push({
        date: new Date(d),
        dateStr,
        classCount,
        isCurrentMonth: d.getMonth() === month,
        isToday: d.toDateString() === currentDate.toDateString()
      });
    }

    return {
      calendarDays,
      currentMonth: month,
      currentYear: year,
      monthNames: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
      dayNames: ['일', '월', '화', '수', '목', '금', '토']
    };
  }

  // 주 변경
  changeWeek(selectedWeek, direction) {
    const newDate = new Date(selectedWeek);
    newDate.setDate(selectedWeek.getDate() + (direction === 'next' ? 7 : -7));
    return newDate;
  }

  // 월 변경
  changeMonth(currentYear, currentMonth, direction) {
    let newYear = currentYear;
    let newMonth = currentMonth;
    
    if (direction === 'next') {
      if (currentMonth === 11) {
        newYear = currentYear + 1;
        newMonth = 0;
      } else {
        newMonth = currentMonth + 1;
      }
    } else {
      if (currentMonth === 0) {
        newYear = currentYear - 1;
        newMonth = 11;
      } else {
        newMonth = currentMonth - 1;
      }
    }
    
    return { year: newYear, month: newMonth };
  }
} 