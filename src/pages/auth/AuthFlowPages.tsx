import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  HardHat,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SUPPORTED_LANGUAGES } from '@/i18n';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { ENV, isSupabaseConfigured } from '@/lib/env';
import { supabase } from '@/lib/supabase';
import { toE164India, validateIndianPhone } from '@/lib/utils';
import type { UserRole } from '@/types';

export function AuthFlowPages({
  initialStep = 'language',
}: {
  initialStep?: 'language' | 'role' | 'mobile' | 'otp';
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language, setLanguage, pushToast } = useAppStore();
  const {
    pendingPhone,
    pendingRole,
    setPendingPhone,
    setPendingRole,
    signInDemoUser,
    setSupabaseUser,
  } = useAuthStore();

  const [step, setStep] = useState<'language' | 'role' | 'mobile' | 'otp'>(initialStep);
  const [phoneDigits, setPhoneDigits] = useState(pendingPhone.replace('+91', ''));
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'worker' || roleParam === 'customer' || roleParam === 'contractor') {
      setPendingRole(roleParam);
    }
  }, [searchParams, setPendingRole]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg('');
    if (!validateIndianPhone(phoneDigits)) {
      setErrorMsg(t('auth.invalidPhone'));
      return;
    }
    if (attempts >= 5) {
      setErrorMsg('Rate limit reached. Please wait a few minutes before requesting another OTP.');
      return;
    }

    const e164 = toE164India(phoneDigits);
    setPendingPhone(e164);

    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(t('auth.smsNotConfigured'));
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: e164,
        options: {
          data: {
            preferred_language: language,
            initial_role: pendingRole,
          },
        },
      });
      if (error) throw error;
      setAttempts((a) => a + 1);
      setCooldown(45);
      setStep('otp');
      pushToast({ title: 'OTP sent to ' + e164, variant: 'success' });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!/^\d{6}$/.test(otp.trim())) {
      setErrorMsg(t('auth.invalidOtp'));
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setErrorMsg(t('auth.smsNotConfigured'));
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: pendingPhone,
        token: otp.trim(),
        type: 'sms',
      });
      if (error) throw error;
      if (data.user) {
        setSupabaseUser({
          id: data.user.id,
          fullName: (data.user.user_metadata?.full_name as string) || 'WorkSetu User',
          phoneMasked: `+91 ••••••${pendingPhone.slice(-4)}`,
          roles: [pendingRole],
          activeRole: pendingRole,
          isDemoSession: false,
        });
        navigate(`/onboarding/${pendingRole}`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoContinue = (role: UserRole) => {
    signInDemoUser(role);
    pushToast({
      title: `Signed in (Development Demo: ${role})`,
      variant: 'success',
    });
    if (role === 'admin') navigate('/admin/dashboard');
    else if (initialStep === 'mobile') navigate(`/${role}/dashboard`);
    else navigate(`/onboarding/${role}`);
  };

  return (
    <AppShell hideFooter>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        {/* Progress Stepper */}
        <div className="flex items-center justify-center gap-2 mb-8 text-xs font-semibold">
          {(['language', 'role', 'mobile', 'otp'] as const).map((s, idx) => (
            <div key={s} className="flex items-center gap-2">
              <span
                className={`h-7 w-7 rounded-full flex items-center justify-center ${
                  step === s
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                {idx + 1}
              </span>
              {idx < 3 && <span className="w-6 h-0.5 bg-[#E2E8F0]" />}
            </div>
          ))}
        </div>

        {/* STEP 1 — Language Selection */}
        {step === 'language' && (
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="text-center">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {t('auth.chooseLanguage')}
              </h1>
              <p className="text-sm text-[#64748B] mt-1">
                Tap your language to continue easily
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code);
                    setStep('role');
                  }}
                  className={`p-5 rounded-[16px] border text-center transition-all min-h-[96px] flex flex-col items-center justify-center ${
                    language === lang.code
                      ? 'border-[#2563EB] bg-[#EFF6FF] shadow-sm'
                      : 'border-[#E2E8F0] bg-white hover:border-[#2563EB]/50'
                  }`}
                >
                  <span className="text-xl font-bold text-[#0F172A]">{lang.nativeLabel}</span>
                  <span className="text-xs text-[#64748B] mt-1">{lang.englishLabel}</span>
                </button>
              ))}
            </div>

            <Button variant="primary" className="w-full" onClick={() => setStep('role')}>
              {t('actions.next')} <ArrowRight className="h-4 w-4" />
            </Button>
          </Card>
        )}

        {/* STEP 2 — Role Selection (Never allows selecting Admin!) */}
        {step === 'role' && (
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="text-center">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                {t('auth.chooseRole')}
              </h1>
              <p className="text-sm text-[#64748B] mt-1">
                You can add other roles later using the same phone number.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {[
                {
                  role: 'worker' as const,
                  title: t('auth.roleWorkerTitle'),
                  desc: t('auth.roleWorkerDesc'),
                  icon: HardHat,
                  tone: 'bg-[#EFF6FF] text-[#2563EB]',
                },
                {
                  role: 'customer' as const,
                  title: t('auth.roleCustomerTitle'),
                  desc: t('auth.roleCustomerDesc'),
                  icon: Briefcase,
                  tone: 'bg-[#DCFCE7] text-[#16A34A]',
                },
                {
                  role: 'contractor' as const,
                  title: t('auth.roleContractorTitle'),
                  desc: t('auth.roleContractorDesc'),
                  icon: Building2,
                  tone: 'bg-[#FFF7ED] text-[#F97316]',
                },
              ].map((item) => {
                const Icon = item.icon;
                const selected = pendingRole === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => {
                      setPendingRole(item.role);
                      setStep('mobile');
                    }}
                    className={`p-5 rounded-[16px] border text-left flex items-center gap-4 transition-all ${
                      selected
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] bg-white hover:border-[#2563EB]/50'
                    }`}
                  >
                    <div className={`h-14 w-14 rounded-[14px] flex items-center justify-center shrink-0 ${item.tone}`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-bold text-[#0F172A]">{item.title}</p>
                      <p className="text-sm text-[#64748B] mt-0.5">{item.desc}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-[#64748B]" />
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep('language')}>
                {t('actions.back')}
              </Button>
            </div>
          </Card>
        )}

        {/* STEP 3 & 4 — Mobile OTP Verification */}
        {(step === 'mobile' || step === 'otp') && (
          <Card className="p-6 sm:p-8 space-y-5">
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto mb-3">
                <Phone className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-extrabold text-[#0F172A]">
                {step === 'mobile' ? t('auth.enterMobile') : t('auth.enterOtp')}
              </h1>
              <p className="text-sm text-[#64748B] mt-1">
                Role: <span className="font-semibold capitalize text-[#0F172A]">{pendingRole}</span>
              </p>
            </div>

            {errorMsg && (
              <div className="rounded-[12px] bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-sm text-[#DC2626] flex items-start gap-2">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {step === 'mobile' ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                    {t('auth.mobileLabel')}
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="min-h-[48px] px-3.5 rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] flex items-center font-bold text-[#0F172A]">
                      +91
                    </span>
                    <Input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phoneDigits}
                      onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, ''))}
                      placeholder={t('auth.mobilePlaceholder')}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                  {loading ? 'Sending...' : t('auth.sendOtp')}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <p className="text-sm text-center text-[#64748B]">
                  Code sent to <strong>{pendingPhone}</strong>
                </p>
                <Input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit OTP"
                  className="text-center tracking-[0.4em] text-xl font-bold"
                  required
                />
                <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                  {loading ? 'Verifying...' : t('auth.verifyOtp')}
                </Button>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setStep('mobile')}
                    className="text-[#2563EB] hover:underline"
                  >
                    {t('auth.changeNumber')}
                  </button>
                  <button
                    type="button"
                    disabled={cooldown > 0}
                    onClick={() => handleSendOtp()}
                    className="text-[#2563EB] disabled:text-[#64748B]"
                  >
                    {cooldown > 0
                      ? t('auth.resendIn', { seconds: cooldown })
                      : t('auth.resendNow')}
                  </button>
                </div>
              </form>
            )}

            {/* Development-only Demo Preview Access (disabled when VITE_ENABLE_DEMO_MODE=false) */}
            {ENV.enableDemoMode && !isSupabaseConfigured && (
              <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
                  <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                  Development Demo Preview (No SMS Provider Required)
                </div>
                <p className="text-xs text-[#64748B]">
                  Supabase SMS credentials are not configured in `.env.local`. Preview the full
                  authenticated flows using a development demo session:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Button variant="secondary" size="sm" onClick={() => handleDemoContinue('worker')}>
                    <CheckCircle2 className="h-4 w-4" /> Demo Worker
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => handleDemoContinue('customer')}>
                    Demo Customer
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => handleDemoContinue('contractor')}>
                    Demo Contractor
                  </Button>
                </div>
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => handleDemoContinue('admin')}
                    className="text-[11px] text-[#64748B] underline hover:text-[#0F172A]"
                  >
                    Preview Admin Dashboard (Dev Only)
                  </button>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </AppShell>
  );
}
