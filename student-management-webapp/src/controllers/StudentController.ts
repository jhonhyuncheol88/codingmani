import { useStudentStore } from '../models/StudentStore';
import { MonthlyIncome } from '../types/Student';

export class StudentController {
  static calculateMonthlyIncome(): MonthlyIncome {
    const students = useStudentStore.getState().students;
    
    const totalExpected = students.reduce((sum, student) => sum + student.tuitionFee, 0);
    const totalPaid = students
      .filter((student) => student.isPaid)
      .reduce((sum, student) => sum + student.tuitionFee, 0);
    
    return {
      paid: totalPaid,
      expected: totalExpected,
    };
  }
  
  static handleResetAllPayments(): Promise<boolean> {
    return new Promise((resolve) => {
      const confirmed = window.confirm(
        '모든 학생의 입금 상태를 초기화하시겠습니까?\n이 작업은 되돌릴 수 없습니다.'
      );
      
      if (confirmed) {
        useStudentStore.getState().resetAllPaymentStatus();
        resolve(true);
      } else {
        resolve(false);
      }
    });
  }
  
  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat('ko-KR', {
      style: 'currency',
      currency: 'KRW',
    }).format(amount);
  }
  
  static getCurrentMonthYear(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    return `${year}년 ${month}월`;
  }
  
  static validateStudentData(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!data.name || data.name.trim().length === 0) {
      errors.push('이름을 입력해주세요.');
    }
    
    if (!data.age || data.age < 1 || data.age > 150) {
      errors.push('올바른 나이를 입력해주세요.');
    }
    
    if (!data.contact || data.contact.trim().length === 0) {
      errors.push('연락처를 입력해주세요.');
    }
    
    if (!data.tuitionFee || data.tuitionFee <= 0) {
      errors.push('올바른 원비를 입력해주세요.');
    }
    
    if (!data.purpose || data.purpose.trim().length === 0) {
      errors.push('수강 목적을 입력해주세요.');
    }
    
    if (!data.currentLevel || data.currentLevel.trim().length === 0) {
      errors.push('현재 수준을 입력해주세요.');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}