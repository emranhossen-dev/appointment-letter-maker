import React, { useState } from 'react';
import type { AppointmentLetterData, BatchEmployeeInput } from '../../types/appointment';
import { Users, Plus, Trash2, Printer, FileSpreadsheet, CheckCircle2, ChevronRight, Download } from 'lucide-react';
import { exportBatchPdfsZip } from '../../utils/batchPdfZip';
import { parseBulkCsv } from '../../utils/bulkCsv';
import { COMPANY_IDS, getCompanyPreset } from '../../constants/companyPresets';

interface BatchGeneratorProps {
  data: AppointmentLetterData;
  onChange: (updated: AppointmentLetterData) => void;
}

export const BatchGenerator: React.FC<BatchGeneratorProps> = ({ data, onChange }) => {
  // Restore the imported batch when returning from another tab
  // (Company Info logo/sign etc.) instead of resetting to samples.
  const [employees, setEmployees] = useState<BatchEmployeeInput[]>(
    data.batchEmployees && data.batchEmployees.length > 0 ? data.batchEmployees : [
    {
      id: '1',
      name: 'Md Ibrahim Khalil',
      designation: data.employee.designation || 'Web Designer',
      department: data.employee.department || '',
      baseSalary: data.compensation.baseSalary || 18000,
      issueDate: data.employee.issueDate || '2026-05-02',
      joiningDate: data.employee.joiningDate || '2026-05-02',
    },
    {
      id: '2',
      name: 'Rahima Khatun',
      designation: 'Operations Executive',
      department: data.employee.department || '',
      baseSalary: 15500,
      issueDate: data.employee.issueDate || '2026-05-02',
      joiningDate: data.employee.joiningDate || '2026-05-02',
    },
    {
      id: '3',
      name: 'Nasrin Sultana',
      designation: 'Accounts Officer',
      department: data.employee.department || '',
      baseSalary: 18000,
      issueDate: data.employee.issueDate || '2026-05-02',
      joiningDate: data.employee.joiningDate || '2026-05-02',
    },
  ]);

  const [activeEmployeeId, setActiveEmployeeId] = useState<string>(
    data.batchEmployees && data.batchEmployees.length > 0 ? data.batchEmployees[0].id : '1',
  );
  const [showCsvImporter, setShowCsvImporter] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [isZipping, setIsZipping] = useState(false);

  React.useEffect(() => {
    if (!data.batchEmployees || data.batchEmployees.length === 0) {
      applyEmployeeToLetter(employees[0], employees);
    }
  }, []);

  const handleAddEmployee = () => {
    const newEmp: BatchEmployeeInput = {
      id: Date.now().toString(),
      name: `Employee ${employees.length + 1}`,
      designation: data.employee.designation || 'Hand Stitcher',
      department: data.employee.department || 'Production',
      baseSalary: data.compensation.baseSalary || 12000,
      issueDate: data.employee.issueDate || new Date().toISOString().split('T')[0],
      joiningDate: data.employee.joiningDate || new Date().toISOString().split('T')[0],
    };

    const updatedList = [...employees, newEmp];
    setEmployees(updatedList);
    applyEmployeeToLetter(newEmp, updatedList);
  };

  const handleUpdateEmployee = (id: string, field: keyof BatchEmployeeInput, value: any) => {
    handleUpdateEmployeeFields(id, { [field]: value } as Partial<BatchEmployeeInput>);
  };

  const handleUpdateEmployeeFields = (id: string, fields: Partial<BatchEmployeeInput>) => {
    const updated = employees.map((emp) => (emp.id === id ? { ...emp, ...fields } : emp));
    setEmployees(updated);

    const active = updated.find((e) => e.id === (id === activeEmployeeId ? id : activeEmployeeId)) || updated[0];
    applyEmployeeToLetter(active, updated);
  };

  const handleDeleteEmployee = (id: string) => {
    if (employees.length <= 1) {
      alert('You must keep at least one employee in the batch.');
      return;
    }
    const filtered = employees.filter((e) => e.id !== id);
    setEmployees(filtered);
    const nextActive = filtered.find(e => e.id === activeEmployeeId) || filtered[0];
    setActiveEmployeeId(nextActive.id);
    applyEmployeeToLetter(nextActive, filtered);
  };

  const applyEmployeeToLetter = (emp: BatchEmployeeInput, currentList: BatchEmployeeInput[] = employees) => {
    setActiveEmployeeId(emp.id);
    const preset = getCompanyPreset(emp.companyId);
    const base = preset || data;
    onChange({
      ...base,
      company: {
        ...base.company,
        logoUrl: base.company.logoUrl || data.company.logoUrl,
        signatureUrl: data.company.signatureUrl || base.company.signatureUrl,
        stampUrl: data.company.stampUrl || base.company.stampUrl,
      },
      batchEmployees: currentList,
      employee: {
        ...base.employee,
        name: emp.name,
        designation: emp.designation,
        department: emp.department || '',
        issueDate: emp.issueDate,
        joiningDate: emp.joiningDate,
      },
      compensation: {
        ...base.compensation,
        baseSalary: emp.baseSalary,
        components: base.compensation.components.map((c) =>
          /basic/i.test(c.name) ? { ...c, amount: emp.baseSalary } : c,
        ),
      },
    });
  };

  const applyParsedCsv = (text: string) => {
    const { employees: parsed, errors } = parseBulkCsv(text);
    if (parsed.length > 0) {
      setEmployees(parsed);
      setActiveEmployeeId(parsed[0].id);
      applyEmployeeToLetter(parsed[0], parsed);
      setShowCsvImporter(false);
      setCsvText('');
    }
    if (errors.length > 0) alert(errors.join('\n'));
    else if (parsed.length === 0)
      alert('Invalid CSV. Format: company, Name, Designation, Date, Salary');
  };

  const handleParseCsv = () => {
    if (csvText.trim()) applyParsedCsv(csvText);
  };

  const handleCsvFile = async (file: File | undefined) => {
    if (file) applyParsedCsv(await file.text());
  };

  const handleBatchPrint = () => {
    window.print();
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      await exportBatchPdfsZip(employees.map((e) => e.name));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'ZIP download failed.');
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Badge */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="font-semibold text-slate-200 text-base">Bulk Employee Batch Generator</h3>
            <p className="text-[11px] text-slate-400">Generate appointment letters for all employees at once</p>
          </div>
        </div>
        <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] px-2.5 py-1 rounded-full font-mono uppercase font-bold">
          {employees.length} Employees
        </span>
      </div>

      {/* CSV / Multi-Line Import Collapsible */}
      <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
        <button
          type="button"
          onClick={() => setShowCsvImporter(!showCsvImporter)}
          className="w-full flex items-center justify-between text-xs font-semibold text-amber-400 hover:text-amber-300 transition cursor-pointer"
        >
          <div className="flex items-center gap-1.5">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Paste Bulk List / CSV (Quick Auto-Fill)</span>
          </div>
          <ChevronRight className={`w-4 h-4 transition-transform ${showCsvImporter ? 'rotate-90' : ''}`} />
        </button>

        {showCsvImporter && (
          <div className="pt-2 space-y-2">
            <p className="text-[11px] text-slate-400 leading-snug">
              Company ID diye line-by-line likhun ba CSV file import korun: <br />
              <code className="text-amber-300 font-mono">company, Name, Designation, Date, Salary, Department</code>
              <br />
              <span className="text-slate-500">Company IDs: {COMPANY_IDS.join(', ')}</span>
            </p>
            <textarea
              rows={3}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="yazmart, Emran Hossen, Content Creator, 10-10-2026, 8000&#10;creative-decore, Fatema Begum, Senior Hand Stitcher, 15-08-2026, 15000, Production"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={handleParseCsv}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold transition cursor-pointer"
            >
              Parse & Generate All
            </button>
            <label className="ml-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer inline-block">
              Import CSV File
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => handleCsvFile(e.target.files?.[0])}
              />
            </label>
          </div>
        )}
      </div>

      {/* Active Employee Switcher Pills */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
          Select Employee to Preview
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {employees.map((emp, index) => {
            const isActive = emp.id === activeEmployeeId;
            return (
              <button
                key={emp.id}
                type="button"
                onClick={() => applyEmployeeToLetter(emp)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer border ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold border-amber-400 shadow'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                <span>#{index + 1} {emp.name || 'Unnamed'}</span>
                {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-slate-950" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Employee List Edit Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block">
            Batch Employee Table
          </label>
          <button
            type="button"
            onClick={handleAddEmployee}
            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Row</span>
          </button>
        </div>

        <div className="space-y-3">
          {employees.map((emp, index) => (
            <div
              key={emp.id}
              className={`p-3 rounded-xl border transition ${
                emp.id === activeEmployeeId
                  ? 'bg-slate-900 border-amber-500 ring-1 ring-amber-500/30'
                  : 'bg-slate-900/40 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-amber-400">Employee #{index + 1}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyEmployeeToLetter(emp)}
                    className="text-[11px] text-blue-400 hover:underline cursor-pointer"
                  >
                    View Letter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEmployee(emp.id)}
                    className="text-slate-500 hover:text-red-400 transition cursor-pointer"
                    title="Remove Employee"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Form Input Grid for Employee */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Company ID</label>
                  <select
                    value={emp.companyId || ''}
                    onChange={(e) => handleUpdateEmployee(emp.id, 'companyId', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-amber-500"
                  >
                    <option value="">Current company</option>
                    {COMPANY_IDS.map((id) => (
                      <option key={id} value={id}>{id}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Department</label>
                  <input
                    type="text"
                    value={emp.department || ''}
                    onChange={(e) => handleUpdateEmployee(emp.id, 'department', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Marketing"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Name</label>
                  <input
                    type="text"
                    value={emp.name}
                    onChange={(e) => handleUpdateEmployee(emp.id, 'name', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Fatema Begum"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Designation</label>
                  <input
                    type="text"
                    value={emp.designation}
                    onChange={(e) => handleUpdateEmployee(emp.id, 'designation', e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    placeholder="e.g. Senior Hand Stitcher"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Salary (Monthly BDT)</label>
                  <input
                    type="number"
                    value={emp.baseSalary}
                    onChange={(e) => handleUpdateEmployee(emp.id, 'baseSalary', parseInt(e.target.value) || 0)}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-amber-500"
                    placeholder="15000"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-0.5">Appointment Date</label>
                  <input
                    type="date"
                    value={emp.issueDate}
                    onChange={(e) =>
                      handleUpdateEmployeeFields(emp.id, {
                        issueDate: e.target.value,
                        joiningDate: e.target.value,
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Print All Button */}
      <div className="pt-2 space-y-2">
        <button
          type="button"
          onClick={handleBatchPrint}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print All {employees.length} Appointment Letters</span>
        </button>
        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={isZipping}
          className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>{isZipping ? 'Preparing ZIP...' : `Download ${employees.length} PDFs (ZIP, name-wise)`}</span>
        </button>
      </div>
    </div>
  );
};
