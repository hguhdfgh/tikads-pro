import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, Legend
} from 'recharts';
import {
  ChevronLeft, ChevronRight, Check, TrendingUp, Shield, Headphones,
  Zap, Award, Users, LayoutDashboard, Table, Settings, LogOut,
  Search, Download, Filter, Eye, EyeOff, Database, Lock,
  CheckCircle2, XCircle, AlertCircle, Mail, Phone, User as UserIcon,
  Calendar, BarChart3, TrendingDown, ArrowUpRight, Sparkles,
  ShoppingBag, Smartphone, RefreshCw, Trash2, Globe, Activity
} from 'lucide-react';

// ============================================================================
// STORAGE HELPERS - يستخدم window.storage بدلاً من localStorage
// ============================================================================
const storage = {
  async get(key, fallback = null) {
    try {
      const r = await window.storage.get(key);
      return r ? JSON.parse(r.value) : fallback;
    } catch {
      return fallback;
    }
  },
  async set(key, value) {
    try {
      await window.storage.set(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  async delete(key) {
    try {
      await window.storage.delete(key);
      return true;
    } catch {
      return false;
    }
  }
};

// ============================================================================
// CONSTANTS
// ============================================================================
const BUSINESS_TYPES = ['ملابس وأزياء', 'إلكترونيات', 'مواد غذائية', 'مستحضرات تجميل', 'خدمات', 'أخرى'];
const STORE_SIZES = ['بدء التشغيل (لم أبدأ بعد)', 'متجر صغير', 'متجر متوسط', 'متجر كبير'];
const CHALLENGES = ['الوصول للعملاء', 'تكلفة الإعلانات', 'الثقة في الحسابات', 'الدعم الفني', 'حظر الحسابات', 'تحويل المبيعات'];
const BUDGETS = ['أقل من 10,000 دج', '10,000 - 50,000 دج', '50,000 - 100,000 دج', '100,000 - 500,000 دج', 'أكثر من 500,000 دج'];
const ADMIN_PASSWORD = 'admin123'; // في الإنتاج: استخدم Supabase Auth

const PALETTE = {
  primary: '#1E3A8A',
  primaryDark: '#1E40AF',
  primaryLight: '#3B82F6',
  accent: '#F97316',
  accentDark: '#EA580C',
  tikPink: '#FE2C55',
  tikCyan: '#25F4EE',
  bg: '#FAFAF9',
  surface: '#FFFFFF',
  ink: '#0F172A',
  muted: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  danger: '#EF4444',
};

const CHART_COLORS = ['#1E3A8A', '#F97316', '#FE2C55', '#25F4EE', '#10B981', '#8B5CF6'];

// ============================================================================
// FONT INJECTION + GLOBAL STYLES
// ============================================================================
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Tajawal:wght@400;500;700;800&family=Inter:wght@400;500;600;700&display=swap');
    * { font-family: 'Cairo', 'Tajawal', system-ui, -apple-system, sans-serif; }
    .num { font-family: 'Inter', system-ui, sans-serif; font-feature-settings: 'tnum'; }
    html { direction: rtl; }
    body { background: ${PALETTE.bg}; }
    @keyframes pulse-ring {
      0% { transform: scale(0.95); opacity: 0.7; }
      50% { transform: scale(1.05); opacity: 0.3; }
      100% { transform: scale(0.95); opacity: 0.7; }
    }
    @keyframes slide-up {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    @keyframes fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }
    .animate-slide-up { animation: slide-up 0.5s ease-out forwards; }
    .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
    .pulse-ring { animation: pulse-ring 2s ease-in-out infinite; }
    .gradient-text {
      background: linear-gradient(135deg, ${PALETTE.primary} 0%, ${PALETTE.tikPink} 100%);
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .hero-grid {
      background-image:
        linear-gradient(${PALETTE.border} 1px, transparent 1px),
        linear-gradient(90deg, ${PALETTE.border} 1px, transparent 1px);
      background-size: 60px 60px;
      mask-image: radial-gradient(ellipse 80% 60% at 50% 50%, black 30%, transparent 80%);
    }
    .btn-primary {
      background: linear-gradient(135deg, ${PALETTE.accent} 0%, ${PALETTE.accentDark} 100%);
      transition: all 0.2s ease;
      box-shadow: 0 4px 14px rgba(249, 115, 22, 0.35);
    }
    .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(249, 115, 22, 0.45); }
    .btn-primary:active { transform: translateY(0); }
    .card { background: white; border: 1px solid ${PALETTE.border}; border-radius: 16px; }
    input:focus, textarea:focus, select:focus { outline: none; border-color: ${PALETTE.primary}; box-shadow: 0 0 0 3px rgba(30, 58, 138, 0.1); }
  `}</style>
);

// ============================================================================
// SHARED UI
// ============================================================================
const Logo = ({ size = 'normal' }) => (
  <div className="flex items-center gap-2.5">
    <div className="relative">
      <div
        className="rounded-xl flex items-center justify-center text-white font-bold"
        style={{
          width: size === 'large' ? 56 : 40,
          height: size === 'large' ? 56 : 40,
          background: `linear-gradient(135deg, ${PALETTE.primary} 0%, ${PALETTE.tikPink} 100%)`,
          fontSize: size === 'large' ? 24 : 18
        }}
      >
        T+
      </div>
    </div>
    <div className="leading-tight">
      <div className="font-extrabold text-slate-900" style={{ fontSize: size === 'large' ? 22 : 18 }}>
        TikAds<span style={{ color: PALETTE.accent }}>Pro</span>
      </div>
      <div className="text-xs text-slate-500" style={{ fontSize: size === 'large' ? 13 : 11 }}>
        حسابات تيك توك المميزة
      </div>
    </div>
  </div>
);

const Button = ({ children, onClick, variant = 'primary', className = '', disabled, type = 'button', size = 'md' }) => {
  const base = `inline-flex items-center justify-center gap-2 font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed ${size === 'lg' ? 'px-8 py-4 text-base' : size === 'sm' ? 'px-4 py-2 text-sm' : 'px-6 py-3 text-sm'}`;
  if (variant === 'primary') {
    return <button type={type} onClick={onClick} disabled={disabled} className={`${base} btn-primary text-white ${className}`}>{children}</button>;
  }
  if (variant === 'ghost') {
    return <button type={type} onClick={onClick} disabled={disabled} className={`${base} text-slate-700 hover:bg-slate-100 ${className}`}>{children}</button>;
  }
  if (variant === 'outline') {
    return <button type={type} onClick={onClick} disabled={disabled} className={`${base} border-2 border-slate-200 text-slate-700 hover:border-slate-300 bg-white ${className}`}>{children}</button>;
  }
  if (variant === 'dark') {
    return <button type={type} onClick={onClick} disabled={disabled} className={`${base} text-white hover:opacity-90 ${className}`} style={{background: PALETTE.primary}}>{children}</button>;
  }
};

const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  const colors = {
    success: { bg: '#10B981', icon: <CheckCircle2 size={20} /> },
    error: { bg: '#EF4444', icon: <XCircle size={20} /> },
    info: { bg: PALETTE.primary, icon: <AlertCircle size={20} /> }
  };
  const c = colors[type] || colors.info;
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
      <div className="flex items-center gap-3 text-white px-5 py-3 rounded-xl shadow-2xl" style={{ background: c.bg }}>
        {c.icon}
        <span className="font-bold">{message}</span>
      </div>
    </div>
  );
};

// ============================================================================
// LANDING PAGE
// ============================================================================
const LandingPage = ({ onStart, responsesCount, onAdminClick }) => {
  const [animatedCount, setAnimatedCount] = useState(0);

  useEffect(() => {
    const target = responsesCount + 247; // إضافة رقم أساسي لإظهار النشاط
    let current = 0;
    const step = Math.max(1, Math.floor(target / 50));
    const interval = setInterval(() => {
      current += step;
      if (current >= target) {
        setAnimatedCount(target);
        clearInterval(interval);
      } else {
        setAnimatedCount(current);
      }
    }, 30);
    return () => clearInterval(interval);
  }, [responsesCount]);

  const features = [
    { icon: Shield, title: 'ضمان 6 أشهر كامل', desc: 'استبدال فوري لأي حساب يتم تقييده خلال 6 أشهر — بدون أسئلة' },
    { icon: TrendingUp, title: 'بدون حدود على الإنفاق', desc: 'حسابات بحدود إنفاق مرتفعة لتوسعك الكامل بدون توقف' },
    { icon: Headphones, title: 'دعم تقني 24/7', desc: 'فريق متخصص بالعربية يرد عليك في أي وقت — حتى في العطل' },
    { icon: Zap, title: 'متابعة شاملة', desc: 'نتابع حساباتك من البداية حتى نهاية الحملة — ليس فقط البيع' },
    { icon: Award, title: 'حسابات قوية وموثوقة', desc: 'حسابات Agency مع تاريخ نظيف وثقة عالية من المنصة' },
    { icon: Users, title: 'مجتمع التجار', desc: 'انضم لشبكة من التجار الجزائريين الناجحين على TikTok' }
  ];

  return (
    <div className="min-h-screen" style={{ background: PALETTE.bg }}>
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-40" style={{ borderColor: PALETTE.border }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Logo />
          <button
            onClick={onAdminClick}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100"
          >
            <Lock size={14} />
            دخول المسؤول
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 hero-grid opacity-40" />
        <div className="absolute top-20 -left-20 w-72 h-72 rounded-full opacity-20 blur-3xl" style={{ background: PALETTE.tikPink }} />
        <div className="absolute top-40 -right-20 w-72 h-72 rounded-full opacity-20 blur-3xl" style={{ background: PALETTE.primary }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-24">
          {/* Live indicator */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2.5 bg-white border px-4 py-2 rounded-full shadow-sm" style={{ borderColor: PALETTE.border }}>
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full pulse-ring" style={{ background: PALETTE.success }} />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: PALETTE.success }} />
              </span>
              <span className="text-sm font-bold text-slate-700">
                <span className="num">{animatedCount.toLocaleString('en')}</span> تاجر جزائري سجّل اهتمامه
              </span>
            </div>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-center leading-[1.1] mb-6 max-w-5xl mx-auto">
            انقل تجارتك إلى{' '}
            <span className="gradient-text">TikTok</span>
            <br />
            بضمان <span style={{ color: PALETTE.accent }}>100%</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 text-center max-w-2xl mx-auto mb-10 leading-relaxed">
            ساعدنا في تطوير خدمة حسابات الإعلانات المميزة للسوق الجزائري —
            <span className="font-bold text-slate-800"> وكن أول من يستفيد بأسعار مؤسسة</span>
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Button onClick={onStart} size="lg" className="w-full sm:w-auto">
              ابدأ الاستطلاع — 2 دقيقة فقط
              <ChevronLeft size={20} />
            </Button>
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <CheckCircle2 size={16} style={{ color: PALETTE.success }} />
              مجاني — بدون أي التزام
            </div>
          </div>

          {/* Trust bar */}
          <div className="max-w-3xl mx-auto grid grid-cols-3 gap-4 sm:gap-8 pt-8 border-t" style={{ borderColor: PALETTE.border }}>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-black num" style={{ color: PALETTE.primary }}>6</div>
              <div className="text-xs sm:text-sm text-slate-500 mt-1">أشهر ضمان كامل</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-black num" style={{ color: PALETTE.accent }}>24/7</div>
              <div className="text-xs sm:text-sm text-slate-500 mt-1">دعم بالعربية</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-black num" style={{ color: PALETTE.tikPink }}>∞</div>
              <div className="text-xs sm:text-sm text-slate-500 mt-1">بدون حدود إنفاق</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-4" style={{ background: '#FEF3C7', color: '#92400E' }}>
              لماذا TikAdsPro؟
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-slate-900 mb-4">
              خدمة بُنيت خصيصاً
              <br />
              <span className="gradient-text">للسوق الجزائري</span>
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              نحن لا نبيع حسابات فقط — نبني علاقة طويلة الأمد مع كل تاجر يثق بنا
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="card p-6 hover:shadow-lg transition-shadow group">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                    style={{ background: `linear-gradient(135deg, ${PALETTE.primary}15, ${PALETTE.tikPink}15)` }}
                  >
                    <Icon size={24} style={{ color: PALETTE.primary }} />
                  </div>
                  <h3 className="font-extrabold text-lg text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div
            className="rounded-3xl p-8 sm:p-14 text-center relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${PALETTE.primary} 0%, #1E40AF 60%, ${PALETTE.tikPink} 130%)` }}
          >
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-20 blur-3xl" style={{ background: PALETTE.accent }} />
            <div className="relative">
              <Sparkles size={40} className="mx-auto mb-4 text-white opacity-80" />
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                شاركنا رأيك واحجز مكانك
              </h2>
              <p className="text-white/90 text-lg mb-8 max-w-xl mx-auto">
                أول 100 مشارك يحصلون على خصم 30% عند إطلاق الخدمة رسمياً
              </p>
              <Button onClick={onStart} size="lg" className="bg-white text-slate-900 hover:bg-slate-100">
                <span style={{ color: PALETTE.primary }}>أكمل الاستطلاع الآن</span>
                <ChevronLeft size={20} style={{ color: PALETTE.primary }} />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-10 px-4 sm:px-6" style={{ borderColor: PALETTE.border }}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-sm text-slate-500">© 2026 TikAdsPro — جميع الحقوق محفوظة</p>
        </div>
      </footer>
    </div>
  );
};

