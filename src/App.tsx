import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Pencil,
  RotateCcw,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import {
  CalculationOutcome,
  EXTRA_PURCHASE_RANGE,
  ShippingStatus,
  calculateShipping,
  formatWon,
} from './utils/shippingCalculator';

const CREATOR_STORAGE_KEY = 'shipping_calc_b_creator_name';
const DEFAULT_CREATOR_NAME = '홍길동';

interface SamplePreset {
  label: string;
  originalPrice: string;
  discountAmount: string;
  freeShippingThreshold: string;
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    label: '무료배송 예시',
    originalPrice: '35000',
    discountAmount: '5000',
    freeShippingThreshold: '30000',
  },
  {
    label: '추가 구매 예시',
    originalPrice: '32000',
    discountAmount: '5000',
    freeShippingThreshold: '30000',
  },
  {
    label: '배송비 부과 예시',
    originalPrice: '25000',
    discountAmount: '4000',
    freeShippingThreshold: '30000',
  },
];

function getStatusPresentation(status: ShippingStatus) {
  switch (status) {
    case '무료배송':
      return {
        icon: CheckCircle2,
        textClass: 'text-emerald-700',
        surfaceClass: 'bg-emerald-50/70 border-emerald-200',
        barClass: 'bg-emerald-600',
        description: '무료배송 기준 금액을 충족했습니다.',
      };
    case '추가 구매 안내':
      return {
        icon: ShoppingBag,
        textClass: 'text-amber-700',
        surfaceClass: 'bg-amber-50/70 border-amber-200',
        barClass: 'bg-amber-500',
        description: `무료배송 기준까지 ${formatWon(EXTRA_PURCHASE_RANGE)} 이내로 남았습니다.`,
      };
    case '배송비 부과':
      return {
        icon: Truck,
        textClass: 'text-rose-700',
        surfaceClass: 'bg-rose-50/70 border-rose-200',
        barClass: 'bg-rose-600',
        description: '무료배송 기준에 미달하여 배송비가 부과됩니다.',
      };
  }
}

