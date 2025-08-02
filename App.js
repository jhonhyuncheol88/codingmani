import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Alert,
  SafeAreaView
} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

// Stores
import { useStudentStore } from './src/stores/studentStore.js';

// Controllers
import { CalendarController } from './src/controllers/CalendarController.js';

// Views
import { StudentListView } from './src/views/StudentListView.js';
import { TimetableView } from './src/views/TimetableView.js';
import { CalendarView } from './src/views/CalendarView.js';
import { StudentModal } from './src/views/modals/StudentModal.js';
import { ClassModal } from './src/views/modals/ClassModal.js';
import { EditStudentModal } from './src/views/modals/EditStudentModal.js';

// Utils
import { formatDate, formatTime } from './src/utils/formatters.js';

export default function App() {
  // Stores
  const { 
    students: storeStudents, 
    loading: storeLoading, 
    initialize,
    addStudent,
    deleteStudent,
    updateStudentInfo,
    togglePaymentStatus,
    toggleStudentStatus,
    resetAllPaymentStatus,
    addClassSchedule,
    deleteClassSchedule,
    updateClassSchedule,
    getClassCountByDate,
    startNewCycle,
    calculateMonthlyIncome,
    loadStudents
  } = useStudentStore();

  // Controllers
  const [calendarController] = useState(() => new CalendarController());

  // State
  const [currentView, setCurrentView] = useState('list');
  const [selectedWeek, setSelectedWeek] = useState(() => {
    // 현재 날짜가 속한 주의 첫 번째 날(일요일)로 초기화
    const today = new Date();
    const day = today.getDay();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - day);
    return startOfWeek;
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showEditClassModal, setShowEditClassModal] = useState(false);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isTimePickerVisible, setTimePickerVisibility] = useState(false);
  
  // Form states
  const [studentForm, setStudentForm] = useState({
    name: '',
    age: '',
    contact: '',
    tuitionFee: '',
    purpose: '',
    currentLevel: '',
  });

  const [editingStudent, setEditingStudent] = useState(null);
  const [editingSchedule, setEditingSchedule] = useState(null);

  const [classForm, setClassForm] = useState({
    studentId: '',
    schedules: [{ date: '', time: '', duration: 60 }],
    currentScheduleIndex: 0
  });

  // 초기 데이터 로드
  useEffect(() => {
    console.log('App - initialize 함수 호출 시작');
    initialize();
  }, []);

  // Event Handlers
  const handleAddStudent = async () => {
    if (!studentForm.name || !studentForm.tuitionFee) {
      Alert.alert('오류', '이름과 원비를 모두 입력해주세요.');
      return;
    }

    try {
      await addStudent(
        studentForm.name,
        studentForm.age || 0,
        studentForm.contact,
        studentForm.tuitionFee,
        studentForm.purpose,
        studentForm.currentLevel
      );

      setStudentForm({
        name: '',
        age: '',
        contact: '',
        tuitionFee: '',
        purpose: '',
        currentLevel: '',
      });
      setShowAddModal(false);
      Alert.alert('성공', '학생이 등록되었습니다.');
    } catch (error) {
      Alert.alert('오류', '학생 등록에 실패했습니다.');
    }
  };

  const handleDeleteStudent = async (id) => {
    Alert.alert('삭제 확인', '정말로 이 학생을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { 
        text: '삭제', 
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteStudent(id);
          } catch (error) {
            Alert.alert('오류', '학생 삭제에 실패했습니다.');
          }
        }
      }
    ]);
  };

  const handleEditStudent = (student) => {
    setEditingStudent({ ...student });
    setShowEditModal(true);
  };

  const handleUpdateStudent = async () => {
    try {
      await updateStudentInfo(editingStudent.id, editingStudent);
      setShowEditModal(false);
      setEditingStudent(null);
      Alert.alert('성공', '학생 정보가 수정되었습니다.');
    } catch (error) {
      Alert.alert('오류', '학생 정보 수정에 실패했습니다.');
    }
  };

  const handleEditFormChange = (field, value) => {
    setEditingStudent({ ...editingStudent, [field]: value });
  };

  const handleTogglePayment = async (id) => {
    try {
      await togglePaymentStatus(id);
      // 월별 수입 재계산 (현재 표시된 월 기준)
      const currentDate = new Date();
      await calculateMonthlyIncome(currentDate.getFullYear(), currentDate.getMonth());
    } catch (error) {
      console.error('입금 상태 토글 실패:', error);
      Alert.alert('오류', '입금 상태 변경에 실패했습니다.');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await toggleStudentStatus(id);
    } catch (error) {
      Alert.alert('오류', '학생 상태 변경에 실패했습니다.');
    }
  };

  const handleStartNewCycle = async (id) => {
    try {
      const success = await startNewCycle(id);
      if (success) {
        Alert.alert('성공', '새로운 회차가 시작되었습니다.\n\n입금 상태가 초기화되어 새로운 원비를 받을 수 있습니다.');
      } else {
        Alert.alert('알림', '4회차를 완료해야 새로운 회차를 시작할 수 있습니다.\n\n현재 수업 수가 4의 배수가 되어야 합니다.');
      }
    } catch (error) {
      Alert.alert('오류', '새로운 회차 시작에 실패했습니다.');
    }
  };

  const handleResetPayment = async () => {
    Alert.alert('확인', '모든 학생의 입금 상태를 "미납"으로 초기화하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { text: '확인', onPress: async () => {
        try {
          await resetAllPaymentStatus();
          // 현재 표시된 월의 수입 재계산
          calculateMonthlyIncome(calendarData.currentYear, calendarData.currentMonth);
          Alert.alert('완료', '모든 학생의 입금 상태가 초기화되었습니다.');
        } catch (error) {
          Alert.alert('오류', '입금 상태 초기화에 실패했습니다.');
        }
      }},
    ]);
  };

  const handleAddClass = async () => {
    if (!classForm.studentId) {
      Alert.alert('오류', '학생을 선택해주세요.');
      return;
    }

    // 모든 스케줄이 완성되었는지 확인
    const incompleteSchedules = classForm.schedules.filter(s => !s.date || !s.time);
    if (incompleteSchedules.length > 0) {
      Alert.alert('오류', '모든 스케줄의 날짜와 시간을 입력해주세요.');
      return;
    }

    try {
      const results = [];
      const errors = [];

      // 각 스케줄을 순차적으로 처리
      for (let i = 0; i < classForm.schedules.length; i++) {
        const schedule = classForm.schedules[i];
        try {
          console.log(`스케줄 ${i + 1} 추가 시도:`, schedule);
          const result = await addClassSchedule(
            classForm.studentId,
            schedule.date,
            schedule.time,
            schedule.duration
          );
          results.push(result);
          console.log(`스케줄 ${i + 1} 추가 성공`);
        } catch (error) {
          console.error(`스케줄 ${i + 1} 추가 실패:`, error);
          errors.push({
            index: i + 1,
            schedule,
            error: error.message
          });
        }
      }

      // 결과 처리
      if (errors.length > 0) {
        const errorMessage = errors.map(err => {
          // 새로운 회차 시작 관련 에러인지 확인
          if (err.error.includes('새로운 회차를 시작한 후에')) {
            return `${err.index}번 스케줄: 새로운 회차를 시작해주세요.`;
          }
          return `${err.index}번 스케줄: ${err.error}`;
        }).join('\n');
        Alert.alert('스케줄 추가 실패', errorMessage);
      }

      if (results.length > 0) {
        // 성공한 스케줄이 있으면 데이터 로드
        await loadStudents();
        Alert.alert('완료', `${results.length}개의 스케줄이 추가되었습니다.`);
      }
      
      setClassForm({
        studentId: '',
        schedules: [{ date: '', time: '', duration: 60 }],
        currentScheduleIndex: 0
      });
      setShowAddClassModal(false);
    } catch (error) {
      console.error('수업 추가 실패:', error);
      Alert.alert('오류', error.message || '수업 추가에 실패했습니다.');
    }
  };

  const handleDeleteClass = async (studentId, scheduleId) => {
    Alert.alert('삭제 확인', '이 수업을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { 
        text: '삭제', 
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteClassSchedule(studentId, scheduleId);
          } catch (error) {
            Alert.alert('오류', '수업 삭제에 실패했습니다.');
          }
        }
      }
    ]);
  };

  const handleEditClass = (schedule) => {
    setEditingSchedule(schedule);
    setClassForm({
      studentId: schedule.studentId,
      schedules: [{ 
        date: schedule.date, 
        time: schedule.time, 
        duration: schedule.duration 
      }],
      currentScheduleIndex: 0
    });
    setShowEditClassModal(true);
  };

  const handleUpdateClass = async () => {
    if (!classForm.studentId) {
      Alert.alert('오류', '학생을 선택해주세요.');
      return;
    }

    // 모든 스케줄이 완성되었는지 확인
    const incompleteSchedules = classForm.schedules.filter(s => !s.date || !s.time);
    if (incompleteSchedules.length > 0) {
      Alert.alert('오류', '모든 스케줄의 날짜와 시간을 입력해주세요.');
      return;
    }

    try {
      console.log('수업 수정 시작');
      
      // 새로운 스케줄 정보
      const newSchedule = {
        studentId: classForm.studentId,
        date: classForm.schedules[0].date,
        time: classForm.schedules[0].time,
        duration: classForm.schedules[0].duration
      };

      // 스케줄 수정 (삭제 + 추가를 한 번에 처리)
      await updateClassSchedule(editingSchedule, newSchedule);

      setClassForm({
        studentId: '',
        schedules: [{ date: '', time: '', duration: 60 }],
        currentScheduleIndex: 0
      });
      setEditingSchedule(null);
      setShowEditClassModal(false);
    } catch (error) {
      console.error('수업 수정 실패:', error);
      Alert.alert('오류', error.message || '수업 수정에 실패했습니다.');
    }
  };

  const handleDeleteClassFromModal = async () => {
    if (!editingSchedule) {
      Alert.alert('오류', '삭제할 스케줄이 없습니다.');
      return;
    }

    Alert.alert('삭제 확인', '이 수업을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { 
        text: '삭제', 
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteClassSchedule(editingSchedule.studentId, editingSchedule.id);
            await loadStudents();
            
            setClassForm({
              studentId: '',
              schedules: [{ date: '', time: '', duration: 60 }],
              currentScheduleIndex: 0
            });
            setEditingSchedule(null);
            setShowEditClassModal(false);
          } catch (error) {
            console.error('수업 삭제 실패:', error);
            Alert.alert('오류', '수업 삭제에 실패했습니다.');
          }
        }
      }
    ]);
  };

  // Date/Time Picker Handlers
  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);
  const showTimePicker = () => setTimePickerVisibility(true);
  const hideTimePicker = () => setTimePickerVisibility(false);

  const handleConfirmDate = (date) => {
    const formattedDate = formatDate(date);
    const newSchedules = [...classForm.schedules];
    newSchedules[classForm.currentScheduleIndex] = {
      ...newSchedules[classForm.currentScheduleIndex],
      date: formattedDate
    };
    console.log('날짜 선택:', { index: classForm.currentScheduleIndex, date: formattedDate, schedules: newSchedules });
    setClassForm({...classForm, schedules: newSchedules});
    hideDatePicker();
  };

  const handleConfirmTime = (time) => {
    const formattedTime = formatTime(time);
    const newSchedules = [...classForm.schedules];
    newSchedules[classForm.currentScheduleIndex] = {
      ...newSchedules[classForm.currentScheduleIndex],
      time: formattedTime
    };
    console.log('시간 선택:', { index: classForm.currentScheduleIndex, time: formattedTime, schedules: newSchedules });
    setClassForm({...classForm, schedules: newSchedules});
    hideTimePicker();
  };

  const handleChangeWeek = (direction) => {
    const newDate = calendarController.changeWeek(selectedWeek, direction);
    setSelectedWeek(newDate);
  };

  // Data Calculations
  const students = storeStudents;

  const weekDates = React.useMemo(() => 
    calendarController.getWeekDates(selectedWeek), 
    [selectedWeek]
  );
  const timeSlots = React.useMemo(() => 
    calendarController.getTimeSlots(), 
    []
  );
  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
  const [calendarData, setCalendarData] = useState({
    calendarDays: [],
    currentMonth: 0,
    currentYear: 2024,
    monthNames: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    dayNames: ['일', '월', '화', '수', '목', '금', '토']
  });

  // 달력 데이터 로드
  useEffect(() => {
    const loadCalendarData = async () => {
      try {
        const data = await calendarController.getCalendarData(getClassCountByDate);
        console.log('달력 데이터 로드 성공:', data);
        setCalendarData(data);
      } catch (error) {
        console.error('달력 데이터 로드 실패:', error);
        // 기본 달력 데이터 설정 (현재 월의 달력 생성)
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();
        
        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(firstDay.getDate() - firstDay.getDay());
        
        const calendarDays = [];
        const endDate = new Date(lastDay);
        endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()));
        
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
          calendarDays.push({
            date: new Date(d),
            dateStr: d.toISOString().split('T')[0],
            classCount: 0,
            isCurrentMonth: d.getMonth() === currentMonth,
            isToday: d.toDateString() === currentDate.toDateString()
          });
        }
        
        setCalendarData({
          calendarDays,
          currentMonth,
          currentYear,
          monthNames: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
          dayNames: ['일', '월', '화', '수', '목', '금', '토']
        });
      }
    };

    loadCalendarData();
  }, [storeStudents, getClassCountByDate]);

  // 특정 월의 달력 데이터 로드
  const loadCalendarDataForMonth = async (year, month) => {
    try {
      const data = await calendarController.getCalendarDataForMonth(year, month, getClassCountByDate);
      console.log('특정 월 달력 데이터 로드 성공:', data);
      setCalendarData(data);
    } catch (error) {
      console.error('특정 월 달력 데이터 로드 실패:', error);
      // 기본 달력 데이터 설정
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const startDate = new Date(firstDay);
      startDate.setDate(firstDay.getDate() - firstDay.getDay());
      
      const calendarDays = [];
      const endDate = new Date(lastDay);
      endDate.setDate(lastDay.getDate() + (6 - lastDay.getDay()));
      
      const currentDate = new Date();
      
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        calendarDays.push({
          date: new Date(d),
          dateStr: d.toISOString().split('T')[0],
          classCount: 0,
          isCurrentMonth: d.getMonth() === month,
          isToday: d.toDateString() === currentDate.toDateString()
        });
      }
      
      setCalendarData({
        calendarDays,
        currentMonth: month,
        currentYear: year,
        monthNames: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
        dayNames: ['일', '월', '화', '수', '목', '금', '토']
      });
    }
  };

  // 월 변경 처리
  const handleMonthChange = (year, month) => {
    loadCalendarDataForMonth(year, month);
    calculateMonthlyIncome(year, month);
  };

  // 이전/다음 월 처리
  const handlePreviousMonth = () => {
    const { year, month } = calendarController.changeMonth(calendarData.currentYear, calendarData.currentMonth, 'previous');
    loadCalendarDataForMonth(year, month);
    calculateMonthlyIncome(year, month);
  };

  const handleNextMonth = () => {
    const { year, month } = calendarController.changeMonth(calendarData.currentYear, calendarData.currentMonth, 'next');
    loadCalendarDataForMonth(year, month);
    calculateMonthlyIncome(year, month);
  };

  // Loading 상태 처리
  if (storeLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>데이터를 불러오는 중...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Render Functions
  const renderStudentList = () => (
    <StudentListView
      students={students}
      onAddStudent={() => setShowAddModal(true)}
      onTogglePayment={handleTogglePayment}
      onToggleStatus={handleToggleStatus}
      onDeleteStudent={handleDeleteStudent}
      onEditStudent={handleEditStudent}
      onStartNewCycle={handleStartNewCycle}
    />
  );

  const renderTimetable = () => (
    <TimetableView
      weekDates={weekDates}
      timeSlots={timeSlots}
      dayNames={dayNames}
      onAddClass={() => setShowAddClassModal(true)}
      onDeleteClass={handleDeleteClass}
      onEditClass={handleEditClass}
      onChangeWeek={handleChangeWeek}
    />
  );

  const renderCalendar = () => (
    <CalendarView 
      calendarData={calendarData} 
      onResetPayment={handleResetPayment}
      onMonthChange={handleMonthChange}
      onPreviousMonth={handlePreviousMonth}
      onNextMonth={handleNextMonth}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      
      {/* 탭 네비게이션 */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, currentView === 'list' && styles.activeTab]}
          onPress={() => setCurrentView('list')}
        >
          <Text style={[styles.tabText, currentView === 'list' && styles.activeTabText]}>
            학생 목록
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, currentView === 'timetable' && styles.activeTab]}
          onPress={() => setCurrentView('timetable')}
        >
          <Text style={[styles.tabText, currentView === 'timetable' && styles.activeTabText]}>
            시간표
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, currentView === 'calendar' && styles.activeTab]}
          onPress={() => setCurrentView('calendar')}
        >
          <Text style={[styles.tabText, currentView === 'calendar' && styles.activeTabText]}>
            월간 달력
          </Text>
        </TouchableOpacity>
      </View>

      {/* 메인 콘텐츠 */}
      {currentView === 'list' && renderStudentList()}
      {currentView === 'timetable' && renderTimetable()}
      {currentView === 'calendar' && renderCalendar()}

      {/* 학생 추가 모달 */}
      <StudentModal
        visible={showAddModal}
        studentForm={studentForm}
        onFormChange={(field, value) => setStudentForm({...studentForm, [field]: value})}
        onSubmit={handleAddStudent}
        onCancel={() => setShowAddModal(false)}
      />

      {/* 수업 추가 모달 */}
      <ClassModal
        visible={showAddClassModal}
        classForm={classForm}
        students={students}
        onFormChange={(field, value) => {
          if (field === 'schedules') {
            setClassForm({...classForm, schedules: value});
          } else {
            setClassForm({...classForm, [field]: value});
          }
        }}
        onSubmit={handleAddClass}
        onCancel={() => setShowAddClassModal(false)}
        onShowDatePicker={showDatePicker}
        onShowTimePicker={showTimePicker}
      />

      {/* 수업 수정 모달 */}
      <ClassModal
        visible={showEditClassModal}
        classForm={classForm}
        students={students}
        onFormChange={(field, value) => {
          if (field === 'schedules') {
            setClassForm({...classForm, schedules: value});
          } else {
            setClassForm({...classForm, [field]: value});
          }
        }}
        onSubmit={handleUpdateClass}
        onCancel={() => {
          setShowEditClassModal(false);
          setEditingSchedule(null);
        }}
        onShowDatePicker={showDatePicker}
        onShowTimePicker={showTimePicker}
        isEditMode={true}
        onDelete={handleDeleteClassFromModal}
      />

      {/* 학생 정보 수정 모달 */}
      <EditStudentModal
        visible={showEditModal}
        student={editingStudent}
        onFormChange={handleEditFormChange}
        onSubmit={handleUpdateStudent}
        onCancel={() => {
          setShowEditModal(false);
          setEditingStudent(null);
        }}
        onDelete={() => {
          if (editingStudent) {
            handleDeleteStudent(editingStudent.id);
            setShowEditModal(false);
            setEditingStudent(null);
          }
        }}
        onToggleStatus={() => {
          if (editingStudent) {
            handleToggleStatus(editingStudent.id);
            setShowEditModal(false);
            setEditingStudent(null);
          }
        }}
      />

      {/* 날짜 선택 모달 */}
      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirmDate}
        onCancel={hideDatePicker}
      />

      {/* 시간 선택 모달 */}
      <DateTimePickerModal
        isVisible={isTimePickerVisible}
        mode="time"
        onConfirm={handleConfirmTime}
        onCancel={hideTimePicker}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingTop: 50,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#007bff',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#007bff',
    fontWeight: '600',
  },
});