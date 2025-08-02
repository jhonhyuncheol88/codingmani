import React, { useState } from 'react';
import { MemoryRouter, Routes, Route, useNavigate, useParams, Link } from 'react-router-dom';

// NOTE: 실제 프로젝트에서는 이 컴포넌트들을 별도 파일에서 임포트해야 합니다.
// --- Mock Data & Components for Standalone Demo ---
const useStudentStore = (selector: (state: any) => any) => {
  const mockState = {
    students: [
      {
        id: '1',
        name: '전현철',
        age: 20,
        contact: '010-9406-4315',
        tuitionFee: 130000,
        isPaid: false,
        cashReceipt: false,
        purpose: 'AI 전문가가 되고 싶습니다.',
        currentLevel: '초급',
        classSchedules: [
          { id: 'c1', date: '2025-08-11', time: '11:00', duration: 120 },
          { id: 'c2', date: '2025-08-04', time: '14:00', duration: 90 },
          { id: 'c3', date: '2025-08-18', time: '11:00', duration: 120 },
        ],
      },
    ],
    deleteStudent: (id: string) => console.log(`Deleting student ${id}`),
    updatePaymentStatus: (id: string, status: boolean) => console.log(`Updating payment for ${id} to ${status}`),
    removeClassSchedule: (studentId: string, scheduleId: string) => console.log(`Removing schedule ${scheduleId} from student ${studentId}`),
  };
  return selector(mockState);
};

const StudentController = {
  formatCurrency: (amount: number) => {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(amount);
  }
};

const Card = ({ title, children, className = '' }: { title: string, children: React.ReactNode, className?: string }) => (
  <div className={`bg-white shadow-md rounded-xl overflow-hidden ${className}`}>
    <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

const Button = ({ children, onClick, variant = 'primary', size = 'md', disabled = false, className = '' }: { children: React.ReactNode, onClick: () => void, variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success', size?: 'sm' | 'md', disabled?: boolean, className?: string }) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200';
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
  };
  const variantStyles = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400',
    outline: 'bg-transparent border border-gray-300 text-gray-700 hover:bg-gray-100 focus:ring-indigo-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500',
  };
  const disabledStyles = 'disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${disabledStyles} ${className}`}
    >
      {children}
    </button>
  );
};

const AddClassModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">수업 추가</h2>
        <p>수업 추가 모달 내용입니다.</p>
        <div className="text-right mt-6">
          <Button onClick={onClose} variant="secondary">닫기</Button>
        </div>
      </div>
    </div>
  );
};
// --- End of Mock Data ---


