"use client";
import { useApp } from "@/lib/client/store";
import { NEWS_CARD_CATS } from "@/lib/domain/demo-sits";
import type { ScreenKey } from "@/components/AppShell";
import ProfileChip from "@/components/stitch/ProfileChip";

export default function NewsPicker({ nav, onPick }: { nav: (k: ScreenKey) => void; onPick: (cat: string) => void }) {
  const app = useApp();
  const card =
    "category-card relative text-left bg-surface-container-lowest rounded-xl p-6 border border-border-light shadow-card overflow-hidden group focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-300 hover:-translate-y-1 hover:shadow-float";

  return (
    <div className="bg-background text-on-background min-h-screen font-body-md overflow-x-hidden">
      {/* Header */}
      <header className="fixed top-0 w-full z-40 flex justify-between items-center px-4 md:px-8 h-16 bg-surface-container-lowest/80 backdrop-blur-md border-b border-border-light">
        <div className="flex items-center gap-4">
          <button onClick={() => nav("training")} className="p-2 rounded-full hover:bg-surface-container-low transition-colors group flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined group-hover:-translate-x-1 transition-transform">arrow_back</span>
          </button>
          <h1 className="font-headline-md text-headline-md text-primary">뉴스 분야 선택</h1>
        </div>
        <div className="flex items-center gap-2">
          <ProfileChip name={app.profile?.name || app.profile?.role} />
        </div>
      </header>

      {/* Main */}
      <main className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-stack-lg">
        <section className="flex flex-col gap-stack-sm items-center text-center mt-8 mb-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-container/20 text-primary font-label-sm text-label-sm mb-2 border border-primary/20 backdrop-blur-sm">
            <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            <span>맞춤형 AI 추천</span>
          </div>
          <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">오늘 요약해볼 뉴스 분야를 골라주세요.</h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-2">
            관심 있는 분야를 고르면 실제 최신 기사를 가져와 요약 훈련을 시작합니다. <br className="hidden sm:block" /> 인기 분야를 학습하면 추가 XP를 획득할 수 있어요.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-grid">
          {/* 1: 경제 (trending) */}
          <button onClick={() => onPick(NEWS_CARD_CATS[0])} className={card}>
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all" />
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-14 h-14 rounded-xl bg-secondary-container flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[28px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
              </div>
              <div className="flex items-center gap-1 bg-tertiary-container/10 text-tertiary px-2.5 py-1 rounded-full font-label-sm text-label-sm border border-tertiary/20">
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                <span>+50 XP</span>
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1 group-hover:text-primary transition-colors">경제</h3>
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant">12개의 새로운 뉴스</span>
                <div className="w-1.5 h-1.5 rounded-full bg-progress-orange" />
              </div>
            </div>
          </button>

          {/* 2: 테크 (trending) */}
          <button onClick={() => onPick(NEWS_CARD_CATS[1])} className={card}>
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-all" />
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform" style={{ background: "#E0F2FE" }}>
                <span className="material-symbols-outlined text-[28px]" style={{ color: "#0284C7", fontVariationSettings: "'FILL' 1" }}>memory</span>
              </div>
              <div className="flex items-center gap-1 bg-tertiary-container/10 text-tertiary px-2.5 py-1 rounded-full font-label-sm text-label-sm border border-tertiary/20">
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                <span>+30 XP</span>
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1 group-hover:text-primary transition-colors">테크</h3>
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant">24개의 새로운 뉴스</span>
                <div className="w-1.5 h-1.5 rounded-full bg-progress-orange" />
              </div>
            </div>
          </button>

          {/* 3: 정치 */}
          <button onClick={() => onPick(NEWS_CARD_CATS[2])} className={card}>
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform" style={{ background: "#FCE7F3" }}>
                <span className="material-symbols-outlined text-[28px]" style={{ color: "#DB2777", fontVariationSettings: "'FILL' 1" }}>account_balance</span>
              </div>
            </div>
            <div className="relative z-10 mt-auto pt-6">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1 group-hover:text-primary transition-colors">정치</h3>
              <span className="font-label-sm text-label-sm text-on-surface-variant">8개의 새로운 뉴스</span>
            </div>
          </button>

          {/* 4: 사회 (row-span-2) */}
          <button onClick={() => onPick(NEWS_CARD_CATS[3])} className={card + " lg:row-span-2 flex flex-col justify-between"}>
            <div className="absolute inset-0 bg-gradient-to-br from-surface-container-lowest to-surface-container-low opacity-50" />
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-16 h-16 rounded-xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform" style={{ background: "#FEF3C7" }}>
                <span className="material-symbols-outlined text-[28px]" style={{ color: "#D97706", fontVariationSettings: "'FILL' 1" }}>groups</span>
              </div>
            </div>
            <div className="relative z-10">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-2 group-hover:text-primary transition-colors">사회</h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-4 hidden lg:block">오늘 하루 우리 사회의 주요 이슈와 변화를 파악하세요.</p>
              <div className="flex items-center gap-2 bg-surface p-2 rounded-lg border border-border-light w-fit">
                <span className="material-symbols-outlined text-[16px] text-slate-muted">article</span>
                <span className="font-label-sm text-label-sm text-slate-muted">15개의 새로운 뉴스</span>
              </div>
            </div>
          </button>

          {/* 5: 문화 (col-span-2) */}
          <button onClick={() => onPick(NEWS_CARD_CATS[4])} className={card + " lg:col-span-2 flex items-center justify-between"}>
            <div className="relative z-10 flex flex-col h-full justify-center">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-inner mb-4 group-hover:scale-110 transition-transform" style={{ background: "#F3E8FF" }}>
                <span className="material-symbols-outlined text-[28px]" style={{ color: "#9333EA", fontVariationSettings: "'FILL' 1" }}>palette</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1 group-hover:text-primary transition-colors">문화</h3>
              <span className="font-label-sm text-label-sm text-on-surface-variant">5개의 새로운 뉴스</span>
            </div>
            <div className="hidden sm:block relative w-32 h-32 mr-4">
              <div className="absolute inset-0 rounded-full blur-xl opacity-70 group-hover:scale-110 transition-transform" style={{ background: "linear-gradient(to top right, #F3E8FF, #fff)" }} />
              <span className="material-symbols-outlined absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[64px]" style={{ color: "rgba(147,51,234,0.2)" }}>movie</span>
            </div>
          </button>

          {/* 6: 과학 */}
          <button onClick={() => onPick(NEWS_CARD_CATS[5])} className={card}>
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform" style={{ background: "#DCFCE7" }}>
                <span className="material-symbols-outlined text-[28px]" style={{ color: "#16A34A", fontVariationSettings: "'FILL' 1" }}>science</span>
              </div>
            </div>
            <div className="relative z-10 mt-auto pt-6">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1 group-hover:text-primary transition-colors">과학</h3>
              <span className="font-label-sm text-label-sm text-on-surface-variant">11개의 새로운 뉴스</span>
            </div>
          </button>

          {/* 7: 스포츠 */}
          <button onClick={() => onPick(NEWS_CARD_CATS[6])} className={card}>
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform" style={{ background: "#FFEDD5" }}>
                <span className="material-symbols-outlined text-[28px]" style={{ color: "#EA580C", fontVariationSettings: "'FILL' 1" }}>sports_soccer</span>
              </div>
            </div>
            <div className="relative z-10 mt-auto pt-6">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1 group-hover:text-primary transition-colors">스포츠</h3>
              <span className="font-label-sm text-label-sm text-on-surface-variant">19개의 새로운 뉴스</span>
            </div>
          </button>

          {/* 8: 세계 (col-span-2) */}
          <button onClick={() => onPick(NEWS_CARD_CATS[7])} className={card + " lg:col-span-2 flex items-center justify-between"}>
            <div className="relative z-10 flex flex-col h-full justify-center">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center shadow-inner mb-4 group-hover:scale-110 transition-transform" style={{ background: "#E0E7FF" }}>
                <span className="material-symbols-outlined text-[28px]" style={{ color: "#4F46E5", fontVariationSettings: "'FILL' 1" }}>public</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1 group-hover:text-primary transition-colors">세계</h3>
              <span className="font-label-sm text-label-sm text-on-surface-variant">32개의 새로운 뉴스</span>
            </div>
            <div className="hidden sm:block relative w-48 h-32 mr-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[100px] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">map</span>
            </div>
          </button>
        </section>
        <div className="h-8" />
      </main>
    </div>
  );
}
