// 학생 데이터 모델
export class Student {
  constructor(name, age, contact, tuitionFee, purpose, currentLevel) {
    this.id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    this.name = name || '';
    this.age = this.parseAge(age);
    this.contact = contact || '';
    this.tuitionFee = this.parseTuitionFee(tuitionFee);
    this.classSchedules = [];
    this.isPaid = false;
    this.cashReceipt = false;
    this.purpose = purpose || '';
    this.currentLevel = currentLevel || '';
    this.status = 'active'; // 'active' (수업 중) 또는 'inactive' (수업 그만둠)
    this.currentCycle = 1; // 현재 원비 주기
    this.isNewCycleStarted = false; // 새로운 회차 시작 여부
    this.paidCycles = []; // 입금 완료된 원비 주기 목록
  }

  // 나이 파싱 (안전한 타입 변환)
  parseAge(age) {
    if (age === null || age === undefined || age === '') {
      return 0;
    }
    const parsed = parseInt(age);
    return isNaN(parsed) ? 0 : parsed;
  }

  // 원비 파싱 (안전한 타입 변환)
  parseTuitionFee(tuitionFee) {
    if (tuitionFee === null || tuitionFee === undefined || tuitionFee === '') {
      return 0;
    }
    // 문자열에서 쉼표 제거 후 파싱
    const cleanValue = typeof tuitionFee === 'string' 
      ? tuitionFee.replace(/,/g, '') 
      : tuitionFee.toString();
    const parsed = parseInt(cleanValue);
    return isNaN(parsed) ? 0 : parsed;
  }

  static createStudent(name, age, contact, tuitionFee, purpose, currentLevel) {
    return new Student(name, age, contact, tuitionFee, purpose, currentLevel);
  }

  addClassSchedule(schedule) {
    // 새로운 회차가 시작되지 않았고 4회차가 완료된 경우 스케줄 추가 불가
    if (!this.canAddNewSchedule()) {
      throw new Error('새로운 회차를 시작한 후에 스케줄을 추가할 수 있습니다.');
    }
    
    if (schedule && typeof schedule === 'object') {
      this.classSchedules.push(schedule);
      
      // 4회차 완료 시 새로운 회차 시작 가능하도록 설정
      if (this.getTotalClasses() % 4 === 0) {
        this.isNewCycleStarted = false;
      }
    }
  }

  removeClassSchedule(scheduleId) {
    if (scheduleId) {
      this.classSchedules = this.classSchedules.filter(s => s.id !== scheduleId);
    }
  }

  togglePaymentStatus() {
    this.isPaid = !this.isPaid;
  }

  // 학생 정보 업데이트
  updateStudentInfo(updatedInfo) {
    if (updatedInfo.name !== undefined) this.name = updatedInfo.name;
    if (updatedInfo.age !== undefined) this.age = this.parseAge(updatedInfo.age);
    if (updatedInfo.contact !== undefined) this.contact = updatedInfo.contact;
    if (updatedInfo.tuitionFee !== undefined) this.tuitionFee = this.parseTuitionFee(updatedInfo.tuitionFee);
    if (updatedInfo.purpose !== undefined) this.purpose = updatedInfo.purpose;
    if (updatedInfo.currentLevel !== undefined) this.currentLevel = updatedInfo.currentLevel;
  }

  getTotalClasses() {
    return this.classSchedules ? this.classSchedules.length : 0;
  }

  // 4회차마다 입금해야 하는지 확인
  shouldPayNow() {
    const totalClasses = this.getTotalClasses();
    return totalClasses > 0 && totalClasses % 4 === 0;
  }

  // 다음 입금까지 남은 수업 수
  getClassesUntilNextPayment() {
    const totalClasses = this.getTotalClasses();
    const remainder = totalClasses % 4;
    return remainder === 0 ? 4 : 4 - remainder;
  }

  // 입금 상태 자동 업데이트 (4회차마다 새로운 원비 생성)
  updatePaymentStatus() {
    const totalClasses = this.getTotalClasses();
    if (totalClasses > 0 && totalClasses % 4 === 0) {
      // 4회차마다 입금 상태 초기화 (새로운 원비 생성)
      this.isPaid = false;
    }
  }

  // 현재 원비 주기 계산 (몇 번째 원비인지)
  getCurrentPaymentCycle() {
    const totalClasses = this.getTotalClasses();
    return Math.ceil(totalClasses / 4);
  }

  // 이번 달 원비 여부 확인
  isThisMonthPayment() {
    const totalClasses = this.getTotalClasses();
    return totalClasses > 0 && totalClasses % 4 === 0;
  }

  // 원비 진행률 계산 (0-1 사이 값)
  getPaymentProgress() {
    const totalClasses = this.getTotalClasses();
    if (totalClasses === 0) return 0;
    
    const remainder = totalClasses % 4;
    return remainder === 0 ? 1 : remainder / 4;
  }

  // 현재 원비 주기에서 진행된 수업 수
  getCurrentCycleClasses() {
    const totalClasses = this.getTotalClasses();
    return totalClasses % 4 || 4;
  }

  // 새로운 회차 시작 가능 여부 확인 (4회차 완료 시에만)
  canStartNewCycle() {
    const totalClasses = this.getTotalClasses();
    return totalClasses > 0 && totalClasses % 4 === 0 && !this.isNewCycleStarted;
  }

