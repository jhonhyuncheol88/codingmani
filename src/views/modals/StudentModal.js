import React from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Modal 
} from 'react-native';
import { formatCurrencyInput } from '../../utils/formatters.js';

export const StudentModal = ({ 
  visible, 
  studentForm, 
  onFormChange, 
  onSubmit, 
  onCancel 
}) => {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>새 학생 등록</Text>
          
          <TextInput
            style={styles.input}
            placeholder="이름 *"
            value={studentForm.name}
            onChangeText={(text) => onFormChange('name', text)}
          />
          <TextInput
            style={styles.input}
            placeholder="나이"
            value={studentForm.age}
            onChangeText={(text) => onFormChange('age', text)}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.input}
            placeholder="연락처"
            value={studentForm.contact}
            onChangeText={(text) => onFormChange('contact', text)}
          />
          <TextInput
            style={styles.input}
            placeholder="원비 *"
            value={studentForm.tuitionFee}
            onChangeText={(text) => {
              const formattedValue = formatCurrencyInput(text);
              onFormChange('tuitionFee', formattedValue);
            }}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.input}
            placeholder="수강 목적"
            value={studentForm.purpose}
            onChangeText={(text) => onFormChange('purpose', text)}
          />
          <TextInput
            style={styles.input}
            placeholder="현재 수준"
            value={studentForm.currentLevel}
            onChangeText={(text) => onFormChange('currentLevel', text)}
          />

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelButtonText}>취소</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitButton} onPress={onSubmit}>
              <Text style={styles.submitButtonText}>등록</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = {
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    width: '90%',
    maxWidth: 400,
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#6c757d',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#6c757d',
    fontWeight: '500',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#007bff',
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontWeight: '500',
  },
}; 