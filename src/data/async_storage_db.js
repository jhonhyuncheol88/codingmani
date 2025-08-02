import AsyncStorage from '@react-native-async-storage/async-storage';

class AsyncStorageDatabase {
  constructor() {
    this.storageKeys = {
      students: '@timetable_students',
      classSchedules: '@timetable_class_schedules'
    };
  }

  // 데이터 저장
  async saveData(key, data) {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('데이터 저장 실패:', error);
      throw error;
    }
  }

  // 데이터 로드
  async loadData(key) {
    try {
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('데이터 로드 실패:', error);
      return [];
    }
  }

  // 학생 추가
  async addStudent(student) {
    try {
      const students = await this.loadData(this.storageKeys.students);
      students.push(student);
      await this.saveData(this.storageKeys.students, students);
      return { insertId: student.id };
    } catch (error) {
      console.error('학생 추가 실패:', error);
      throw error;
    }
  }

  // 모든 학생 조회
  async getAllStudents() {
    try {
      const students = await this.loadData(this.storageKeys.students);
      return students.map(student => ({
        ...student,
        isPaid: Boolean(student.isPaid),
        cashReceipt: Boolean(student.cashReceipt),
        status: student.status || 'active', // 기본값 설정
        classSchedules: []
      }));
    } catch (error) {
      console.error('학생 조회 실패:', error);
      return [];
    }
  }

  // 학생과 수업 스케줄 함께 조회
  async getStudentsWithSchedules() {
    try {
      const students = await this.loadData(this.storageKeys.students);
      const classSchedules = await this.loadData(this.storageKeys.classSchedules);
      
      return students.map(student => ({
        ...student,
        isPaid: Boolean(student.isPaid),
        cashReceipt: Boolean(student.cashReceipt),
        status: student.status || 'active', // 기본값 설정
        classSchedules: classSchedules.filter(s => s.studentId === student.id)
      }));
    } catch (error) {
      console.error('학생과 수업 스케줄 조회 실패:', error);
      return [];
    }
  }

  // 학생 업데이트
  async updateStudent(student) {
    try {
      const students = await this.loadData(this.storageKeys.students);
      const index = students.findIndex(s => s.id === student.id);
      
      if (index !== -1) {
        // 숫자 값을 불린으로 변환
        const updatedStudent = {
          ...students[index],
          ...student,
          isPaid: Boolean(student.isPaid),
          cashReceipt: Boolean(student.cashReceipt),
          status: student.status || 'active' // 기본값 설정
        };
        students[index] = updatedStudent;
        await this.saveData(this.storageKeys.students, students);
      }
      
      return { rowsAffected: 1 };
    } catch (error) {
      console.error('학생 업데이트 실패:', error);
      throw error;
    }
  }

  // 학생 삭제
  async deleteStudent(studentId) {
    try {
      const students = await this.loadData(this.storageKeys.students);
      const classSchedules = await this.loadData(this.storageKeys.classSchedules);
      
      // 학생 삭제
      const updatedStudents = students.filter(s => s.id !== studentId);
      await this.saveData(this.storageKeys.students, updatedStudents);
      
      // 관련 수업 스케줄 삭제
      const updatedSchedules = classSchedules.filter(s => s.studentId !== studentId);
      await this.saveData(this.storageKeys.classSchedules, updatedSchedules);
      
      return { rowsAffected: 1 };
    } catch (error) {
      console.error('학생 삭제 실패:', error);
      throw error;
    }
  }

  // 수업 스케줄 추가
  async addClassSchedule(schedule) {
    try {
      const classSchedules = await this.loadData(this.storageKeys.classSchedules);
      classSchedules.push(schedule);
      await this.saveData(this.storageKeys.classSchedules, classSchedules);
      return { insertId: schedule.id };
    } catch (error) {
      console.error('수업 스케줄 추가 실패:', error);
      throw error;
    }
  }

  // 수업 스케줄 삭제
  async deleteClassSchedule(scheduleId) {
    try {
      const classSchedules = await this.loadData(this.storageKeys.classSchedules);
      const updatedSchedules = classSchedules.filter(s => s.id !== scheduleId);
      await this.saveData(this.storageKeys.classSchedules, updatedSchedules);
      return { rowsAffected: 1 };
    } catch (error) {
      console.error('수업 스케줄 삭제 실패:', error);
      throw error;
    }
  }

  // 특정 날짜의 수업 수 조회
  async getClassCountByDate(dateStr) {
    try {
      const classSchedules = await this.loadData(this.storageKeys.classSchedules);
      return classSchedules.filter(s => s.date === dateStr).length;
    } catch (error) {
      console.error('날짜별 수업 수 조회 실패:', error);
      return 0;
    }
  }

  // 특정 날짜와 시간의 수업 조회
  async getSchedulesAtTime(date, time) {
    try {
      const students = await this.loadData(this.storageKeys.students);
      const classSchedules = await this.loadData(this.storageKeys.classSchedules);
      
      return classSchedules
        .filter(s => s.date === date && s.time === time)
        .map(schedule => {
          const student = students.find(s => s.id === schedule.studentId);
          return {
            id: schedule.id,
            date: schedule.date || '',
            time: schedule.time || '',
            duration: schedule.duration || 60,
            studentName: student?.name || '',
            studentId: schedule.studentId,
            isPaid: Boolean(student?.isPaid)
          };
        });
    } catch (error) {
      console.error('시간별 수업 조회 실패:', error);
      return [];
    }
  }

  // 월별 수입 통계
  async getMonthlyIncome() {
    try {
      const students = await this.loadData(this.storageKeys.students);
      const totalExpected = students.reduce((sum, s) => sum + (s.tuitionFee || 0), 0);
      const totalPaid = students
        .filter(s => s.isPaid)
        .reduce((sum, s) => sum + (s.tuitionFee || 0), 0);
      
      return { paid: totalPaid, expected: totalExpected };
    } catch (error) {
      console.error('월별 수입 통계 실패:', error);
      return { paid: 0, expected: 0 };
    }
  }

  // 데이터베이스 초기화 (개발용)
  async clearDatabase() {
    try {
      await AsyncStorage.multiRemove([
        this.storageKeys.students,
        this.storageKeys.classSchedules
      ]);
    } catch (error) {
      console.error('데이터베이스 초기화 실패:', error);
      throw error;
    }
  }
}

// 싱글톤 인스턴스 생성
const asyncStorageDB = new AsyncStorageDatabase();

export default asyncStorageDB; 