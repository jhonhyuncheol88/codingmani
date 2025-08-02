import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import StudentListScreen from './views/StudentList/StudentListScreen';
import StudentDetailScreen from './views/StudentDetail/StudentDetailScreen';
import StudentFormScreen from './views/StudentForm/StudentFormScreen';
import CalendarScreen from './views/Calendar/CalendarScreen';
import TabNavigation from './components/Layout/TabNavigation';
import './styles/apple-design.css';
import './styles/calendar.css';

function App() {
  const [currentTab, setCurrentTab] = useState('list');

  const renderCurrentView = () => {
    switch (currentTab) {
      case 'list':
        return <StudentListScreen />;
      case 'timetable':
        return <CalendarScreen />;
      default:
        return <StudentListScreen />;
    }
  };

  return (
    <Router>
      <div className="app-container">
        <TabNavigation currentTab={currentTab} onTabChange={setCurrentTab} />
        <main className="main-content">
          <div className="container">
            <Routes>
              <Route path="/" element={renderCurrentView()} />
              <Route path="/student/new" element={<StudentFormScreen />} />
              <Route path="/student/:id" element={<StudentDetailScreen />} />
              <Route path="/student/:id/edit" element={<StudentFormScreen />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
