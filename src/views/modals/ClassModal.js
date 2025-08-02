import React from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert
} from 'react-native';

export const ClassModal = ({ 
  visible, 
  classForm, 
  students,
  onFormChange, 
  onSubmit, 
  onCancel,
  onShowDatePicker,
  onShowTimePicker,
  isEditMode = false,
  onDelete
}) => {
  const [isStudentDropdownOpen, setIsStudentDropdownOpen] = React.useState(false);

  // 스케줄 추가
  const addSchedule = () => {
    if (classForm.schedules.length < 4) {
      const newSchedules = [...classForm.schedules, { date: '', time: '', duration: 60 }];
      onFormChange('schedules', newSchedules);
    }
  };

  // 스케줄 제거
  const removeSchedule = (index) => {
    if (classForm.schedules.length > 1) {
      const newSchedules = classForm.schedules.filter((_, i) => i !== index);
      onFormChange('schedules', newSchedules);
    }
  };

  // 스케줄 업데이트
  const updateSchedule = (index, field, value) => {
    const newSchedules = [...classForm.schedules];
    newSchedules[index] = { ...newSchedules[index], [field]: value };
    console.log('스케줄 업데이트:', { index, field, value, newSchedules });
    onFormChange('schedules', newSchedules);
  };

  // 날짜 선택기 표시
  const showDatePicker = (index) => {
    onFormChange('currentScheduleIndex', index);
    onShowDatePicker();
  };

  // 시간 선택기 표시
  const showTimePicker = (index) => {
    onFormChange('currentScheduleIndex', index);
    onShowTimePicker();
  };

  const handleSubmit = () => {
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

    console.log('ClassModal - 제출할 스케줄 데이터:', classForm.schedules);
    console.log('ClassModal - 선택된 학생 ID:', classForm.studentId);

    onSubmit();
  };

  // 모달이 열릴 때 스케줄 초기화
  React.useEffect(() => {
    if (visible) {
      onFormChange('schedules', [{ date: '', time: '', duration: 60 }]);
      onFormChange('currentScheduleIndex', 0);
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{isEditMode ? '수업 수정' : '수업 추가'}</Text>
          
          <ScrollView style={styles.formContainer}>
            {/* 학생 선택 */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>학생 선택</Text>
              <TouchableOpacity
                style={[styles.dropdownButton, isEditMode && styles.disabledDropdownButton]}
                onPress={() => !isEditMode && setIsStudentDropdownOpen(!isStudentDropdownOpen)}
                disabled={isEditMode}
              >
                <Text style={classForm.studentId ? styles.dropdownText : styles.placeholderText}>
                  {classForm.studentId 
                    ? students.find(s => s.id === classForm.studentId)?.name || '학생을 선택하세요'
                    : '학생을 선택하세요'
                  }
                </Text>
                {!isEditMode && (
                  <Text style={styles.dropdownArrow}>
                    {isStudentDropdownOpen ? '▲' : '▼'}
                  </Text>
                )}
              </TouchableOpacity>
              
              {isStudentDropdownOpen && (
                <View style={styles.dropdownList}>
                  <ScrollView 
                    style={styles.dropdownScrollView}
                    nestedScrollEnabled={true}
                    showsVerticalScrollIndicator={false}
                  >
                    {students.map((student) => (
                      <TouchableOpacity
                        key={student.id}
                        style={[
                          styles.dropdownItem,
                          classForm.studentId === student.id && styles.selectedDropdownItem
                        ]}
                        onPress={() => {
                          onFormChange('studentId', student.id);
                          setIsStudentDropdownOpen(false);
                        }}
                      >
                        <Text style={[
                          styles.dropdownItemText,
                          classForm.studentId === student.id && styles.selectedDropdownItemText
                        ]}>
                          {student.name}
                        </Text>
                        <Text style={[
                          styles.dropdownItemInfo,
                          classForm.studentId === student.id && styles.selectedDropdownItemText
                        ]}>
                          {student.age}세 • {student.tuitionFee}원
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* 스케줄 입력 */}
            <View style={styles.formGroup}>
              <View style={styles.scheduleHeader}>
                <Text style={styles.label}>스케줄 ({classForm.schedules.length}/4)</Text>
                {!isEditMode && classForm.schedules.length < 4 && (
                  <TouchableOpacity style={styles.addScheduleButton} onPress={addSchedule}>
                    <Text style={styles.addScheduleButtonText}>+ 추가</Text>
                  </TouchableOpacity>
                )}
              </View>

              {classForm.schedules.map((schedule, index) => (
                <View key={index} style={styles.scheduleItem}>
                  <View style={styles.scheduleHeader}>
                    <Text style={styles.scheduleNumber}>{index + 1}번 스케줄</Text>
                    {!isEditMode && classForm.schedules.length > 1 && (
                      <TouchableOpacity 
                        style={styles.removeScheduleButton} 
                        onPress={() => removeSchedule(index)}
                      >
                        <Text style={styles.removeScheduleButtonText}>삭제</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* 날짜 선택 */}
                  <View style={styles.scheduleField}>
                    <Text style={styles.scheduleLabel}>날짜</Text>
                    <TouchableOpacity
                      style={styles.input}
                      onPress={() => showDatePicker(index)}
                    >
                      <Text style={schedule.date ? styles.inputText : styles.placeholderText}>
                        {schedule.date || '날짜를 선택하세요'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* 시간 선택 */}
                  <View style={styles.scheduleField}>
                    <Text style={styles.scheduleLabel}>시간</Text>
                    <TouchableOpacity
                      style={styles.input}
                      onPress={() => showTimePicker(index)}
                    >
                      <Text style={schedule.time ? styles.inputText : styles.placeholderText}>
                        {schedule.time || '시간을 선택하세요'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* 수업 시간 */}
                  <View style={styles.scheduleField}>
                    <Text style={styles.scheduleLabel}>수업 시간</Text>
                    <View style={styles.durationContainer}>
                      <TouchableOpacity
                        style={[
                          styles.durationButton,
                          schedule.duration === 60 && styles.selectedDuration
                        ]}
                        onPress={() => updateSchedule(index, 'duration', 60)}
                      >
                        <Text style={[
                          styles.durationText,
                          schedule.duration === 60 && styles.selectedDurationText
                        ]}>
                          1시간
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.durationButton,
                          schedule.duration === 120 && styles.selectedDuration
                        ]}
                        onPress={() => updateSchedule(index, 'duration', 120)}
                      >
                        <Text style={[
                          styles.durationText,
                          schedule.duration === 120 && styles.selectedDurationText
                        ]}>
                          2시간
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* 버튼들 */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelButtonText}>취소</Text>
            </TouchableOpacity>
            {isEditMode && onDelete && (
              <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
                <Text style={styles.deleteButtonText}>삭제</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>{isEditMode ? '수정' : '추가'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  formContainer: {
    maxHeight: 400,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  disabledDropdownButton: {
    opacity: 0.7,
    backgroundColor: '#e0e0e0',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#666',
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    maxHeight: 200,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  dropdownScrollView: {
    maxHeight: 200,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedDropdownItem: {
    backgroundColor: '#007bff',
  },
  dropdownItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedDropdownItemText: {
    color: 'white',
  },
  dropdownItemInfo: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 8,
  },
  cancelButtonText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
  submitButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#007bff',
    marginLeft: 8,
  },
  submitButtonText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'white',
    fontWeight: '500',
  },
  durationContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  durationButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  selectedDuration: {
    backgroundColor: '#007bff',
    borderColor: '#007bff',
  },
  durationText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  selectedDurationText: {
    color: 'white',
  },
  scheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  scheduleNumber: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  addScheduleButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#007bff',
    borderRadius: 8,
  },
  addScheduleButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  removeScheduleButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#dc3545',
    borderRadius: 8,
  },
  removeScheduleButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  scheduleItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#eee',
  },
  scheduleField: {
    marginBottom: 12,
  },
  scheduleLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    marginBottom: 8,
  },
  deleteButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#dc3545',
    marginLeft: 8,
  },
  deleteButtonText: {
    textAlign: 'center',
    fontSize: 16,
    color: 'white',
    fontWeight: '500',
  },
  dropdownMoreItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'center',
  },
  dropdownMoreText: {
    fontSize: 14,
    color: '#007bff',
  },
}); 