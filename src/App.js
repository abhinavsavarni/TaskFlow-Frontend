import React, { useState, useEffect } from 'react';
import { Calendar, List, Layout, Plus, X, GripVertical, Clock, User, Tag, LogOut, LogIn } from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const TaskFlow = () => {
  const [view, setView] = useState('board');
  const [boards, setBoards] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [showNewBoard, setShowNewBoard] = useState(false);
  const [showNewTask, setShowNewTask] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);
  const [filter, setFilter] = useState('all');
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [authForm, setAuthForm] = useState({
    email: '',
    password: '',
    name: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      verifyToken(token);
    } else {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadBoards();
      loadTasks();
    }
  }, [user]);

  const verifyToken = async (token) => {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Token verification failed:', error);
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async () => {
    setError('');
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setAuthForm({ email: '', password: '', name: '' });
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (error) {
      setError('Network error. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setBoards([]);
    setTasks([]);
  };

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  });

  const loadBoards = async () => {
    try {
      const response = await fetch(`${API_URL}/boards`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setBoards(data);
      }
    } catch (error) {
      console.error('Failed to load boards:', error);
    }
  };

  const loadTasks = async () => {
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      console.error('Failed to load tasks:', error);
    }
  };

  const addBoard = async (name) => {
    try {
      const response = await fetch(`${API_URL}/boards`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ name })
      });
      if (response.ok) {
        const newBoard = await response.json();
        setBoards([...boards, newBoard]);
        setShowNewBoard(false);
      }
    } catch (error) {
      console.error('Failed to add board:', error);
    }
  };

  const addTask = async (boardId, taskData) => {
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ boardId, ...taskData })
      });
      if (response.ok) {
        const newTask = await response.json();
        setTasks([...tasks, newTask]);
        setShowNewTask(null);
      }
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.ok) {
        setTasks(tasks.filter(t => t._id !== taskId));
      }
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const moveTask = async (taskId, newBoardId) => {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ boardId: newBoardId })
      });
      if (response.ok) {
        setTasks(tasks.map(t => t._id === taskId ? { ...t, boardId: newBoardId } : t));
      }
    } catch (error) {
      console.error('Failed to move task:', error);
    }
  };

  const handleDragStart = (task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (boardId) => {
    if (draggedTask) {
      moveTask(draggedTask._id, boardId);
      setDraggedTask(null);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    return task.priority === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
          <h1 className="text-3xl font-bold text-gray-800 mb-2 text-center">TaskFlow</h1>
          <p className="text-gray-600 text-center mb-6">Collaborative Task Management</p>
          
          <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
            <button
              onClick={() => setAuthMode('login')}
              className={`flex-1 py-2 rounded-lg transition ${authMode === 'login' ? 'bg-white shadow-sm' : ''}`}
            >
              Login
            </button>
            <button
              onClick={() => setAuthMode('register')}
              className={`flex-1 py-2 rounded-lg transition ${authMode === 'register' ? 'bg-white shadow-sm' : ''}`}
            >
              Register
            </button>
          </div>
          
          {error && (
            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            {authMode === 'register' && (
              <input
                type="text"
                placeholder="Full Name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            )}
            
            <input
              type="email"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            
            <input
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              onKeyPress={(e) => e.key === 'Enter' && handleAuth()}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            
            <button
              onClick={handleAuth}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              {authMode === 'login' ? 'Login' : 'Create Account'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-800">TaskFlow</h1>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-gray-700">
              <User className="w-5 h-5" />
              <span className="font-medium">{user.name}</span>
            </div>
            
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Tasks</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setView('board')}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${view === 'board' ? 'bg-white shadow-sm' : ''}`}
              >
                <Layout className="w-4 h-4" />
                Board
              </button>
              <button
                onClick={() => setView('list')}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${view === 'list' ? 'bg-white shadow-sm' : ''}`}
              >
                <List className="w-4 h-4" />
                List
              </button>
              <button
                onClick={() => setView('calendar')}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${view === 'calendar' ? 'bg-white shadow-sm' : ''}`}
              >
                <Calendar className="w-4 h-4" />
                Calendar
              </button>
            </div>
            
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto p-4">
        {view === 'board' && <BoardView />}
        {view === 'list' && <ListView />}
        {view === 'calendar' && <CalendarView />}
      </div>
    </div>
  );

  function BoardView() {
    return (
      <div>
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setShowNewBoard(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            New Board
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4">
          {boards.map(board => (
            <div
              key={board._id}
              className="flex-shrink-0 w-80 bg-white rounded-lg p-4 shadow-md hover:shadow-lg transition"
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(board._id)}
            >
              <h3 className="font-bold text-lg text-gray-800 mb-3">{board.name}</h3>
              
              <div className="space-y-3 min-h-96">
                {filteredTasks.filter(t => t.boardId === board._id).map(task => (
                  <div
                    key={task._id}
                    draggable
                    onDragStart={() => handleDragStart(task)}
                    className="bg-gray-50 p-3 rounded-lg shadow-sm hover:shadow-md transition cursor-move border border-gray-200 hover:border-blue-300"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start gap-2 flex-1">
                        <GripVertical className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                        <h4 className="font-semibold text-gray-800 text-sm">{task.title}</h4>
                      </div>
                      <button 
                        onClick={() => deleteTask(task._id)} 
                        className="text-gray-400 hover:text-red-500 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    
                    {task.description && (
                      <p className="text-xs text-gray-600 mb-2 ml-6">{task.description}</p>
                    )}
                    
                    <div className="ml-6 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {task.tags?.map(tag => (
                          <span key={tag} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            {tag}
                          </span>
                        ))}
                      </div>
                      
                      <div className="flex items-center justify-between text-xs gap-2">
                        <span className={`px-2 py-1 rounded font-medium ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                        {task.assignee && (
                          <span className="flex items-center gap-1 text-gray-600">
                            <User className="w-3 h-3" />
                            {task.assignee}
                          </span>
                        )}
                        {task.dueDate && (
                          <span className="flex items-center gap-1 text-gray-600">
                            <Clock className="w-3 h-3" />
                            {task.dueDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {showNewTask === board._id ? (
                <NewTaskForm boardId={board._id} onAdd={addTask} onCancel={() => setShowNewTask(null)} />
              ) : (
                <button
                  onClick={() => setShowNewTask(board._id)}
                  className="w-full mt-3 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition flex items-center justify-center gap-2 text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Add Task
                </button>
              )}
            </div>
          ))}
          
          {showNewBoard ? (
            <div className="flex-shrink-0 w-80 bg-white rounded-lg p-4 shadow-md">
              <input
                autoFocus
                placeholder="Board name..."
                className="w-full px-3 py-2 border border-gray-300 rounded mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    addBoard(e.target.value.trim());
                  }
                }}
              />
              <div className="flex gap-2">
                <button
                  onClick={(e) => {
                    const input = e.target.closest('div').querySelector('input');
                    if (input.value.trim()) {
                      addBoard(input.value.trim());
                    }
                  }}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition"
                >
                  Create
                </button>
                <button
                  onClick={() => setShowNewBoard(false)}
                  className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-shrink-0 w-80 bg-gray-50 rounded-lg p-4 border-2 border-dashed border-gray-300 flex items-center justify-center">
              <button
                onClick={() => setShowNewBoard(true)}
                className="text-gray-600 hover:text-gray-800 font-semibold flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Board
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  function ListView() {
    return (
      <div>
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setShowNewTask('new')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            New Task
          </button>
        </div>

        <div className="space-y-3">
          {filteredTasks.map(task => {
            const board = boards.find(b => b._id === task.boardId);
            return (
              <div
                key={task._id}
                className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition border-l-4 border-blue-500"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{task.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                    <div className="flex items-center gap-4 mt-3 flex-wrap">
                      {board && (
                        <span className="text-xs px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                          📋 {board.name}
                        </span>
                      )}
                      <span className={`text-xs px-3 py-1 rounded-full font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      {task.assignee && (
                        <span className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded-full">
                          👤 {task.assignee}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className="text-xs px-3 py-1 bg-purple-100 text-purple-700 rounded-full">
                          📅 {task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTask(task._id)}
                    className="text-gray-400 hover:text-red-500 transition ml-4"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {showNewTask && (
          <div className="mt-6 bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Create New Task</h3>
            <NewTaskForm boardId={showNewTask === 'new' ? boards[0]?._id : showNewTask} onAdd={addTask} onCancel={() => setShowNewTask(null)} />
          </div>
        )}
      </div>
    );
  }

  function CalendarView() {
    const [selectedDate, setSelectedDate] = useState(null);
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    
    const getDaysInMonth = (month, year) => {
      return new Date(year, month + 1, 0).getDate();
    };
    
    const getFirstDayOfMonth = (month, year) => {
      return new Date(year, month, 1).getDay();
    };
    
    const daysInMonth = getDaysInMonth(currentMonth, currentYear);
    const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
    const days = [];
    
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    const getTasksForDate = (day) => {
      if (!day) return [];
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      return filteredTasks.filter(task => task.dueDate === dateStr);
    };
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    return (
      <div>
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setShowNewTask('new')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            New Task
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Grid */}
          <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-800 text-center mb-2">
                {monthNames[currentMonth]} {currentYear}
              </h2>
              <div className="text-sm text-gray-500 text-center">
                Click a date to view tasks
              </div>
            </div>
            
            {/* Day names */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {dayNames.map(day => (
                <div key={day} className="text-center font-semibold text-gray-600 py-2 text-sm">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-2">
              {days.map((day, idx) => {
                const tasksForDay = day ? getTasksForDate(day) : [];
                const isSelected = selectedDate === day;
                const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
                
                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedDate(day)}
                    disabled={!day}
                    className={`p-3 rounded-lg text-sm font-medium transition relative ${
                      !day
                        ? 'bg-gray-50 cursor-default'
                        : isSelected
                        ? 'bg-blue-600 text-white shadow-md'
                        : isToday
                        ? 'bg-blue-100 text-blue-900 border-2 border-blue-400'
                        : 'bg-gray-50 text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    <div>{day}</div>
                    {tasksForDay.length > 0 && (
                      <div className={`text-xs mt-1 ${isSelected ? 'text-blue-100' : 'text-blue-600'}`}>
                        {tasksForDay.length} task{tasksForDay.length !== 1 ? 's' : ''}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          
          {/* Tasks for selected date */}
          <div className="bg-white p-6 rounded-lg shadow-md max-h-96 overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              {selectedDate
                ? `Tasks for ${monthNames[currentMonth]} ${selectedDate}, ${currentYear}`
                : 'Select a date to view tasks'}
            </h3>
            
            {selectedDate && (
              <div className="space-y-3">
                {getTasksForDate(selectedDate).length > 0 ? (
                  getTasksForDate(selectedDate).map(task => {
                    const board = boards.find(b => b._id === task.boardId);
                    return (
                      <div
                        key={task._id}
                        className="bg-gray-50 p-3 rounded-lg border-l-4 border-blue-500 hover:bg-gray-100 transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-800 text-sm">{task.title}</h4>
                            {task.description && (
                              <p className="text-xs text-gray-600 mt-1 line-clamp-2">{task.description}</p>
                            )}
                            <div className="flex items-center gap-2 mt-2 flex-wrap text-xs">
                              {board && (
                                <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded">
                                  {board.name}
                                </span>
                              )}
                              <span className={`px-2 py-1 rounded font-medium ${getPriorityColor(task.priority)}`}>
                                {task.priority}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteTask(task._id)}
                            className="text-gray-400 hover:text-red-500 transition flex-shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-500 text-center py-8">No tasks for this date</p>
                )}
              </div>
            )}
          </div>
        </div>

        {showNewTask && (
          <div className="mt-6 bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">Create New Task</h3>
            <NewTaskForm boardId={showNewTask === 'new' ? boards[0]?._id : showNewTask} onAdd={addTask} onCancel={() => setShowNewTask(null)} />
          </div>
        )}
      </div>
    );
  }
};

const NewTaskForm = ({ boardId, onAdd, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    assignee: '',
    tags: '',
    dueDate: ''
  });

  const handleSubmit = () => {
    if (formData.title.trim()) {
      const taskData = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
      };
      onAdd(boardId, taskData);
    }
  };

  return (
    <div className="space-y-3">
      <input
        autoFocus
        placeholder="Task title..."
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
      />
      <textarea
        placeholder="Description..."
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        rows="2"
      />
      <input
        placeholder="Assignee..."
        value={formData.assignee}
        onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
      />
      <input
        placeholder="Tags (comma-separated)..."
        value={formData.tags}
        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
      />
      <div className="grid grid-cols-2 gap-2">
        <select
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
        <input
          type="date"
          value={formData.dueDate}
          onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      </div>
      <div className="flex gap-2">
        <button 
          onClick={handleSubmit} 
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition font-semibold text-sm"
        >
          Add Task
        </button>
        <button 
          onClick={onCancel} 
          className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 rounded transition font-semibold text-sm"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default TaskFlow;
