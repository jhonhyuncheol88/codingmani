import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStudentStore } from '../../models/StudentStore';
import { StudentController } from '../../controllers/StudentController';
import { StudentFormData } from '../../types/Student';
import Card from '../../components/UI/Card';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';

const StudentFormScreen: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = id !== undefined && id !== 'new';
  
  const students = useStudentStore((state) => state.students);
  const addStudent = useStudentStore((state) => state.addStudent);
  const updateStudent = useStudentStore((state) => state.updateStudent);
  
  const [formData, setFormData] = useState<StudentFormData>({
    name: '',
    age: 0,
    contact: '',
    tuitionFee: 0,
    cashReceipt: false,
    purpose: '',
    currentLevel: '',
  });
  
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) {
      const student = students.find((s) => s.id === id);
      if (student) {
        setFormData({
          name: student.name,
          age: student.age,
          contact: student.contact,
          tuitionFee: student.tuitionFee,
          cashReceipt: student.cashReceipt,
          purpose: student.purpose,
          currentLevel: student.currentLevel,
        });
      } else {
        navigate('/');
      }
    }
  }, [id, isEdit, students, navigate]);

  const handleInputChange = (field: keyof StudentFormData, value: string | number | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    
    // 에러 메시지 초기화
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const validation = StudentController.validateStudentData(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      setIsSubmitting(false);
      return;
    }
    
    try {
      if (isEdit && id) {
        updateStudent(id, formData);
      } else {
        addStudent(formData);
      }
      
      navigate('/');
    } catch (error) {
      console.error('학생 정보 저장 중 오류 발생:', error);
      setErrors(['학생 정보 저장 중 오류가 발생했습니다.']);
    } finally {
      setIsSubmitting(false);
    }
  };

  const levelOptions = [
    { value: '', label: '수준 선택' },
    { value: '초급', label: '초급' },
    { value: '중급', label: '중급' },
    { value: '고급', label: '고급' },
    { value: '전문가', label: '전문가' },
  ];

  return (
    <div className="student-form-screen">
      <div className="form-header">
        <button
          className="apple-button secondary haptic-light back-button"
          onClick={() => navigate(-1)}
        >
          ← 뒤로가기
        </button>
        <h1 className="form-title">
          {isEdit ? '학생 정보 수정' : '새 학생 등록'}
        </h1>
      </div>

      <div className="student-form-container">
        <form onSubmit={handleSubmit} className="student-form">
          {errors.length > 0 && (
            <div className="error-message">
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

          <div className="form-table">
            <div className="form-section">
              <h3 className="section-title">기본 정보</h3>
              <div className="form-row">
                <div className="form-field">
                  <label className="field-label">이름 *</label>
                  <input
                    className="apple-input"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="학생 이름을 입력하세요"
                  />
                </div>
                <div className="form-field">
                  <label className="field-label">나이 *</label>
                  <input
                    className="apple-input"
                    type="number"
                    value={formData.age || ''}
                    onChange={(e) => handleInputChange('age', parseInt(e.target.value) || 0)}
                    placeholder="나이"
                    min="1"
                    max="150"
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-field full-width">
                  <label className="field-label">연락처 *</label>
                  <input
                    className="apple-input"
                    type="text"
                    value={formData.contact}
                    onChange={(e) => handleInputChange('contact', e.target.value)}
                    placeholder="전화번호를 입력하세요"
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3 className="section-title">수강 정보</h3>
              <div className="form-row">
                <div className="form-field">
                  <label className="field-label">원비 (원) *</label>
                  <input
                    className="apple-input"
                    type="number"
                    value={formData.tuitionFee || ''}
                    onChange={(e) => handleInputChange('tuitionFee', parseInt(e.target.value) || 0)}
                    placeholder="원비를 입력하세요"
                    min="0"
                  />
                </div>
                <div className="form-field">
                  <label className="field-label">현재 수준 *</label>
                  <select
                    className="apple-input"
                    value={formData.currentLevel}
                    onChange={(e) => handleInputChange('currentLevel', e.target.value)}
                  >
                    {levelOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-field full-width">
                  <label className="field-label">수강 목적 *</label>
                  <textarea
                    className="apple-input purpose-textarea"
                    value={formData.purpose}
                    onChange={(e) => handleInputChange('purpose', e.target.value)}
                    placeholder="수강 목적을 입력하세요"
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3 className="section-title">기타 옵션</h3>
              <div className="form-row">
                <div className="form-field full-width">
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      className="checkbox-input"
                      checked={formData.cashReceipt}
                      onChange={(e) => handleInputChange('cashReceipt', e.target.checked)}
                    />
                    <span className="checkbox-label">현금영수증 발행</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="apple-button secondary haptic-light"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              취소
            </button>
            <button
              type="submit"
              className="apple-button primary haptic-medium submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting 
                ? '저장 중...' 
                : isEdit 
                  ? '수정 완료' 
                  : '등록 완료'
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentFormScreen;