import React, { useMemo } from 'react';
import { useStudentStore } from '../../models/StudentStore';
import { ClassSchedule } from '../../types/Student';

interface TimetableProps {
  selectedWeek: Date;
}

interface ScheduleBlock extends ClassSchedule {
  studentName: string;
  studentId: string;
  isPaid: boolean;
  startSlot: number;
  endSlot: number;
  height: number;
}

const TimetableView: React.FC<TimetableProps> = ({ selectedWeek }) => {
  const students = useStudentStore((state) => state.students);

  // 30분 단위 시간 슬롯 생성 (9:00부터 21:00까지)
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let hour = 9; hour <= 21; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 21) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  }, []);

  // 주간 날짜 생성 (월요일부터 일요일까지)
  const weekDates = useMemo(() => {
    const dates = [];
    const startOfWeek = new Date(selectedWeek);
    const day = startOfWeek.getDay();
    // 월요일부터 시작하도록 조정
    const mondayOffset = day === 0 ? -6 : 1 - day;
    startOfWeek.setDate(startOfWeek.getDate() + mondayOffset);

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, [selectedWeek]);

  // 시간을 슬롯 인덱스로 변환
  const timeToSlot = (time: string): number => {
    const [hour, minute] = time.split(':').map(Number);
    return (hour - 9) * 2 + (minute >= 30 ? 1 : 0);
  };

  // 수업 블록 생성 (시간에 맞춰 높이 계산)
  const scheduleBlocks = useMemo(() => {
    const blocks: { [key: string]: ScheduleBlock[] } = {};
    
    weekDates.forEach(date => {
      const dateStr = date.toISOString().split('T')[0];
      blocks[dateStr] = [];
      
      students.forEach(student => {
        student.classSchedules.forEach(schedule => {
          if (schedule.date === dateStr) {
            const startSlot = timeToSlot(schedule.time);
            const durationSlots = Math.ceil(schedule.duration / 30); // 30분 단위로 계산
            const endSlot = startSlot + durationSlots;
            
            blocks[dateStr].push({
              ...schedule,
              studentName: student.name,
              studentId: student.id,
              isPaid: student.isPaid,
              startSlot,
              endSlot,
              height: durationSlots * 60, // 각 슬롯은 60px 높이
            });
          }
        });
      });
      
      // 시작 시간순으로 정렬
      blocks[dateStr].sort((a, b) => a.startSlot - b.startSlot);
    });
    
    return blocks;
  }, [weekDates, students, timeToSlot]);

  const dayNames = ['월', '화', '수', '목', '금', '토', '일'];

  const formatTime = (time: string) => {
    const [hour, minute] = time.split(':');
    return `${hour}:${minute}`;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  return (
    <div className="timetable-container">
      <div className="timetable-header">
        <h2 className="timetable-title">주간 시간표</h2>
        <div className="timetable-week-info">
          {weekDates[0].getMonth() + 1}월 {weekDates[0].getDate()}일 ~ {weekDates[6].getMonth() + 1}월 {weekDates[6].getDate()}일
        </div>
      </div>

      <div className="timetable-wrapper">
        <div className="timetable-grid">
          {/* 헤더 행 */}
          <div className="timetable-header-row">
            <div className="time-header">시간</div>
            {weekDates.map((date, index) => (
              <div
                key={date.toISOString()}
                className={`day-header ${isToday(date) ? 'today' : ''}`}
              >
                <div className="day-name">{dayNames[index]}</div>
                <div className="day-date">{date.getMonth() + 1}/{date.getDate()}</div>
              </div>
            ))}
          </div>

          {/* 시간표 본체 */}
          <div className="timetable-body">
            {/* 시간 컬럼 */}
            <div className="time-column">
              {timeSlots.map((time, index) => (
                <div key={time} className="time-slot" style={{ height: '60px' }}>
                  {index % 2 === 0 && (
                    <span className="time-label">{formatTime(time)}</span>
                  )}
                </div>
              ))}
            </div>

            {/* 각 요일별 컬럼 */}
            {weekDates.map((date) => {
              const dateStr = date.toISOString().split('T')[0];
              const dayBlocks = scheduleBlocks[dateStr] || [];
              
              return (
                <div key={dateStr} className="day-column">
                  {/* 시간 슬롯 배경 */}
                  {timeSlots.map((time, index) => (
                    <div
                      key={time}
                      className={`time-slot-bg ${index % 2 === 0 ? 'hour-start' : 'half-hour'}`}
                      style={{ height: '60px' }}
                    />
                  ))}
                  
                  {/* 수업 블록들 */}
                  {dayBlocks.map((block) => (
                    <div
                      key={block.id}
                      className={`schedule-block ${block.isPaid ? 'paid' : 'unpaid'}`}
                      style={{
                        position: 'absolute',
                        top: `${block.startSlot * 60}px`,
                        height: `${block.height}px`,
                        left: '4px',
                        right: '4px',
                        zIndex: 10,
                      }}
                      title={`${block.studentName} - ${block.duration}분 수업`}
                    >
                      <div className="schedule-content">
                        <div className="student-name">{block.studentName}</div>
                        <div className="schedule-time">
                          {formatTime(block.time)} ({block.duration}분)
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* 범례 */}
        <div className="timetable-legend">
          <div className="legend-item">
            <div className="legend-color paid"></div>
            <span>입금 완료</span>
          </div>
          <div className="legend-item">
            <div className="legend-color unpaid"></div>
            <span>미납</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimetableView;