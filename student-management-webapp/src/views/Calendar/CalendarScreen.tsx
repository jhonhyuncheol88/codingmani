import React, { useState } from 'react';
import { useStudentStore } from '../../models/StudentStore';
import TimetableView from './TimetableView';
import AddClassModal from '../../components/AddClassModal';

const CalendarScreen: React.FC = () => {
  const [selectedWeek, setSelectedWeek] = useState(new Date());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  
  const students = useStudentStore((state) => state.students);

  // 주 변경 함수
  const changeWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedWeek);
    newDate.setDate(selectedWeek.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(newDate);
  };

  // 오늘로 이동
  const goToToday = () => {
    setSelectedWeek(new Date());
  };

  // 특정 날짜로 이동
  const goToDate = (dateString: string) => {
    if (dateString) {
      setSelectedWeek(new Date(dateString));
    }
  };

  // 수업 추가 모달 열기
  const openAddModal = (date?: string, time?: string) => {
    setSelectedDate(date || '');
    setSelectedTime(time || '');
    setIsAddModalOpen(true);
  };

  // 현재 주의 시작일과 종료일 계산 (월요일 기준)
  const getWeekRange = () => {
    const startOfWeek = new Date(selectedWeek);
    const day = startOfWeek.getDay();
    // 월요일부터 시작하도록 조정
    const mondayOffset = day === 0 ? -6 : 1 - day;
    startOfWeek.setDate(selectedWeek.getDate() + mondayOffset);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    return {
      start: startOfWeek,
      end: endOfWeek
    };
  };

  const weekRange = getWeekRange();

  return (
    <div className="calendar-screen">
      {/* 주 네비게이션 */}
      <div className="week-navigation">
        <div className="nav-controls">
          <button
            className="apple-button secondary haptic-light"
            onClick={() => changeWeek('prev')}
          >
            ← 이전 주
          </button>
          
          <div className="current-week">
            <div className="week-range">
              {weekRange.start.toLocaleDateString('ko-KR', { 
                month: 'long', 
                day: 'numeric' 
              })} ~ {weekRange.end.toLocaleDateString('ko-KR', { 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <div className="week-year">
              {weekRange.start.getFullYear()}년
            </div>
          </div>
          
          <button
            className="apple-button secondary haptic-light"
            onClick={() => changeWeek('next')}
          >
            다음 주 →
          </button>
        </div>

        <div className="nav-actions">
          <input
            type="date"
            className="apple-input date-input"
            onChange={(e) => goToDate(e.target.value)}
          />
          <button
            className="apple-button secondary haptic-light"
            onClick={goToToday}
          >
            오늘
          </button>
          <button
            className="apple-button primary haptic-medium"
            onClick={() => openAddModal()}
          >
            + 수업 추가
          </button>
        </div>
      </div>

      {/* 시간표 */}
      <TimetableView selectedWeek={selectedWeek} />

      {/* 통계 정보 */}
      <div className="week-stats">
        <div className="stat-card">
          <div className="stat-title">이번 주 총 수업</div>
          <div className="stat-value primary">
            {students.reduce((total, student) => {
              return total + student.classSchedules.filter(schedule => {
                const scheduleDate = new Date(schedule.date);
                return scheduleDate >= weekRange.start && scheduleDate <= weekRange.end;
              }).length;
            }, 0)}
          </div>
          <div className="stat-unit">개 수업</div>
        </div>

        <div className="stat-card">
          <div className="stat-title">수업 중인 학생</div>
          <div className="stat-value success">
            {students.filter(student => 
              student.classSchedules.some(schedule => {
                const scheduleDate = new Date(schedule.date);
                return scheduleDate >= weekRange.start && scheduleDate <= weekRange.end;
              })
            ).length}
          </div>
          <div className="stat-unit">명</div>
        </div>

        <div className="stat-card">
          <div className="stat-title">이번 주 예상 수입</div>
          <div className="stat-value accent">
            {students.reduce((total, student) => {
              const weeklyClasses = student.classSchedules.filter(schedule => {
                const scheduleDate = new Date(schedule.date);
                return scheduleDate >= weekRange.start && scheduleDate <= weekRange.end;
              }).length;
              
              // 주당 수업 비율로 계산 (월 4주 기준)
              return total + Math.round((student.tuitionFee / 4) * (weeklyClasses / (student.classSchedules.length / 4 || 1)));
            }, 0).toLocaleString()}
          </div>
          <div className="stat-unit">원</div>
        </div>
      </div>

      {/* 수업 추가 모달 */}
      <AddClassModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        onAddClass={(studentId: string, date: string, time: string, duration: number) => {
          const { addClassSchedule } = useStudentStore.getState();
          addClassSchedule(studentId, { date, time, duration });
        }}
      />
    </div>
  );
};

export default CalendarScreen;