const StudentDetailScreen = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Router 컨텍스트가 있으므로 더 이상 fallback이 필요 없습니다.

  const students = useStudentStore((state) => state.students);
  const deleteStudent = useStudentStore((state) => state.deleteStudent);
  const updatePaymentStatus = useStudentStore((state) => state.updatePaymentStatus);
  const removeClassSchedule = useStudentStore((state) => state.removeClassSchedule);

  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const student = students.find((s: any) => s.id === id);

  if (!student) {
    return (
      <div className="text-center py-12 bg-gray-50 min-h-screen">
        <div className="text-gray-500 mb-4 text-xl">학생을 찾을 수 없습니다.</div>
        <Button onClick={() => navigate('/')}>목록으로 돌아가기</Button>
      </div>
    );
  }

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `${student.name} 학생의 정보를 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`
    );

    if (confirmed) {
      setIsDeleting(true);
      try {
        deleteStudent(student.id);
        navigate('/');
      } catch (error) {
        console.error('학생 삭제 중 오류 발생:', error);
        setIsDeleting(false);
      }
    }
  };

  const handlePaymentToggle = () => {
    updatePaymentStatus(student.id, !student.isPaid);
  };

  const handleRemoveSchedule = (scheduleId: string) => {
    const schedule = student.classSchedules.find((s: any) => s.id === scheduleId);
    if (!schedule) return;

    const confirmed = window.confirm(
      `${formatDateTime(schedule.date, schedule.time)} 수업을 삭제하시겠습니까?`
    );
    if (confirmed) {
      removeClassSchedule(student.id, scheduleId);
    }
  };

  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(date);
    const dateStr = dateObj.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    });

    const [hour, minute] = time.split(':');
    const hourNum = parseInt(hour, 10);
    const ampm = hourNum >= 12 ? '오후' : '오전';
    const displayHour = hourNum % 12 === 0 ? 12 : hourNum % 12;
    const timeStr = `${ampm} ${displayHour}:${minute}`;

    return `${dateStr} ${timeStr}`;
  };

  const sortedSchedules = [...student.classSchedules].sort((a, b) => {
    const dateTimeA = new Date(`${a.date}T${a.time}`);
    const dateTimeB = new Date(`${b.date}T${b.time}`);
    return dateTimeB.getTime() - dateTimeA.getTime(); // 최신순
  });

  const InfoItem = ({ label, value }: { label: string, value: string }) => (
    <div>
      <div className="text-sm text-gray-500">{label}</div>
      <div className="text-base font-semibold text-gray-800">{value}</div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            목록으로 돌아가기
          </Button>
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <h1 className="text-3xl font-bold text-gray-900">{student.name} 학생 정보</h1>
            <div className="flex gap-2">
              <Link to={`/student/${student.id}/edit`}>
                <Button variant="outline" onClick={() => navigate(`/student/${student.id}/edit`)}>정보 수정</Button>
              </Link>
              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? '삭제 중...' : '학생 삭제'}
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 왼쪽 컬럼 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 기본 정보 */}
            <Card title="기본 정보">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                <InfoItem label="이름" value={student.name} />
                <InfoItem label="나이" value={`${student.age}세`} />
                <InfoItem label="연락처" value={student.contact} />
                <InfoItem label="현재 수준" value={student.currentLevel} />
                <InfoItem label="현금영수증" value={student.cashReceipt ? '발행' : '미발행'} />
                <InfoItem label="수강 목적" value={student.purpose} />
              </div>
            </Card>

            {/* 수업 일정 */}
            <Card title="수업 일정">
              <div className="mb-4 flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  총 <span className="font-bold text-blue-600">{student.classSchedules.length}회</span> 수업 등록
                </div>
                <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
                  + 수업 추가
                </Button>
              </div>

              {student.classSchedules.length === 0 ? (
                <div className="text-center py-10 text-gray-500 bg-gray-50 rounded-lg">
                  <p>등록된 수업이 없습니다.</p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {sortedSchedules.map((schedule, index) => {
                    const isUpcoming = new Date(`${schedule.date}T${schedule.time}`) > new Date();
                    return (
                      <li
                        key={schedule.id}
                        className={`flex items-center p-3 rounded-lg border ${
                          isUpcoming ? 'bg-blue-50 border-blue-200' : 'bg-gray-100 border-gray-200'
                        }`}
                      >
                        <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm" style={{backgroundColor: isUpcoming ? '#3B82F6' : '#9CA3AF'}}>
                          {sortedSchedules.length - index}
                        </div>
                        <div className="flex-1 ml-4">
                          <p className="font-semibold text-gray-800">{formatDateTime(schedule.date, schedule.time)}</p>
                          <p className="text-sm text-gray-600">
                            {schedule.duration}분 수업
                            {isUpcoming && (
                              <span className="ml-2 px-2 py-0.5 text-xs font-semibold text-blue-800 bg-blue-200 rounded-full">예정</span>
                            )}
                          </p>
                        </div>
                        <Button variant="danger" size="sm" onClick={() => handleRemoveSchedule(schedule.id)}>
                          삭제
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          </div>

          {/* 오른쪽 컬럼 */}
          <div className="lg:col-span-1">
            <Card title="원비 정보">
              <div className="space-y-6">
                <div>
                  <div className="text-sm text-gray-500 mb-1">월 원비</div>
                  <div className="text-3xl font-bold text-blue-600">
                    {StudentController.formatCurrency(student.tuitionFee)}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">입금 상태</div>
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${student.isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {student.isPaid ? '입금완료' : '미납'}
                    </span>
                  </div>
                  <Button
                    variant={student.isPaid ? 'secondary' : 'success'}
                    onClick={handlePaymentToggle}
                    className="w-full"
                  >
                    {student.isPaid ? '미납으로 변경' : '입금 완료로 변경'}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <AddClassModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
        />
      </div>
    </div>
  );
};

// NOTE: 실제 앱에서는 App.js 또는 라우팅을 관리하는 최상위 파일에 이 로직이 위치해야 합니다.
// 이 코드는 단일 파일 내에서 데모가 가능하도록 App 컴포넌트를 포함합니다.
const App = () => {
  return (
    <MemoryRouter initialEntries={['/student/1']}>
      <Routes>
        {/* 다른 라우트들을 여기에 추가할 수 있습니다. 예: <Route path="/" element={<StudentListScreen />} /> */}
        <Route path="/student/:id" element={<StudentDetailScreen />} />
      </Routes>
    </MemoryRouter>
  );
};

export default App;
