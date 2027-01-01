'use client';

import React, { useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Upload,
  X,
} from 'lucide-react';
import { PROJECT_YEARS } from '@/lib/constants';
import {
  exportBackupJSON,
  exportLedgerCSV,
  exportBudgetMatrixPDF,

} from '@/lib/exports';
import { accounts, fy, periods, report, suppliedAccounts } from '@/lib/reports';
import { normalizeProjectData } from '@/lib/store';
import { C2SProjectData, ProjectSettings, ProjectYear } from '@/types/c2s';

interface ReportsBarProps {
  data: C2SProjectData;
}

export function ReportsBar({ data }: ReportsBarProps) {
  const [period, setPeriod] = useState(String(2023 + data.settings.activeYear));
  const reference = period === 'source';
  const figures = reference ? suppliedAccounts() : accounts(data, Number(period));
  const differs = figures.year === 2023 && accounts(data,2023).amounts.some(
    (amount,i) => amount !== suppliedAccounts().amounts[i]
  );
  function download(kind: 'UC' | 'SOE') {
    report(figures,kind,reference).save(
      kind + '_PMEC_' + fy(figures.year) + (reference ? '_Source' : '_Ledger') + '_Draft.pdf'
    );
  }

  return (
    <section className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          Reports &amp; Certificates Generator
        </h2>
        <p className="text-xs text-slate-500">
          Select a financial year for both drafts. Project Year 1 covers two separate financial years.
        </p>
        <p className="mt-1 text-xs text-slate-600">
          {reference ? 'Uses the supplied 2023-24 figures, independent of ledger edits.' :
            'Uses dated ledger entries. Verify grant references, interest, advances and annexures before signing.'}
        </p>
        <p className="mt-1 text-xs text-amber-800">
          {differs && 'The 2023-24 ledger and supplied SOE differ by budget head. Reconcile before signing.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => exportBudgetMatrixPDF(data)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
        >
          <FileText className="w-3.5 h-3.5" />
          5-Year Budget Matrix PDF
        </button>

        <div className="inline-flex flex-wrap items-center border border-slate-300 rounded-md overflow-hidden bg-white">
          <select
            aria-label="Financial year and source for UC and SOE"
            value={period}
            onChange={e => setPeriod(e.target.value)}
            className="px-2 py-1.5 text-xs bg-slate-50 border-r border-slate-300 font-medium"
          >
            <option value="source">2023-24 (Supplied figures)</option>
            {periods.map(y => <option key={y} value={y}>FY {fy(y)} (Ledger)</option>)}
          </select>
          <button type="button" onClick={() => download('SOE')}
            className="px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
            SOE Draft PDF
          </button>
          <button
            type="button"
            onClick={() => download('UC')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <FileText className="w-3.5 h-3.5 text-slate-600" />
            GFR 12-A UC Draft PDF
          </button>
        </div>

        <button
          type="button"
          onClick={() => exportLedgerCSV(data, data.expenses)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 text-slate-800 rounded-md hover:bg-slate-50"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
          Export Ledger CSV
        </button>
      </div>
    </section>
  );
}

interface SettingsModalProps {
  data: C2SProjectData;
  onClose: () => void;
  onSaveSettings: (settings: ProjectSettings) => void;
  onImportData: (imported: C2SProjectData) => void;
}

export function SettingsModal({
  data,
  onClose,
  onSaveSettings,
  onImportData,
}: SettingsModalProps) {
  const [form, setForm] = useState<ProjectSettings>(data.settings);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const normalized = normalizeProjectData(parsed);
        if (
          window.confirm(
            `Restore backup containing ${normalized.expenses.length} expenses and ${normalized.diversions.length} diversions? This will overwrite current data.`
          )
        ) {
          onImportData(normalized);
          onClose();
        }
      } catch {
        setImportError('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white border border-slate-200 rounded-lg shadow-xl max-w-lg w-full p-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="text-base font-bold text-slate-900">
            Project Settings &amp; Local Backup
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sanction Order Reference
            </label>
            <input
              type="text"
              value={form.sanctionOrderNo}
              onChange={(e) =>
                setForm({ ...form, sanctionOrderNo: e.target.value })
              }
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Active Project Year (for Summary Cards &amp; Quick Add)
            </label>
            <select
              value={form.activeYear}
              onChange={(e) =>
                setForm({
                  ...form,
                  activeYear: Number(e.target.value) as ProjectYear,
                })
              }
              className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md"
            >
              {PROJECT_YEARS.map((y) => (
                <option key={y} value={y}>
                  Year {y} ({form.financialYears[y]})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Financial Year Labels (Year 1 – Year 5)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {PROJECT_YEARS.map((y) => (
                <div key={y}>
                  <div className="text-[10px] text-slate-500 mb-0.5">
                    Year {y}
                  </div>
                  <input
                    type="text"
                    required
                    value={form.financialYears[y]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        financialYears: {
                          ...form.financialYears,
                          [y]: e.target.value,
                        },
                      })
                    }
                    className="w-full px-2 py-1 text-xs border border-slate-300 rounded"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200">
            <div className="text-xs font-bold text-slate-800 mb-2">
              JSON Backup &amp; Restore
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => exportBackupJSON(data)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-md text-slate-800 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5" />
                Download JSON Backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-md text-slate-800 hover:bg-slate-50"
              >
                <Upload className="w-3.5 h-3.5" />
                Restore from JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {importError && (
              <p className="mt-1.5 text-xs text-red-600">{importError}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
            >
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
