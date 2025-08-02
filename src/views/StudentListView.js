import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  ScrollView 
} from 'react-native';
import { formatCurrency } from '../utils/formatters.js';

export const StudentListView = ({ 
  students, 
  onAddStudent, 
  onTogglePayment, 
  onToggleStatus,
  onDeleteStudent,
  onEditStudent,
  onStartNewCycle
}) => {
  // 학생 목록 정렬: 수업 중인 사람이 먼저, 수업 그만둔 사람이 나중에
  const sortedStudents = React.useMemo(() => {
    return [...students].sort((a, b) => {
      // 먼저 상태로 정렬 (active가 먼저)
      if (a.status !== b.status) {
        return a.status === 'active' ? -1 : 1;
      }
      // 같은 상태 내에서는 이름으로 정렬
      return a.name.localeCompare(b.name);
    });
  }, [students]);
  const ListHeaderComponent = () => (
    <>
      {/* 학생 목록 헤더 */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>학생 목록 ({students.length}명)</Text>
          <Text style={styles.statusInfo}>
            수업 중: {students.filter(s => s.status === 'active').length}명 / 
            수업 그만둠: {students.filter(s => s.status === 'inactive').length}명
          </Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={onAddStudent}>
          <Text style={styles.addButtonText}>+ 학생 추가</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderStudentItem = ({ item }) => (
    <TouchableOpacity 
      style={[styles.studentCard, item.status === 'inactive' && styles.inactiveStudentCard]}
      onPress={() => onEditStudent(item)}
    >
      <View style={styles.studentHeader}>
        <View style={styles.studentInfoHeader}>
          <Text style={[styles.studentName, item.status === 'inactive' && styles.inactiveStudentName]}>
            {item.name}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: item.status === 'active' ? '#28a745' : '#6c757d' }]}>
            <Text style={styles.statusBadgeText}>
              {item.status === 'active' ? '수업 중' : '수업 그만둠'}
            </Text>
          </View>
        </View>
        <View style={[styles.paymentStatus, { backgroundColor: item.isCyclePaid(item.getCurrentPaymentCycle()) ? '#d4edda' : '#f8d7da' }]}>
          <Text style={[styles.paymentStatusText, { color: item.isCyclePaid(item.getCurrentPaymentCycle()) ? '#155724' : '#721c24' }]}>
            {item.isCyclePaid(item.getCurrentPaymentCycle()) ? '✓ 입금완료' : item.shouldPayNow() ? '💳 입금 필요' : '⏳ 미납'}
          </Text>
        </View>
      </View>
      <Text style={styles.studentInfo}>
        {item.age}세 • {item.currentLevel} • {item.contact}
      </Text>
      <Text style={styles.studentInfo}>
        원비: {item.getFormattedTuitionFee()}원 • 수업: {item.getTotalClasses()}회
      </Text>
      <Text style={styles.paymentInfo}>
        {item.shouldPayNow() ? '💳 입금 필요' : `다음 입금까지 ${item.getClassesUntilNextPayment()}회 남음`}
      </Text>
      <Text style={styles.paymentCycleInfo}>
        {item.getTotalClasses() > 0 ? 
          `${item.getCurrentPaymentCycle()}번째 원비 주기 (${item.getCurrentCycleClasses()}/4회) - ${item.isCyclePaid(item.getCurrentPaymentCycle()) ? '✓ 입금완료' : '⏳ 미납'}` : 
          '아직 수업 없음'
        }
      </Text>
      {item.canStartNewCycle() && (
        <Text style={styles.newCycleInfo}>
          🔄 새로운 회차 시작 가능
        </Text>
      )}
      {!item.canAddNewSchedule() && item.getTotalClasses() > 0 && (
        <Text style={styles.warningInfo}>
          ⚠️ 새로운 회차를 시작한 후에 스케줄 추가 가능
        </Text>
      )}
      <Text style={styles.studentPurpose}>{item.purpose}</Text>
      
      <View style={styles.studentActions}>
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: item.isCyclePaid(item.getCurrentPaymentCycle()) ? '#6c757d' : '#28a745' }]}
          onPress={() => onTogglePayment(item.id)}
        >
          <Text style={styles.actionButtonText}>
            {item.isCyclePaid(item.getCurrentPaymentCycle()) ? '미납으로 변경' : '입금 완료'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.actionButton, 
            { 
              backgroundColor: item.canStartNewCycle() ? '#ffc107' : '#e0e0e0'
            }
          ]}
          onPress={() => onStartNewCycle(item.id)}
          disabled={!item.canStartNewCycle()}
        >
          <Text style={[
            styles.actionButtonText,
            { color: item.canStartNewCycle() ? 'white' : '#999' }
          ]}>
            새로운 회차 시작
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <FlatList
      style={styles.container}
      data={sortedStudents}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={ListHeaderComponent}
      renderItem={renderStudentItem}
    />
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  incomeCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  incomeTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  incomeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  incomeItem: {
    alignItems: 'center',
  },
  incomeLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  incomePaid: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#28a745',
  },
  incomeExpected: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007bff',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#28a745',
  },
  resetButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'center',
  },
  resetButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerInfo: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  statusInfo: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#007bff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '500',
  },
  studentCard: {
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  inactiveStudentCard: {
    backgroundColor: '#f8f9fa',
    opacity: 0.7,
  },
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  studentInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  studentName: {
    fontSize: 18,
    fontWeight: '600',
  },
  inactiveStudentName: {
    color: '#6c757d',
    textDecorationLine: 'line-through',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '500',
  },
  paymentStatus: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  paymentStatusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  studentInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  paymentInfo: {
    fontSize: 14,
    color: '#007bff',
    fontWeight: '500',
    marginBottom: 4,
  },
  paymentCycleInfo: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  newCycleInfo: {
    fontSize: 12,
    color: '#28a745',
    marginBottom: 4,
  },
  warningInfo: {
    fontSize: 12,
    color: '#dc3545',
    marginBottom: 4,
  },
  studentPurpose: {
    fontSize: 14,
    color: '#333',
    marginBottom: 12,
  },
  studentActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  deleteActionButton: {
    backgroundColor: '#dc3545',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
}; 