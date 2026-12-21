import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, HelpCircle, Lock, Mail, Phone, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { useAppStore } from '@/stores/useAppStore';

export function HowItWorksPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10 space-y-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A]">How WorkSetu Works</h1>
          <p className="mt-2 text-base text-[#64748B]">
            Simple, transparent direct hiring for workers, households, and contractors.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#2563EB]">For Workers</h2>
            <ol className="space-y-3 text-sm sm:text-base text-[#475569]">
              <li>1. Choose your preferred language (English, Malayalam, Hindi, Bengali, Odia, or Tamil).</li>
              <li>2. Verify your +91 mobile number via OTP and tap visual skill cards.</li>
              <li>3. Toggle your availability (Available Today / Busy / Unavailable) anytime.</li>
              <li>4. Accept hiring requests or apply to nearby jobs with clear wage terms.</li>
            </ol>
            <Link to="/register?role=worker">
              <Button variant="primary">Register as Worker</Button>
            </Link>
          </Card>

          <Card className="p-6 space-y-4">
            <h2 className="text-xl font-bold text-[#16A34A]">For Customers & Contractors</h2>
            <ol className="space-y-3 text-sm sm:text-base text-[#475569]">
              <li>1. Search nearby workers by trade, distance, availability, and language spoken.</li>
              <li>2. Compare experience, verification badges, tools, and genuine reviews.</li>
              <li>3. Send a hiring request or post a job with clear wage, schedule, and facilities.</li>
              <li>4. Lock agreed terms, record payments transparently, and leave honest reviews.</li>
            </ol>
            <Link to="/workers">
              <Button variant="outline">Find Workers Now</Button>
            </Link>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

export function AboutPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#0F172A]">About WorkSetu</h1>
        <Card className="p-6 sm:p-8 space-y-4 text-[#475569] leading-relaxed">
          <p>
            <strong>WorkSetu — Connecting Skills with Opportunities</strong> is a multilingual,
            mobile-first workforce marketplace designed for India, with deep local support across
            Kerala and interstate migrant worker communities.
          </p>
          <p>
            Millions of skilled masons, electricians, plumbers, carpenters, painters, helpers, and
            site workers rely on informal word-of-mouth to find daily work. WorkSetu gives every
            worker a dignified digital profile in their own language, while helping homeowners and
            contractors discover reliable talent nearby without middleman commissions.
          </p>
        </Card>
      </div>
    </AppShell>
  );
}

export function ContactPage() {
  const { pushToast } = useAppStore();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h1 className="text-3xl font-extrabold text-[#0F172A]">Contact WorkSetu</h1>
          <p className="text-[#64748B]">
            Questions about onboarding, verification, or safety? Reach our support desk.
          </p>
          <Card className="p-5 space-y-3 text-sm">
            <p className="flex items-center gap-2 font-semibold">
              <Mail className="h-4 w-4 text-[#2563EB]" /> support@worksetu.example
            </p>
            <p className="flex items-center gap-2 font-semibold">
              <Phone className="h-4 w-4 text-[#2563EB]" /> Support hours: Mon–Sat, 9 AM – 6 PM IST
            </p>
          </Card>
        </div>

        <Card className="p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              pushToast({ title: 'Message received', description: 'Our team will respond shortly.', variant: 'success' });
              setName('');
              setMessage('');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-semibold mb-1">Your Name</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Message</label>
              <Textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required />
            </div>
            <Button type="submit" variant="primary" className="w-full">
              Send Message
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}

export function HelpPage() {
  const faqs = [
    { q: 'Is WorkSetu free for workers?', a: 'Yes. Workers can create a profile, list skills, and apply to nearby jobs for free.' },
    { q: 'Are my phone number and home address public?', a: 'No. Only approximate service localities are shown publicly. Phone numbers are never exposed publicly by default.' },
    { q: 'Can I switch between Worker and Customer roles?', a: 'Yes. One account can hold Worker, Customer, and Contractor roles and switch from the header menu.' },
    { q: 'How do payments work?', a: 'In v1, customers pay workers directly via Cash, UPI, or Bank Transfer, and both parties acknowledge the payment record.' },
  ];

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#0F172A] flex items-center gap-2">
          <HelpCircle className="h-7 w-7 text-[#2563EB]" /> Help Centre
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((f) => (
            <Card key={f.q} className="p-5">
              <h2 className="font-bold text-[#0F172A]">{f.q}</h2>
              <p className="mt-2 text-sm text-[#475569]">{f.a}</p>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

export function SafetyPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#0F172A] flex items-center gap-2">
          <ShieldCheck className="h-7 w-7 text-[#16A34A]" /> Safety Guidelines
        </h1>
        <Card className="p-6 space-y-3 text-sm sm:text-base text-[#475569]">
          <p className="flex items-start gap-2"><CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" /> Confirm wages, working hours, breaks, and facilities inside WorkSetu before starting work.</p>
          <p className="flex items-start gap-2"><CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" /> Verification badges indicate mobile OTP, optional ID document review, or skill certificate checks—never an automatic criminal background guarantee.</p>
          <p className="flex items-start gap-2"><CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" /> Always keep payment acknowledgments updated in the app and report any misconduct immediately via the Complaints page.</p>
        </Card>
      </div>
    </AppShell>
  );
}

export function PrivacyPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#0F172A] flex items-center gap-2">
          <Lock className="h-7 w-7 text-[#2563EB]" /> Privacy Policy
        </h1>
        <Card className="p-6 space-y-3 text-sm sm:text-base text-[#475569]">
          <p>WorkSetu separates public profile fields from private contact and verification data.</p>
          <p>Exact GPS coordinates, private mobile numbers, optional native state information, and identity documents are stored privately with strict Row Level Security and are never exposed publicly or indexed in search filters.</p>
          <p>You can manage consent or request account deletion anytime under Privacy Settings.</p>
        </Card>
      </div>
    </AppShell>
  );
}

export function TermsPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-10 space-y-6">
        <h1 className="text-3xl font-extrabold text-[#0F172A]">Terms and Conditions</h1>
        <Card className="p-6 space-y-3 text-sm sm:text-base text-[#475569]">
          <p>WorkSetu is a marketplace connecting independent workers, customers, and contractors. Users must be adults (18+) and provide truthful skill and job details.</p>
          <p>Discrimination based on native state, religion, caste, or ethnicity is strictly prohibited.</p>
          <p>Agreed wages and schedules locked on booking confirmation form the reference record for both parties.</p>
        </Card>
      </div>
    </AppShell>
  );
}
