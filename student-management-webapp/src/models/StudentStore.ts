import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { Student, ClassSchedule } from '../types/Student';

interface StudentStore {
  students: Student[];
  addStudent: (student: Omit<Student, 'id' | 'classSchedules' | 'isPaid' | 'sessionCount'>) => void;
  updateStudent: (studentId: string, updatedInfo: Partial<Student>) => void;
  deleteStudent: (studentId: string) => void;
  addClassSchedule: (studentId: string, schedule: Omit<ClassSchedule, 'id'>) => void;
  removeClassSchedule: (studentId: string, scheduleId: string) => void;
  updateClassSchedule: (studentId: string, scheduleId: string, updatedSchedule: Partial<ClassSchedule>) => void;
  updatePaymentStatus: (studentId: string, isPaid: boolean) => void;
  resetAllPaymentStatus: () => void;
}

export const useStudentStore = create<StudentStore>()(
  persist(
    (set, get) => ({
      students: [],
      
      addStudent: (studentData) => {
        const newStudent: Student = {
          ...studentData,
          id: uuidv4(),
          classSchedules: [],
          isPaid: false,
          sessionCount: 0,
        };
        
        set((state) => ({
          students: [...state.students, newStudent],
        }));
      },
      
      updateStudent: (studentId, updatedInfo) => {
        set((state) => ({
          students: state.students.map((student) =>
            student.id === studentId
              ? { 
                  ...student, 
                  ...updatedInfo,
                  sessionCount: updatedInfo.classSchedules 
                    ? updatedInfo.classSchedules.length 
                    : student.classSchedules.length
                }
              : student
          ),
        }));
      },
      
      deleteStudent: (studentId) => {
        set((state) => ({
          students: state.students.filter((student) => student.id !== studentId),
        }));
      },
      
      addClassSchedule: (studentId, schedule) => {
        const newSchedule: ClassSchedule = {
          ...schedule,
          id: uuidv4(),
        };
        
        set((state) => ({
          students: state.students.map((student) =>
            student.id === studentId
              ? {
                  ...student,
                  classSchedules: [...student.classSchedules, newSchedule]
                    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
                  sessionCount: student.classSchedules.length + 1,
                }
              : student
          ),
        }));
      },
      
      removeClassSchedule: (studentId, scheduleId) => {
        set((state) => ({
          students: state.students.map((student) =>
            student.id === studentId
              ? {
                  ...student,
                  classSchedules: student.classSchedules.filter((s) => s.id !== scheduleId),
                  sessionCount: student.classSchedules.length - 1,
                }
              : student
          ),
        }));
      },
      
      updateClassSchedule: (studentId, scheduleId, updatedSchedule) => {
        set((state) => ({
          students: state.students.map((student) =>
            student.id === studentId
              ? {
                  ...student,
                  classSchedules: student.classSchedules.map((schedule) =>
                    schedule.id === scheduleId
                      ? { ...schedule, ...updatedSchedule }
                      : schedule
                  ),
                }
              : student
          ),
        }));
      },
      
      updatePaymentStatus: (studentId, isPaid) => {
        set((state) => ({
          students: state.students.map((student) =>
            student.id === studentId ? { ...student, isPaid } : student
          ),
        }));
      },
      
      resetAllPaymentStatus: () => {
        set((state) => ({
          students: state.students.map((student) => ({
            ...student,
            isPaid: false,
          })),
        }));
      },
    }),
    {
      name: 'student-storage',
    }
  )
);