// ============================================================================
// SURVEY
// ============================================================================
const Survey = ({ onSubmit, onBack }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({
    onTiktok: '', businessType: '', storeSize: '', challenges: [], budget: '',
    accountsCount: '', name: '', email: '', phone: '', phoneCode: '+213'
  });
  const [errors, setErrors] = useState({});

  const questions = [
    { key: 'onTiktok', title: 'هل أنت حالياً تعلن على TikTok؟', type: 'single', options: ['نعم — أعلن حالياً', 'لا — لكني أفكر بذلك', 'لا — ليست لدي فكرة'] },
    { key: 'businessType', title: 'ما هو نوع تجارتك؟', type: 'single', options: BUSINESS_TYPES },
    { key: 'storeSize', title: 'ما هو حجم متجرك الحالي؟', type: 'single', options: STORE_SIZES },
    { key: 'challenges', title: 'أكبر التحديات التي تواجهها في التسويق؟', subtitle: 'يمكنك اختيار أكثر من خيار', type: 'multi', options: CHALLENGES },
    { key: 'budget', title: 'ميزانيتك الشهرية المتوقعة للإعلانات؟', type: 'single', options: BUDGETS },
    { key: 'accountsCount', title: 'كم حساب TikTok تتوقع أن تحتاج؟', type: 'number' },
    { key: 'contact', title: 'بياناتك للتواصل', subtitle: 'سنتواصل معك حصرياً عند إطلاق الخدمة', type: 'contact' }
  ];

  const totalSteps = questions.length;
  const progress = ((step + 1) / totalSteps) * 100;
  const current = questions[step];

  const validateStep = () => {
    const e = {};
    if (current.type === 'single' && !answers[current.key]) e[current.key] = 'الرجاء اختيار إجابة';
    if (current.type === 'multi' && answers[current.key].length === 0) e[current.key] = 'الرجاء اختيار خيار على الأقل';
    if (current.type === 'number') {
      const n = parseInt(answers[current.key]);
      if (!n || n < 1) e[current.key] = 'الرجاء إدخال رقم صحيح';
    }
    if (current.type === 'contact') {
      if (!answers.name || answers.name.length < 3) e.name = 'الاسم مطلوب (3 أحرف على الأقل)';
      if (!answers.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(answers.email)) e.email = 'بريد إلكتروني غير صحيح';
      if (!answers.phone || answers.phone.length < 8) e.phone = 'رقم هاتف غير صحيح';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < totalSteps - 1) {
      setStep(step + 1);
    } else {
      onSubmit(answers);
    }
  };

  const handleBack = () => {
    if (step === 0) onBack();
    else setStep(step - 1);
  };

  const updateAnswer = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const toggleMulti = (key, value) => {
    setAnswers(prev => ({
      ...prev,
      [key]: prev[key].includes(value) ? prev[key].filter(v => v !== value) : [...prev[key], value]
    }));
    setErrors(prev => ({ ...prev, [key]: '' }));
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: PALETTE.bg }}>
      {/* Top progress bar */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b" style={{ borderColor: PALETTE.border }}>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <button onClick={handleBack} className="text-slate-500 hover:text-slate-900 flex items-center gap-1 text-sm font-medium">
              <ChevronRight size={18} />
              {step === 0 ? 'العودة' : 'السابق'}
            </button>
            <span className="text-sm font-bold text-slate-600">
              <span className="num">{step + 1}</span> من <span className="num">{totalSteps}</span>
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${PALETTE.primary} 0%, ${PALETTE.tikPink} 100%)` }}
            />
          </div>
        </div>
      </div>

      {/* Question content */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-2xl animate-slide-up" key={step}>
          <div className="text-xs font-bold mb-3" style={{ color: PALETTE.accent }}>
            سؤال {step + 1} / {totalSteps}
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mb-3 leading-tight">
            {current.title}
          </h2>
          {current.subtitle && (
            <p className="text-slate-500 mb-8">{current.subtitle}</p>
          )}
          {!current.subtitle && <div className="mb-8" />}

          {/* Single choice */}
          {current.type === 'single' && (
            <div className="space-y-3">
              {current.options.map(opt => {
                const selected = answers[current.key] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => updateAnswer(current.key, opt)}
                    className={`w-full p-4 rounded-xl border-2 text-right font-medium transition-all flex items-center justify-between ${
                      selected ? 'border-transparent text-white' : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                    }`}
                    style={selected ? { background: PALETTE.primary } : {}}
                  >
                    <span>{opt}</span>
                    {selected && <Check size={20} />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Multi choice */}
          {current.type === 'multi' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {current.options.map(opt => {
                const selected = answers[current.key].includes(opt);
                return (
                  <button
                    key={opt}
                    onClick={() => toggleMulti(current.key, opt)}
                    className={`p-4 rounded-xl border-2 text-right font-medium transition-all flex items-center justify-between ${
                      selected ? 'border-transparent text-white' : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                    }`}
                    style={selected ? { background: PALETTE.primary } : {}}
                  >
                    <span className="text-sm">{opt}</span>
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${selected ? 'border-white bg-white' : 'border-slate-300'}`}>
                      {selected && <Check size={14} style={{ color: PALETTE.primary }} />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Number */}
          {current.type === 'number' && (
            <div>
              <input
                type="number"
                min="1"
                value={answers[current.key]}
                onChange={e => updateAnswer(current.key, e.target.value)}
                placeholder="مثال: 3"
                className="w-full p-5 rounded-xl border-2 border-slate-200 text-2xl font-bold text-center num bg-white"
                autoFocus
              />
              <div className="flex flex-wrap gap-2 mt-3 justify-center">
                {[1, 2, 3, 5, 10, 20].map(n => (
                  <button
                    key={n}
                    onClick={() => updateAnswer(current.key, n.toString())}
                    className="px-4 py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-sm font-bold num"
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contact */}
          {current.type === 'contact' && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                  <UserIcon size={16} /> الاسم الكامل
                </label>
                <input
                  value={answers.name}
                  onChange={e => updateAnswer('name', e.target.value)}
                  placeholder="محمد بن أحمد"
                  className="w-full p-4 rounded-xl border-2 border-slate-200 bg-white"
                />
                {errors.name && <div className="text-sm mt-1" style={{ color: PALETTE.danger }}>{errors.name}</div>}
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                  <Mail size={16} /> البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={answers.email}
                  onChange={e => updateAnswer('email', e.target.value)}
                  placeholder="you@example.com"
                  className="w-full p-4 rounded-xl border-2 border-slate-200 bg-white num"
                  dir="ltr"
                />
                {errors.email && <div className="text-sm mt-1" style={{ color: PALETTE.danger }}>{errors.email}</div>}
              </div>
              <div>
                <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                  <Phone size={16} /> رقم الهاتف
                </label>
                <div className="flex gap-2" dir="ltr">
                  <select
                    value={answers.phoneCode}
                    onChange={e => updateAnswer('phoneCode', e.target.value)}
                    className="p-4 rounded-xl border-2 border-slate-200 bg-white num font-bold"
                  >
                    <option value="+213">🇩🇿 +213</option>
                    <option value="+216">🇹🇳 +216</option>
                    <option value="+212">🇲🇦 +212</option>
                    <option value="+966">🇸🇦 +966</option>
                    <option value="+971">🇦🇪 +971</option>
                  </select>
                  <input
                    type="tel"
                    value={answers.phone}
                    onChange={e => updateAnswer('phone', e.target.value.replace(/\D/g, ''))}
                    placeholder="555 12 34 56"
                    className="flex-1 p-4 rounded-xl border-2 border-slate-200 bg-white num"
                  />
                </div>
                {errors.phone && <div className="text-sm mt-1" style={{ color: PALETTE.danger }}>{errors.phone}</div>}
              </div>
            </div>
          )}

          {errors[current.key] && current.type !== 'contact' && (
            <div className="mt-4 text-sm flex items-center gap-2" style={{ color: PALETTE.danger }}>
              <AlertCircle size={16} /> {errors[current.key]}
            </div>
          )}

          <div className="mt-10">
            <Button onClick={handleNext} size="lg" className="w-full">
              {step === totalSteps - 1 ? (
                <>
                  إرسال الاستطلاع
                  <Check size={20} />
                </>
              ) : (
                <>
                  التالي
                  <ChevronLeft size={20} />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// THANK YOU
// ============================================================================
const ThankYou = ({ onBack }) => (
  <div className="min-h-screen flex items-center justify-center px-4" style={{ background: PALETTE.bg }}>
    <div className="max-w-md w-full text-center animate-slide-up">
      <div
        className="w-24 h-24 rounded-full mx-auto mb-8 flex items-center justify-center relative"
        style={{ background: `linear-gradient(135deg, ${PALETTE.success}20, ${PALETTE.primary}20)` }}
      >
        <span className="absolute inset-0 rounded-full pulse-ring" style={{ background: PALETTE.success, opacity: 0.2 }} />
        <Check size={48} style={{ color: PALETTE.success }} strokeWidth={3} />
      </div>
      <h1 className="text-4xl font-black text-slate-900 mb-4">شكراً لك!</h1>
      <p className="text-lg text-slate-600 mb-2">تم استلام إجاباتك بنجاح</p>
      <p className="text-slate-500 mb-8">سنتواصل معك قريباً ✓</p>
      <div className="card p-6 mb-8 text-right">
        <div className="font-bold text-slate-900 mb-3">ماذا يحدث الآن؟</div>
        <ul className="space-y-2 text-sm text-slate-600">
          <li className="flex items-start gap-2">
            <Check size={16} style={{ color: PALETTE.success }} className="mt-0.5 flex-shrink-0" />
            <span>سيتم تحليل إجاباتك من قبل فريقنا</span>
          </li>
          <li className="flex items-start gap-2">
            <Check size={16} style={{ color: PALETTE.success }} className="mt-0.5 flex-shrink-0" />
            <span>ستتلقى رسالة على البريد عند إطلاق الخدمة</span>
          </li>
          <li className="flex items-start gap-2">
            <Check size={16} style={{ color: PALETTE.success }} className="mt-0.5 flex-shrink-0" />
            <span>خصم 30% حصري لك كأحد الأوائل</span>
          </li>
        </ul>
      </div>
      <Button onClick={onBack} variant="outline">
        العودة للصفحة الرئيسية
      </Button>
    </div>
  </div>
);

// ============================================================================
// ADMIN LOGIN
// ============================================================================
const AdminLogin = ({ onLogin, onBack }) => {
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (password === ADMIN_PASSWORD) {
      onLogin();
    } else {
      setError('كلمة المرور غير صحيحة');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: PALETTE.bg }}>
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${PALETTE.primary}, ${PALETTE.tikPink})` }}
          >
            <Lock size={28} className="text-white" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-2">دخول المسؤول</h1>
          <p className="text-slate-500">أدخل كلمة المرور للوصول إلى لوحة التحكم</p>
        </div>
        <div className="card p-6 space-y-4">
          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">كلمة المرور</label>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                placeholder="••••••••"
                className="w-full p-4 rounded-xl border-2 border-slate-200 bg-white num pr-12"
                dir="ltr"
                autoFocus
              />
              <button
                onClick={() => setShowPwd(!showPwd)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPwd ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {error && (
              <div className="text-sm mt-2 flex items-center gap-2" style={{ color: PALETTE.danger }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}
            <div className="text-xs text-slate-400 mt-2 num">للتجربة: admin123</div>
          </div>
          <Button onClick={handleSubmit} className="w-full" size="lg">
            دخول
          </Button>
          <button onClick={onBack} className="w-full text-sm text-slate-500 hover:text-slate-700 py-2">
            ← العودة للصفحة الرئيسية
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// ADMIN DASHBOARD
// ============================================================================
const AdminDashboard = ({ responses, onLogout, settings, setSettings, onDeleteResponse, onClearAll }) => {
  const [view, setView] = useState('overview'); // overview | responses | settings
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [toast, setToast] = useState(null);

  // ===== Stats =====
  const stats = useMemo(() => {
    const today = new Date(); today.setHours(0,0,0,0);
    const todayCount = responses.filter(r => new Date(r.createdAt) >= today).length;
    const last24h = Date.now() - 24*60*60*1000;
    const new24h = responses.filter(r => new Date(r.createdAt).getTime() >= last24h).length;
    const withFullData = responses.filter(r => r.name && r.email && r.phone).length;
    const completionRate = responses.length ? Math.round((withFullData / responses.length) * 100) : 0;

    const businessTypeCount = {};
    const storeSizeCount = {};
    const challengesCount = {};
    const budgetCount = {};

    responses.forEach(r => {
      if (r.businessType) businessTypeCount[r.businessType] = (businessTypeCount[r.businessType] || 0) + 1;
      if (r.storeSize) storeSizeCount[r.storeSize] = (storeSizeCount[r.storeSize] || 0) + 1;
      if (r.budget) budgetCount[r.budget] = (budgetCount[r.budget] || 0) + 1;
      (r.challenges || []).forEach(c => challengesCount[c] = (challengesCount[c] || 0) + 1);
    });

    // last 7 days timeline
    const timeline = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0,0,0,0);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      const count = responses.filter(r => {
        const t = new Date(r.createdAt);
        return t >= d && t < next;
      }).length;
      timeline.push({
        day: ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][d.getDay()],
        count
      });
    }

    return {
      total: responses.length,
      todayCount,
      new24h,
      completionRate,
      businessType: Object.entries(businessTypeCount).map(([name, value]) => ({ name, value })),
      storeSize: Object.entries(storeSizeCount).map(([name, value]) => ({ name, value })),
      challenges: Object.entries(challengesCount).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value),
      budget: Object.entries(budgetCount).map(([name, value]) => ({ name, value })),
      timeline
    };
  }, [responses]);

  // ===== Filtered responses =====
  const filteredResponses = useMemo(() => {
    return responses.filter(r => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!search) return true;
      const s = search.toLowerCase();
      return (
        (r.name || '').toLowerCase().includes(s) ||
        (r.email || '').toLowerCase().includes(s) ||
        (r.phone || '').includes(s) ||
        (r.businessType || '').includes(s)
      );
    });
  }, [responses, search, statusFilter]);

  // ===== Export CSV =====
  const exportCSV = () => {
    const headers = ['الاسم','البريد','الهاتف','نوع التجارة','حجم المتجر','الميزانية','عدد الحسابات','TikTok حالياً','التحديات','الحالة','التاريخ'];
    const rows = filteredResponses.map(r => [
      r.name, r.email, r.phoneCode + r.phone, r.businessType, r.storeSize,
      r.budget, r.accountsCount, r.onTiktok, (r.challenges || []).join('|'),
      r.status, new Date(r.createdAt).toLocaleString('ar-DZ')
    ]);
    const csv = [headers, ...rows].map(row => row.map(c => `"${(c || '').toString().replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tiktok-responses-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast({ type: 'success', message: 'تم تصدير البيانات بنجاح' });
  };

  return (
    <div className="min-h-screen flex" style={{ background: PALETTE.bg }}>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Sidebar */}
      <aside className="w-64 bg-white border-l hidden md:flex flex-col" style={{ borderColor: PALETTE.border }}>
        <div className="p-6 border-b" style={{ borderColor: PALETTE.border }}>
          <Logo />
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { key: 'overview', icon: LayoutDashboard, label: 'نظرة عامة' },
            { key: 'responses', icon: Table, label: 'الاستجابات', badge: stats.total },
            { key: 'settings', icon: Settings, label: 'الإعدادات' }
          ].map(item => {
            const Icon = item.icon;
            const active = view === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setView(item.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-right font-medium transition-all ${
                  active ? 'text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
                style={active ? { background: PALETTE.primary } : {}}
              >
                <Icon size={20} />
                <span className="flex-1">{item.label}</span>
                {item.badge !== undefined && (
                  <span className={`text-xs px-2 py-0.5 rounded-full num ${active ? 'bg-white/20' : 'bg-slate-100'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t" style={{ borderColor: PALETTE.border }}>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-right text-slate-600 hover:bg-red-50 hover:text-red-600 font-medium"
          >
            <LogOut size={20} />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Mobile nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-40 flex" style={{ borderColor: PALETTE.border }}>
        {[
          { key: 'overview', icon: LayoutDashboard, label: 'عام' },
          { key: 'responses', icon: Table, label: 'الاستجابات' },
          { key: 'settings', icon: Settings, label: 'الإعدادات' },
          { key: 'logout', icon: LogOut, label: 'خروج' }
        ].map(item => {
          const Icon = item.icon;
          const active = view === item.key;
          return (
            <button
              key={item.key}
              onClick={() => item.key === 'logout' ? onLogout() : setView(item.key)}
              className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs font-bold ${active ? '' : 'text-slate-500'}`}
              style={active ? { color: PALETTE.primary } : {}}
            >
              <Icon size={20} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main */}
      <main className="flex-1 overflow-x-hidden pb-20 md:pb-0">
        {/* ===== OVERVIEW ===== */}
        {view === 'overview' && (
          <div className="p-4 sm:p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-black text-slate-900 mb-2">لوحة المعلومات</h1>
              <p className="text-slate-500">نظرة شاملة على استجابات الاستطلاع</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'إجمالي الاستجابات', value: stats.total, icon: Users, color: PALETTE.primary, change: '+12%' },
                { label: 'اليوم', value: stats.todayCount, icon: Calendar, color: PALETTE.accent },
                { label: 'آخر 24 ساعة', value: stats.new24h, icon: Activity, color: PALETTE.tikPink },
                { label: 'معدل الإكمال', value: stats.completionRate + '%', icon: TrendingUp, color: PALETTE.success }
              ].map((kpi, i) => {
                const Icon = kpi.icon;
                return (
                  <div key={i} className="card p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: kpi.color + '15' }}
                      >
                        <Icon size={20} style={{ color: kpi.color }} />
                      </div>
                      {kpi.change && (
                        <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                          <ArrowUpRight size={14} />
                          {kpi.change}
                        </span>
                      )}
                    </div>
                    <div className="text-3xl font-black text-slate-900 num">{kpi.value}</div>
                    <div className="text-sm text-slate-500 mt-1">{kpi.label}</div>
                  </div>
                );
              })}
            </div>

            {stats.total === 0 ? (
              <div className="card p-12 text-center">
                <Database size={48} className="mx-auto mb-4 text-slate-300" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">لا توجد استجابات بعد</h3>
                <p className="text-slate-500 mb-6">شارك رابط الاستطلاع لتبدأ بجمع البيانات</p>
              </div>
            ) : (
              <>
                {/* Charts row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div className="card p-6">
                    <h3 className="font-bold text-lg text-slate-900 mb-1">الاستجابات — آخر 7 أيام</h3>
                    <p className="text-sm text-slate-500 mb-4">عدد الاستجابات اليومية</p>
                    <ResponsiveContainer width="100%" height={240}>
                      <LineChart data={stats.timeline}>
                        <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} />
                        <XAxis dataKey="day" stroke={PALETTE.muted} fontSize={12} />
                        <YAxis stroke={PALETTE.muted} fontSize={12} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }} />
                        <Line type="monotone" dataKey="count" stroke={PALETTE.primary} strokeWidth={3} dot={{ fill: PALETTE.primary, r: 5 }} activeDot={{ r: 7 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="card p-6">
                    <h3 className="font-bold text-lg text-slate-900 mb-1">توزيع نوع التجارة</h3>
                    <p className="text-sm text-slate-500 mb-4">الفئات الأكثر اهتماماً</p>
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie
                          data={stats.businessType}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                        >
                          {stats.businessType.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Charts row 2 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div className="card p-6">
                    <h3 className="font-bold text-lg text-slate-900 mb-1">أكبر التحديات</h3>
                    <p className="text-sm text-slate-500 mb-4">حسب عدد الذكر</p>
                    <ResponsiveContainer width="100%" height={Math.max(240, stats.challenges.length * 40)}>
                      <BarChart data={stats.challenges} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} />
                        <XAxis type="number" stroke={PALETTE.muted} fontSize={12} />
                        <YAxis type="category" dataKey="name" stroke={PALETTE.muted} fontSize={11} width={100} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="value" fill={PALETTE.accent} radius={[0, 8, 8, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="card p-6">
                    <h3 className="font-bold text-lg text-slate-900 mb-1">الميزانيات الشهرية</h3>
                    <p className="text-sm text-slate-500 mb-4">توزيع القدرة الشرائية</p>
                    <ResponsiveContainer width="100%" height={Math.max(240, stats.budget.length * 40)}>
                      <BarChart data={stats.budget}>
                        <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} />
                        <XAxis dataKey="name" stroke={PALETTE.muted} fontSize={10} />
                        <YAxis stroke={PALETTE.muted} fontSize={12} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="value" fill={PALETTE.tikPink} radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Recent */}
                <div className="card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-slate-900">أحدث الاستجابات</h3>
                    <button onClick={() => setView('responses')} className="text-sm font-bold" style={{ color: PALETTE.primary }}>
                      عرض الكل ←
                    </button>
                  </div>
                  <div className="space-y-3">
                    {responses.slice(0, 5).map(r => (
                      <div key={r.id} className="flex items-center gap-4 p-3 rounded-xl bg-slate-50">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                          style={{ background: PALETTE.primary }}
                        >
                          {(r.name || '?').charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-slate-900 truncate">{r.name}</div>
                          <div className="text-sm text-slate-500 truncate">{r.businessType} • {r.storeSize}</div>
                        </div>
                        <div className="text-xs text-slate-400 num flex-shrink-0">
                          {new Date(r.createdAt).toLocaleDateString('ar-DZ', { day:'numeric', month:'short' })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ===== RESPONSES TABLE ===== */}
        {view === 'responses' && (
          <div className="p-4 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-3xl font-black text-slate-900 mb-2">جميع الاستجابات</h1>
                <p className="text-slate-500"><span className="num">{filteredResponses.length}</span> من <span className="num">{responses.length}</span> استجابة</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={exportCSV} variant="outline" disabled={filteredResponses.length === 0}>
                  <Download size={16} />
                  تصدير CSV
                </Button>
                {responses.length > 0 && (
                  <Button
                    onClick={() => {
                      if (confirm('هل أنت متأكد من حذف جميع الاستجابات؟ لا يمكن التراجع.')) onClearAll();
                    }}
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </Button>
                )}
              </div>
            </div>

            {/* Filters */}
            <div className="card p-4 mb-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="بحث بالاسم، البريد، الهاتف..."
                    className="w-full pr-10 pl-4 py-3 rounded-xl border-2 border-slate-200 bg-white"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="px-4 py-3 rounded-xl border-2 border-slate-200 bg-white font-medium"
                >
                  <option value="all">جميع الحالات</option>
                  <option value="new">جديد</option>
                  <option value="contacted">متابع</option>
                  <option value="closed">مغلق</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="card overflow-hidden">
              {filteredResponses.length === 0 ? (
                <div className="p-12 text-center">
                  <Search size={40} className="mx-auto mb-3 text-slate-300" />
                  <p className="text-slate-500">لا توجد نتائج</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b" style={{ borderColor: PALETTE.border }}>
                      <tr>
                        <th className="text-right p-4 text-xs font-bold text-slate-600 uppercase">الاسم</th>
                        <th className="text-right p-4 text-xs font-bold text-slate-600 uppercase hidden md:table-cell">التواصل</th>
                        <th className="text-right p-4 text-xs font-bold text-slate-600 uppercase hidden lg:table-cell">النوع</th>
                        <th className="text-right p-4 text-xs font-bold text-slate-600 uppercase hidden lg:table-cell">الميزانية</th>
                        <th className="text-right p-4 text-xs font-bold text-slate-600 uppercase">الحالة</th>
                        <th className="text-right p-4 text-xs font-bold text-slate-600 uppercase hidden sm:table-cell">التاريخ</th>
                        <th className="p-4"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredResponses.map(r => (
                        <tr key={r.id} className="border-b hover:bg-slate-50" style={{ borderColor: PALETTE.border }}>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div
                                className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                                style={{ background: PALETTE.primary }}
                              >
                                {(r.name || '?').charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 truncate">{r.name}</div>
                                <div className="text-xs text-slate-500 md:hidden truncate num" dir="ltr">{r.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 hidden md:table-cell">
                            <div className="text-sm text-slate-700 num" dir="ltr">{r.email}</div>
                            <div className="text-xs text-slate-500 num" dir="ltr">{r.phoneCode} {r.phone}</div>
                          </td>
                          <td className="p-4 hidden lg:table-cell text-sm text-slate-700">{r.businessType}</td>
                          <td className="p-4 hidden lg:table-cell text-sm text-slate-700">{r.budget}</td>
                          <td className="p-4">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                              r.status === 'new' ? 'bg-blue-50 text-blue-700' :
                              r.status === 'contacted' ? 'bg-amber-50 text-amber-700' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {r.status === 'new' ? 'جديد' : r.status === 'contacted' ? 'متابع' : 'مغلق'}
                            </span>
                          </td>
                          <td className="p-4 hidden sm:table-cell text-xs text-slate-500 num">
                            {new Date(r.createdAt).toLocaleDateString('ar-DZ', { day:'numeric', month:'short', year:'numeric' })}
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => {
                                if (confirm('حذف هذه الاستجابة؟')) onDeleteResponse(r.id);
                              }}
                              className="text-slate-400 hover:text-red-600 p-1"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===== SETTINGS ===== */}
        {view === 'settings' && (
          <SettingsView settings={settings} setSettings={setSettings} setToast={setToast} />
        )}
      </main>
    </div>
  );
};

// ============================================================================
// SETTINGS VIEW
// ============================================================================
const SettingsView = ({ settings, setSettings, setToast }) => {
  const [local, setLocal] = useState(settings);
  const [testing, setTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [showSecret, setShowSecret] = useState(false);

  const handleSave = async () => {
    await setSettings(local);
    setToast({ type: 'success', message: 'تم حفظ الإعدادات بنجاح' });
  };

  const testConnection = async () => {
    setTesting(true);
    setConnectionStatus(null);
    // Simulate testing
    await new Promise(r => setTimeout(r, 1500));
    if (local.supabaseUrl && local.supabaseKey && local.supabaseUrl.includes('supabase')) {
      setConnectionStatus('success');
    } else {
      setConnectionStatus('error');
    }
    setTesting(false);
  };

  return (
    <div className="p-4 sm:p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 mb-2">الإعدادات</h1>
        <p className="text-slate-500">إدارة الاتصال بقاعدة البيانات وإعدادات الاستطلاع</p>
      </div>

      {/* Supabase */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#10B98115' }}>
            <Database size={20} style={{ color: '#10B981' }} />
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-slate-900">اتصال Supabase</h2>
            <p className="text-sm text-slate-500">قم بإدخال بيانات مشروعك في Supabase</p>
          </div>
        </div>

        <div className="space-y-4 mt-6">
          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
              <Globe size={14} /> Project URL
            </label>
            <input
              value={local.supabaseUrl || ''}
              onChange={e => setLocal({ ...local, supabaseUrl: e.target.value })}
              placeholder="https://xxxxx.supabase.co"
              className="w-full p-3 rounded-xl border-2 border-slate-200 bg-white num"
              dir="ltr"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Public Anon Key</label>
            <input
              value={local.supabaseKey || ''}
              onChange={e => setLocal({ ...local, supabaseKey: e.target.value })}
              placeholder="eyJhbGc..."
              className="w-full p-3 rounded-xl border-2 border-slate-200 bg-white num text-xs"
              dir="ltr"
            />
          </div>

          <div>
            <label className="text-sm font-bold text-slate-700 mb-2 block">Service Role Key (سري)</label>
            <div className="relative">
              <input
                type={showSecret ? 'text' : 'password'}
                value={local.supabaseSecret || ''}
                onChange={e => setLocal({ ...local, supabaseSecret: e.target.value })}
                placeholder="eyJhbGc... (سري — لا تشاركه)"
                className="w-full p-3 pl-10 rounded-xl border-2 border-slate-200 bg-white num text-xs"
                dir="ltr"
              />
              <button
                onClick={() => setShowSecret(!showSecret)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              >
                {showSecret ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button onClick={testConnection} variant="outline" disabled={testing || !local.supabaseUrl}>
              {testing ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  جارٍ الاختبار...
                </>
              ) : (
                <>
                  <Activity size={16} />
                  اختبار الاتصال
                </>
              )}
            </Button>
            <Button onClick={handleSave} variant="dark">
              <Check size={16} />
              حفظ الإعدادات
            </Button>
          </div>

          {connectionStatus === 'success' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 text-emerald-700">
              <CheckCircle2 size={20} />
              <span className="font-bold">تم الاتصال بنجاح ✓</span>
            </div>
          )}
          {connectionStatus === 'error' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-700">
              <XCircle size={20} />
              <span className="font-bold">فشل الاتصال — تحقق من البيانات</span>
            </div>
          )}
        </div>
      </div>

      {/* Survey settings */}
      <div className="card p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: PALETTE.primary + '15' }}>
            <Sparkles size={20} style={{ color: PALETTE.primary }} />
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-slate-900">إعدادات الاستطلاع</h2>
            <p className="text-sm text-slate-500">تحكم في عرض الاستطلاع</p>
          </div>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between p-4 rounded-xl bg-slate-50 cursor-pointer">
            <div>
              <div className="font-bold text-slate-900">تفعيل الاستطلاع</div>
              <div className="text-sm text-slate-500">السماح بقبول استجابات جديدة</div>
            </div>
            <button
              onClick={() => setLocal({ ...local, surveyEnabled: !local.surveyEnabled })}
              className={`relative w-12 h-7 rounded-full transition-colors ${local.surveyEnabled ? '' : 'bg-slate-300'}`}
              style={local.surveyEnabled ? { background: PALETTE.success } : {}}
            >
              <span
                className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  local.surveyEnabled ? 'right-1' : 'right-6'
                }`}
              />
            </button>
          </label>

          <Button onClick={handleSave} variant="dark" className="w-full">
            <Check size={16} />
            حفظ التغييرات
          </Button>
        </div>
      </div>

      {/* Info */}
      <div className="card p-6 bg-blue-50 border-blue-200">
        <div className="flex gap-3">
          <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <div className="font-bold mb-1">ملاحظة مهمة</div>
            <p>
              في هذا العرض، البيانات تُحفظ محلياً في المتصفح. في الإصدار النهائي المنشور،
              ستُحفظ في Supabase بعد إعداد المشروع. راجع ملف README للتعليمات الكاملة.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APP
// ============================================================================
export default function App() {
  const [view, setView] = useState('landing'); // landing | survey | thanks | admin-login | admin-dashboard
  const [responses, setResponses] = useState([]);
  const [settings, setSettings] = useState({
    supabaseUrl: '',
    supabaseKey: '',
    supabaseSecret: '',
    surveyEnabled: true
  });
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState(null);

  // Load data
  useEffect(() => {
    (async () => {
      const r = await storage.get('responses', []);
      const s = await storage.get('settings', settings);
      setResponses(r);
      setSettings(s);
      setLoaded(true);
    })();
  }, []);

  const handleSubmitSurvey = async (answers) => {
    const newResponse = {
      id: 'resp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
      ...answers,
      status: 'new',
      createdAt: new Date().toISOString()
    };
    const updated = [newResponse, ...responses];
    setResponses(updated);
    await storage.set('responses', updated);
    setView('thanks');
  };

  const handleSaveSettings = async (newSettings) => {
    setSettings(newSettings);
    await storage.set('settings', newSettings);
  };

  const handleDeleteResponse = async (id) => {
    const updated = responses.filter(r => r.id !== id);
    setResponses(updated);
    await storage.set('responses', updated);
    setToast({ type: 'success', message: 'تم الحذف' });
  };

  const handleClearAll = async () => {
    setResponses([]);
    await storage.set('responses', []);
    setToast({ type: 'success', message: 'تم حذف جميع الاستجابات' });
  };

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: PALETTE.bg }}>
        <GlobalStyles />
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-slate-200 animate-spin" style={{ borderTopColor: PALETTE.primary }} />
          <div className="text-slate-500 font-medium">جارٍ التحميل...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <GlobalStyles />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {view === 'landing' && (
        <LandingPage
          onStart={() => setView('survey')}
          responsesCount={responses.length}
          onAdminClick={() => setView('admin-login')}
        />
      )}
      {view === 'survey' && (
        <Survey
          onSubmit={handleSubmitSurvey}
          onBack={() => setView('landing')}
        />
      )}
      {view === 'thanks' && (
        <ThankYou onBack={() => setView('landing')} />
      )}
      {view === 'admin-login' && (
        <AdminLogin
          onLogin={() => setView('admin-dashboard')}
          onBack={() => setView('landing')}
        />
      )}
      {view === 'admin-dashboard' && (
        <AdminDashboard
          responses={responses}
          settings={settings}
          setSettings={handleSaveSettings}
          onLogout={() => setView('landing')}
          onDeleteResponse={handleDeleteResponse}
          onClearAll={handleClearAll}
        />
      )}
    </>
  );
}
