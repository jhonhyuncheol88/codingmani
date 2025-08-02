import { Student } from '../models/Student.js';
import { ClassSchedule } from '../models/ClassSchedule.js';
import asyncStorageDB from '../data/async_storage_db.js';

export class StudentController {
  constructor() {
    this.students = [];
    this.loadStudents();
  }

  // 학생 데이터 로드
  async loadStudents() {
    try {
      const studentsData = await asyncStorageDB.getStudentsWithSchedules();
      this.students = studentsData.map(studentData => {
        const student = Student.fromDatabase(studentData);
        // 수업 스케줄도 ClassSchedule 객체로 변환
        student.classSchedules = studentData.classSchedules.map(scheduleData => 
          ClassSchedule.fromDatabase(scheduleData)
        );
        return student;
      });
    } catch (error) {
      console.error('학생 데이터 로드 실패:', error);
      this.students = [];
    }
  }

  // 학생 추가
  async addStudent(name, age, contact, tuitionFee, purpose, currentLevel) {
    const student = Student.createStudent(name, age, contact, tuitionFee, purpose, currentLevel);
    
    try {
      await asyncStorageDB.addStudent(student.toDatabase());
      await this.loadStudents(); // 데이터베이스에서 다시 로드
      return student;
    } catch (error) {
      console.error('학생 추가 실패:', error);
      throw error;
    }
  }

  // 학생 삭제
  async deleteStudent(studentId) {
    try {
      await asyncStorageDB.deleteStudent(studentId);
      await this.loadStudents(); // 데이터베이스에서 다시 로드
    } catch (error) {
      console.error('학생 삭제 실패:', error);
      throw error;
    }
  }

  // 학생 목록 가져오기
  getStudents() {
    return this.students;
  }

  // 학생 찾기
  findStudent(studentId) {
    return this.students.find(student => student.id === studentId);
  }

  // 입금 상태 토글
  async togglePaymentStatus(studentId) {
    const student = this.findStudent(studentId);
    if (student) {
      student.togglePaymentStatus();
      try {
        await asyncStorageDB.updateStudent(student.toDatabase());
        await this.loadStudents(); // 데이터베이스에서 다시 로드
      } catch (error) {
        console.error('입금 상태 업데이트 실패:', error);
        throw error;
      }
    }
  }

  // 학생 상태 토글 (수업 중/수업 그만둠)
  async toggleStudentStatus(studentId) {
    const student = this.findStudent(studentId);
    if (student) {
      student.status = student.status === 'active' ? 'inactive' : 'active';
      try {
        await asyncStorageDB.updateStudent(student.toDatabase());
        await this.loadStudents(); // 데이터베이스에서 다시 로드
      } catch (error) {
        console.error('학생 상태 업데이트 실패:', error);
        throw error;
      }
    }
  }

  // 모든 학생 입금 상태 초기화
  async resetAllPaymentStatus() {
    try {
      this.students.forEach(student => {
        student.isPaid = false;
      });
      
      // 모든 학생의 입금 상태를 데이터베이스에서 업데이트
      for (const student of this.students) {
        await asyncStorageDB.updateStudent(student.toDatabase());
      }
      
      await this.loadStudents(); // 데이터베이스에서 다시 로드
    } catch (error) {
      console.error('입금 상태 초기화 실패:', error);
      throw error;
    }
  }

  // 월별 수입 계산
  async calculateMonthlyIncome() {
    try {
      return await asyncStorageDB.getMonthlyIncome();
    } catch (error) {
      console.error('월별 수입 계산 실패:', error);
      return { paid: 0, expected: 0 };
    }
  }

  // 수업 추가
  async addClassSchedule(studentId, date, time, duration) {
    const student = this.findStudent(studentId);
    if (student) {
      const schedule = ClassSchedule.createClassSchedule(date, time, duration);
      schedule.studentId = studentId;
      
      try {
        await asyncStorageDB.addClassSchedule(schedule.toDatabase());
        await this.loadStudents(); // 데이터베이스에서 다시 로드
        
        // 수업 추가 후 학생의 입금 상태 자동 업데이트
        const updatedStudent = this.findStudent(studentId);
        if (updatedStudent) {
          updatedStudent.updatePaymentStatus();
          await asyncStorageDB.updateStudent(updatedStudent.toDatabase());
        }
        
        return schedule;
      } catch (error) {
        console.error('수업 추가 실패:', error);
        throw error;
      }
    }
    return null;
  }

  // 수업 삭제
  async deleteClassSchedule(studentId, scheduleId) {
    try {
      await asyncStorageDB.deleteClassSchedule(scheduleId);
      await this.loadStudents(); // 데이터베이스에서 다시 로드
    } catch (error) {
      console.error('수업 삭제 실패:', error);
      throw error;
    }
  }

  // 특정 날짜의 수업 수 계산
  async getClassCountByDate(dateStr) {
    try {
      return await asyncStorageDB.getClassCountByDate(dateStr);
    } catch (error) {
      console.error('날짜별 수업 수 조회 실패:', error);
      return 0;
    }
  }

  // 특정 시간의 수업 가져오기
  async getSchedulesAtTime(date, time) {
    try {
      const schedulesData = await asyncStorageDB.getSchedulesAtTime(date, time);
      return schedulesData.map(scheduleData => ({
        ...scheduleData,
        isPaid: Boolean(scheduleData.isPaid)
      }));
    } catch (error) {
      console.error('시간별 수업 조회 실패:', error);
      return [];
    }
  }
} 