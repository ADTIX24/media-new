import React, { useState } from 'react';
import {
  ADIX_SERVICES,
  calculateProjectBlueprint,
  ServiceItem,
} from '../utils/agencyLogic';
import { ArrowUpLeft, Check, CheckCircle2, Layers } from 'lucide-react';

interface StrategyArchitectSectionProps {
  onApplyPlanToContact: (payload: {
    serviceTitle: string;
    packageTier: string;
    summaryMessage: string;
  }) => void;
}

export const StrategyArchitectSection: React.FC<StrategyArchitectSectionProps> = ({
  onApplyPlanToContact,
}) => {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(ADIX_SERVICES[0].id);
  const [scale, setScale] = useState<'startup' | 'growth' | 'enterprise'>('growth');
  const [expedited, setExpedited] = useState<boolean>(false);

  const deterministicEstimate = calculateProjectBlueprint(
    selectedServiceId,
    scale,
    expedited
  );

  const activeService: ServiceItem =
    ADIX_SERVICES.find((s) => s.id === selectedServiceId) ?? ADIX_SERVICES[0];

  return (
    <section
      id="architect"
      className="scroll-mt-20 py-24 px-6 border-t border-slate-800/80 bg-[#070C1B]"
      aria-labelledby="architect-heading"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-14">
          <div className="flex items-center gap-2 text-xs text-[#D4AF37] mb-3">
            <span>تخطيط المشاريع وهندسة النمو</span>
            <span aria-hidden="true">·</span>
            <span>حاسبة النطاق والتكلفة الفورية</span>
          </div>
          <h2
            id="architect-heading"
            className="text-3xl md:text-4xl font-extrabold text-white font-display leading-tight"
          >
            صمّم خارطة طريق مشروعك الرقمي قبل البدء
          </h2>
          <p className="text-slate-300 text-base mt-3 leading-relaxed">
            حدد الخدمة المطلوبة وحجم المشروع ومستوى الأولوية لتحصل فوراً على التكلفة
            التقديرية، الجدول الزمني، والمخرجات التنفيذية المعتمدة.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Right Column (in RTL): Interactive Deterministic Scope Configurator */}
          <div className="lg:col-span-7 rounded-2xl bg-[#0B1224] border border-slate-800 p-7 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white font-display mb-5">
                01. حدد الخدمة ونطاق التنفيذ المطلوب
              </h3>

              {/* Service Selector Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {ADIX_SERVICES.map((srv) => {
                  const isSelected = srv.id === selectedServiceId;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => setSelectedServiceId(srv.id)}
                      className={`text-right p-4 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#050914] border-sky-400 text-white'
                          : 'bg-[#050914]/50 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                        <span className="font-mono-tabular text-[#D4AF37]">
                          {srv.number}.
                        </span>
                        <span className="font-mono-tabular">
                          {srv.startingPriceSAR.toLocaleString('en-US')} ر.س
                        </span>
                      </div>
                      <div className="font-bold text-sm font-display">{srv.title}</div>
                      <div className="text-xs text-slate-400 mt-1 truncate">
                        {srv.shortSubtitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Scale Selector */}
              <div className="mb-6">
                <span className="block text-xs text-slate-400 mb-2.5">
                  02. حجم المشروع ومستوى التخصيص
                </span>
                <div className="grid grid-cols-3 gap-2.5 p-1.5 rounded-xl bg-[#050914] border border-slate-800">
                  {[
                    { id: 'startup', label: 'انطلاقة سريعة' },
                    { id: 'growth', label: 'نمو متكامل' },
                    { id: 'enterprise', label: 'مؤسسي 3D شامل' },
                  ].map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() =>
                        setScale(tier.id as 'startup' | 'growth' | 'enterprise')
                      }
                      className={`py-2.5 px-3 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        scale === tier.id
                          ? 'bg-gradient-to-l from-sky-500 to-orange-500 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {tier.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Expedited delivery toggle */}
              <div className="flex items-center justify-between py-4 px-4 rounded-xl bg-[#050914] border border-slate-800 mb-6">
                <div>
                  <div className="text-sm font-bold text-white">
                    مسار التنفيذ السريع (أولوية قصوى)
                  </div>
                  <div className="text-xs text-slate-400">
                    تخصيص فريق عمل مفرغ لتقليص مدة الإطلاق
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={expedited}
                  aria-label="تفعيل مسار التنفيذ السريع"
                  onClick={() => setExpedited((prev) => !prev)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    expedited
                      ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#D4AF37]'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {expedited ? 'مفعّل' : 'قياسي'}
                </button>
              </div>
            </div>

            {/* Included Deliverables Preview for Selected Service */}
            <div className="pt-5 border-t border-slate-800/90">
              <div className="text-xs font-bold text-[#D4AF37] mb-3">
                المخرجات الأساسية المشمولة في ({activeService.title}):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeService.deliverables.map((del) => (
                  <div
                    key={del}
                    className="flex items-start gap-2 text-xs text-slate-200 bg-[#050914] border border-slate-800/80 rounded-xl p-3"
                  >
                    <Check
                      className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{del}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Left Column (in RTL): Live Architectural Blueprint Output */}
          <div className="lg:col-span-5 rounded-2xl bg-[#0B1224] border border-slate-800 p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-800">
                <div>
                  <div className="text-xs text-slate-400">المخطط التنفيذي المعتمد</div>
                  <h3 className="text-xl font-bold text-white font-display mt-0.5">
                    {deterministicEstimate.serviceTitle}
                  </h3>
                </div>
                <div className="text-left">
                  <div className="text-xs text-slate-400">الاستثمار التقديري</div>
                  <div
                    data-testid="blueprint-investment-value"
                    className="text-2xl font-extrabold text-[#D4AF37] font-mono-tabular"
                  >
                    {deterministicEstimate.estimatedInvestmentSAR.toLocaleString('en-US')}{' '}
                    <span className="text-xs font-normal text-slate-300">ر.س</span>
                  </div>
                </div>
              </div>

              {/* 3 Key Metrics Row */}
              <div className="grid grid-cols-3 gap-3 mb-6 text-center">
                <div className="p-3 rounded-xl bg-[#050914] border border-slate-800/80">
                  <div className="text-xs text-slate-400">مدة التنفيذ</div>
                  <div className="text-base font-bold text-white font-mono-tabular mt-1">
                    {deterministicEstimate.estimatedWeeks} أسابيع
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#050914] border border-slate-800/80">
                  <div className="text-xs text-slate-400">المخرجات</div>
                  <div className="text-base font-bold text-sky-400 font-mono-tabular mt-1">
                    {deterministicEstimate.deliverablesCount} مخرجات
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#050914] border border-slate-800/80">
                  <div className="text-xs text-slate-400">الباقة الموصى بها</div>
                  <div className="text-xs font-bold text-orange-400 mt-1.5 truncate">
                    {deterministicEstimate.recommendedTierName}
                  </div>
                </div>
              </div>

              {/* Projected Impact */}
              <div className="mb-6 p-4 rounded-xl bg-[#050914] border border-slate-800">
                <div className="text-xs text-slate-400 mb-1">
                  مؤشر الأداء والعائد المتوقع:
                </div>
                <div className="text-sm font-bold text-[#D4AF37] font-mono-tabular">
                  {deterministicEstimate.projectedGrowthMetric}
                </div>
              </div>

              {/* 3-Step Execution Timeline */}
              <div className="space-y-3 mb-7">
                <div className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-orange-400" aria-hidden="true" />
                  <span>مراحل التنفيذ والتسليم</span>
                </div>
                {deterministicEstimate.roadmapSteps.map((step) => (
                  <div
                    key={step.phase}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#050914] border border-slate-800/80 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tabular font-bold text-[#D4AF37]">
                        {step.phase}.
                      </span>
                      <span className="text-slate-200 font-medium">{step.title}</span>
                    </div>
                    <span className="text-slate-400 font-mono-tabular whitespace-nowrap shrink-0">
                      {step.duration}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onApplyPlanToContact({
                  serviceTitle: deterministicEstimate.serviceTitle,
                  packageTier: deterministicEstimate.recommendedTierName,
                  summaryMessage: `أرغب في تنفيذ (${deterministicEstimate.serviceTitle}) ضمن (${deterministicEstimate.recommendedTierName}) بتكلفة تقديرية ${deterministicEstimate.estimatedInvestmentSAR.toLocaleString('en-US')} ر.س ومدة ${deterministicEstimate.estimatedWeeks} أسابيع.`,
                })
              }
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-l from-sky-500 via-blue-600 to-orange-500 text-white text-sm font-bold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>اعتمد هذه الخطة وانتقل لحجز الاستشارة</span>
              <ArrowUpLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
