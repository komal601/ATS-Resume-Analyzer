import { CheckCircle, XCircle, AlertTriangle, Download, Award, Briefcase } from 'lucide-react';

const Dashboard = ({ result }) => {
  const { score, similarity_score, skills, sections, missing_keywords, suggestions } = result;
  const hasJob = result.has_job_description !== false;

  // Helper to get color based on score
  const getScoreColor = (s) => {
    if (s >= 80) return 'var(--success)';
    if (s >= 50) return 'var(--warning)';
    return 'var(--danger)';
  };

  // Helper to get SVG stroke class based on score
  const getScoreStrokeClass = (s) => {
    if (s >= 80) return 'success-stroke';
    if (s >= 50) return 'warning-stroke';
    return 'danger-stroke';
  };

  // Download report using browser print dialog (no extra dependency needed)
  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="flex-col gap-6" id="report-content">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl">Analysis Report</h2>
        <button className="btn btn-primary" onClick={handleDownloadPDF}>
          <Download size={18} /> Download PDF
        </button>
      </div>

      {/* Top Row: Score Gauge, Job Match, Section Checks */}
      <div className="grid grid-cols-3 gap-6">
        {/* ATS Score Gauge */}
        <div className="glass card flex-col items-center justify-center" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 className="mb-4">Overall ATS Score</h3>
          <svg viewBox="0 0 36 36" className="circular-chart">
            <path className="circle-bg"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path className={`circle ${getScoreStrokeClass(score)}`}
              strokeDasharray={`${score}, 100`}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <text x="18" y="20.35" className="percentage" style={{ fill: getScoreColor(score) }}>{score}</text>
          </svg>
          <p className="mt-4 text-secondary font-bold">
            {score >= 80 ? '🟢 Excellent' : score >= 50 ? '🟡 Average' : '🔴 Needs Improvement'}
          </p>
        </div>

        {/* Job Match Score */}
        <div className="glass card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h3 className="mb-4" style={{ textAlign: 'center' }}>Job Description Match</h3>
          <Briefcase size={48} className="mb-4" style={{ color: 'var(--primary-color)' }} />
          <div className="text-xl font-bold" style={{ color: hasJob ? getScoreColor(similarity_score) : 'var(--text-secondary)', fontSize: '2rem' }}>
            {hasJob ? similarity_score + '%' : 'N/A'}
          </div>
          <p className="text-sm text-secondary" style={{ textAlign: 'center', marginTop: '0.5rem' }}>
            {hasJob ? 'Cosine similarity match' : 'Add a job description to compare.'}
          </p>
        </div>

        {/* Section Checks */}
        <div className="glass card">
          <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={20} style={{ color: 'var(--primary-color)' }} /> Sections Detected
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {Object.entries(sections).map(([key, present]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', borderRadius: '8px', background: 'var(--bg-color)' }}>
                <span style={{ textTransform: 'capitalize' }}>{key}</span>
                {present ? <CheckCircle color="var(--success)" size={20} /> : <XCircle color="var(--danger)" size={20} />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Skills and Suggestions */}
      <div className="grid grid-cols-2 gap-6" style={{ marginTop: '1.5rem' }}>
        {/* Skills Extracted */}
        <div className="glass card">
          <h3 className="mb-4">Extracted Skills</h3>
          <div className="mb-4">
            <h4 className="text-sm text-secondary" style={{ marginBottom: '0.5rem' }}>Technical Skills ({skills.technical.length})</h4>
            <div>
              {skills.technical.length > 0 ? skills.technical.map(skill => (
                <span key={skill} className="tag tag-tech">{skill}</span>
              )) : <span className="text-sm text-secondary">No technical skills detected.</span>}
            </div>
          </div>
          <div>
            <h4 className="text-sm text-secondary" style={{ marginBottom: '0.5rem' }}>Soft Skills ({skills.soft.length})</h4>
            <div>
              {skills.soft.length > 0 ? skills.soft.map(skill => (
                <span key={skill} className="tag tag-soft">{skill}</span>
              )) : <span className="text-sm text-secondary">No soft skills detected.</span>}
            </div>
          </div>
        </div>

        {/* Missing Keywords & Suggestions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {missing_keywords.length > 0 && (
            <div className="glass card">
              <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={20} color="var(--warning)" /> Missing Keywords
              </h3>
              <p className="text-sm text-secondary" style={{ marginBottom: '0.75rem' }}>These skills appear in the job description but were not detected in your resume.</p>
              <div>
                {missing_keywords.map(kw => (
                  <span key={kw} className="tag tag-missing">{kw}</span>
                ))}
              </div>
            </div>
          )}

          <div className="glass card" style={{ flexGrow: 1 }}>
            <h3 className="mb-4">💡 Improvement Suggestions</h3>
            {suggestions.length > 0 ? (
              <ul style={{ paddingLeft: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {suggestions.map((sug, i) => (
                  <li key={i}>{sug}</li>
                ))}
              </ul>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
                <CheckCircle size={20} />
                <p>No further suggestions from these checks.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
