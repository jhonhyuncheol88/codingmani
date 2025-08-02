// 금액 포맷팅
export const formatCurrency = (amount) => {
  return amount.toLocaleString();
};

// 금액 입력 포맷팅 (1,000,000 형식)
export const formatCurrencyInput = (text) => {
  const numericValue = text.replace(/[^0-9]/g, '');
  return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

// 날짜 포맷팅 (YYYY-MM-DD)
export const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

// 시간 포맷팅 (HH:MM)
export const formatTime = (time) => {
  return time.toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  });
};

// 수업 시간 텍스트 변환
export const getDurationText = (duration) => {
  if (duration === 60) return '1시간';
  if (duration === 90) return '1시간 30분';
  if (duration === 120) return '2시간';
  return `${duration}분`;
}; 