  // 새로운 스케줄 추가 가능 여부 확인
  canAddNewSchedule() {
    const totalClasses = this.getTotalClasses();
    // 수업이 0개이거나, 4회차가 완료되지 않았거나, 새로운 회차가 시작된 경우에만 추가 가능
    return totalClasses === 0 || totalClasses % 4 !== 0 || this.isNewCycleStarted;
  }

  // 새로운 회차 시작 (수동으로 새로운 원비 주기 시작)
  startNewCycle() {
    if (this.canStartNewCycle()) {
      console.log(`startNewCycle - 시작 전 원비: ${this.tuitionFee}`);
      
      // 새로운 원비 주기 시작 (입금 상태 초기화)
      this.isPaid = false;
      this.isNewCycleStarted = true;
      this.currentCycle++;
      
      console.log(`startNewCycle - 시작 후 원비: ${this.tuitionFee}`);
      
      // 새로운 회차 시작 시 로그 출력
      console.log(`새로운 회차 시작: ${this.name}`);
      console.log(`이전 총 수업 수: ${this.getTotalClasses()}`);
      console.log(`이전 원비 주기: ${this.getCurrentPaymentCycle() - 1}`);
      console.log(`새로운 원비 주기: ${this.getCurrentPaymentCycle()}`);
      console.log(`새로운 회차 시작 후 총 수업 수: ${this.getTotalClasses()}`);
      
      return true;
    }
    return false;
  }

  // 원비 주기 정보 가져오기
  getCycleInfo() {
    const totalClasses = this.getTotalClasses();
    const currentCycle = this.getCurrentPaymentCycle();
    const classesInCurrentCycle = this.getCurrentCycleClasses();
    const canStartNew = this.canStartNewCycle();
    const canAddNew = this.canAddNewSchedule();
    
    return {
      totalClasses,
      currentCycle,
      classesInCurrentCycle,
      canStartNew,
      canAddNew,
      isNewCycleStarted: this.isNewCycleStarted
    };
  }

  getFormattedTuitionFee() {
    return this.tuitionFee ? this.tuitionFee.toLocaleString() : '0';
  }

  // 데이터베이스에서 로드할 때 사용하는 메서드
  static fromDatabase(data) {
    const student = new Student(
      data.name,
      data.age,
      data.contact,
      data.tuitionFee,
      data.purpose,
      data.currentLevel
    );
    
    // 데이터베이스에서 가져온 값들 설정
    student.id = data.id || student.id;
    student.isPaid = Boolean(data.isPaid);
    student.cashReceipt = Boolean(data.cashReceipt);
    student.status = data.status || 'active';
    student.classSchedules = data.classSchedules || [];
    student.currentCycle = data.currentCycle || 1;
    student.isNewCycleStarted = Boolean(data.isNewCycleStarted);
    student.paidCycles = data.paidCycles || [];
    
    return student;
  }

  // 데이터베이스에 저장할 때 사용하는 메서드
  toDatabase() {
    return {
      id: this.id,
      name: this.name,
      age: this.age,
      contact: this.contact,
      tuitionFee: this.tuitionFee,
      purpose: this.purpose,
      currentLevel: this.currentLevel,
      isPaid: this.isPaid,
      cashReceipt: this.cashReceipt,
      status: this.status,
      currentCycle: this.currentCycle,
      isNewCycleStarted: this.isNewCycleStarted,
      paidCycles: this.paidCycles
    };
  }

  // 원비 주기별 입금 상태 확인
  isCyclePaid(cycleNumber) {
    return this.paidCycles.includes(cycleNumber);
  }

  // 원비 주기 입금 완료 처리
  markCycleAsPaid(cycleNumber) {
    if (!this.isCyclePaid(cycleNumber)) {
      this.paidCycles.push(cycleNumber);
    }
  }

  // 원비 주기 입금 취소 처리
  markCycleAsUnpaid(cycleNumber) {
    this.paidCycles = this.paidCycles.filter(cycle => cycle !== cycleNumber);
  }

  // 특정 월의 입금 완료된 원비 주기들 가져오기
  getPaidCyclesForMonth(year, month) {
    const paidCyclesInMonth = [];
    
    for (const cycleNumber of this.paidCycles) {
      // 해당 원비 주기의 수업들이 지정된 월에 포함되는지 확인
      const cycleClasses = this.classSchedules.filter(schedule => {
        const scheduleDate = new Date(schedule.date);
        const scheduleYear = scheduleDate.getFullYear();
        const scheduleMonth = scheduleDate.getMonth();
        
        // 원비 주기 계산 (4회차마다)
        const totalClasses = this.classSchedules.length;
        const cycleStartClass = (cycleNumber - 1) * 4 + 1;
        const cycleEndClass = cycleNumber * 4;
        
        // 현재 스케줄이 몇 번째 수업인지 계산
        const scheduleIndex = this.classSchedules.findIndex(s => s.id === schedule.id) + 1;
        
        return scheduleYear === year && 
               scheduleMonth === month && 
               scheduleIndex >= cycleStartClass && 
               scheduleIndex <= cycleEndClass;
      });
      
      if (cycleClasses.length > 0) {
        paidCyclesInMonth.push(cycleNumber);
      }
    }
    
    return paidCyclesInMonth;
  }

  // 특정 월의 총 입금 금액 계산
  getTotalPaidForMonth(year, month) {
    const paidCyclesInMonth = this.getPaidCyclesForMonth(year, month);
    return paidCyclesInMonth.length * this.tuitionFee;
  }
} 