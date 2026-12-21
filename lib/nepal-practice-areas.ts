export interface PracticeAreaOption {
  value: string;
  label: string;
}

/**
 * Comprehensive list of legal practice areas under Nepal Law
 * (Muluki Codes, Supreme/High/District Court jurisdictions & specialized tribunals).
 */
export const NEPAL_PRACTICE_AREAS: PracticeAreaOption[] = [
  { value: 'Criminal', label: 'Criminal Law (मुलुकी अपराध संहिता)' },
  { value: 'Civil', label: 'Civil Litigation (मुलुकी देवानी संहिता)' },
  { value: 'Corporate', label: 'Corporate & Company Law' },
  { value: 'Family', label: 'Family, Divorce & Inheritance' },
  { value: 'Property', label: 'Property, Land & Malpot' },
  { value: 'Labor', label: 'Labor & Employment Law' },
  { value: 'Tax', label: 'Taxation & Revenue Tribunal' },
  { value: 'Constitutional', label: 'Constitutional & Writ Jurisdiction' },
  { value: 'Immigration', label: 'Immigration, Visa & Citizenship' },
  { value: 'Intellectual Property', label: 'Intellectual Property (Trademark, Patent & Copyright)' },
  { value: 'Banking & Finance', label: 'Banking, Finance & Cheque Bounce (NI Act)' },
  { value: 'Cyber Law', label: 'Cyber Crime & Electronic Transaction Act' },
  { value: 'FDI & Foreign Investment', label: 'Foreign Direct Investment (FDI) & FITTA' },
  { value: 'Arbitration & ADR', label: 'Arbitration, Mediation & ADR' },
  { value: 'Real Estate & Construction', label: 'Real Estate, Tenancy & Construction' },
  { value: 'Cooperative & Microfinance', label: 'Cooperative & Microfinance Disputes' },
  { value: 'Consumer Protection', label: 'Consumer Protection & Competition Law' },
  { value: 'Environmental & Forestry', label: 'Environmental, Forest & Land Acquisition' },
  { value: 'Energy & Hydropower', label: 'Energy, Hydropower & Infrastructure' },
  { value: 'Insurance', label: 'Insurance & Motor Accident Claims' },
  { value: 'Human Rights', label: 'Human Rights & Public Interest Litigation (PIL)' },
  { value: 'Administrative & Service', label: 'Administrative & Civil Service Law' },
  { value: 'Public Procurement', label: 'Public Procurement & Government Contracts' },
  { value: 'Medical & Healthcare', label: 'Medical Negligence & Healthcare Law' },
  { value: 'Media & Telecom', label: 'Media, Defamation & Telecommunication' },
  { value: 'Aviation & Tourism', label: 'Aviation, Hospitality & Tourism Law' },
  { value: 'Election & Local Governance', label: 'Election & Local Governance Law' },
  { value: 'Customs & International Trade', label: 'Customs, Import/Export & Trade Law' },
];
