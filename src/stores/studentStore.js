import { create } from 'zustand';
import asyncStorageDB from '../data/async_storage_db.js';
import { Student } from '../models/Student.js';
import { ClassSchedule } from '../models/ClassSchedule.js';

export const useStudentStore = create((set, get) => ({
  // 상태
  students: [],
  loading: false,
  monthlyIncome: { paid: 0, expected: 0 },
  completionRate: 0,
  initialized: false,

  // 시간 문자열에서 분으로 변환하는 도우미 함수
  getMinutesFromTime: (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  },

  // 액션
  setLoading: (loading) => set({ loading }),
  
  // 초기화
  initialize: async () => {
    const { initialized } = get();
    console.log('Store - initialize 호출됨, initialized:', initialized);
    if (!initialized) {
      console.log('Store - 초기화 시작');
      await get().loadStudents();
      set({ initialized: true });
      console.log('Store - 초기화 완료');
    } else {
      console.log('Store - 이미 초기화됨');
    }
  },

  // 학생 데이터 로드
  loadStudents: async () => {
    console.log('loadStudents - 함수 시작');
    set({ loading: true });
    try {
      const studentsData = await asyncStorageDB.getStudentsWithSchedules();
      const students = studentsData.map(studentData => {
        const student = Student.fromDatabase(studentData);
        student.classSchedules = studentData.classSchedules.map(scheduleData => 
          ClassSchedule.fromDatabase(scheduleData)
        );
        return student;
      });
      
      set({ students });
      
      // 현재 월의 수입 계산
      const currentDate = new Date();
      get().calculateMonthlyIncome(currentDate.getFullYear(), currentDate.getMonth());
    } catch (error) {
      console.error('학생 데이터 로드 실패:', error);
      set({ students: [] });
    } finally {
      set({ loading: false });
    }
  },

  // 학생 추가
  addStudent: async (name, age, contact, tuitionFee, purpose, currentLevel) => {
    const student = Student.createStudent(name, age, contact, tuitionFee, purpose, currentLevel);
    
    try {
      await asyncStorageDB.addStudent(student.toDatabase());
      await get().loadStudents(); // 데이터 다시 로드
      return student;
    } catch (error) {
      console.error('학생 추가 실패:', error);
      throw error;
    }
  },

  // 학생 삭제
  deleteStudent: async (studentId) => {
    try {
      await asyncStorageDB.deleteStudent(studentId);
      await get().loadStudents(); // 데이터 다시 로드
    } catch (error) {
      console.error('학생 삭제 실패:', error);
      throw error;
    }
  },

  // 학생 정보 수정
  updateStudentInfo: async (studentId, updatedInfo) => {
    const { students } = get();
    const student = students.find(s => s.id === studentId);
    
    if (student) {
      try {
        student.updateStudentInfo(updatedInfo);
        await asyncStorageDB.updateStudent(student.toDatabase());
        await get().loadStudents(); // 데이터 다시 로드
      } catch (error) {
        console.error('학생 정보 수정 실패:', error);
        throw error;
      }
    }
  },

  // 입금 상태 토글
  togglePaymentStatus: async (studentId) => {
    const { students } = get();
    const student = students.find(s => s.id === studentId);
    
    if (student) {
      const currentCycle = student.getCurrentPaymentCycle();
      console.log(`togglePaymentStatus - ${student.name} ${currentCycle}번째 원비 주기 입금 상태 변경`);
      
      if (student.isCyclePaid(currentCycle)) {
        // 입금 취소
        student.markCycleAsUnpaid(currentCycle);
        console.log(`togglePaymentStatus - ${student.name} ${currentCycle}번째 원비 주기 입금 취소`);
      } else {
        // 입금 완료
        student.markCycleAsPaid(currentCycle);
        console.log(`togglePaymentStatus - ${student.name} ${currentCycle}번째 원비 주기 입금 완료`);
      }
      
      // 즉시 상태 업데이트
      set({ students: [...students] });
      
      try {
        await asyncStorageDB.updateStudent(student.toDatabase());
        
        // 현재 표시된 월의 수입 재계산
        const currentDate = new Date();
        get().calculateMonthlyIncome(currentDate.getFullYear(), currentDate.getMonth());
        
        console.log(`togglePaymentStatus - ${student.name} 입금 상태 업데이트 완료`);
      } catch (error) {
        console.error('입금 상태 업데이트 실패:', error);
        throw error;
      }
    }
  },

  // 학생 상태 토글 (수업 중/수업 그만둠)
  toggleStudentStatus: async (studentId) => {
    const { students } = get();
    const student = students.find(s => s.id === studentId);
    
    if (student) {
      student.status = student.status === 'active' ? 'inactive' : 'active';
      try {
        await asyncStorageDB.updateStudent(student.toDatabase());
        await get().loadStudents(); // 데이터 다시 로드
      } catch (error) {
        console.error('학생 상태 업데이트 실패:', error);
        throw error;
      }
    }
  },

  // 모든 학생 입금 상태 초기화
  resetAllPaymentStatus: async () => {
    const { students } = get();
    
    try {
      for (const student of students) {
        student.isPaid = false;
        await asyncStorageDB.updateStudent(student.toDatabase());
      }
      await get().loadStudents(); // 데이터 다시 로드
    } catch (error) {
      console.error('입금 상태 초기화 실패:', error);
      throw error;
    }
  },

  // 새로운 회차 시작
  startNewCycle: async (studentId) => {
    const { students } = get();
    const student = students.find(s => s.id === studentId);
    
    if (student) {
      console.log(`startNewCycle - ${student.name} 새로운 회차 시작 시도`);
      console.log(`startNewCycle - 현재 수업 수: ${student.getTotalClasses()}`);
      console.log(`startNewCycle - 새로운 회차 시작 가능: ${student.canStartNewCycle()}`);
      console.log(`startNewCycle - 현재 원비: ${student.tuitionFee}`);
      
      if (student.canStartNewCycle()) {
        try {
          const success = student.startNewCycle();
          if (success) {
            console.log(`startNewCycle - 새로운 회차 시작 후 원비: ${student.tuitionFee}`);
            await asyncStorageDB.updateStudent(student.toDatabase());
            await get().loadStudents(); // 데이터 다시 로드
            console.log(`startNewCycle - ${student.name} 새로운 회차 시작 완료`);
            return true;
          }
        } catch (error) {
          console.error('새로운 회차 시작 실패:', error);
          throw error;
        }
      } else {
        console.log(`startNewCycle - ${student.name} 새로운 회차 시작 불가 (4회차 미완료)`);
        return false;
      }
    }
    return false;
  },

  // 수업 추가
  addClassSchedule: async (studentId, date, time, duration) => {
    console.log('addClassSchedule 호출:', { studentId, date, time, duration });
    
    const { students } = get();
    const student = students.find(s => s.id === studentId);
    
    if (!student) {
      console.error('학생을 찾을 수 없음:', studentId);
      throw new Error('학생을 찾을 수 없습니다.');
    }
    
    console.log('학생 정보:', { name: student.name, canAddNewSchedule: student.canAddNewSchedule() });
    
    // 새로운 스케줄 추가 가능 여부 확인
    if (!student.canAddNewSchedule()) {
      throw new Error('새로운 회차를 시작해주세요.');
    }
    
    const schedule = ClassSchedule.createClassSchedule(date, time, duration);
    schedule.studentId = studentId;
    
    console.log('생성된 스케줄:', schedule);
    
    try {
      await asyncStorageDB.addClassSchedule(schedule.toDatabase());
      console.log('데이터베이스에 스케줄 추가 완료');
      
      // 수업 추가 후 학생의 입금 상태 자동 업데이트
      student.updatePaymentStatus();
      await asyncStorageDB.updateStudent(student.toDatabase());
      console.log('학생 정보 업데이트 완료');
      
      // 데이터 로드는 호출하는 쪽에서 처리하도록 함
      return schedule;
    } catch (error) {
      console.error('수업 추가 실패:', error);
      throw error;
    }
  },

  // 수업 삭제
  deleteClassSchedule: async (studentId, scheduleId) => {
    try {
      await asyncStorageDB.deleteClassSchedule(scheduleId);
      // 데이터 로드는 호출하는 쪽에서 처리하도록 함
    } catch (error) {
      console.error('수업 삭제 실패:', error);
      throw error;
    }
  },

  // 수업 수정 (삭제 + 추가를 한 번에 처리)
  updateClassSchedule: async (oldSchedule, newSchedule) => {
    console.log('updateClassSchedule 호출:', { oldSchedule, newSchedule });
    
    try {
      // 기존 스케줄 삭제
      await asyncStorageDB.deleteClassSchedule(oldSchedule.id);
      console.log('기존 스케줄 삭제 완료');
      
      // 새로운 스케줄 추가
      const schedule = ClassSchedule.createClassSchedule(
        newSchedule.date, 
        newSchedule.time, 
        newSchedule.duration
      );
      schedule.studentId = newSchedule.studentId;
      
      await asyncStorageDB.addClassSchedule(schedule.toDatabase());
      console.log('새로운 스케줄 추가 완료');
      
      // 학생 정보 업데이트
      const { students } = get();
      const student = students.find(s => s.id === newSchedule.studentId);
      if (student) {
        student.updatePaymentStatus();
        await asyncStorageDB.updateStudent(student.toDatabase());
        console.log('학생 정보 업데이트 완료');
      }
      
      // 한 번만 데이터 로드
      await get().loadStudents();
      console.log('데이터 로드 완료');
      
      return schedule;
    } catch (error) {
      console.error('스케줄 수정 실패:', error);
      throw error;
    }
  },

  // 특정 날짜의 수업 수 계산 (활성 학생만)
  getClassCountByDate: async (dateStr) => {
    try {
      const { students } = get();
      const activeStudents = students.filter(student => student.status === 'active');
      
      // 활성 학생들의 수업만 계산
      let totalCount = 0;
      for (const student of activeStudents) {
        const studentClassCount = student.classSchedules.filter(schedule => 
          schedule.date === dateStr
        ).length;
        totalCount += studentClassCount;
      }
      
      return totalCount;
    } catch (error) {
      console.error('날짜별 수업 수 조회 실패:', error);
      return 0;
    }
  },

  // 특정 시간의 수업 가져오기 (활성 학생만)
  getSchedulesAtTime: async (date, time) => {
    try {
      const { students } = get();
      const activeStudents = students.filter(student => student.status === 'active');
      
      // 활성 학생들의 해당 시간에 시작하는 수업만 필터링
      const schedules = [];
      for (const student of activeStudents) {
        const studentSchedules = student.classSchedules.filter(schedule => {
          const dateMatch = schedule.date === date;
          
          // 스케줄의 시작 시간과 현재 시간 슬롯 비교
          const scheduleStartMinutes = get().getMinutesFromTime(schedule.time);
          const timeSlotMinutes = get().getMinutesFromTime(time);
          
          // 스케줄이 현재 시간 슬롯에서 시작하는지 확인 (30분 슬롯 기준)
          const startsInThisSlot = scheduleStartMinutes >= timeSlotMinutes && 
                                  scheduleStartMinutes < timeSlotMinutes + 30;
          
          return dateMatch && startsInThisSlot;
        });
        
        schedules.push(...studentSchedules.map(schedule => ({
          id: schedule.id,
          date: schedule.date,
          time: schedule.time,
          duration: schedule.duration,
          studentName: student.name,
          studentId: student.id,
          isPaid: Boolean(student.isPaid)
        })));
      }
      
      return schedules;
    } catch (error) {
      console.error('시간별 수업 조회 실패:', error);
      return [];
    }
  },

  // 특정 월의 수입 계산
  calculateMonthlyIncome: (year, month) => {
    const { students } = get();
    
    // 월별 수입 계산 (활성 학생만)
    const activeStudents = students.filter(student => student.status === 'active');
    
    let totalPaid = 0;
    
    for (const student of activeStudents) {
      // 해당 월의 수업만 필터링
      const currentMonthClasses = student.classSchedules.filter(schedule => {
        const scheduleDate = new Date(schedule.date);
        return scheduleDate.getMonth() === month && scheduleDate.getFullYear() === year;
      });
      
      const currentMonthClassCount = currentMonthClasses.length;
      
      if (currentMonthClassCount > 0) {
        // 해당 월에 수업이 있는 경우
        console.log(`Student ${student.name}: ${month + 1}월 ${currentMonthClassCount}회 수업`);
        
        // 해당 월의 총 입금 금액 계산 (원비 주기별)
        const monthlyPaidAmount = student.getTotalPaidForMonth(year, month);
        totalPaid += monthlyPaidAmount;
        
        if (monthlyPaidAmount > 0) {
          console.log(`Student ${student.name}: ${month + 1}월 입금 완료, added ${monthlyPaidAmount} to paid`);
        } else {
          console.log(`Student ${student.name}: ${month + 1}월 미납`);
        }
      }
    }
    
    const completionRate = totalPaid > 0 ? 100 : 0; // 입금된 금액이 있으면 100%, 없으면 0%
    
    console.log(`calculateMonthlyIncome - ${year}년 ${month + 1}월: paid=${totalPaid}, rate=${completionRate}%`);
    
    set({ 
      monthlyIncome: { 
        paid: totalPaid, 
        expected: totalPaid // expected도 paid와 동일하게 설정
      }, 
      completionRate 
    });
  }
})); 