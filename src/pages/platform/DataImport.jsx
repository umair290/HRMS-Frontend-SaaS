import { useState, useEffect } from 'react';
import { Badge, PageHeader, DataTable } from '../../components/ui';
import api from '../../utils/api';

const IMPORT_TYPES = [
  { key: 'departments', label: 'Departments', icon: '◇', order: 1 },
  { key: 'employees', label: 'Employees', icon: '◉', order: 2 },
  { key: 'shifts', label: 'Shifts', icon: '⟳', order: 3 },
  { key: 'attendance', label: 'Attendance History', icon: '◎', order: 4 },
  { key: 'leave_requests', label: 'Leave Records', icon: '✦', order: 5 },
  { key: 'payroll', label: 'Payroll History', icon: '₹', order: 6 },
  { key: 'users', label: 'User Accounts', icon: '⊕', order: 7 },
];

function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map(line => {
    const vals = [];
    let current = '';
    let inQuotes = false;
    for (const ch of line) {
      if (ch === '"') { inQuotes = !inQuotes; continue; }
      if (ch === ',' && !inQuotes) { vals.push(current.trim()); current = ''; continue; }
      current += ch;
    }
    vals.push(current.trim());
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
    return obj;
  }).filter(row => Object.values(row).some(v => v));
}

export default function DataImportPage() {
  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState('');
  const [selectedType, setSelectedType] = useState('departments');
  const [templates, setTemplates] = useState({});
  const [importData, setImportData] = useState([]);
  const [fileName, setFileName] = useState('');
  const [validation, setValidation] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tenantStatus, setTenantStatus] = useState(null);

  useEffect(() => {
    api.get('/tenants').then(r => setTenants(r.data));
    api.get('/import/templates').then(r => setTemplates(r.data));
  }, []);

  useEffect(() => {
    if (selectedTenant) {
      api.get(`/import/status/${selectedTenant}`).then(r => setTenantStatus(r.data));
    }
  }, [selectedTenant, importResult]);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);
    setValidation(null);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target.result;
      let parsed;
      try {
        // Try JSON first
        parsed = JSON.parse(text);
        if (!Array.isArray(parsed)) parsed = parsed.data || parsed.records || [parsed];
      } catch {
        // Fall back to CSV
        parsed = parseCSV(text);
      }
      setImportData(parsed);
    };
    reader.readAsText(file);
  };

  const handlePasteJSON = (text) => {
    setValidation(null);
    setImportResult(null);
    try {
      let parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) parsed = parsed.data || parsed.records || [parsed];
      setImportData(parsed);
      setFileName('Pasted JSON');
    } catch {
      setImportData([]);
    }
  };

  const validate = async () => {
    if (!selectedTenant || !importData.length) return;
    setLoading(true);
    try {
      const { data } = await api.post('/import/validate', {
        type: selectedType, tenant_id: selectedTenant, data: importData,
      });
      setValidation(data);
    } catch (err) {
      setValidation({ valid: false, errors: [{ row: 0, error: err.response?.data?.error || 'Validation failed' }] });
    }
    setLoading(false);
  };

  const runImport = async () => {
    if (!selectedTenant || !importData.length) return;
    if (!window.confirm(`Import ${importData.length} ${selectedType} records into ${tenants.find(t => t.id === selectedTenant)?.name}?\n\nThis cannot be undone.`)) return;
    setLoading(true);
    try {
      const { data } = await api.post('/import/run', {
        type: selectedType, tenant_id: selectedTenant, data: importData,
      });
      setImportResult(data);
    } catch (err) {
      setImportResult({ errors: [{ row: 0, error: err.response?.data?.error || 'Import failed' }] });
    }
    setLoading(false);
  };

  const purge = async (type) => {
    const tenant = tenants.find(t => t.id === selectedTenant);
    if (!window.confirm(`WARNING: This will DELETE ALL ${type} data for ${tenant?.name}.\n\nThis is irreversible. Are you absolutely sure?`)) return;
    if (!window.confirm(`FINAL CONFIRMATION: Delete all ${type} for ${tenant?.name}?`)) return;
    await api.delete(`/import/purge/${selectedTenant}/${type}`);
    api.get(`/import/status/${selectedTenant}`).then(r => setTenantStatus(r.data));
  };

  const tpl = templates[selectedType];

  return (
    <div>
      <PageHeader title="Data Import" subtitle="Import data from client's old software — Super Admin only" />

      <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-6">
        <div className="text-red-800 text-sm font-semibold">Hidden Feature — Super Admin Only</div>
        <div className="text-red-700 text-xs mt-1">This tool imports data into a client's tenant. Only visible to you. Handle with care — imports cannot be automatically reversed.</div>
      </div>

      {/* Step 1: Select Tenant */}
      <div className="bg-white border border-zinc-200/80 rounded-lg p-5 mb-4">
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Step 1 — Select Company</div>
        <select value={selectedTenant} onChange={e => setSelectedTenant(e.target.value)}
          className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm">
          <option value="">Choose a company...</option>
          {tenants.map(t => (
            <option key={t.id} value={t.id}>{t.name} ({t.slug}) — {t.is_active ? 'Active' : 'Inactive'}</option>
          ))}
        </select>

        {tenantStatus && (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {Object.entries(tenantStatus).filter(([k]) => k !== 'tenant').map(([key, count]) => (
              <div key={key} className="bg-zinc-50 rounded-lg p-2 text-center">
                <div className="text-lg font-bold text-zinc-800">{count}</div>
                <div className="text-[10px] text-zinc-400 uppercase">{key.replace(/_/g, ' ')}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Step 2: Select Type */}
      {selectedTenant && (
        <div className="bg-white border border-zinc-200/80 rounded-lg p-5 mb-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Step 2 — Import Type</div>
          <div className="flex gap-2 flex-wrap">
            {IMPORT_TYPES.map(t => (
              <button key={t.key} onClick={() => { setSelectedType(t.key); setImportData([]); setValidation(null); setImportResult(null); setFileName(''); }}
                className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors ${selectedType === t.key ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-600 border-zinc-200'}`}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* Template info */}
          {tpl && (
            <div className="mt-4 p-3 bg-zinc-50 border border-zinc-200 rounded-lg">
              <div className="text-xs font-semibold text-zinc-600 mb-1">Required CSV/JSON Columns:</div>
              <code className="text-xs text-zinc-700 bg-zinc-100 px-2 py-1 rounded block">{tpl.columns.join(', ')}</code>
              {tpl.notes && <div className="text-[11px] text-zinc-500 mt-2">{tpl.notes}</div>}
            </div>
          )}
        </div>
      )}

      {/* Step 3: Upload Data */}
      {selectedTenant && (
        <div className="bg-white border border-zinc-200/80 rounded-lg p-5 mb-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Step 3 — Upload Data</div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* File upload */}
            <div className="border-2 border-dashed border-zinc-300 rounded-lg p-6 text-center hover:border-zinc-400 transition-colors">
              <input type="file" accept=".csv,.json,.txt" onChange={handleFile} className="hidden" id="file-upload" />
              <label htmlFor="file-upload" className="cursor-pointer">
                <svg className="w-8 h-8 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                <div className="text-sm font-semibold text-zinc-700">Drop CSV or JSON file here</div>
                <div className="text-xs text-zinc-400 mt-1">or click to browse</div>
              </label>
              {fileName && <div className="mt-3 text-xs text-emerald-600 font-semibold">{fileName} — {importData.length} rows</div>}
            </div>

            {/* JSON paste */}
            <div>
              <textarea
                placeholder={'Paste JSON array here...\n[\n  { "first_name": "Ali", "last_name": "Khan", ... },\n  ...\n]'}
                onChange={e => handlePasteJSON(e.target.value)}
                className="w-full h-36 px-3 py-2 border border-zinc-200 rounded-lg text-xs font-mono resize-none"
              />
            </div>
          </div>

          {/* Preview */}
          {importData.length > 0 && (
            <div className="mt-4">
              <div className="text-xs font-semibold text-zinc-600 mb-2">Preview ({importData.length} rows):</div>
              <div className="overflow-x-auto border border-zinc-200 rounded-lg max-h-48">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-zinc-50 border-b border-zinc-200">
                      <th className="px-2 py-1.5 text-left text-zinc-500 font-semibold">#</th>
                      {Object.keys(importData[0] || {}).map(k => (
                        <th key={k} className="px-2 py-1.5 text-left text-zinc-500 font-semibold">{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {importData.slice(0, 10).map((row, i) => (
                      <tr key={i} className="border-b border-zinc-100">
                        <td className="px-2 py-1 text-zinc-400">{i + 1}</td>
                        {Object.values(row).map((v, j) => (
                          <td key={j} className="px-2 py-1 text-zinc-700 max-w-[120px] truncate">{String(v)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {importData.length > 10 && (
                  <div className="text-center py-2 text-zinc-400 text-xs">...and {importData.length - 10} more rows</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 4: Validate & Import */}
      {importData.length > 0 && (
        <div className="bg-white border border-zinc-200/80 rounded-lg p-5 mb-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">Step 4 — Validate & Import</div>

          <div className="flex gap-3 mb-4">
            <button onClick={validate} disabled={loading}
              className="px-4 py-2 bg-zinc-100 text-zinc-700 text-sm font-semibold rounded-lg hover:bg-zinc-200 disabled:opacity-50">
              {loading ? 'Validating...' : 'Validate Data'}
            </button>
            {validation?.valid && (
              <button onClick={runImport} disabled={loading}
                className="px-6 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-500 disabled:opacity-50">
                {loading ? 'Importing...' : `Import ${importData.length} Records`}
              </button>
            )}
          </div>

          {/* Validation results */}
          {validation && (
            <div className={`p-3 rounded-lg border ${validation.valid ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
              <div className={`text-sm font-semibold ${validation.valid ? 'text-emerald-800' : 'text-red-800'}`}>
                {validation.valid ? `Validation passed — ${validation.total_rows} rows ready to import` : `Validation failed — ${validation.errors?.length || 0} errors`}
              </div>
              {validation.errors?.length > 0 && (
                <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                  {validation.errors.map((e, i) => (
                    <div key={i} className="text-xs text-red-600">Row {e.row}: {e.error}</div>
                  ))}
                </div>
              )}
              {validation.warnings?.length > 0 && (
                <div className="mt-2 space-y-1">
                  {validation.warnings.map((w, i) => (
                    <div key={i} className="text-xs text-amber-600">Row {w.row}: {w.warning}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Import result */}
          {importResult && (
            <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
              <div className="text-sm font-semibold text-emerald-800">{importResult.message}</div>
              <div className="text-xs text-emerald-600 mt-1">
                Imported: {importResult.imported} | Skipped: {importResult.skipped}
                {importResult.errors?.length > 0 && ` | Errors: ${importResult.errors.length}`}
              </div>
              {importResult.errors?.length > 0 && (
                <div className="mt-2 space-y-1 max-h-24 overflow-y-auto">
                  {importResult.errors.map((e, i) => (
                    <div key={i} className="text-xs text-red-600">Row {e.row}: {e.error}</div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Danger Zone — Purge */}
      {selectedTenant && tenantStatus && (
        <div className="bg-white border border-red-200 rounded-lg p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-red-400 mb-3">Danger Zone — Purge Data</div>
          <p className="text-xs text-zinc-500 mb-3">Delete all records of a specific type for this tenant. Use before re-importing corrected data. Irreversible.</p>
          <div className="flex gap-2 flex-wrap">
            {['departments', 'employees', 'attendance', 'leave_requests', 'payroll', 'shifts', 'users'].map(type => (
              <button key={type} onClick={() => purge(type)}
                className="px-3 py-1.5 text-xs font-medium rounded border border-red-200 text-red-600 hover:bg-red-50 transition-colors">
                Purge {type.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
