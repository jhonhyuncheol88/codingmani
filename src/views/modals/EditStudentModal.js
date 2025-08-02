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

export const EditStudentModal = ({ 
  visible, 
  student,
  onFormChange, 
  onSubmit, 
  onCancel,
  onDelete,
  onToggleStatus
}) => {
  const handleSubmit = () => {
    if (!student.name || !student.tuitionFee) {
      Alert.alert('오류', '이름과 원비를 모두 입력해주세요.');
      return;
    }
    onSubmit();
  };

  if (!student) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>학생 정보 수정</Text>
          
          <ScrollView style={styles.formContainer}>
            {/* 이름 */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>이름 *</Text>
              <TextInput
                style={styles.input}
                value={student.name}
                onChangeText={(value) => onFormChange('name', value)}
                placeholder="학생 이름"
              />
            </View>

            {/* 나이 */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>나이</Text>
              <TextInput
                style={styles.input}
                value={student.age.toString()}
                onChangeText={(value) => onFormChange('age', value)}
                keyboardType="numeric"
                placeholder="나이"
              />
            </View>

            {/* 연락처 */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>연락처</Text>
              <TextInput
                style={styles.input}
                value={student.contact}
                onChangeText={(value) => onFormChange('contact', value)}
                placeholder="연락처"
              />
            </View>

            {/* 원비 */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>원비 *</Text>
              <TextInput
                style={styles.input}
                value={student.tuitionFee.toString()}
                onChangeText={(value) => onFormChange('tuitionFee', value)}
                keyboardType="numeric"
                placeholder="원비"
              />
            </View>

            {/* 목적 */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>수업 목적</Text>
              <TextInput
                style={styles.input}
                value={student.purpose}
                onChangeText={(value) => onFormChange('purpose', value)}
                placeholder="수업 목적"
              />
            </View>

            {/* 현재 수준 */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>현재 수준</Text>
              <TextInput
                style={styles.input}
                value={student.currentLevel}
                onChangeText={(value) => onFormChange('currentLevel', value)}
                placeholder="현재 수준"
              />
            </View>
          </ScrollView>

          {/* 액션 버튼들 */}
          <View style={styles.actionButtonContainer}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#dc3545' }]} 
              onPress={onDelete}
            >
              <Text style={styles.actionButtonText}>삭제</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: student.status === 'active' ? '#ffc107' : '#28a745' }]} 
              onPress={onToggleStatus}
            >
              <Text style={styles.actionButtonText}>
                {student.status === 'active' ? '수업 그만둠' : '수업 재개'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* 수정 버튼들 */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelButtonText}>취소</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitButtonText}>수정</Text>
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
  actionButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  actionButtonText: {
    textAlign: 'center',
    fontSize: 14,
    color: 'white',
    fontWeight: '500',
  },
}); 