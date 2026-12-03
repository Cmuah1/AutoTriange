import type {FormEvent, RefObject} from 'react';
import {Play, RotateCcw} from 'lucide-react';

interface VehicleReportFormProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onReset: () => void;
  isRunning: boolean;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

const SAMPLE_REPORTS = [
  {
    id: 'brake_burn',
    label: 'Burning smell after brake service',
    text: '2018 Honda CR-V 1.5L turbo. Just picked it up from front brake pad and rotor replacement two hours ago. On the drive home I noticed a strong burning chemical smell near the front passenger wheel and the car feels slightly sluggish rolling at low speed. No dashboard warning lights yet. No OBD codes scanned.',
  },
  {
    id: 'misfire_code',
    label: 'P0300 misfire & rough idle',
    text: '2019 Ford F-150 2.7L EcoBoost, 84,000 miles. Engine idles roughly at stoplights and hesitates when accelerating onto the highway, especially when warmed up. Check engine light is flashing intermittently under load. Scanned P0300 and P0302 at an auto parts store. Spark plugs were replaced about 6 months ago. Braking and steering feel normal.',
  },
  {
    id: 'sparse_report',
    label: 'Incomplete report (missing details)',
    text: 'My car makes a weird rattling sound sometimes when I turn the key or go over bumps.',
  },
];

export function VehicleReportForm({
  value,
  onChange,
  onSubmit,
  onReset,
  isRunning,
  textareaRef,
}: VehicleReportFormProps) {
  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isRunning && value.trim().length >= 3) {
      onSubmit();
    }
  }

  return (
    <aside className="border border-slate-800/90 bg-[#0B162C] rounded-xl p-6 flex flex-col gap-5">
      <div>
        <div className="text-xs text-teal-400 font-medium mb-1">
          Step 01 · User Input
        </div>
        <h1 className="font-display text-xl font-semibold text-slate-50 tracking-tight">
          Vehicle Report
        </h1>
        <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
          Describe your vehicle and symptoms in one report. Include year, make,
          model, engine, when symptoms occur, recent repairs, warning lights,
          braking or steering changes, and any OBD codes.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="vehicle-report-input"
            className="block text-xs font-medium text-slate-300 mb-2"
          >
            Single Free-Text Vehicle Report
          </label>
          <textarea
            ref={textareaRef}
            id="vehicle-report-input"
            name="vehicleReport"
            rows={7}
            maxLength={4000}
            disabled={isRunning}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Example: 2020 Toyota Camry 2.5L — squealing noise when braking at low speed, started yesterday after driving through heavy rain. No warning lights, steering feels normal, no OBD codes checked."
            className="w-full rounded-lg border border-slate-700/80 bg-[#060E1E] px-3.5 py-3 text-sm text-slate-100 placeholder:text-slate-500 leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus:border-teal-400 disabled:opacity-60 transition-colors"
          />
          <div className="flex items-center justify-between mt-1.5 text-xs text-slate-400 tabular-nums">
            <span>Treated strictly as untrusted report data</span>
            <span>{value.length} / 4000</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isRunning || value.trim().length < 3}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400 active:bg-teal-300 disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 whitespace-nowrap shrink-0 min-h-[42px]"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            <span>{isRunning ? 'Running Single Pass...' : 'Run Troubleshooting Pass'}</span>
          </button>

          {value.length > 0 && (
            <button
              type="button"
              disabled={isRunning}
              onClick={onReset}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0F1E3A] px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-white disabled:opacity-45 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 whitespace-nowrap shrink-0 min-h-[42px]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </form>

      <div className="pt-4 border-t border-slate-800/80">
        <div className="text-xs font-medium text-slate-400 mb-2.5">
          Test Scenarios
        </div>
        <div className="flex flex-col gap-2">
          {SAMPLE_REPORTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isRunning}
              onClick={() => onChange(sample.text)}
              className="text-left rounded-lg border border-slate-800 bg-[#081123] px-3.5 py-2.5 text-xs text-slate-300 hover:border-teal-500/40 hover:bg-[#0D1B36] hover:text-slate-100 disabled:opacity-50 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-teal-400 min-h-[40px]"
            >
              <span className="font-medium text-teal-300">{sample.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 text-xs text-slate-400 space-y-1.5">
        <div className="font-medium text-slate-300">
          Checklist for Complete Triage
        </div>
        <p className="leading-relaxed">
          Year, make, model & engine · Specific symptoms · When they occur ·
          Recent repairs · Warning lights · Braking or steering changes · OBD
          fault codes
        </p>
      </div>
    </aside>
  );
}
