// 수업 스케줄 데이터 모델
export class ClassSchedule {
  constructor(date, time, duration = 60) {
    this.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.date = this.validateDate(date);
    this.time = this.validateTime(time);
    this.duration = this.parseDuration(duration);
    this.studentId = null; // 데이터베이스에서 설정됨
  }

  // 날짜 유효성 검사 및 포맷팅
  validateDate(date) {
    if (!date) return '';
    
    // Date 객체인 경우 YYYY-MM-DD 형식으로 변환
    if (date instanceof Date) {
      return date.toISOString().split('T')[0];
    }
    
    // 문자열인 경우 그대로 반환 (이미 YYYY-MM-DD 형식이라고 가정)
    return date.toString();
  }

  // 시간 유효성 검사 및 포맷팅
  validateTime(time) {
    if (!time) return '';
    
    // Date 객체인 경우 HH:MM 형식으로 변환
    if (time instanceof Date) {
      return time.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
      });
    }
    
    // 문자열인 경우 그대로 반환 (이미 HH:MM 형식이라고 가정)
    return time.toString();
  }

  // 수업 시간 파싱 (안전한 타입 변환)
  parseDuration(duration) {
    if (duration === null || duration === undefined || duration === '') {
      return 60;
    }
    const parsed = parseInt(duration);
    return isNaN(parsed) ? 60 : parsed;
  }

  static createClassSchedule(date, time, duration = 60) {
    return new ClassSchedule(date, time, duration);
  }

  getDurationText() {
    if (this.duration === 60) return '1시간';
    if (this.duration === 90) return '1시간 30분';
    if (this.duration === 120) return '2시간';
    return `${this.duration}분`;
  }

  getFormattedTime() {
    return this.time || '';
  }

  getFormattedDate() {
    return this.date || '';
  }

  // 데이터베이스에서 로드할 때 사용하는 메서드
  static fromDatabase(data) {
    const schedule = new ClassSchedule(
      data.date,
      data.time,
      data.duration
    );
    
    // 데이터베이스에서 가져온 값들 설정
    schedule.id = data.id || schedule.id;
    schedule.studentId = data.studentId || null;
    
    return schedule;
  }

  // 데이터베이스에 저장할 때 사용하는 메서드
  toDatabase() {
    return {
      id: this.id,
      studentId: this.studentId,
      date: this.date,
      time: this.time,
      duration: this.duration
    };
  }

  // 수업 시간에 따른 높이 계산 (UI용)
  getHeightMultiplier() {
    return Math.ceil(this.duration / 30);
  }

  // 수업 시간이 유효한지 확인
  isValid() {
    return this.date && this.time && this.duration > 0;
  }
} 