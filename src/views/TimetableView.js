import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView 
} from 'react-native';
import { useStudentStore } from '../stores/studentStore.js';

export const TimetableView = ({ 
  weekDates, 
  timeSlots, 
  dayNames, 
  onAddClass, 
  onDeleteClass, 
  onEditClass,
  onChangeWeek 
}) => {
  // Zustand 스토어에서 직접 데이터 가져오기
  const { getSchedulesAtTime } = useStudentStore();
  const [scheduleCache, setScheduleCache] = React.useState({});
  const [isLoading, setIsLoading] = React.useState(false);

  // 스케줄 데이터 로드
  React.useEffect(() => {
    const loadSchedules = async () => {
      if (isLoading) return; // 이미 로딩 중이면 중복 실행 방지
      
      setIsLoading(true);
      console.log('TimetableView - 스케줄 로딩 시작');
      
      const cache = {};
      
      // 모든 스케줄 수집 (기본 시간 슬롯으로 먼저 로드)
      for (const date of weekDates) {
        for (const time of timeSlots) {
          // CalendarController와 동일한 방식으로 날짜 문자열 생성
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const dateStr = `${year}-${month}-${day}`;
          const key = `${dateStr}-${time}`;
          try {
            const schedules = await getSchedulesAtTime(dateStr, time);
            cache[key] = schedules || [];
          } catch (error) {
            console.error('스케줄 로드 실패:', error);
            cache[key] = [];
          }
        }
      }
      
      setScheduleCache(cache);
      setIsLoading(false);
    };

    loadSchedules();
  }, [weekDates, timeSlots, getSchedulesAtTime]); // getSchedulesAtTime 의존성 추가
  
  // 시간 문자열에서 분으로 변환하는 도우미 함수
  const getMinutesFromTime = (time) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };
  
  return (
    <View style={styles.container}>
      {/* 주 네비게이션 */}
      <View style={styles.weekNavigation}>
        <TouchableOpacity style={styles.navButton} onPress={() => onChangeWeek('prev')}>
          <Text style={styles.navButtonText}>← 이전 주</Text>
        </TouchableOpacity>
        
        <View style={styles.weekInfo}>
          <Text style={styles.weekText}>
            {weekDates[0].getMonth() + 1}월 {weekDates[0].getDate()}일 ~ {weekDates[6].getMonth() + 1}월 {weekDates[6].getDate()}일
          </Text>
        </View>
        
        <TouchableOpacity style={styles.navButton} onPress={() => onChangeWeek('next')}>
          <Text style={styles.navButtonText}>다음 주 →</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.addClassButton} onPress={onAddClass}>
        <Text style={styles.addClassButtonText}>+ 수업 추가</Text>
      </TouchableOpacity>

      {/* 시간표 */}
      <View style={styles.timetableContainer}>
        <ScrollView horizontal>
          <ScrollView vertical>
            <View style={styles.timetable}>
            {/* 헤더 */}
            <View style={styles.timetableHeader}>
              <View style={styles.timeColumn}>
                <Text style={styles.headerText}>시간</Text>
              </View>
              {weekDates.map((date, index) => {
                const isToday = date.toDateString() === new Date().toDateString();
                return (
                  <View key={date.toISOString()} style={[styles.dayColumn, isToday && styles.todayColumn]}>
                    <Text style={[styles.dayName, isToday && styles.todayText]}>{dayNames[index]}</Text>
                    <Text style={[styles.dayDate, isToday && styles.todayText]}>
                      {date.getMonth() + 1}/{date.getDate()}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* 시간 슬롯들 */}
            {timeSlots.map((time, timeIndex) => (
              <View key={time} style={styles.timeRow}>
                <View style={styles.timeColumn}>
                  <Text style={styles.timeText}>{time}</Text>
                </View>
                {weekDates.map((date) => {
                  // CalendarController와 동일한 방식으로 날짜 문자열 생성
                  const year = date.getFullYear();
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const day = String(date.getDate()).padStart(2, '0');
                  const dateStr = `${year}-${month}-${day}`;
                  const key = `${dateStr}-${time}`;
                  const schedules = scheduleCache[key] || [];
                  return (
                    <View key={`${date.toISOString()}-${time}`} style={styles.dayColumn}>
                      {schedules.map((schedule) => {
                        // 시간 슬롯과 스케줄의 시간을 비교
                        const timeSlotMinutes = getMinutesFromTime(time);
                        const scheduleStartMinutes = getMinutesFromTime(schedule.time);
                        const scheduleEndMinutes = scheduleStartMinutes + schedule.duration;
                        
                        // 스케줄이 현재 시간 슬롯에서 시작하는지 확인
                        const isScheduleStart = timeSlotMinutes >= scheduleStartMinutes && 
                                              timeSlotMinutes < scheduleStartMinutes + 30; // 30분 슬롯 기준
                        
                        if (isScheduleStart) {
                          // 스케줄의 전체 지속 시간에 따른 높이 계산
                          const totalDurationInSlots = Math.ceil(schedule.duration / 30); // 30분 슬롯 기준
                          const height = totalDurationInSlots * 30; // 30분당 30px 높이
                          
                          return (
                            <TouchableOpacity
                              key={schedule.id}
                              style={[
                                styles.classBlock,
                                { 
                                  backgroundColor: schedule.isPaid ? '#d4edda' : '#f8d7da',
                                  height: height,
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  zIndex: 1,
                                }
                              ]}
                              onPress={() => onEditClass(schedule)}
                            >
                              <Text style={styles.classStudentName}>
                                {schedule.studentName}
                              </Text>
                              <Text style={styles.classStartTime}>
                                {schedule.time}
                              </Text>
                              <Text style={styles.classDuration}>
                                {schedule.duration}분
                              </Text>
                            </TouchableOpacity>
                          );
                        }
                        return null;
                      })}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </ScrollView>
    </View>

    {/* 범례 */}
    <View style={styles.legend}>
      <View style={styles.legendItem}>
        <View style={[styles.legendColor, { backgroundColor: '#d4edda' }]} />
        <Text style={styles.legendText}>입금 완료</Text>
      </View>
      <View style={styles.legendItem}>
        <View style={[styles.legendColor, { backgroundColor: '#f8d7da' }]} />
        <Text style={styles.legendText}>미납</Text>
      </View>
    </View>
  </View>
);
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  weekNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'white',
    marginBottom: 8,
  },
  navButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#007bff',
  },
  navButtonText: {
    color: '#007bff',
    fontWeight: '500',
  },
  weekInfo: {
    alignItems: 'center',
  },
  weekText: {
    fontSize: 16,
    fontWeight: '600',
  },
  addClassButton: {
    backgroundColor: '#007bff',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addClassButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  timetableContainer: {
    flex: 1,
  },
  timetable: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  timetableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  timeColumn: {
    width: 60,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  dayColumn: {
    width: 80,
    padding: 4,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    minHeight: 30,
    position: 'relative',
  },
  todayColumn: {
    backgroundColor: '#e3f2fd',
  },
  headerText: {
    fontWeight: '600',
    color: '#666',
    fontSize: 10,
  },
  dayName: {
    fontWeight: '600',
    fontSize: 12,
  },
  dayDate: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  todayText: {
    color: '#1976d2',
  },
  timeRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    height: 30, // 30분 단위 높이
  },
  timeText: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
    textAlign: 'center',
  },
  classBlock: {
    padding: 2,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    width: '95%',
    marginHorizontal: '2.5%',
  },
  classStudentName: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  classStartTime: {
    fontSize: 8,
    color: '#666',
    textAlign: 'center',
    marginTop: 2,
  },
  classDuration: {
    fontSize: 8,
    color: '#666',
    textAlign: 'center',
    marginTop: 1,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 14,
    color: '#666',
  },
}; 