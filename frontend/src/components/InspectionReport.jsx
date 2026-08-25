import React from 'react';

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';


export default function InspectionReport({ data }) {
  if (!data) {
    return null;
  }


  const getStatusBadge = (status) => {
    switch (status) {
      case 'PASS':
        return (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 font-semibold text-emerald-700">
            <CheckCircle2 className="h-5 w-5" />
            Inspection passed
          </div>
        );

      case 'NEEDS_ATTENTION':
        return (
          <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 font-semibold text-amber-700">
            <AlertTriangle className="h-5 w-5" />
            Needs attention
          </div>
        );

      default:
        return (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 font-semibold text-rose-700">
            <XCircle className="h-5 w-5" />
            Action required
          </div>
        );
    }
  };


  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        {getStatusBadge(data.overall_status)}

        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span>
            Confidence:{' '}
            <strong className="capitalize text-slate-800">
              {data.confidence}
            </strong>
          </span>

          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {data.latency_seconds}s
          </span>
        </div>
      </div>

      {!data.is_valid_context && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />

          <span>
            The uploaded image may not match the selected inspection
            category.
          </span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Detected assets
            </h3>

            <p className="text-xs text-slate-500">
              Visible facilities and their assessed condition
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {Object.entries(data.assets_detected || {}).map(
            ([key, details]) => (
              <div
                key={key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <span className="text-sm font-medium capitalize text-slate-800">
                  {key.replace(/_/g, ' ')}
                </span>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {details.present ? (
                    <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                      Present
                    </span>
                  ) : (
                    <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-500">
                      Absent
                    </span>
                  )}

                  {details.condition && (
                    <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 capitalize text-slate-600">
                      {details.condition}
                    </span>
                  )}
                </div>

                {details.location && details.location !== 'NA' && (
                  <p className="w-full text-xs leading-5 text-slate-500">
                    Location: {details.location}
                  </p>
                )}

                {details.details && (
                  <p className="w-full text-xs leading-5 text-slate-500">
                    {details.details}
                  </p>
                )}
              </div>
            )
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Structural integrity and safety
            </h3>

            <p className="text-xs text-slate-500">
              Visible maintenance and safety observations
            </p>
          </div>
        </div>

        <p className="text-sm leading-6 text-slate-700">
          {data.infrastructure_safety?.description ||
            'No visible safety risks were identified.'}
        </p>

        {data.infrastructure_safety?.severity && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500">
              Severity:{' '}
              <strong className="capitalize text-slate-800">
                {data.infrastructure_safety.severity}
              </strong>
            </span>
          </div>
        )}
      </div>

      {data.notes && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <h3 className="mb-2 text-sm font-semibold text-emerald-900">
            Inspection summary
          </h3>

          <p className="text-sm leading-6 text-emerald-800">
            {data.notes}
          </p>
        </div>
      )}
    </div>
  );
}