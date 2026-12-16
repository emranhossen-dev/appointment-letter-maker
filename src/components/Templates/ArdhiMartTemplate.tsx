import React from 'react';
import type { AppointmentLetterData } from '../../types/appointment';
import { formatDateDisplay } from '../../utils/formatters';
import { EditableText } from './EditableText';
import { Phone, Mail, Globe } from 'lucide-react';
import { ARDHIMART_SIGNATURE } from '../../constants/companyLogos';

interface TemplateProps {
  data: AppointmentLetterData;
  onUpdate?: (updated: AppointmentLetterData) => void;
}

/** ArdhiMart letter pad — matches the supplied reference letter. */
export const ArdhiMartTemplate: React.FC<TemplateProps> = ({ data, onUpdate }) => {
  const { company, employee, compensation } = data;
  const updateCompany = (field: string, val: string) =>
    onUpdate && onUpdate({ ...data, company: { ...company, [field]: val } });
  const updateEmployee = (field: string, val: string) =>
    onUpdate && onUpdate({ ...data, employee: { ...employee, [field]: val } });

  return (
    <div className="a4-sheet full-bleed text-slate-800 relative bg-white flex flex-col justify-between p-0 shadow-2xl font-sans overflow-hidden h-[297mm] min-h-[297mm] max-h-[297mm] box-border">
      <div className="px-12 pt-8 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            {company.logoUrl ? (
              <img src={company.logoUrl} alt={company.name} className="h-14 object-contain" />
            ) : (
              <>
                <div className="text-3xl font-extrabold leading-none">
                  <span className="text-[#1b3a6b]">Ardhi</span>
                  <span className="text-orange-500">Mart</span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  <EditableText value={company.tagline || 'Ultimate Gifts Solution'} onChange={(v) => updateCompany('tagline', v)} />
                </p>
              </>
            )}
          </div>
          <div className="text-right text-xs text-slate-700 space-y-1 pt-1">
            <p className="flex items-center justify-end gap-1.5"><Phone className="w-3.5 h-3.5 text-amber-500" /><EditableText value={company.phone} onChange={(v) => updateCompany('phone', v)} /></p>
            <p className="flex items-center justify-end gap-1.5"><Mail className="w-3.5 h-3.5 text-amber-500" /><EditableText value={company.email} onChange={(v) => updateCompany('email', v)} /></p>
            <p className="flex items-center justify-end gap-1.5"><Globe className="w-3.5 h-3.5 text-amber-500" /><EditableText value={company.website} onChange={(v) => updateCompany('website', v)} /></p>
          </div>
        </div>
        <div className="border-t-2 border-[#1b3a6b] mt-3" />
        <div className="border-t border-orange-400 mt-[3px]" />

        <h1 className="text-center text-[26px] font-bold text-[#1b3a6b] mt-6 mb-6">Letter of Appointment</h1>

        <div className="flex justify-between items-start text-sm">
          <div>
            <p>To:</p>
            <p className="font-semibold">
              <EditableText value={employee.name} onChange={(v) => updateEmployee('name', v)} />
            </p>
            {employee.address?.trim() && (
              <p><EditableText value={employee.address} onChange={(v) => updateEmployee('address', v)} /></p>
            )}
            {employee.department?.trim() && <p>{employee.department}</p>}
          </div>
          <p>
            <EditableText value={formatDateDisplay(employee.issueDate, 'en')} onChange={(v) => updateEmployee('issueDate', v)} />
          </p>
        </div>

        <p className="font-bold text-sm mt-6">
          Subject: Letter of Appointment for the post{' '}
          <EditableText value={employee.designation} onChange={(v) => updateEmployee('designation', v)} />
        </p>

        <div className="text-sm leading-relaxed mt-5 space-y-4 text-slate-800 text-justify">
          <p className="font-semibold">Dear {employee.name},</p>
          <p>
            We are pleased to inform you that you have been selected for the position of {employee.designation} at
            ArdhiMart, effective from {formatDateDisplay(employee.joiningDate, 'en')}. Your creativity, communication
            skills, and enthusiasm for digital content align with our brand's vision and marketing goals.
          </p>
          <p>
            In this role, you will contribute to creating engaging content, developing creative ideas, and promoting
            ArdhiMart's products across digital platforms. We believe your creativity and dedication will help
            strengthen our brand presence and connect with our audience.
          </p>
          <p>
            Your appointment includes the agreed compensation and employment terms in accordance with ArdhiMart's
            policies. Your basic salary will be BDT {compensation.baseSalary.toLocaleString()} per month.
          </p>
          <p>Please confirm your acceptance of this offer by signing and returning this letter.</p>
          <p>
            We look forward to welcoming you to ArdhiMart and working together to build our brand and achieve
            continued growth and success.
          </p>
        </div>

        {/* Founder signature only */}
        <div className="mt-auto flex justify-end pb-6">
          <div className="w-56 text-sm">
            <p className="font-semibold mb-14">Sincerely,</p>
            {(company.signatureUrl || ARDHIMART_SIGNATURE) ? (
              <img src={company.signatureUrl || ARDHIMART_SIGNATURE} alt="Founder signature" className="h-12 object-contain mb-1" />
            ) : (
              <div className="border-t border-slate-400 mb-2" />
            )}
            <p className="font-semibold">
              <EditableText value={company.signatoryName || 'Founder'} onChange={(v) => updateCompany('signatoryName', v)} />
            </p>
            <p>
              <EditableText value={company.signatoryTitle || 'Founder'} onChange={(v) => updateCompany('signatoryTitle', v)} />
            </p>
            <p>ArdhiMart</p>
          </div>
        </div>
      </div>

      {/* Bottom color band like the reference pad */}
      <div className="h-5 w-full flex">
        <div className="flex-1 bg-[#1b3a6b]" />
        <div className="w-40 bg-orange-500" />
        <div className="w-24 bg-amber-400" />
        <div className="w-16 bg-teal-500" />
      </div>
    </div>
  );
};
