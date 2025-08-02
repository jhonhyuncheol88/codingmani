import React from 'react';
import { Link } from 'react-router-dom';
import { Student } from '../types/Student';
import { StudentController } from '../controllers/StudentController';
import { useStudentStore } from '../models/StudentStore';

interface StudentCardProps {
  student: Student;
}

const StudentCard: React.FC<StudentCardProps> = ({ student }) => {
  const updatePaymentStatus = useStudentStore((state) => state.updatePaymentStatus);

  const handlePaymentToggle = () => {
    updatePaymentStatus(student.id, !student.isPaid);
  };

  return (
    <div className="student-card">
      <div className="student-header">
        <div className="student-info">
          <h3 className="student-name">{student.name}</h3>
          <p className="student-details">
            {student.age}세 • {student.currentLevel}
          </p>
          <p className="student-contact">{student.contact}</p>
        </div>
        <div className={`payment-status ${student.isPaid ? 'paid' : 'unpaid'}`}>
          {student.isPaid ? '✓ 입금완료' : '⏳ 미납'}
        </div>
      </div>

      <div className="student-stats">
        <div className="stat-item">
          <div className="stat-label">원비</div>
          <div className="stat-value">
            {StudentController.formatCurrency(student.tuitionFee)}
          </div>
        </div>
        <div className="stat-item">
          <div className="stat-label">수업 회차</div>
          <div className="stat-value">{student.classSchedules.length}회</div>
        </div>
      </div>

      <div className="student-purpose">
        <div className="purpose-label">수강 목적</div>
        <div className="purpose-text">{student.purpose}</div>
      </div>

      <div className="student-actions">
        <Link to={`/student/${student.id}`} className="action-link">
          <button className="action-button secondary haptic-light">상세보기</button>
        </Link>
        <button
          className={`action-button ${student.isPaid ? 'danger' : 'success'} haptic-medium`}
          onClick={handlePaymentToggle}
        >
          {student.isPaid ? '미납으로 변경' : '입금 완료'}
        </button>
      </div>
    </div>
  );
};

export default StudentCard;