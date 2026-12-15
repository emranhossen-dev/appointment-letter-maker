import type { BatchEmployeeInput } from '../types/appointment';
import { COMPANY_IDS, normalizeCompanyId } from '../constants/companyPresets';

/** Split one CSV line, respecting double-quoted fields. */
const splitCsvLine = (line: string): string[] => {
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { out.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  out.push(cur.trim());
  return out;
};

/** Accept YYYY-MM-DD, DD-MM-YYYY and DD/MM/YYYY; return YYYY-MM-DD. */
export const normalizeDate = (value: string): string => {
  const v = value.trim();
  let m = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = v.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return v;
};

export interface CsvParseResult {
  employees: BatchEmployeeInput[];
  errors: string[];
}

/**
 * Bulk CSV format (header row optional):
 *   company, name, designation, date, salary [, department]
 * e.g. yazmart, Emran Hossen, Content Creator, 10-10-2026, 8000
 * Legacy format still works: name, designation, salary, date
 */
export const parseBulkCsv = (text: string): CsvParseResult => {
  const employees: BatchEmployeeInput[] = [];
  const errors: string[] = [];
  const lines = text.split(/\r?\n/).filter((l) => l.trim());

  lines.forEach((line, index) => {
    const parts = splitCsvLine(line);
    const first = normalizeCompanyId(parts[0] || '');
    if (index === 0 && (first === 'company' || first === 'name')) return; // header

    if (COMPANY_IDS.includes(first)) {
      const [, name, designation, date, salary, department] = parts;
      if (!name || !designation) {
        errors.push(`Line ${index + 1}: name/designation missing`);
        return;
      }
      const d = normalizeDate(date || '');
      employees.push({
        id: `${Date.now()}-${index}`,
        companyId: first,
        name,
        designation,
        department: department || '',
        baseSalary: parseInt((salary || '').replace(/[^\d]/g, ''), 10) || 0,
        issueDate: d,
        joiningDate: d,
      });
    } else if (parts.length >= 2 && !/^\d+$/.test(parts[0])) {
      // Legacy: Name, Designation, Salary, Date
      const d = normalizeDate(parts[3] || '');
      employees.push({
        id: `${Date.now()}-${index}`,
        name: parts[0],
        designation: parts[1] || '',
        department: '',
        baseSalary: parseInt((parts[2] || '').replace(/[^\d]/g, ''), 10) || 0,
        issueDate: d,
        joiningDate: d,
      });
    } else {
      errors.push(`Line ${index + 1}: unknown company id "${parts[0]}" (use: ${COMPANY_IDS.join(', ')})`);
    }
  });

  return { employees, errors };
};
