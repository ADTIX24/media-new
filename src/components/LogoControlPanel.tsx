import React, { useRef, useState } from 'react';
import { CheckCircle2, ImagePlus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';

interface AdixBrandLogoProps {
  logoDataUrl: string | null;
  placement: 'header' | 'hero' | 'footer';
  testId: string;
}

export const AdixBrandLogo: React.FC<AdixBrandLogoProps> = ({
  logoDataUrl,
  placement,
  testId,
}) => {
  if (logoDataUrl) {
    const sizeClasses =
      placement === 'header'
        ? 'h-12 md:h-14 w-auto max-w-[210px]'
        : placement === 'hero'
          ? 'h-16 md:h-20 w-auto max-w-[280px] mb-3'
          : 'h-20 md:h-24 w-auto max-w-[280px] mx-auto';

    return (
      <img
        src={logoDataUrl}
        alt="ADIX Media"
        data-testid={testId}
        data-logo-mode="custom"
        className={`${sizeClasses} object-contain bg-transparent block select-none`}
        style={{ objectFit: 'contain', backgroundColor: 'transparent' }}
      />
    );
  }

  if (placement === 'hero') {
    return (
      <span
        data-testid={testId}
        data-logo-mode="default-text"
        dir="ltr"
        className="inline-flex items-baseline gap-2 font-display font-black tracking-tight text-2xl md:text-3xl text-white mb-2 bg-transparent select-none"
      >
        <span>
          ADI
          <span className="bg-gradient-to-l from-sky-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
            X
          </span>
        </span>
        <span className="text-base md:text-lg font-bold text-[#D4AF37]">Media</span>
      </span>
    );
  }

  if (placement === 'footer') {
    return (
      <span
        data-testid={testId}
        data-logo-mode="default-text"
        dir="ltr"
        className="inline-flex items-baseline justify-center gap-2 font-display font-black tracking-tight text-3xl md:text-4xl text-white mx-auto bg-transparent select-none"
      >
        <span>
          ADI
          <span className="bg-gradient-to-tr from-sky-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
            X
          </span>
        </span>
        <span className="text-sm md:text-base font-bold text-[#D4AF37] tracking-widest uppercase">
          MEDIA
        </span>
      </span>
    );
  }

  return (
    <span
      data-testid={testId}
      data-logo-mode="default-text"
      dir="ltr"
      className="inline-flex items-baseline gap-1.5 font-display font-black tracking-tight text-2xl md:text-3xl text-white bg-transparent select-none"
    >
      <span>
        ADI
        <span className="bg-gradient-to-tr from-sky-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
          X
        </span>
      </span>
      <span className="text-xs md:text-sm font-bold text-[#D4AF37] tracking-widest uppercase">
        MEDIA
      </span>
    </span>
  );
};

interface LogoControlPanelProps {
  activeLogoDataUrl: string | null;
  onSaveLogo: (dataUrl: string) => void;
  onRestoreDefaultLogo: () => void;
  onDeleteUploadedLogo: () => void;
}

export const LogoControlPanel: React.FC<LogoControlPanelProps> = ({
  activeLogoDataUrl,
  onSaveLogo,
  onRestoreDefaultLogo,
  onDeleteUploadedLogo,
}) => {
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage('');
    setStatusMessage('');
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      setErrorMessage('يرجى اختيار ملف صورة صالح (يفضل PNG بخلفية شفافة).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string' && result.startsWith('data:image/')) {
        setPreviewDataUrl(result);
        setSelectedFileName(file.name);
        setStatusMessage(
          'تم تجهيز المعاينة الفورية للشعار المرفوع. اضغط على «حفظ الشعار» لتطبيقه في كل مكان في الموقع.'
        );
      } else {
        setErrorMessage('تعذر قراءة ملف الشعار، يرجى المحاولة بملف PNG آخر.');
      }
    };
    reader.onerror = () => {
      setErrorMessage('حدث خطأ أثناء قراءة الملف من جهازك.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveClick = () => {
    setErrorMessage('');
    const targetToSave = previewDataUrl || activeLogoDataUrl;
    if (!targetToSave) {
      setErrorMessage('يرجى اختيار ملف شعار أولاً من جهازك قبل الضغط على حفظ الشعار.');
      return;
    }
    onSaveLogo(targetToSave);
    setStatusMessage(
      'تم حفظ الشعار وتعميمه بنجاح في الهيدر، قسم Hero، والفوتر (محفوظ تلقائياً في المتصفح).'
    );
  };

  const handleRestoreDefaultClick = () => {
    setErrorMessage('');
    onRestoreDefaultLogo();
    setPreviewDataUrl(null);
    setSelectedFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setStatusMessage('تمت استعادة الشعار الافتراضي النصي (ADIX) في جميع أقسام الموقع.');
  };

  const handleDeleteUploadedClick = () => {
    setErrorMessage('');
    onDeleteUploadedLogo();
    setPreviewDataUrl(null);
    setSelectedFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setStatusMessage('تم حذف الشعار المرفوع وإرجاع الموقع إلى الشعار النصي الافتراضي ADIX.');
  };

  const displayedPreviewUrl = previewDataUrl ?? activeLogoDataUrl;

  return (
    <section
      id="logo-control-panel"
      aria-labelledby="logo-control-heading"
      className="scroll-mt-20 py-20 px-6 md:px-10 bg-[#070C1B] border-t border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-10">
          <div className="flex items-center gap-2 text-xs text-[#D4AF37] mb-3">
            <span>إعدادات الهوية البصرية</span>
            <span aria-hidden="true">·</span>
            <span>تخصيص وحفظ الشعار الرسمي</span>
          </div>
          <h2
            id="logo-control-heading"
            className="text-3xl md:text-4xl font-extrabold text-white font-display leading-tight mb-3"
          >
            لوحة تحكم الشعار
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            ارفع ملف شعارك الرسمي (PNG بخلفية شفافة) من جهازك لمعاينته فوراً وتطبيقه في
            الهيدر، قسم Hero، والفوتر مع الحفاظ الكامل على الشفافية وأبعاد الشعار الأصلية.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Right Column: File Upload & Control Actions */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0B1224] border border-slate-800 p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-white font-display">
                    رفع ملف الشعار (PNG شفاف)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    يُحفظ الشعار في المتصفح تلقائياً (localStorage) ويبقى ثابتاً حتى بعد إعادة
                    تحميل الصفحة
                  </p>
                </div>
                <span
                  data-testid="logo-active-state-badge"
                  className="text-xs font-bold text-[#D4AF37] font-mono-tabular whitespace-nowrap"
                >
                  {activeLogoDataUrl ? 'الحالة: شعار مخصص محفوظ' : 'الحالة: الشعار الافتراضي ADIX'}
                </span>
              </div>

              {/* File Upload Trigger Area */}
              <div className="rounded-xl bg-[#050914] border border-dashed border-sky-500/50 hover:border-sky-400 p-6 text-center transition-colors">
                <input
                  ref={fileInputRef}
                  id="logo-file-upload"
                  data-testid="logo-file-input"
                  type="file"
                  accept="image/png,image/webp,image/svg+xml,image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <label
                  htmlFor="logo-file-upload"
                  className="cursor-pointer flex flex-col items-center justify-center gap-3"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#0B1224] border border-slate-800 flex items-center justify-center text-sky-400">
                    <ImagePlus className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-l from-sky-500 to-blue-600 text-white text-xs md:text-sm font-bold hover:opacity-95 transition-opacity">
                      <Upload className="w-4 h-4" aria-hidden="true" />
                      <span>اختر ملف الشعار من جهازك (PNG بخلفية شفافة)</span>
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    {selectedFileName
                      ? `الملف المختار حالياً: ${selectedFileName}`
                      : 'يدعم ملفات PNG الشفافة بدون أي خلفية بيضاء وبدون قص أو تشويه'}
                  </span>
                </label>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  data-testid="logo-error-msg"
                  className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-300"
                >
                  {errorMessage}
                </div>
              )}

              {statusMessage && (
                <div
                  role="status"
                  data-testid="logo-status-msg"
                  className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </div>
              )}
            </div>

            {/* 3 Required Action Buttons */}
            <div className="pt-5 border-t border-slate-800 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="save-logo-btn"
                onClick={handleSaveClick}
                disabled={!previewDataUrl && !activeLogoDataUrl}
                className="px-5 py-3 rounded-xl bg-gradient-to-l from-sky-500 via-blue-600 to-orange-500 text-white text-xs md:text-sm font-bold hover:opacity-95 transition-opacity inline-flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>حفظ الشعار</span>
              </button>

              <button
                type="button"
                data-testid="restore-default-logo-btn"
                onClick={handleRestoreDefaultClick}
                className="px-5 py-3 rounded-xl bg-[#050914] border border-[#D4AF37]/60 text-white hover:border-[#D4AF37] text-xs md:text-sm font-bold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>استعادة الشعار الافتراضي</span>
              </button>

              <button
                type="button"
                data-testid="delete-uploaded-logo-btn"
                onClick={handleDeleteUploadedClick}
                className="px-5 py-3 rounded-xl bg-[#050914] border border-rose-500/50 text-rose-300 hover:border-rose-400 hover:text-rose-200 text-xs md:text-sm font-bold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>حذف الشعار المرفوع</span>
              </button>
            </div>
          </div>

          {/* Left Column: Instant Live Preview Box on Dark Navy Transparent Surface */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0B1224] border border-slate-800 p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-800">
                <h3 className="text-base font-bold text-white font-display">
                  معاينة فورية للشعار قبل وبعد الحفظ
                </h3>
                <span className="text-xs text-sky-400">
                  {previewDataUrl
                    ? 'معاينة الملف المختار (جاهز للحفظ)'
                    : activeLogoDataUrl
                      ? 'الشعار المحفوظ حالياً'
                      : 'الشعار الافتراضي النصي'}
                </span>
              </div>

              {/* Transparent Dark Navy Preview Stage — No White Box */}
              <div
                data-testid="logo-preview-stage"
                className="min-h-[210px] rounded-xl bg-[#050914] border border-slate-800/90 p-6 flex flex-col items-center justify-center text-center"
              >
                {displayedPreviewUrl ? (
                  <img
                    src={displayedPreviewUrl}
                    alt="معاينة الشعار المرفوع"
                    data-testid="logo-instant-preview-img"
                    className="max-h-36 w-auto max-w-full object-contain bg-transparent mx-auto select-none"
                    style={{ objectFit: 'contain', backgroundColor: 'transparent' }}
                  />
                ) : (
                  <div
                    data-testid="logo-default-preview"
                    className="flex flex-col items-center gap-2"
                  >
                    <AdixBrandLogo
                      logoDataUrl={null}
                      placement="footer"
                      testId="preview-default-adix-logo"
                    />
                    <span className="text-xs text-slate-400 mt-2">
                      الشعار النصي الافتراضي (يظهر عند عدم وجود شعار مرفوع)
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800 text-xs text-slate-400 space-y-1.5">
              <div>· شفافية 100% مباشرة فوق الخلفية الكحلية (#050914) بدون أي مربع أبيض.</div>
              <div>· أبعاد متناسقة تلقائياً بخاصية object-fit: contain بدون قص أو تشويه.</div>
              <div>· يُطبَّق الشعار فور الحفظ في: الهيدر العلوي، قسم Hero، والفوتر.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
