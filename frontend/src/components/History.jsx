import { Eye, Trash2 } from 'lucide-react';
import axios from 'axios';

const History = ({ data, onView }) => {
  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/history/${id}`);
      window.location.reload(); // Quick refresh for simplicity
    } catch (e) {
      console.error(e);
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="glass p-6 text-center">
        <h2>No previous analysis found.</h2>
        <p className="text-secondary mt-2">Upload a resume to see your history here.</p>
      </div>
    );
  }

  return (
    <div className="glass p-6">
      <h2 className="mb-4">Analysis History</h2>
      <div className="flex-col gap-4">
        {data.map((item) => (
          <div key={item.id} className="flex justify-between items-center p-4 border rounded" style={{ borderColor: 'var(--card-border)', background: 'var(--bg-color)', marginBottom: '1rem' }}>
            <div>
              <h3 className="font-bold">{item.filename}</h3>
              <p className="text-sm text-secondary">
                {new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString()}
              </p>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-center">
                <span className="text-xs text-secondary block">Score</span>
                <strong style={{ color: item.score >= 80 ? 'var(--success)' : item.score >= 50 ? 'var(--warning)' : 'var(--danger)' }}>
                  {item.score}/100
                </strong>
              </div>
              <button className="btn btn-primary" style={{ padding: '0.5rem' }} onClick={() => onView(item)}>
                <Eye size={18} />
              </button>
              <button className="btn btn-outline" style={{ padding: '0.5rem', color: 'var(--danger)', borderColor: 'var(--danger)' }} onClick={() => handleDelete(item.id)}>
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default History;
