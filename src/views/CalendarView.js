import React from 'react';
import { 
  View, 
  Text, 
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert
} from 'react-native';
import { formatCurrency } from '../utils/formatters.js';
import { useStudentStore } from '../stores/studentStore.js';

export const CalendarView = ({ calendarData, onResetPayment, onPreviousMonth, onNextMonth, onMonthChange }) => {
  const { calendarDays, currentMonth, currentYear, monthNames, dayNames } = calendarData;
  
  // Zustand 스토어에서 직접 데이터 가져오기
  const { monthlyIncome, completionRate } = useStudentStore();
  
  // 월/년도 선택 모달 상태
  const [showMonthPicker, setShowMonthPicker] = React.useState(false);
  const [selectedYear, setSelectedYear] = React.useState(currentYear);
  const [selectedMonth, setSelectedMonth] = React.useState(currentMonth);
  
  // 데이터 변경 시 로그 출력
  React.useEffect(() => {
    console.log('CalendarView - 데이터 업데이트됨');
    console.log('CalendarView - monthlyIncome:', monthlyIncome);
    console.log('CalendarView - completionRate:', completionRate);
  }, [monthlyIncome, completionRate]);
  
  // 현재 월/년도가 변경되면 선택된 값도 업데이트
  React.useEffect(() => {
    setSelectedYear(currentYear);
    setSelectedMonth(currentMonth);
  }, [currentYear, currentMonth]);
  
  console.log('CalendarView - calendarData:', calendarData);
  console.log('CalendarView - calendarDays:', calendarDays);

  // 월/년도 변경 처리
  const handleMonthChange = () => {
    if (onMonthChange) {
      onMonthChange(selectedYear, selectedMonth);
      setShowMonthPicker(false);
    }
  };

  // 년도 변경
  const changeYear = (direction) => {
    setSelectedYear(prev => prev + direction);
  };

  // 월 변경
  const changeMonth = (direction) => {
    let newMonth = selectedMonth + direction;
    let newYear = selectedYear;
    
    if (newMonth > 11) {
      newMonth = 0;
      newYear = selectedYear + 1;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear = selectedYear - 1;
    }
    
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
  };

  return (
    <ScrollView style={styles.container}>
      {/* 월 제목 및 네비게이션 */}
      <View style={styles.calendarHeader}>
        <View style={styles.yearNavigation}>
          <TouchableOpacity style={styles.yearNavButton} onPress={onPreviousMonth}>
            <Text style={styles.yearNavButtonText}>◀</Text>
          </TouchableOpacity>
          
          <Text style={styles.yearText}>{currentYear}일</Text>
          
          <TouchableOpacity style={styles.yearNavButton} onPress={onNextMonth}>
            <Text style={styles.yearNavButtonText}>▶</Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={styles.monthTitleContainer} 
          onPress={() => setShowMonthPicker(true)}
        >
          <Text style={styles.monthTitle}>
            {monthNames[currentMonth]}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 월별 수입 현황 */}
      <View style={styles.incomeCard}>
        <Text style={styles.incomeTitle}>
          {currentYear}년 {monthNames[currentMonth]} 총 수입
        </Text>
        <View style={styles.incomeRow}>
          <View style={styles.incomeItem}>
            <Text style={styles.incomeLabel}>입금 완료</Text>
            <Text style={styles.incomePaid}>{formatCurrency(monthlyIncome.paid)}원</Text>
          </View>
        </View>
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>실제 입금된 금액</Text>
        </View>
      </View>

      {/* 요일 헤더 */}
      <View style={styles.calendarWeekHeader}>
        {dayNames.map((day, index) => (
          <View key={day} style={styles.calendarDayHeader}>
            <Text style={[
              styles.calendarDayText,
              index === 0 && styles.sundayText,
              index === 6 && styles.saturdayText
            ]}>
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* 달력 그리드 */}
      <View style={styles.calendarGrid}>
        {calendarDays.map((day, index) => (
          <View 
            key={day.dateStr} 
            style={[
              styles.calendarDay,
              !day.isCurrentMonth && styles.otherMonthDay,
              day.isToday && styles.todayCalendarDay
            ]}
          >
            <Text style={[
              styles.calendarDateText,
              !day.isCurrentMonth && styles.otherMonthText,
              day.isToday && styles.todayCalendarText
            ]}>
              {day.date.getDate()}
            </Text>
            {day.classCount > 0 && (
              <View style={styles.classCountBadge}>
                <Text style={styles.classCountText}>{day.classCount}</Text>
              </View>
            )}
          </View>
        ))}
      </View>

      {/* 범례 */}
      <View style={styles.calendarLegend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#007bff' }]} />
          <Text style={styles.legendText}>수업 있는 날</Text>
        </View>
      </View>

      {/* 월/년도 선택 모달 */}
      <Modal
        visible={showMonthPicker}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowMonthPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>월/년도 선택</Text>
            
            {/* 년도 선택 */}
            <View style={styles.yearSelector}>
              <TouchableOpacity 
                style={styles.yearButton} 
                onPress={() => changeYear(-1)}
              >
                <Text style={styles.yearButtonText}>◀</Text>
              </TouchableOpacity>
              <Text style={styles.yearText}>{selectedYear}년</Text>
              <TouchableOpacity 
                style={styles.yearButton} 
                onPress={() => changeYear(1)}
              >
                <Text style={styles.yearButtonText}>▶</Text>
              </TouchableOpacity>
            </View>
            
            {/* 월 선택 그리드 */}
            <View style={styles.monthGrid}>
              {monthNames.map((month, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.monthButton,
                    selectedMonth === index && styles.selectedMonthButton
                  ]}
                  onPress={() => setSelectedMonth(index)}
                >
                  <Text style={[
                    styles.monthButtonText,
                    selectedMonth === index && styles.selectedMonthButtonText
                  ]}>
                    {month}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {/* 버튼 */}
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalButton} 
                onPress={() => setShowMonthPicker(false)}
              >
                <Text style={styles.modalButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton]} 
                onPress={handleMonthChange}
              >
                <Text style={[styles.modalButtonText, styles.confirmButtonText]}>확인</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  incomeCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  incomeTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  incomeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  incomeItem: {
    alignItems: 'center',
  },
  incomeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  incomePaid: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#28a745',
  },
  incomeExpected: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007bff',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#28a745',
  },
  resetButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  calendarHeader: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: 'white',
    marginBottom: 8,
  },
  yearNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
  yearNavButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    minWidth: 40,
    alignItems: 'center',
  },
  yearNavButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007bff',
  },
  monthTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  monthTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },

  calendarWeekHeader: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  calendarDayHeader: {
    flex: 1,
    alignItems: 'center',
  },
  calendarDayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  sundayText: {
    color: '#e74c3c',
  },
  saturdayText: {
    color: '#3498db',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'white',
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  calendarDay: {
    width: '14.285%', // 100% / 7
    aspectRatio: 1,
    borderWidth: 0.5,
    borderColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  otherMonthDay: {
    backgroundColor: '#f8f9fa',
  },
  todayCalendarDay: {
    backgroundColor: '#e3f2fd',
  },
  calendarDateText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  otherMonthText: {
    color: '#ccc',
  },
  todayCalendarText: {
    color: '#1976d2',
    fontWeight: '600',
  },
  classCountBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#007bff',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  classCountText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  calendarLegend: {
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
  // 모달 스타일
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  yearSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  yearButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    minWidth: 50,
    alignItems: 'center',
  },
  yearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007bff',
  },
  yearText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  monthButton: {
    width: '30%',
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
  },
  selectedMonthButton: {
    backgroundColor: '#007bff',
  },
  monthButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  selectedMonthButtonText: {
    color: 'white',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: '#007bff',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  confirmButtonText: {
    color: 'white',
  },
}; 