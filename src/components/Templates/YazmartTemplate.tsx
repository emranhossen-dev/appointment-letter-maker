import React from 'react';
import type { AppointmentLetterData } from '../../types/appointment';
import { formatDateDisplay } from '../../utils/formatters';
import { EditableText } from './EditableText';

interface TemplateProps {
  data: AppointmentLetterData;
  onUpdate?: (updated: AppointmentLetterData) => void;
}

export const YazmartTemplate: React.FC<TemplateProps> = ({ data, onUpdate }) => {
  const { company, employee, compensation, style } = data;
  const primaryColor = style.primaryColor || '#1d4ed8'; // Royal Blue

  const updateCompany = (field: string, val: string) => {
    if (onUpdate) onUpdate({ ...data, company: { ...company, [field]: val } });
  };

  const updateEmployee = (field: string, val: string) => {
    if (onUpdate) onUpdate({ ...data, employee: { ...employee, [field]: val } });
  };


  return (
    <div className="a4-sheet full-bleed text-slate-800 relative bg-white flex flex-col justify-between p-0 shadow-2xl font-sans overflow-hidden h-[297mm] min-h-[297mm] max-h-[297mm] box-border">
      
      {/* Main Upper Content Area */}
      <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between z-10 relative">
        <div>
          {/* Top Dual Accent Color Bar */}
          <div className="flex -mx-6 -mt-6 sm:-mx-8 sm:-mt-8 mb-4">
            <div className="h-3 w-3/4 bg-blue-600" style={{ backgroundColor: primaryColor }} />
            <div className="h-3 w-1/4 bg-amber-500" />
          </div>

          {/* Header Row */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-3.5 mb-4">
            {/* Left: YazMart Logo */}
            <div className="flex items-center gap-3">
              {company.logoUrl ? (
                <img src={company.logoUrl} alt={company.name} className="h-24 object-contain" />
              ) : (
                <div>
                    <div className="text-3xl font-black tracking-tight leading-none text-slate-800">
                      <EditableText value={company.name} onChange={(v) => updateCompany('name', v)} />
                    </div>
                    {company.tagline?.trim() ? (
                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1 border-t border-slate-300 pt-0.5">
                        <EditableText value={company.tagline} onChange={(v) => updateCompany('tagline', v)} />
                      </p>
                    ) : null}
                  </div>
              )}
            </div>

            {/* Right: Header Contact Info */}
            <div className="text-right text-xs sm:text-sm text-slate-600 space-y-0.5 font-sans leading-tight">
              <p className="font-bold text-slate-900 text-sm sm:text-base">
                <EditableText value={company.name} onChange={(v) => updateCompany('name', v)} />
              </p>
              {company.address?.trim() ? (
                <p className="text-slate-700">
                  <EditableText value={company.address} onChange={(v) => updateCompany('address', v)} />
                </p>
              ) : null}
              {company.city?.trim() ? (
                <p className="text-slate-700">
                  <EditableText value={company.city} onChange={(v) => updateCompany('city', v)} />
                </p>
              ) : null}
              {(company.phone?.trim() || company.email?.trim()) ? (
                <p className="text-slate-600">
                  {company.phone?.trim() ? <span>T: <EditableText value={company.phone} onChange={(v) => updateCompany('phone', v)} /></span> : null}
                  {company.phone?.trim() && company.email?.trim() ? <span> | </span> : null}
                  {company.email?.trim() ? <span>E: <EditableText value={company.email} onChange={(v) => updateCompany('email', v)} /></span> : null}
                </p>
              ) : null}
              {company.website ? (
                <p className="font-bold text-blue-600">
                  <EditableText value={company.website} onChange={(v) => updateCompany('website', v)} />
                </p>
              ) : null}
            </div>
          </div>

          <h1 className="text-center text-[26px] font-bold mt-4 mb-6" style={{ color: primaryColor }}>Letter of Appointment</h1>

          <div className="flex justify-between items-start text-sm">
            <div>
              <p>To:</p>
              <p className="font-semibold"><EditableText value={employee.name} onChange={(v) => updateEmployee('name', v)} /></p>
              {employee.address?.trim() && <p><EditableText value={employee.address} onChange={(v) => updateEmployee('address', v)} /></p>}
              {employee.department?.trim() && <p>{employee.department}</p>}
            </div>
            <p><EditableText value={formatDateDisplay(employee.issueDate, 'en')} onChange={(v) => updateEmployee('issueDate', v)} /></p>
          </div>

          <p className="font-bold text-sm mt-6">
            Subject: Letter of Appointment for the post{' '}
            <EditableText value={employee.designation} onChange={(v) => updateEmployee('designation', v)} />
          </p>

          <div className="text-sm leading-relaxed mt-5 space-y-4 text-slate-800 text-justify">
            <p className="font-semibold">Dear {employee.name},</p>
            <p>
              We are pleased to inform you that you have been selected for the position of {employee.designation} at
              {' '}{company.name}, effective from {formatDateDisplay(employee.joiningDate, 'en')}. Your skills,
              dedication, and enthusiasm align with our vision and goals.
            </p>
            <p>
              In this role, you will contribute to our team with your expertise and creative ideas. We believe your
              dedication will help strengthen {company.name} and achieve continued growth and success.
            </p>
            <p>
              Your appointment includes the agreed compensation and employment terms in accordance with {company.name}'s
              policies. Your basic salary will be BDT {compensation.baseSalary.toLocaleString()} per month.
            </p>
            <p>Please confirm your acceptance of this offer by signing and returning this letter.</p>
            <p>
              We look forward to welcoming you to {company.name} and working together to build our brand and achieve
              continued growth and success.
            </p>
          </div>

          <div className="mt-10 flex justify-end">
            <div className="w-56 text-sm">
              <p className="font-semibold mb-14">Sincerely,</p>
              {company.signatureUrl ? (
                <img src={company.signatureUrl} alt="Founder signature" className="h-12 object-contain mb-1" />
              ) : (
                <div className="border-t border-slate-400 mb-2" />
              )}
              <p className="font-semibold"><EditableText value={company.signatoryName || 'Founder'} onChange={(v) => updateCompany('signatoryName', v)} /></p>
              <p><EditableText value={company.signatoryTitle || 'Founder'} onChange={(v) => updateCompany('signatoryTitle', v)} /></p>
              <p>{company.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pinned Bottom Footer Banner (Company Name, Address, Website, Phone, Email) */}
      <div 
        className="w-full text-white px-7 py-3 mt-auto flex flex-col sm:flex-row items-center justify-between text-xs sm:text-sm gap-2 shrink-0 font-sans print:bg-[#1d4ed8] print:text-white z-20"
        style={{ backgroundColor: primaryColor }}
      >
        <div className="text-center sm:text-left leading-tight">
          <p className="font-bold text-amber-300 text-sm">
            <EditableText value={company.name} onChange={(v) => updateCompany('name', v)} />
            {company.tagline?.trim() ? <span className="font-normal text-white ml-1.5 opacity-90 text-xs">— {company.tagline}</span> : null}
          </p>
          {company.address?.trim() ? (
            <p className="text-xs opacity-90">
              <EditableText value={company.address} onChange={(v) => updateCompany('address', v)} />
            </p>
          ) : null}
        </div>

        <div className="text-center sm:text-right leading-tight">
          {(company.phone?.trim() || company.email?.trim()) ? (
            <p className="text-[10px] opacity-95 font-medium">
              {company.phone?.trim() ? <span>T: <EditableText value={company.phone} onChange={(v) => updateCompany('phone', v)} /></span> : null}
              {company.phone?.trim() && company.email?.trim() ? <span> | </span> : null}
              {company.email?.trim() ? <span>E: <EditableText value={company.email} onChange={(v) => updateCompany('email', v)} /></span> : null}
            </p>
          ) : null}
          {company.website ? (
            <p className="font-bold text-amber-300 text-[11px]">
              <EditableText value={company.website} onChange={(v) => updateCompany('website', v)} />
            </p>
          ) : null}
        </div>
      </div>

    </div>
  );
};
