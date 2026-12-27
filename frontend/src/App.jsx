import { useState, useEffect } from 'react';
import { Sun, Moon, FileText, UploadCloud, History as HistoryIcon } from 'lucide-react';
import axios from 'axios';
import DropzoneArea from './components/DropzoneArea';
import Dashboard from './components/Dashboard';
import History from './components/History';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [theme, setTheme] = useState('dark');
  const [currentView, setCurrentView] = useState('upload'); // upload, dashboard, history
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [historyData, setHistoryData] = useState([]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleFileUpload = async (file, jobDescription) => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('job_description', jobDescription);

    try {
      const response = await axios.post(`${API_BASE_URL}/analyze`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAnalysisResult(response.data);
      setCurrentView('dashboard');
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('Failed to analyze resume. Make sure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/history`);
      setHistoryData(response.data);
      setCurrentView('history');
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  return (
    <div className="container flex-col gap-6">
      <header className="glass p-6 mb-8 flex justify-between items-center" style={{ borderRadius: '16px' }}>
        <div className="flex items-center gap-4">
          <div style={{ background: 'var(--primary-color)', padding: '0.5rem', borderRadius: '8px' }}>
            <FileText color="white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold">ResumeAI Analyzer</h1>
            <p className="text-sm text-secondary">ATS Score Checker & Optimizer</p>
          </div>
        </div>
        
        <div className="flex gap-4 items-center">
          <button className="btn btn-outline" onClick={() => setCurrentView('upload')}>
            <UploadCloud size={18} /> New Scan
          </button>
          <button className="btn btn-outline" onClick={fetchHistory}>
            <HistoryIcon size={18} /> History
          </button>
          <button className="btn" onClick={toggleTheme} style={{ padding: '0.5rem' }}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <main>
        {isLoading && (
          <div className="glass p-6 flex-col items-center justify-center gap-4" style={{ textAlign: 'center', minHeight: '300px' }}>
            <div style={{ width: '50px', height: '50px', border: '5px solid var(--primary-color)', borderTop: '5px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <h2>Analyzing your resume with AI...</h2>
            <p className="text-secondary">Extracting skills, matching keywords, and calculating ATS score.</p>
            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {!isLoading && currentView === 'upload' && (
          <DropzoneArea onUpload={handleFileUpload} />
        )}

        {!isLoading && currentView === 'dashboard' && analysisResult && (
          <Dashboard result={analysisResult} />
        )}

        {!isLoading && currentView === 'history' && (
          <History data={historyData} onView={(item) => { setAnalysisResult(item); setCurrentView('dashboard'); }} />
        )}
      </main>
    </div>
  );
}

export default App;
