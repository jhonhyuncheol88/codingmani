export interface ClassSchedule {
  id: string;
  date: string; // YYYY-MM-DD 형식
  time: string; // HH:MM 형식 (예: "14:30")
  duration: number; // 수업 시간 (분 단위, 기본 60분)
}

export interface Student {
  id: string;
  name: string;
  age: number;
  contact: string;
  tuitionFee: number;
  classSchedules: ClassSchedule[]; // 날짜와 시간을 포함한 수업 일정
  isPaid: boolean;
  cashReceipt: boolean;
  purpose: string;
  currentLevel: string;
  sessionCount?: number; // 파생 데이터
}

export interface MonthlyIncome {
  paid: number;
  expected: number;
}

export interface StudentFormData {
  name: string;
  age: number;
  contact: string;
  tuitionFee: number;
  cashReceipt: boolean;
  purpose: string;
  currentLevel: string;
}