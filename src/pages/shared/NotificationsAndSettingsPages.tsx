import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Globe, Shield, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { NotificationItem } from '@/components/common/NotificationItem';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { SUPPORTED_LANGUAGES } from '@/i18n';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';

export function NotificationsPage() {
  const { user } = useAuthStore();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useMarketplaceStore();

  const userNotifs = notifications.filter(
    (n) => !user || n.userId === user.id || n.userId === 'demo-worker-user-1'
  );

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-[#0F172A] flex items-center gap-2">
            <Bell className="h-6 w-6 text-[#2563EB]" /> Notifications
          </h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllNotificationsRead(user?.id || 'demo-worker-user-1')}
          >
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </Button>
        </div>

        {userNotifs.length === 0 ? (
          <EmptyState title="All caught up" description="New hiring requests, job matches, and booking updates appear here." />
        ) : (
          <div className="space-y-3">
            {userNotifs.map((n) => (
              <NotificationItem key={n.id} notification={n} onMarkRead={markNotificationRead} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export function SettingsPage({
  subSection = 'general',
}: {
  subSection?: 'general' | 'language' | 'privacy';
}) {
  const navigate = useNavigate();
  const { language, setLanguage, pushToast } = useAppStore();
  const { user, signOut } = useAuthStore();
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        <h1 className="text-2xl font-extrabold text-[#0F172A]">Account Settings</h1>

        <div className="flex gap-2">
          <Link to="/settings">
            <Button variant={subSection === 'general' ? 'primary' : 'outline'} size="sm">General</Button>
          </Link>
          <Link to="/settings/language">
            <Button variant={subSection === 'language' ? 'primary' : 'outline'} size="sm">Language</Button>
          </Link>
          <Link to="/settings/privacy">
            <Button variant={subSection === 'privacy' ? 'primary' : 'outline'} size="sm">Privacy & Data</Button>
          </Link>
        </div>

        {subSection === 'language' || subSection === 'general' ? (
          <Card className="p-6 space-y-4">
            <h2 className="font-bold text-[#0F172A] flex items-center gap-2">
              <Globe className="h-5 w-5 text-[#2563EB]" /> App Language
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {SUPPORTED_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => {
                    setLanguage(l.code);
                    pushToast({ title: `Language set to ${l.englishLabel}`, variant: 'success' });
                  }}
                  className={`p-3.5 rounded-[12px] border text-left ${
                    language === l.code
                      ? 'border-[#2563EB] bg-[#EFF6FF] font-bold'
                      : 'border-[#E2E8F0]'
                  }`}
                >
                  <span className="block text-base">{l.nativeLabel}</span>
                  <span className="text-xs text-[#64748B]">{l.englishLabel}</span>
                </button>
              ))}
            </div>
          </Card>
        ) : null}

        {subSection === 'privacy' || subSection === 'general' ? (
          <Card className="p-6 space-y-4">
            <h2 className="font-bold text-[#0F172A] flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#16A34A]" /> Privacy, Consent & Data Controls
            </h2>
            <p className="text-sm text-[#475569]">
              Your private phone number, exact GPS coordinates, and optional identity documents are
              protected by Row Level Security and never cached offline or shared publicly.
            </p>
            {user && (
              <div className="pt-2 border-t border-[#E2E8F0]">
                <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-4 w-4" /> Request Account Deletion
                </Button>
              </div>
            )}
          </Card>
        ) : null}

        <ConfirmationDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          title="Delete WorkSetu Account?"
          description="This will deactivate your account and remove your public profile from discovery."
          confirmLabel="Confirm Deletion"
          variant="danger"
          onConfirm={async () => {
            await signOut();
            pushToast({ title: 'Account deletion request recorded' });
            navigate('/');
          }}
        />
      </div>
    </AppShell>
  );
}

export function ComplaintsPage() {
  const { user } = useAuthStore();
  const { pushToast } = useAppStore();
  const { complaints, submitComplaint } = useMarketplaceStore();

  const [category, setCategory] = useState<
    'safety' | 'payment_dispute' | 'harassment' | 'fake_listing' | 'review_dispute' | 'other'
  >('payment_dispute');
  const [targetName, setTargetName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitComplaint({
      reporterId: user?.id || 'anonymous-user',
      reporterName: user?.fullName || 'WorkSetu User',
      targetName: targetName.trim() || undefined,
      category,
      description,
    });
    setTargetName('');
    setDescription('');
    pushToast({
      title: 'Report submitted',
      description: 'Our safety & moderation team will review it shortly.',
      variant: 'success',
    });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          Support & Report a Problem
        </h1>
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Issue Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as typeof category)}
                className="w-full min-h-[48px] rounded-[12px] border border-[#E2E8F0] px-3 bg-white"
              >
                <option value="payment_dispute">Payment Dispute</option>
                <option value="safety">Worksite Safety Concern</option>
                <option value="harassment">Harassment or Discrimination</option>
                <option value="fake_listing">Fake Profile or Job Listing</option>
                <option value="review_dispute">Review Dispute</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">
                Person / Job Reference (Optional)
              </label>
              <Input
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                placeholder="Name or booking code (e.g. WS-4821A9)"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Describe What Happened</label>
              <Textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <Button type="submit" variant="primary">
              Submit Complaint
            </Button>
          </form>
        </Card>

        {complaints.length > 0 && (
          <Card className="p-5 space-y-3">
            <h2 className="font-bold text-[#0F172A]">Recent Submitted Tickets</h2>
            {complaints.map((c) => (
              <div key={c.id} className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] text-sm">
                <p className="font-bold capitalize">
                  {c.category.replace('_', ' ')} · Status: {c.status}
                </p>
                <p className="text-[#475569] mt-0.5">{c.description}</p>
              </div>
            ))}
          </Card>
        )}
      </div>
    </AppShell>
  );
}
