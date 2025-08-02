import React, { useState } from 'react';
import { useStudentStore } from '../models/StudentStore';
import { StudentController } from '../controllers/StudentController';
import Button from './UI/Button';

const MonthlyIncomeStatus: React.FC = () => {
  const [isResetting, setIsResetting] = useState(false);
  const students = useStudentStore((state) => state.students);
  const resetAllPaymentStatus = useStudentStore((state) => state.resetAllPaymentStatus);

  const monthlyIncome = StudentController.calculateMonthlyIncome();
  const currentMonthYear = StudentController.getCurrentMonthYear();

  const handleResetPayments = async () => {
    setIsResetting(true);
    try {
      const confirmed = await StudentController.handleResetAllPayments();
      if (confirmed) {
        resetAllPaymentStatus();
      }
    } catch (error) {
      console.error('입금 상태 초기화 중 오류 발생:', error);
    } finally {
      setIsResetting(false);
    }
  };

  const completionRate = monthlyIncome.expected > 0 
    ? Math.round((monthlyIncome.paid / monthlyIncome.expected) * 100)
    : 0;

  return (
    <div className="income-status-card">
      <div className="income-header">
        <h2 className="income-title">{currentMonthYear} 총 수입</h2>
        <p className="income-subtitle">총 {students.length}명의 학생</p>
      </div>

      <div className="income-amounts">
        <div className="income-item">
          <div className="income-label">입금 완료</div>
          <div className="income-value income-paid">
            {StudentController.formatCurrency(monthlyIncome.paid)}
          </div>
        </div>
        <div className="income-item">
          <div className="income-label">총 예상</div>
          <div className="income-value income-expected">
            {StudentController.formatCurrency(monthlyIncome.expected)}
          </div>
        </div>
      </div>

      <div className="progress-section">
        <div className="progress-header">
          <span className="progress-label">수납률</span>
          <span className="progress-percentage">{completionRate}%</span>
        </div>
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      <div className="income-footer">
        <div className="payment-stats">
          <span className="stat-item paid">
            ✓ 입금완료: {students.filter(s => s.isPaid).length}명
          </span>
          <span className="stat-item unpaid">
            ⏳ 미납: {students.filter(s => !s.isPaid).length}명
          </span>
        </div>
        <button
          className="apple-button secondary small haptic-medium"
          onClick={handleResetPayments}
          disabled={isResetting || students.length === 0}
        >
          {isResetting ? '처리 중...' : '월초 정산'}
        </button>
      </div>
    </div>
  );
};

export default MonthlyIncomeStatus;