export default function App() {
  const [originalPrice, setOriginalPrice] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<string>('');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState<string>('');
  const [outcome, setOutcome] = useState<CalculationOutcome | null>(null);

  const [creatorName, setCreatorName] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(CREATOR_STORAGE_KEY);
      return saved && saved.trim() ? saved.trim() : DEFAULT_CREATOR_NAME;
    } catch {
      return DEFAULT_CREATOR_NAME;
    }
  });
  const [isEditingCreator, setIsEditingCreator] = useState<boolean>(false);
  const [creatorDraft, setCreatorDraft] = useState<string>(creatorName);
  const creatorInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isEditingCreator) {
      creatorInputRef.current?.focus();
      creatorInputRef.current?.select();
    }
  }, [isEditingCreator]);

  const handleSaveCreator = () => {
    const trimmed = creatorDraft.trim();
    const nextName = trimmed || DEFAULT_CREATOR_NAME;
    setCreatorName(nextName);
    setCreatorDraft(nextName);
    setIsEditingCreator(false);
    try {
      window.localStorage.setItem(CREATOR_STORAGE_KEY, nextName);
    } catch {
      // Ignore storage errors in restricted environments
    }
  };

  const handleCancelCreator = () => {
    setCreatorDraft(creatorName);
    setIsEditingCreator(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = calculateShipping(
      originalPrice,
      discountAmount,
      freeShippingThreshold
    );
    setOutcome(result);
  };

  const handleReset = () => {
    setOriginalPrice('');
    setDiscountAmount('');
    setFreeShippingThreshold('');
    setOutcome(null);
  };

  const handleApplyPreset = (preset: SamplePreset) => {
    setOriginalPrice(preset.originalPrice);
    setDiscountAmount(preset.discountAmount);
    setFreeShippingThreshold(preset.freeShippingThreshold);
    setOutcome(
      calculateShipping(
        preset.originalPrice,
        preset.discountAmount,
        preset.freeShippingThreshold
      )
    );
  };

  const progressRatio =
    outcome && outcome.ok
      ? outcome.freeShippingThreshold === 0
        ? 100
        : Math.min(
            100,
            Math.max(
              0,
              Math.round(
                (outcome.paymentAmount / outcome.freeShippingThreshold) * 100
              )
            )
          )
      : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Mandatory Top Title Bar: App Title & Type on the left, Creator Name on the right */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            무료배송·결제 금액 계산기 (B형)
          </h1>

          <div className="flex items-center shrink-0">
            {isEditingCreator ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveCreator();
                }}
                className="flex items-center gap-1.5"
              >
                <span className="text-sm font-medium text-slate-600 whitespace-nowrap">
                  제작자:
                </span>
                <input
                  ref={creatorInputRef}
                  type="text"
                  value={creatorDraft}
                  onChange={(e) => setCreatorDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      handleCancelCreator();
                    }
                  }}
                  aria-label="제작자 이름 입력"
                  placeholder="한글 이름"
                  maxLength={20}
                  className="w-24 sm:w-28 px-2 py-1 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
                <button
                  type="submit"
                  aria-label="제작자 이름 저장"
                  className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleCancelCreator}
                  aria-label="제작자 이름 수정 취소"
                  className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCreatorDraft(creatorName);
                  setIsEditingCreator(true);
                }}
                title="클릭하여 제작자 이름을 수정하세요"
                className="group inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-slate-700 hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-sm"
              >
                <span>제작자: {creatorName}</span>
                <Pencil
                  className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="mb-8">
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            상품정가, 할인금액, 무료배송 기준을 입력하고 계산하기 버튼을 누르면
            최종 결제 금액과 배송 판정 결과를 확인할 수 있습니다.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: 3 Inputs + Calculate Action */}
          <section
            aria-label="금액 입력"
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
          >
            <h2 className="text-base font-semibold text-slate-900 mb-6">
              금액 입력
            </h2>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="original-price"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  상품정가
                </label>
                <div className="relative">
                  <input
                    id="original-price"
                    name="originalPrice"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="예: 35000"
                    className="w-full h-11 pl-3.5 pr-10 text-base font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500"
                  >
                    원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="discount-amount"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  할인금액
                </label>
                <div className="relative">
                  <input
                    id="discount-amount"
                    name="discountAmount"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    placeholder="예: 5000"
                    className="w-full h-11 pl-3.5 pr-10 text-base font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500"
                  >
                    원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="free-shipping-threshold"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  무료배송 기준
                </label>
                <div className="relative">
                  <input
                    id="free-shipping-threshold"
                    name="freeShippingThreshold"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={freeShippingThreshold}
                    onChange={(e) => setFreeShippingThreshold(e.target.value)}
                    placeholder="예: 30000"
                    className="w-full h-11 pl-3.5 pr-10 text-base font-mono tabular-nums text-slate-900 bg-white border border-slate-300 rounded-lg placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500"
                  >
                    원
                  </span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 h-11 px-6 bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  계산하기
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-1.5 h-11 px-4 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium border border-slate-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>초기화</span>
                </button>
              </div>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs text-slate-500">
              <span>빠른 입력:</span>
              {SAMPLE_PRESETS.map((preset, index) => (
                <span key={preset.label} className="inline-flex items-center gap-2.5">
                  {index > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="text-slate-600 hover:text-blue-700 underline-offset-4 hover:underline transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                </span>
              ))}
            </div>
          </section>

          {/* Right Column: Result Display + Rule Summary */}
          <div className="lg:col-span-6 space-y-8">
            <section
              aria-label="계산 결과"
              aria-live="polite"
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
            >
              <h2 className="text-base font-semibold text-slate-900 mb-6">
                계산 결과
              </h2>

              {outcome === null && (
                <div className="py-10 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    아직 계산 결과가 없습니다
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    왼쪽 입력칸에 금액을 입력한 뒤 계산하기 버튼을 눌러 주세요.
                  </p>
                </div>
              )}

              {outcome !== null && !outcome.ok && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50/70 p-5"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-base font-semibold text-red-700">
                        {outcome.message}
                      </p>
                      <p className="mt-1 text-sm text-red-700/85">
                        {outcome.detail}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {outcome !== null && outcome.ok && (() => {
                const presentation = getStatusPresentation(outcome.status);
                const StatusIcon = presentation.icon;

                return (
                  <div className="space-y-6">
                    {/* Payment Amount & Status Summary */}
                    <div className="pb-6 border-b border-slate-100">
                      <div className="text-xs font-medium text-slate-500">
                        결제 금액
                      </div>
                      <div className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight font-mono tabular-nums text-slate-950">
                        {formatWon(outcome.paymentAmount)}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 font-mono tabular-nums">
                        <span>상품정가 {formatWon(outcome.originalPrice)}</span>
                        <span aria-hidden="true">−</span>
                        <span>할인금액 {formatWon(outcome.discountAmount)}</span>
                      </div>
                    </div>

                    {/* Judgement Block */}
                    <div
                      className={`rounded-lg border p-4 ${presentation.surfaceClass}`}
                    >
                      <div className="flex items-start gap-3">
                        <StatusIcon
                          className={`w-5 h-5 shrink-0 mt-0.5 ${presentation.textClass}`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-slate-600">
                            판정
                          </div>
                          <div
                            className={`mt-0.5 text-lg font-bold ${presentation.textClass}`}
                          >
                            {outcome.status}
                          </div>
                          <p className="mt-1 text-sm text-slate-700">
                            {presentation.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Shortfall Notice: Rendered ONLY when status is not 무료배송 */}
                    {outcome.shortfallMessage !== null && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                        <div className="text-xs font-medium text-slate-500">
                          부족분 안내
                        </div>
                        <p className="mt-1 text-base font-bold text-slate-950 font-mono tabular-nums">
                          {outcome.shortfallMessage}
                        </p>
                      </div>
                    )}

                    {/* Progress against Free Shipping Threshold */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-600 font-mono tabular-nums">
                        <span>
                          무료배송 기준 {formatWon(outcome.freeShippingThreshold)}
                        </span>
                        <span>{progressRatio}%</span>
                      </div>
                      <div
                        className="h-2 w-full bg-slate-100 rounded-full overflow-hidden"
                        role="progressbar"
                        aria-valuenow={progressRatio}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="무료배송 기준 달성률"
                      >
                        <div
                          className={`h-full rounded-full transition-transform duration-200 origin-left ${presentation.barClass}`}
                          style={{
                            transform: `scaleX(${progressRatio / 100})`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>

            {/* Clean Hairline Reference Table for Judgement Rules */}
            <section
              aria-label="판정 기준 안내"
              className="px-1"
            >
              <h2 className="text-sm font-semibold text-slate-900 mb-3">
                판정 기준 안내
              </h2>
              <dl className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-600">결제 금액 ≥ 무료배송 기준</dt>
                  <dd className="font-semibold text-emerald-700 whitespace-nowrap">
                    무료배송
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-600">
                    무료배송 기준 − 5,000원 ≤ 결제 금액 &lt; 무료배송 기준
                  </dt>
                  <dd className="font-semibold text-amber-700 whitespace-nowrap">
                    추가 구매 안내
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-600">
                    결제 금액 &lt; 무료배송 기준 − 5,000원
                  </dt>
                  <dd className="font-semibold text-rose-700 whitespace-nowrap">
                    배송비 부과
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
