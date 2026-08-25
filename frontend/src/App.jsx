import React, { useState } from 'react';
import CategorySelector from './components/CategorySelector';
import FileUploader from './components/FileUploader';
import InspectionReport from './components/InspectionReport';
import { Loader2, Sparkles } from 'lucide-react';

export default function App() {
  const [category, setCategory] = useState('Classroom');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    setReport(null);
  };

  const handleClearFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setFile(null);
    setPreviewUrl(null);
  };

  const handleRunInspection = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('category', category);
    formData.append('file', file);

    try {
      const response = await fetch('http://localhost:8000/api/v1/inspect', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      setReport(data);
    } catch (err) {
      alert('Inspection failed. Check backend service connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <header className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-3 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> AI Infrastructure Monitoring
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-2">
          School Infrastructure Inspection
        </h1>
        <p className="text-slate-600 text-sm max-w-xl mx-auto">
          Automated asset verification, safety monitoring, and condition reporting powered by AI.
        </p>
      </header>

      <CategorySelector selected={category} onSelect={setCategory} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-4">
          <FileUploader
            onFileSelect={handleFileSelect}
            onClear={handleClearFile}
            previewUrl={previewUrl}
            selectedFile={file}
          />
          <button
            onClick={handleRunInspection}
            disabled={!file || loading}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-medium rounded-xl transition duration-200 flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {loading ? 'Analyzing Infrastructure...' : 'Run Inspection'}
          </button>
        </div>

        <div>
          {report ? (
            <InspectionReport data={report} />
          ) : (
            <div className="border border-slate-200 bg-white rounded-2xl p-12 text-center text-slate-500 text-sm shadow-sm">
              Upload an image and click <strong className="text-slate-700">Run Inspection</strong> to generate a detailed structural report.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}