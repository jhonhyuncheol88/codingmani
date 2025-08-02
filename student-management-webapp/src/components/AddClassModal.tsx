import React, { useState } from 'react';
import { useStudentStore } from '../models/StudentStore';
import { ClassSchedule } from '../types/Student';
import Button from './UI/Button';
import Input from './UI/Input';
import Select from './UI/Select';

interface AddClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate?: string;
  selectedTime?: string;
  onAddClass?: (studentId: string, date: string, time: string, duration: number) => void;
}

const AddClassModal: React.FC<AddClassModalProps> = ({
  isOpen,
  onClose,
  selectedDate = '',
  selectedTime = '',
  onAddClass,
}) => {
  const students = useStudentStore((state) => state.students);
  const addClassSchedule = useStudentStore((state) => state.addClassSchedule);

  const [formData, setFormData] = useState({
    studentId: '',
    date: selectedDate,
    time: selectedTime,
    duration: 60,
  });

  const [errors, setErrors] = useState<string[]>([]);

  const studentOptions = [
    { value: '', label: '학생을 선택하세요' },
    ...students.map(student => ({
      value: student.id,
      label: student.name
    }))
  ];

  const timeOptions = [];
  for (let hour = 9; hour <= 21; hour++) {
    timeOptions.push({
      value: `${hour.toString().padStart(2, '0')}:00`,
      label: `${hour}:00`
    });
    if (hour < 21) {
      timeOptions.push({
        value: `${hour.toString().padStart(2, '0')}:30`,
        label: `${hour}:30`
      });
    }
  }

  const durationOptions = [
    { value: '30', label: '30분' },
    { value: '60', label: '1시간' },
    { value: '90', label: '1시간 30분' },
    { value: '120', label: '2시간' },
  ];

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const validateForm = () => {
    const newErrors: string[] = [];

    if (!formData.studentId) {
      newErrors.push('학생을 선택해주세요.');
    }

    if (!formData.date) {
      newErrors.push('날짜를 선택해주세요.');
    }

    if (!formData.time) {
      newErrors.push('시간을 선택해주세요.');
    }

    // 중복 수업 체크
    if (formData.studentId && formData.date && formData.time) {
      const student = students.find(s => s.id === formData.studentId);
      const hasConflict = student?.classSchedules.some(schedule => 
        schedule.date === formData.date && schedule.time === formData.time
      );

      if (hasConflict) {
        newErrors.push('해당 시간에 이미 수업이 있습니다.');
      }
    }

    return newErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    // onAddClass 콜백이 있으면 사용, 없으면 직접 store 호출
    if (onAddClass) {
      onAddClass(formData.studentId, formData.date, formData.time, formData.duration);
    } else {
      const scheduleData: Omit<ClassSchedule, 'id'> = {
        date: formData.date,
        time: formData.time,
        duration: formData.duration,
      };
      addClassSchedule(formData.studentId, scheduleData);
    }
    
    // 폼 초기화
    setFormData({
      studentId: '',
      date: '',
      time: '',
      duration: 60,
    });
    
    onClose();
  };

  const handleClose = () => {
    setFormData({
      studentId: '',
      date: selectedDate,
      time: selectedTime,
      duration: 60,
    });
    setErrors([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2 className="modal-title">수업 추가</h2>
          <button
            onClick={handleClose}
            className="modal-close-button"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {errors.length > 0 && (
            <div className="modal-error-message">
              <div className="error-icon">⚠️</div>
              <div className="error-content">
                <div className="error-title">입력 오류</div>
                <ul className="error-list">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="modal-form-field">
            <label className="field-label">학생 *</label>
            <select
              className="apple-input"
              value={formData.studentId}
              onChange={(e) => handleInputChange('studentId', e.target.value)}
            >
              {studentOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-form-field">
            <label className="field-label">날짜 *</label>
            <input
              className="apple-input"
              type="date"
              value={formData.date}
              onChange={(e) => handleInputChange('date', e.target.value)}
            />
          </div>

          <div className="modal-form-field">
            <label className="field-label">시간 *</label>
            <select
              className="apple-input"
              value={formData.time}
              onChange={(e) => handleInputChange('time', e.target.value)}
            >
              {timeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-form-field">
            <label className="field-label">수업 시간</label>
            <select
              className="apple-input"
              value={formData.duration.toString()}
              onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
            >
              {durationOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="apple-button secondary haptic-light"
              onClick={handleClose}
            >
              취소
            </button>
            <button
              type="submit"
              className="apple-button primary haptic-medium"
            >
              추가
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddClassModal;