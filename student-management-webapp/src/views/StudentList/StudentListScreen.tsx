import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStudentStore } from '../../models/StudentStore';
import MonthlyIncomeStatus from '../../components/MonthlyIncomeStatus';
import StudentCard from '../../components/StudentCard';
import Button from '../../components/UI/Button';
import Input from '../../components/UI/Input';
import Select from '../../components/UI/Select';

const StudentListScreen: React.FC = () => {
  const students = useStudentStore((state) => state.students);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPaid, setFilterPaid] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  const sortOptions = [
    { value: 'name', label: '이름순' },
    { value: 'age', label: '나이순' },
    { value: 'tuitionFee', label: '원비순' },
    { value: 'sessionCount', label: '수업 회차순' },
  ];

  const filterOptions = [
    { value: 'all', label: '전체' },
    { value: 'paid', label: '입금 완료' },
    { value: 'unpaid', label: '미납' },
  ];

  const filteredAndSortedStudents = useMemo(() => {
    let filtered = students.filter((student) => {
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           student.contact.includes(searchTerm) ||
                           student.purpose.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterPaid === 'all' || 
                           (filterPaid === 'paid' && student.isPaid) ||
                           (filterPaid === 'unpaid' && !student.isPaid);
      
      return matchesSearch && matchesFilter;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'age':
          return a.age - b.age;
        case 'tuitionFee':
          return b.tuitionFee - a.tuitionFee;
        case 'sessionCount':
          return b.classSchedules.length - a.classSchedules.length;
        default:
          return 0;
      }
    });

    return filtered;
  }, [students, searchTerm, filterPaid, sortBy]);

  return (
    <div className="student-list-container">
      <MonthlyIncomeStatus />
      
      <div className="list-header">
        <h1 className="list-title">학생 목록</h1>
        <Link to="/student/new" className="add-student-link">
          <button className="apple-button primary haptic-medium">
            + 새 학생 등록
          </button>
        </Link>
      </div>

      {/* 검색 및 필터 */}
      <div className="search-filters">
        <input
          className="apple-input"
          placeholder="학생 이름, 연락처, 수강 목적으로 검색..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="filter-row">
          <select
            className="apple-input"
            value={filterPaid}
            onChange={(e) => setFilterPaid(e.target.value)}
          >
            {filterOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <select
            className="apple-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* 학생 목록 */}
      {filteredAndSortedStudents.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <div className="empty-title">
            {students.length === 0 
              ? '등록된 학생이 없습니다' 
              : '검색 조건에 맞는 학생이 없습니다'
            }
          </div>
          <div className="empty-subtitle">
            {students.length === 0 
              ? '첫 번째 학생을 등록해보세요' 
              : '다른 검색어를 시도해보세요'
            }
          </div>
          {students.length === 0 && (
            <Link to="/student/new">
              <button className="apple-button primary haptic-medium">
                첫 번째 학생 등록하기
              </button>
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="list-info">
            <div className="info-text">
              총 {students.length}명 중 {filteredAndSortedStudents.length}명 표시
            </div>
          </div>
          
          <div className="student-grid">
            {filteredAndSortedStudents.map((student) => (
              <StudentCard key={student.id} student={student} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default StudentListScreen;