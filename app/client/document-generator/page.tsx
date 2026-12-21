'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText, Printer, Copy, Check, Sparkles, Download, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DocumentGeneratorPage() {
  const [template, setTemplate] = useState<'rent' | 'cheque' | 'poa'>('rent');
  const [copied, setCopied] = useState(false);

  // Rental Agreement State
  const [rentForm, setRentForm] = useState({
    landlordName: 'Shyam Kumar Shrestha',
    landlordAddress: 'Kathmandu-32, Koteshwor, Nepal',
    landlordCitizenship: '27-01-70-12345 (Kathmandu)',
    tenantName: 'Hari Prasad Sharma',
    tenantAddress: 'Pokhara-08, Srijananagar, Kaski',
    tenantCitizenship: '45-02-74-09876 (Kaski)',
    propertyLocation: 'House No. 124, Ward No. 32, Tinkune, Kathmandu',
    premisesType: '3 Rooms on 1st Floor (Residential Purpose)',
    monthlyRentNPR: '25,000',
    securityDepositNPR: '50,000',
    agreementDurationMonths: '11',
    effectiveDateBS: '2081-08-01',
    electricityRatePerUnit: '15',
    waterChargeMonthly: '1,000',
  });

  // Cheque Dishonour Notice State
  const [chequeForm, setChequeForm] = useState({
    senderName: 'Bikash Adhikari',
    senderAddress: 'Lalitpur-04, Jawalakhel',
    senderPhone: '9841234567',
    recipientName: 'Ramesh Bahadur KC',
    recipientAddress: 'Kathmandu-10, Baneshwor',
    recipientPhone: '9851098765',
    bankName: 'Nabil Bank Limited, New Road Branch',
    chequeNumber: 'CHQ-89472109',
    chequeDateBS: '2081-07-15',
    chequeAmountNPR: '4,50,000',
    dishonourReason: 'Insufficient Funds (खतामा रकम अपुग)',
    dishonourDateBS: '2081-07-22',
    noticeWindowDays: '7',
  });

  // Power of Attorney State
  const [poaForm, setPoaForm] = useState({
    principalName: 'Gita Devi Poudel',
    principalCitizenship: '29-01-65-03421 (Lalitpur)',
    principalAddress: 'Lalitpur-14, Kumaripati',
    attorneyName: 'Advocate Krishna Prasad Bhattarai',
    attorneyBarId: 'BAR-NEP-2045-KTM',
    attorneyCitizenship: '27-01-55-11223 (Kathmandu)',
    courtName: 'Kathmandu District Court / Supreme Court of Nepal',
    caseSubject: 'Property Partition and Title Registration Appeal (अंश मुद्दा तथा जग्गा दर्ता)',
    powersAuthorized: 'Drafting petitions, producing witness testimonies, lodging court filings, signing compromise deeds (मिलापत्र), and representing before the Honorable Bench.',
    dateBS: '2081-08-05',
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Document draft copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  // Generated Text for Rental Agreement
  const rentDocumentText = `
                        घर / कोठा बहाल सम्झौता लिखत
           (नेपाल मुलुकी देवानी संहिता, २०७४ को परिच्छेद ९, दफा ६११–६२८ बमोजिम)

लिखितम् घरधनी श्री ${rentForm.landlordName}, नागरिकता नं. ${rentForm.landlordCitizenship}, स्थायी ठेगाना ${rentForm.landlordAddress} (यसपछि "प्रथम पक्ष" वा "घरधनी" भनिएको) ।

तथा बहालमा लिने श्री ${rentForm.tenantName}, नागरिकता नं. ${rentForm.tenantCitizenship}, स्थायी ठेगाना ${rentForm.tenantAddress} (यसपछि "दोस्रो पक्ष" वा "बहालवाला" भनिएको) ।

हामी दुबै पक्षहरू आपसमा राजीखुसीले निम्न सर्तहरू पालना गर्ने गरी यो घर/कोठा बहाल सम्झौता पत्रमा हस्ताक्षर गरी एक-एक प्रति बुझिलियौँः

१. बहालमा दिइएको सम्पत्तिको विवरण:
   - स्थान: ${rentForm.propertyLocation}
   - उपयोगको प्रयोजन: ${rentForm.premisesType}

२. मासिक बहाल रकम तथा भुक्तानी:
   - मासिक बहाल रकम: रु. ${rentForm.monthlyRentNPR}/- (अक्षरेपी: ....................................... मात्र) ।
   - प्रत्येक महिनाको ७ गतेभित्र दोस्रो पक्षले प्रथम पक्षलाई रकम भुक्तानी गरिसक्नुपर्नेछ ।

३. धरौटी (Security Deposit):
   - दोस्रो पक्षले सम्झौता सुरक्षण बापत रु. ${rentForm.securityDepositNPR}/- अग्रिम दाखिला गरेको छ । कोठा खाली गर्दा बक्यौता कट्टा गरी फिर्ता हुनेछ ।

४. बहाल अवधि:
   - यो सम्झौता मिति ${rentForm.effectiveDateBS} देखि लागू भई जम्मा ${rentForm.agreementDurationMonths} महिनासम्म कायम रहनेछ ।

५. बिजुली, पानी तथा फोहोर महसुल:
   - बिजुली प्रतियुनिट रु. ${rentForm.electricityRatePerUnit}/- तथा खानेपानी र फोहोर शुल्क मासिक रु. ${rentForm.waterChargeMonthly}/- दोस्रो पक्षले व्यहोर्नुपर्नेछ ।

६. अन्य सर्तहरू:
   - दोस्रो पक्षले बहालमा लिएको परिसर गैरकानूनी वा अनैतिक कार्यमा प्रयोग गर्न पाउने छैन ।
   - कोठा खाली गर्नुपर्दा कम्तीमा ३५ (पैँतिस) दिन अगावै लिखित जानकारी गराउनुपर्नेछ ।

यसमा लेखिएको व्यहोरा ठिक साँचो हो, फरक परे कानून बमोजिम सहुँला बुझाउँला भनी सहीछाप गरिदियौँ ।

---------------------------------------        ---------------------------------------
घरधनी (प्रथम पक्ष)                             बहालवाला (दोस्रो पक्ष)
नाम: ${rentForm.landlordName}                   नाम: ${rentForm.tenantName}
हस्ताक्षर: ...........................          हस्ताक्षर: ...........................
मिति: ${rentForm.effectiveDateBS}               मिति: ${rentForm.effectiveDateBS}
`.trim();

  // Generated Text for Cheque Notice
  const chequeDocumentText = `
                    चेक अनादर सम्बन्धी औपचारिक कानूनी सूचना
        (Negotiable Instruments Act, 2034 - बैंकिङ्ग कसूर तथा सजाय ऐन, २०६४)

मिति: ${chequeForm.dishonourDateBS}
प्रेषक:
श्री ${chequeForm.senderName}
ठेगाना: ${chequeForm.senderAddress}
सम्पर्क नं: ${chequeForm.senderPhone}

प्रापक:
श्री ${chequeForm.recipientName}
ठेगाना: ${chequeForm.recipientAddress}
सम्पर्क नं: ${chequeForm.recipientPhone}

विषय: चेक अनादर (Cheque Bounce) बापत रकम भुक्तानी सम्बन्धमा ।

महोदय,
तपाईं प्रापकले म प्रेषकलाई तिर्नुपर्ने पूर्व दायित्व बापत मिति ${chequeForm.chequeDateBS} को ${chequeForm.bankName} को चेक नं. ${chequeForm.chequeNumber} मार्फत रकम रु. ${chequeForm.chequeAmountNPR}/- (अक्षरेपी ......................... मात्र) को चेक काटी दिनुभएको थियो ।

उक्त चेक म प्रेषकले भुक्तानीका लागि बैंकमा प्रस्तुत गर्दा तपाईंको खातामा पर्याप्त मौज्दात नरहेको भनी मिति ${chequeForm.dishonourDateBS} मा बैंकले "${chequeForm.dishonourReason}" को व्यहोरा उल्लेख गरी चेक अनादर गरी फिर्ता गरिदिएको छ ।

अतः यो कानूनी सूचना पत्र प्राप्त भएको मितिले ${chequeForm.noticeWindowDays} (सात) दिनभित्र उल्लिखित रकम रु. ${chequeForm.chequeAmountNPR}/- म प्रेषकलाई चुक्ता भुक्तानी गर्नुहुन सूचित गरिन्छ ।

म्यादभित्र रकम भुक्तानी नगरेमा विनिमेय अधिकार पत्र ऐन, २०३४ तथा बैंकिङ्ग कसूर तथा सजाय ऐन, २०६४ बमोजिम सक्षम अदालत तथा नेपाल प्रहरीको केन्द्रीय अनुसन्धान ब्यूरो (CIB) मा फौजदारी अभियोग दायर गरिने व्यहोरा यसै कानूनी सूचना मार्फत गराइन्छ ।

हस्ताक्षर: .......................................
नाम: ${chequeForm.senderName}
`.trim();

  // Generated Text for Power of Attorney
  const poaDocumentText = `
                        सामान्य वारेसनामा लिखत
            (नेपाल मुलुकी देवानी कार्यविधि संहिता, २०७४ को दफा १४४ बमोजिम)

लिखितम् म वारेस दिने श्री ${poaForm.principalName}, नागरिकता नं. ${poaForm.principalCitizenship}, स्थायी ठेगाना ${poaForm.principalAddress} (यसपछि "मुख्य पक्ष" भनिएको) ।

म आफ्ना व्यक्तिगत तथा घरायसी व्यस्तताको कारण स्वयम् उपस्थित हुन नसक्ने भएकोले, मेरो तर्फबाट ${poaForm.courtName} मा विचाराधीन रहेको "${poaForm.caseSubject}" सम्बन्धी मुद्दामा आवश्यक सम्पूर्ण कानूनी कारबाही गर्न देहायका अधिवक्तालाई मेरो कानूनबमोजिमको वारेस नियुक्त गर्दछुः

नियुक्त वारेस अधिवक्ता:
श्री ${poaForm.attorneyName}
नेपाल बार काउन्सिल दर्ता नं.: ${poaForm.attorneyBarId}
नागरिकता नं.: ${poaForm.attorneyCitizenship}

वारेसलाई प्रत्यायोजित अख्तियारी:
१. ${poaForm.powersAuthorized}
२. निज वारेसले मेरो तर्फबाट गरेका सम्पूर्ण फिरादपत्र, प्रतिउत्तर, निवेदन, बयान, साक्षी प्रमाण तथा मिलापत्र लगायतका काम कारबाही म स्वयम् उपस्थित भई गरे सरह मान्य हुनेछ ।

यसमा लेखिएको व्यहोरा ठिक साँचो हो, कानून बमोजिम वारेसनामाको कागज गरी दिएँ ।

वारेस दिने मुख्य पक्ष:                          वारेस स्वीकार गर्ने अधिवक्ता:
नाम: ${poaForm.principalName}                  नाम: ${poaForm.attorneyName}
दस्तखत: ................................       दस्तखत: ................................
मिति: ${poaForm.dateBS}                        मिति: ${poaForm.dateBS}
`.trim();

  const currentPreviewText =
    template === 'rent'
      ? rentDocumentText
      : template === 'cheque'
      ? chequeDocumentText
      : poaDocumentText;

  return (
    <div className="min-h-screen bg-slate-50 pb-20 print:bg-white print:pb-0">
      {/* Top Banner */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-6 shadow-sm print:hidden">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/client/dashboard"
              className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-slate-700" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">⚖️</span>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Legal Document Generator
                </h1>
                <span className="text-xs bg-purple-100 text-purple-800 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Template Assistant
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Draft legally binding Nepalese agreements, legal notices, and deeds formatted under the Muluki Civil Code 2074.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopy(currentPreviewText)}
              className="btn-secondary text-xs flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Draft'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Template Selector Tabs */}
        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            onClick={() => setTemplate('rent')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              template === 'rent'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>🏠</span>
            <span>Tenancy / Rent Agreement (घर बहाल सम्झौता)</span>
          </button>
          <button
            onClick={() => setTemplate('cheque')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              template === 'cheque'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>💳</span>
            <span>Cheque Dishonour Notice (चेक बाउन्स सूचना)</span>
          </button>
          <button
            onClick={() => setTemplate('poa')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              template === 'poa'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>📜</span>
            <span>Power of Attorney (सामान्य वारेसनामा)</span>
          </button>
        </div>

        {/* 2-Column Builder Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Structured Form Fields */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 print:hidden">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <span>📝</span> Fill Legal Parties & Terms
              </h3>
              <span className="text-[11px] text-slate-400">Muluki Code Standard</span>
            </div>

            {template === 'rent' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Landlord Name (घरधनीको नाम):</label>
                  <input
                    className="input text-xs"
                    value={rentForm.landlordName}
                    onChange={(e) => setRentForm({ ...rentForm, landlordName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Landlord Citizenship / Address:</label>
                  <input
                    className="input text-xs"
                    value={rentForm.landlordCitizenship}
                    onChange={(e) => setRentForm({ ...rentForm, landlordCitizenship: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tenant Name (बहालवालाको नाम):</label>
                  <input
                    className="input text-xs"
                    value={rentForm.tenantName}
                    onChange={(e) => setRentForm({ ...rentForm, tenantName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tenant Citizenship / Address:</label>
                  <input
                    className="input text-xs"
                    value={rentForm.tenantCitizenship}
                    onChange={(e) => setRentForm({ ...rentForm, tenantCitizenship: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Rented Premises Description:</label>
                  <input
                    className="input text-xs"
                    value={rentForm.premisesType}
                    onChange={(e) => setRentForm({ ...rentForm, premisesType: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Monthly Rent (Rs. / रु.):</label>
                    <input
                      className="input text-xs"
                      value={rentForm.monthlyRentNPR}
                      onChange={(e) => setRentForm({ ...rentForm, monthlyRentNPR: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Deposit (Rs. / रु.):</label>
                    <input
                      className="input text-xs"
                      value={rentForm.securityDepositNPR}
                      onChange={(e) => setRentForm({ ...rentForm, securityDepositNPR: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Duration (Months):</label>
                    <input
                      className="input text-xs"
                      value={rentForm.agreementDurationMonths}
                      onChange={(e) => setRentForm({ ...rentForm, agreementDurationMonths: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Start Date (B.S.):</label>
                    <input
                      className="input text-xs"
                      value={rentForm.effectiveDateBS}
                      onChange={(e) => setRentForm({ ...rentForm, effectiveDateBS: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {template === 'cheque' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Sender Name (म प्रेषक):</label>
                  <input
                    className="input text-xs"
                    value={chequeForm.senderName}
                    onChange={(e) => setChequeForm({ ...chequeForm, senderName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Recipient Name (चेक काट्ने ऋणी):</label>
                  <input
                    className="input text-xs"
                    value={chequeForm.recipientName}
                    onChange={(e) => setChequeForm({ ...chequeForm, recipientName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Drawn Bank & Branch:</label>
                  <input
                    className="input text-xs"
                    value={chequeForm.bankName}
                    onChange={(e) => setChequeForm({ ...chequeForm, bankName: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Cheque Number:</label>
                    <input
                      className="input text-xs"
                      value={chequeForm.chequeNumber}
                      onChange={(e) => setChequeForm({ ...chequeForm, chequeNumber: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Amount (Rs. / रु.):</label>
                    <input
                      className="input text-xs"
                      value={chequeForm.chequeAmountNPR}
                      onChange={(e) => setChequeForm({ ...chequeForm, chequeAmountNPR: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Cheque Issue Date (B.S.):</label>
                    <input
                      className="input text-xs"
                      value={chequeForm.chequeDateBS}
                      onChange={(e) => setChequeForm({ ...chequeForm, chequeDateBS: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Dishonour Date (B.S.):</label>
                    <input
                      className="input text-xs"
                      value={chequeForm.dishonourDateBS}
                      onChange={(e) => setChequeForm({ ...chequeForm, dishonourDateBS: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Pay-up Window (Days):</label>
                  <input
                    className="input text-xs"
                    value={chequeForm.noticeWindowDays}
                    onChange={(e) => setChequeForm({ ...chequeForm, noticeWindowDays: e.target.value })}
                  />
                </div>
              </div>
            )}

            {template === 'poa' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Principal Name (वारेस दिने):</label>
                  <input
                    className="input text-xs"
                    value={poaForm.principalName}
                    onChange={(e) => setPoaForm({ ...poaForm, principalName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Principal Citizenship:</label>
                  <input
                    className="input text-xs"
                    value={poaForm.principalCitizenship}
                    onChange={(e) => setPoaForm({ ...poaForm, principalCitizenship: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Appointed Advocate Name:</label>
                  <input
                    className="input text-xs"
                    value={poaForm.attorneyName}
                    onChange={(e) => setPoaForm({ ...poaForm, attorneyName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Bar Council ID:</label>
                  <input
                    className="input text-xs"
                    value={poaForm.attorneyBarId}
                    onChange={(e) => setPoaForm({ ...poaForm, attorneyBarId: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Court Tier & Jurisdiction:</label>
                  <input
                    className="input text-xs"
                    value={poaForm.courtName}
                    onChange={(e) => setPoaForm({ ...poaForm, courtName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Case Subject (मुद्दा विषय):</label>
                  <input
                    className="input text-xs"
                    value={poaForm.caseSubject}
                    onChange={(e) => setPoaForm({ ...poaForm, caseSubject: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Live Printable Document Preview */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-300 p-8 shadow-sm space-y-6 print:border-none print:shadow-none print:p-0">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-900" />
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">
                  Live Legal Draft Preview
                </span>
              </div>
              <span className="text-[11px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                Ready to Print / Notarize
              </span>
            </div>

            {/* Official Legal Document Rendering */}
            <div className="font-serif text-slate-900 leading-relaxed whitespace-pre-wrap text-xs md:text-sm bg-amber-50/20 p-6 rounded-xl border border-amber-100 print:bg-white print:border-none print:p-0">
              {currentPreviewText}
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 print:hidden">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-900" />
                Compliant with Nepal Muluki Civil Code 2074 & Evidence Act 2031
              </span>
              <span>Draft generated via The Legal Hub Assistant</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
