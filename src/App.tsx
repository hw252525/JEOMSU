import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';

type Verdict = '합격' | '보충 시험' | '불합격';

interface CalculationResult {
  baseScore: number;
  bonusScore: number;
  passingScore: number;
  totalScore: number;
  retestThreshold: number;
  verdict: Verdict;
  shortfall: number;
}

function roundScore(value: number): number {
  return Number(value.toFixed(10));
}

function formatScore(value: number): string {
  return roundScore(value).toLocaleString('ko-KR', {
    maximumFractionDigits: 4,
  });
}

function parseNonNegativeScore(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '' || trimmed.startsWith('-')) {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

export default function App() {
  const [baseInput, setBaseInput] = useState<string>('');
  const [bonusInput, setBonusInput] = useState<string>('');
  const [passingInput, setPassingInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const baseScore = parseNonNegativeScore(baseInput);
    const bonusScore = parseNonNegativeScore(bonusInput);
    const passingScore = parseNonNegativeScore(passingInput);

    if (baseScore === null || bonusScore === null || passingScore === null) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const totalScore = roundScore(baseScore + bonusScore);
    const retestThreshold = roundScore(passingScore - 10);

    let verdict: Verdict;
    if (totalScore >= passingScore) {
      verdict = '합격';
    } else if (totalScore >= retestThreshold) {
      verdict = '보충 시험';
    } else {
      verdict = '불합격';
    }

    const shortfall =
      verdict === '합격' ? 0 : roundScore(passingScore - totalScore);

    setErrorMessage(null);
    setResult({
      baseScore,
      bonusScore,
      passingScore,
      totalScore,
      retestThreshold,
      verdict,
      shortfall,
    });
  };

  const handleReset = () => {
    setBaseInput('');
    setBonusInput('');
    setPassingInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const renderVerdictVisual = (verdict: Verdict) => {
    if (verdict === '합격') {
      return {
        icon: <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" aria-hidden="true" />,
        containerClass: 'border-emerald-200 bg-emerald-50/70',
        textClass: 'text-emerald-700',
        subLabel: '합격 기준 점수 이상 도달',
      };
    }
    if (verdict === '보충 시험') {
      return {
        icon: <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0" aria-hidden="true" />,
        containerClass: 'border-amber-200 bg-amber-50/70',
        textClass: 'text-amber-700',
        subLabel: '기준 점수 - 10점 이상 ~ 기준 점수 미만 구간',
      };
    }
    return {
      icon: <XCircle className="h-6 w-6 text-red-600 shrink-0" aria-hidden="true" />,
      containerClass: 'border-red-200 bg-red-50/70',
      textClass: 'text-red-700',
      subLabel: '기준 점수 - 10점 미만 구간',
    };
  };

  // Scale calculation for the interactive visual threshold bar
  const getScaleMetrics = (res: CalculationResult) => {
    const minVal = 0;
    const maxVal = Math.max(
      res.passingScore * 1.2,
      res.totalScore * 1.1,
      100
    );
    const toPercent = (val: number) =>
      Math.min(100, Math.max(0, ((val - minVal) / (maxVal - minVal)) * 100));

    return {
      maxVal,
      retestPct: toPercent(Math.max(0, res.retestThreshold)),
      passingPct: toPercent(res.passingScore),
      totalPct: toPercent(res.totalScore),
    };
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Title Bar: 앱 제목과 유형 + 오른쪽 끝 제작자 표기 (필수) */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            합격 점수 계산기 (A형)
          </h1>
          <span className="text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 김태욱
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Zone: 점수 입력 패널 */}
          <section
            aria-label="점수 입력"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="mb-6 pb-4 border-b border-slate-100">
                <h2 className="text-base font-semibold text-slate-900">
                  점수 입력
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  세 항목에 0 이상의 숫자를 입력한 뒤 계산하세요.
                </p>
              </div>

              <form onSubmit={handleCalculate} noValidate className="space-y-5">
                <div>
                  <label
                    htmlFor="base-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    기본 점수
                  </label>
                  <input
                    id="base-score"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={baseInput}
                    onChange={(e) => setBaseInput(e.target.value)}
                    placeholder="예: 75"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-num text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bonus-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    가산점
                  </label>
                  <input
                    id="bonus-score"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={bonusInput}
                    onChange={(e) => setBonusInput(e.target.value)}
                    placeholder="예: 5"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-num text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="passing-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    합격 기준 점수
                  </label>
                  <input
                    id="passing-score"
                    type="number"
                    step="any"
                    inputMode="decimal"
                    value={passingInput}
                    onChange={(e) => setPassingInput(e.target.value)}
                    placeholder="예: 80"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 font-mono-num text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-colors"
                  />
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm font-medium"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 h-11 px-5 rounded-lg bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
                  >
                    <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>계산하기</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-11 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium text-sm flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>초기화</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Subtle formula footnote */}
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between gap-2">
              <span>총점 계산식</span>
              <span className="font-mono-num text-slate-600">
                총점 = 기본 점수 + 가산점
              </span>
            </div>
          </section>

          {/* Right Zone: 판정 결과 및 기준 안내 패널 */}
          <section
            aria-label="판정 결과"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="mb-6 pb-4 border-b border-slate-100 flex items-center justify-between gap-4">
                <h2 className="text-base font-semibold text-slate-900">
                  계산 및 판정 결과
                </h2>
                {result && (
                  <span className="text-xs text-slate-500 font-mono-num whitespace-nowrap">
                    기준 {formatScore(result.passingScore)}점
                  </span>
                )}
              </div>

              {result ? (
                <div className="space-y-6">
                  {/* 총점 + 판정 핵심 표시 */}
                  {(() => {
                    const visual = renderVerdictVisual(result.verdict);
                    return (
                      <div
                        className={`rounded-xl border p-5 ${visual.containerClass}`}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                          <div>
                            <div className="text-xs font-medium text-slate-500 mb-1">
                              총점
                            </div>
                            <div className="text-3xl sm:text-4xl font-bold text-slate-900 font-mono-num tracking-tight">
                              {formatScore(result.totalScore)}점
                            </div>
                            <div className="mt-1.5 text-xs text-slate-600 font-mono-num">
                              {formatScore(result.baseScore)} +{' '}
                              {formatScore(result.bonusScore)}
                            </div>
                          </div>

                          <div className="sm:pl-5 pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-200/80">
                            <div className="text-xs font-medium text-slate-500 mb-1">
                              판정
                            </div>
                            <div className="flex items-center gap-2.5">
                              {visual.icon}
                              <span
                                className={`text-2xl sm:text-3xl font-bold tracking-tight ${visual.textClass}`}
                              >
                                {result.verdict}
                              </span>
                            </div>
                            <div className="mt-1.5 text-xs text-slate-600">
                              {visual.subLabel}
                            </div>
                          </div>
                        </div>

                        {/* 부족분 안내: 합격이 아닐 때만 표시 */}
                        {result.verdict !== '합격' && (
                          <div className="mt-4 pt-4 border-t border-slate-200/80 flex items-center justify-between gap-4">
                            <span className="text-sm font-semibold text-slate-800">
                              합격까지 {formatScore(result.shortfall)}점 부족
                            </span>
                            <span className="text-xs text-slate-500 font-mono-num whitespace-nowrap">
                              {formatScore(result.passingScore)} -{' '}
                              {formatScore(result.totalScore)} ={' '}
                              {formatScore(result.shortfall)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 점수 구간 시각화 바 */}
                  {(() => {
                    const scale = getScaleMetrics(result);
                    const failWidth = scale.retestPct;
                    const retestWidth = Math.max(
                      0,
                      scale.passingPct - scale.retestPct
                    );
                    const passWidth = Math.max(0, 100 - scale.passingPct);
                    const markerX = Math.min(98, Math.max(2, scale.totalPct));

                    return (
                      <div className="pt-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                          <span>점수 구간 위치</span>
                          <span className="font-mono-num">
                            보충 기준 {formatScore(result.retestThreshold)}점 · 합격 기준{' '}
                            {formatScore(result.passingScore)}점
                          </span>
                        </div>

                        <svg
                          viewBox="0 0 400 56"
                          className="w-full h-14 overflow-visible"
                          role="img"
                          aria-label={`총점 ${formatScore(result.totalScore)}점 위치 시각화`}
                        >
                          {/* Total score label above marker */}
                          <text
                            x={markerX * 4}
                            y="12"
                            textAnchor={
                              markerX < 15
                                ? 'start'
                                : markerX > 85
                                  ? 'end'
                                  : 'middle'
                            }
                            className="fill-slate-900 text-[11px] font-semibold font-mono-num"
                          >
                            총점 {formatScore(result.totalScore)}
                          </text>
                          <line
                            x1={markerX * 4}
                            y1="16"
                            x2={markerX * 4}
                            y2="24"
                            stroke="#0f172a"
                            strokeWidth="2"
                          />

                          {/* Threshold Track Segments */}
                          <rect
                            x="0"
                            y="24"
                            width={failWidth * 4}
                            height="12"
                            rx="2"
                            className="fill-red-200"
                          />
                          <rect
                            x={failWidth * 4}
                            y="24"
                            width={retestWidth * 4}
                            height="12"
                            className="fill-amber-200"
                          />
                          <rect
                            x={(failWidth + retestWidth) * 4}
                            y="24"
                            width={passWidth * 4}
                            height="12"
                            rx="2"
                            className="fill-emerald-200"
                          />

                          {/* Track border */}
                          <rect
                            x="0"
                            y="24"
                            width="400"
                            height="12"
                            rx="3"
                            fill="none"
                            stroke="#cbd5e1"
                            strokeWidth="1"
                          />

                          {/* Marker dot on track */}
                          <circle
                            cx={markerX * 4}
                            cy="30"
                            r="4.5"
                            className="fill-slate-900 stroke-white"
                            strokeWidth="1.5"
                          />

                          {/* Scale labels */}
                          <text
                            x="0"
                            y="51"
                            textAnchor="start"
                            className="fill-slate-500 text-[10px] font-mono-num"
                          >
                            0
                          </text>
                          {result.retestThreshold > 0 && (
                            <text
                              x={scale.retestPct * 4}
                              y="51"
                              textAnchor="middle"
                              className="fill-slate-500 text-[10px] font-mono-num"
                            >
                              {formatScore(result.retestThreshold)}
                            </text>
                          )}
                          <text
                            x={scale.passingPct * 4}
                            y="51"
                            textAnchor="middle"
                            className="fill-slate-700 text-[10px] font-semibold font-mono-num"
                          >
                            {formatScore(result.passingScore)}
                          </text>
                        </svg>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="py-12 px-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-center">
                  <p className="text-sm font-medium text-slate-700">
                    아직 계산된 결과가 없습니다.
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    왼쪽 입력칸에 점수를 입력하고 &apos;계산하기&apos; 버튼을 누르면 총점과 판정이 표시됩니다.
                  </p>
                </div>
              )}
            </div>

            {/* 판정 기준 요약 표 */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-700 mb-3">
                판정 기준 안내
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-700 mb-1">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>합격</span>
                  </div>
                  <p className="text-slate-600 font-mono-num">
                    총점 ≥ 합격 기준 점수
                  </p>
                </div>

                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-700 mb-1">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>보충 시험</span>
                  </div>
                  <p className="text-slate-600 font-mono-num">
                    기준 - 10 ≤ 총점 &lt; 기준
                  </p>
                </div>

                <div className="p-3 rounded-lg border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center gap-1.5 font-semibold text-red-700 mb-1">
                    <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>불합격</span>
                  </div>
                  <p className="text-slate-600 font-mono-num">
                    총점 &lt; 합격 기준 - 10
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
