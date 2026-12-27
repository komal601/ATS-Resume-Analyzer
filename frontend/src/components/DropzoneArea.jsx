import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, Briefcase } from 'lucide-react';

const DropzoneArea = ({ onUpload }) => {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');

  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1 
  });

  const handleAnalyze = () => {
    if (file) {
      onUpload(file, jobDescription);
    }
  };

  return (
    <div className="flex-col gap-6">
      <div className="glass p-6">
        <h2 className="mb-4 flex items-center gap-2">
          <UploadCloud className="text-accent" /> Upload Resume
        </h2>
        
        <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
          <input {...getInputProps()} />
          <UploadCloud size={48} className="text-accent mb-4" style={{ margin: '0 auto' }} />
          {isDragActive ? (
            <p className="text-lg">Drop your resume here...</p>
          ) : (
            <div>
              <p className="text-lg font-bold mb-2">Drag & drop your resume here</p>
              <p className="text-secondary mb-4">Supports PDF and DOCX files up to 5MB</p>
              <button className="btn btn-outline" onClick={(e) => e.preventDefault()}>Browse Files</button>
            </div>
          )}
        </div>

        {file && (
          <div className="mt-4 p-4 glass flex items-center justify-between" style={{ background: 'rgba(99, 102, 241, 0.1)' }}>
            <div className="flex items-center gap-4">
              <File className="text-accent" size={24} />
              <div>
                <p className="font-bold">{file.name}</p>
                <p className="text-sm text-secondary">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <button className="btn btn-outline" style={{ border: 'none', color: 'var(--danger)' }} onClick={() => setFile(null)}>
              Remove
            </button>
          </div>
        )}
      </div>

      <div className="glass p-6">
        <h2 className="mb-4 flex items-center gap-2">
          <Briefcase className="text-accent" /> Target Job Description (Optional)
        </h2>
        <p className="text-secondary mb-4 text-sm">Paste the job description you are applying for to get a match percentage and missing keywords analysis.</p>
        <textarea 
          className="textarea mb-4" 
          placeholder="Paste job description here..."
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
        
        <button 
          className="btn btn-primary w-full justify-center" 
          onClick={handleAnalyze}
          disabled={!file}
        >
          {jobDescription ? 'Analyze Resume & Match Job' : 'Analyze Resume'}
        </button>
      </div>
    </div>
  );
};

export default DropzoneArea;
