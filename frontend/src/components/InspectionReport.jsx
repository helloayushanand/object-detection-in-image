import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, ShieldCheck, Clock } from 'lucide-react';

export default function InspectionReport({ data }) {
  if (!data) return null;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PASS':
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl font-semibold">
            <CheckCircle2 className="w-5 h-5"/> Inspection Passed
          </div>
        );
      case 'NEEDS_ATTENTION':
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl font-semibold">
            <AlertTriangle className="w-5 h-5"/> Needs Attention
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl font-semibold">
            <XCircle className="w-5 h-5"/> Action Required / Failed
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-900 border border-slate-800 rounded-2xl">
        {getStatusBadge(data.overall_status)}
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span>Confidence: <strong className="text-slate-200 capitalize">{data.confidence}</strong></span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5"/> {data.latency_seconds}s</span>
        </div>
      </div>

      {!data.is_valid_context && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-sm flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0"/>
          <span>Warning: Uploaded image may not match the selected category context.</span>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Detected Assets</h3>
        <div className="space-y-3">
          {Object.entries(data.assets_detected || {}).map(([key, details]) => (
            <div key={key} className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800/80">
              <span className="text-slate-200 font-medium capitalize">{key.replace(/_/g, ' ')}</span>
              <div className="flex items-center gap-2 text-xs">
                {details.present ? (
                  <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">Present</span>
                ) : (
                  <span className="px-2.5 py-1 bg-slate-800 text-slate-400 rounded-md">Absent</span>
                )}
                {details.condition && (
                  <span className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-md border border-slate-700 capitalize">
                    {details.condition}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Structural Integrity & Safety</h3>
        <p className="text-slate-300 text-sm leading-relaxed">{data.infrastructure_safety?.description || 'No safety risks detected.'}</p>
      </div>
    </div>
  );
}