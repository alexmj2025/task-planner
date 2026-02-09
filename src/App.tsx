import { useState } from 'react';
import { TaskProvider } from './context/TaskContext';
import { Header } from './components/Layout/Header';
import { Sidebar } from './components/Layout/Sidebar';
import { WeekBar } from './components/Layout/WeekBar';
import { Board } from './components/Board/Board';
import { CalendarView } from './components/Calendar/CalendarView';
import { TaskModal } from './components/Task/TaskModal';
import { useTasks } from './hooks/useTasks';

function AppContent() {
  const { viewMode } = useTasks();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-[100dvh] bg-gray-100 overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <WeekBar />
        <main className="flex-1 overflow-auto">
          {viewMode === 'board' ? <Board /> : <CalendarView />}
        </main>
      </div>
      <TaskModal />
    </div>
  );
}

function App() {
  return (
    <TaskProvider>
      <AppContent />
    </TaskProvider>
  );
}

export default App;
