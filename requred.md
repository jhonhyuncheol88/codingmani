1. 개요 (Overview)
본 문서는 React Native, Zustand, 그리고 MVC 패턴을 기반으로 한 1:1 AI 강의 수강생 관리 애플리케이션의 설계를 정의합니다. 이 애플리케이션은 강의자가 수강생 정보, 수업 일정, 원비를 효율적으로 관리하고, 월별 수입 현황을 직관적으로 파악하여 체계적인 강의 운영을 돕는 것을 목표로 합니다.

(v1.3 변경점) 해당 월에 입금된 총액과 예상되는 총수입을 계산하여 보여주는 '월별 수입 현황' 기능을 추가합니다.

주요 기술 스택:

프레임워크: React Native

상태 관리: Zustand

아키텍처: MVC (Model-View-Controller)

UI 라이브러리 (권장): react-native-calendars

2. 기능 명세 (Features)
애플리케이션은 다음과 같은 핵심 기능을 제공합니다.

학생 등록, 목록 조회, 상세 정보 조회, 정보 수정, 정보 삭제

수업 일정 관리 (캘린더, 회차 자동 계산)

원비 관리 (개별 원비 설정 및 확인)

(신규) 월별 수입 관리:

수입 현황 조회: 현재 달에 입금이 완료된 금액과 전체 학생의 원비를 합산한 총 예상 금액을 한눈에 비교하여 확인합니다.

월초 정산: 버튼 하나로 모든 학생의 '입금 여부' 상태를 '미납'으로 초기화하여 새 달의 수입 관리를 시작합니다.

3. 데이터 모델 (Model)
Student 모델

id (String): 고유 ID.

name (String): 이름.

age (Number): 나이.

contact (String): 연락처.

tuitionFee (Number): 원비 금액.

classDates (Array of Strings): 수업 날짜 목록.

isPaid (Boolean): 해당 월의 수업료 입금 여부. 이 상태는 매월 초에 초기화되어 관리됩니다.

cashReceipt (Boolean): 현금영수증 발행 여부.

purpose (String): 수강 목적.

currentLevel (String): 현재 수준.

(파생 데이터) sessionCount (Number): classDates.length로 계산.

4. 뷰 (View)
MainTabNavigator (메인 네비게이터)

탭 구성: 학생 목록, 캘린더

(업데이트) StudentListScreen (학생 목록 화면)

목적: 학생 목록을 보여주고, 월별 수입 현황을 요약하여 제공합니다.

구성 요소:

(신규) 월별 수입 현황 컴포넌트: 학생 목록 최상단에 위치합니다.

타이틀: 2025년 8월 총 수입과 같이 현재 연월을 표시.

금액 표시:

입금 완료: 500,000원 (모든 학생 중 isPaid: true인 학생들의 tuitionFee 합계)

총 예상: 1,200,000원 (모든 학생의 tuitionFee 합계)

월초 정산 버튼: 입금여부 초기화 버튼. 터치 시 모든 학생의 isPaid 상태를 false로 변경하는 기능 실행.

학생 리스트: 기존과 동일.

StudentDetailScreen (학생 상세 정보 화면)

(변경 없음)

StudentFormScreen (학생 등록/수정 화면)

(변경 없음)

CalendarScreen (수업 캘린더 화면)

(변경 없음)

5. 컨트롤러 및 상태 관리 (Controller & State Management)
(업데이트) studentStore (Zustand 스토어)

역할: 전역 상태 저장소.

상태 (State):

students (Array): Student 모델 객체들의 배열.

(업데이트) 액션 (Actions):

addStudent(student)

updateStudent(studentId, updatedInfo)

deleteStudent(studentId)

addClassDate(studentId, date)

(신규) resetAllPaymentStatus(): students 배열을 순회하며 모든 학생 객체의 isPaid 속성을 false로 설정합니다.

(업데이트) studentController

역할: 뷰와 스토어를 연결하는 로직 처리.

(신규) 주요 함수:

handleResetAllPayments():

StudentListScreen의 입금여부 초기화 버튼에 의해 호출됩니다.

"모든 학생의 입금 상태를 초기화하시겠습니까?"와 같은 확인 대화상자를 표시합니다.

사용자가 확인하면 studentStore의 resetAllPaymentStatus 액션을 호출합니다.

calculateMonthlyIncome():

studentStore에서 전체 students 상태를 가져옵니다.

totalExpected 변수를 0으로 초기화하고, 모든 학생의 tuitionFee를 더합니다.

totalPaid 변수를 0으로 초기화하고, isPaid가 true인 학생들의 tuitionFee만 더합니다.

{ paid: totalPaid, expected: totalExpected } 형태의 객체를 반환합니다. 이 함수는 StudentListScreen에서 호출하여 화면에 금액을 표시하는 데 사용됩니다.

6. 사용자 흐름 (User Flow)
월별 수입 현황 확인:

사용자가 앱을 실행하면 기본 화면인 StudentListScreen이 나타납니다.

화면 상단의 '월별 수입 현황' 컴포넌트를 통해 현재까지 입금된 총액과 이번 달의 총 예상 수입을 즉시 파악합니다.

학생에게 원비를 받고 isPaid 상태를 true로 변경하면, '월별 수입 현황'의 '입금 완료' 금액이 실시간으로 업데이트됩니다.

새로운 달의 수입 관리 시작 (월초 정산):

새로운 달이 시작되면 (예: 9월 1일), 사용자는 StudentListScreen 상단의 입금여부 초기화 버튼을 터치합니다.

확인 창에서 '예'를 선택합니다.

모든 학생의 isPaid 상태가 false로 변경되고, '월별 수입 현황'의 '입금 완료' 금액이 0원으로 초기화됩니다. 이제 새로운 달의 입금 여부를 관리할 수 있습니다.