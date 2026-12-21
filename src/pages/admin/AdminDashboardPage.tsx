import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FileCheck2,
  Layers,
  LayoutDashboard,
  Menu,
  Settings,
  Shield,
  Star,
  Users,
  XCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { DashboardStatCard } from '@/components/common/DashboardStatCard';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { exportRowsToCsv } from '@/lib/utils';

type AdminTab =
  | 'dashboard'
  | 'workers'
  | 'customers'
  | 'contractors'
  | 'verifications'
  | 'jobs'
  | 'bookings'
  | 'categories'
  | 'complaints'
  | 'reviews'
  | 'analytics'
  | 'settings';

const SIDEBAR_ITEMS: Array<{ key: AdminTab; label: string; to: string; icon: typeof LayoutDashboard }> = [
  { key: 'dashboard', label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
  { key: 'workers', label: 'Workers', to: '/admin/workers', icon: Users },
  { key: 'customers', label: 'Customers', to: '/admin/customers', icon: Users },
  { key: 'contractors', label: 'Contractors', to: '/admin/contractors', icon: Building2 },
  { key: 'verifications', label: 'Verification Requests', to: '/admin/verifications', icon: FileCheck2 },
  { key: 'categories', label: 'Job Categories', to: '/admin/categories', icon: Layers },
  { key: 'jobs', label: 'Job Posts', to: '/admin/jobs', icon: Briefcase },
  { key: 'bookings', label: 'Bookings', to: '/admin/bookings', icon: ClipboardList },
  { key: 'reviews', label: 'Reviews', to: '/admin/reviews', icon: Star },
  { key: 'complaints', label: 'Complaints', to: '/admin/complaints', icon: AlertTriangle },
  { key: 'analytics', label: 'Analytics & Reports', to: '/admin/analytics', icon: BarChart3 },
  { key: 'settings', label: 'Settings & Audit Logs', to: '/admin/settings', icon: Settings },
];

export function AdminDashboardPage({ tab = 'dashboard' }: { tab?: AdminTab }) {
  const { user } = useAuthStore();
  const { pushToast } = useAppStore();
  const {
    workers,
    customers,
    contractors,
    categories,
    jobs,
    bookings,
    verificationRequests,
    complaints,
    reviews,
    auditLogs,
    reviewVerification,
    resolveComplaint,
    toggleCategory,
    updateJobStatus,
  } = useMarketplaceStore();

  const [collapsed, setCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [newCatName, setNewCatName] = useState('');

  const isAuthorizedAdmin = user?.roles.includes('admin');

  const districtDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    workers.forEach((w) => {
      counts.set(w.currentDistrict, (counts.get(w.currentDistrict) ?? 0) + 1);
    });
    return Array.from(counts.entries()).map(([district, count]) => ({ district, count }));
  }, [workers]);

  const popularSkills = useMemo(() => {
    const counts = new Map<string, number>();
    workers.forEach((w) => {
      counts.set(w.primaryCategorySlug, (counts.get(w.primaryCategorySlug) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([skill, count]) => ({ skill, count }))
      .slice(0, 8);
  }, [workers]);

  const growthTrend = [
    { month: 'Jul', workers: 8, jobs: 5 },
    { month: 'Aug', workers: 14, jobs: 9 },
    { month: 'Sep', workers: 19, jobs: 14 },
    { month: 'Oct', workers: 24, jobs: 19 },
    { month: 'Nov', workers: 28, jobs: 22 },
    { month: 'Dec', workers: workers.length, jobs: jobs.length },
  ];

  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <Card className="p-8 max-w-md text-center space-y-4">
          <Shield className="h-12 w-12 text-[#DC2626] mx-auto" />
          <h1 className="text-xl font-extrabold text-[#0F172A]">Admin Access Restricted</h1>
          <p className="text-sm text-[#64748B]">
            Administrator privileges can only be granted securely via backend `user_roles` in
            Supabase and are never selectable during user registration.
          </p>
          <Link to="/">
            <Button variant="primary">Return Home</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Collapsible Sidebar */}
      <aside
        className={`bg-[#0F172A] text-white shrink-0 transition-all hidden md:flex flex-col ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800">
          {!collapsed && (
            <div className="bg-white rounded-[10px] px-2 py-1">
              <BrandLogo compact />
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="p-2 rounded-lg hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <Link
                key={item.key}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-semibold transition-colors ${
                  active ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#2563EB]" />
            <h1 className="text-lg font-extrabold text-[#0F172A]">WorkSetu Admin Operations</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                exportRowsToCsv(
                  'worksetu-workers-export.csv',
                  workers.map((w) => ({
                    Name: w.fullName,
                    Profession: w.headline,
                    City: w.currentCity,
                    District: w.currentDistrict,
                    DailyWage: w.expectedDailyWage,
                    Rating: w.averageRating,
                    CompletedJobs: w.completedJobsCount,
                  }))
                );
                pushToast({ title: 'Report exported to CSV', variant: 'success' });
              }}
            >
              <Download className="h-4 w-4" /> Export Report
            </Button>
            <Link to="/">
              <Button variant="ghost" size="sm">Exit Admin</Button>
            </Link>
          </div>
        </header>

        {/* Mobile Admin Nav */}
        <div className="md:hidden flex gap-2 overflow-x-auto p-3 bg-white border-b border-[#E2E8F0]">
          {SIDEBAR_ITEMS.map((item) => (
            <Link key={item.key} to={item.to}>
              <Button variant={tab === item.key ? 'primary' : 'outline'} size="sm" className="shrink-0">
                {item.label}
              </Button>
            </Link>
          ))}
        </div>

        <main className="p-4 sm:p-8 space-y-6 max-w-[1280px]">
          {(tab === 'dashboard' || tab === 'analytics') && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <DashboardStatCard label="Registered Workers" value={workers.length} subtext={`${workers.filter((w) => w.availabilityStatus === 'available').length} available`} icon={Users} tone="blue" />
                <DashboardStatCard label="Customers & Contractors" value={customers.length + contractors.length} subtext={`${contractors.length} contractors`} icon={Building2} tone="navy" />
                <DashboardStatCard label="Active Job Posts" value={jobs.filter((j) => j.status === 'published').length} subtext={`${bookings.filter((b) => b.status === 'completed').length} completed bookings`} icon={Briefcase} tone="green" />
                <DashboardStatCard label="Pending Reviews / Tickets" value={verificationRequests.filter((v) => v.status === 'pending').length + complaints.filter((c) => c.status === 'open').length} subtext="Verifications + complaints" icon={AlertTriangle} tone="orange" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-5">
                  <h2 className="font-bold text-[#0F172A] mb-4">District-wise Worker Distribution</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={districtDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="district" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card className="p-5">
                  <h2 className="font-bold text-[#0F172A] mb-4">Platform Growth Trend</h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={growthTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="workers" stroke="#2563EB" strokeWidth={2.5} />
                        <Line type="monotone" dataKey="jobs" stroke="#16A34A" strokeWidth={2.5} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              <Card className="p-5">
                <h2 className="font-bold text-[#0F172A] mb-3">Popular Skills Breakdown</h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={popularSkills}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="skill" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#16A34A" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </>
          )}

          {tab === 'workers' && (
            <Card className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold text-lg">Registered Workers ({workers.length})</h2>
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by name or district..."
                  className="max-w-xs"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-[#E2E8F0] text-xs uppercase text-[#64748B]">
                    <tr>
                      <th className="py-2 pr-4">Worker</th>
                      <th className="py-2 pr-4">Trade</th>
                      <th className="py-2 pr-4">Location</th>
                      <th className="py-2 pr-4">Wage</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {workers
                      .filter((w) =>
                        `${w.fullName} ${w.currentDistrict} ${w.headline}`
                          .toLowerCase()
                          .includes(searchTerm.toLowerCase())
                      )
                      .map((w) => (
                        <tr key={w.id}>
                          <td className="py-3 pr-4 font-semibold">{w.fullName}</td>
                          <td className="py-3 pr-4">{w.headline}</td>
                          <td className="py-3 pr-4">{w.currentCity}, {w.currentDistrict}</td>
                          <td className="py-3 pr-4">₹{w.expectedDailyWage}/day</td>
                          <td className="py-3"><Badge variant={w.availabilityStatus === 'available' ? 'green' : 'orange'}>{w.availabilityStatus}</Badge></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === 'customers' && (
            <Card className="p-5 space-y-3">
              <h2 className="font-bold text-lg">Registered Customers ({customers.length})</h2>
              {customers.map((c) => (
                <div key={c.id} className="p-3 rounded-[12px] border border-[#E2E8F0] flex justify-between text-sm">
                  <div>
                    <p className="font-bold">{c.displayName}</p>
                    <p className="text-xs text-[#64748B]">{c.customerType} · {c.currentCity}, {c.currentDistrict}</p>
                  </div>
                  <Badge variant="green">Mobile Verified</Badge>
                </div>
              ))}
            </Card>
          )}

          {tab === 'contractors' && (
            <Card className="p-5 space-y-3">
              <h2 className="font-bold text-lg">Registered Contractors ({contractors.length})</h2>
              {contractors.map((c) => (
                <div key={c.id} className="p-3 rounded-[12px] border border-[#E2E8F0] flex justify-between text-sm">
                  <div>
                    <p className="font-bold">{c.companyName}</p>
                    <p className="text-xs text-[#64748B]">{c.businessType} · {c.currentCity}</p>
                  </div>
                  <Badge variant={c.businessVerified ? 'blue' : 'gray'}>
                    {c.businessVerified ? 'Business Verified' : 'Unverified'}
                  </Badge>
                </div>
              ))}
            </Card>
          )}

          {tab === 'verifications' && (
            <Card className="p-5 space-y-4">
              <h2 className="font-bold text-lg">Verification Requests</h2>
              <Input
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Optional rejection reason (recorded in audit log)"
                className="max-w-md"
              />
              {verificationRequests.map((v) => (
                <div key={v.id} className="p-4 rounded-[12px] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Badge variant={v.status === 'approved' ? 'green' : v.status === 'rejected' ? 'red' : 'orange'}>
                      {v.status}
                    </Badge>
                    <p className="font-bold mt-1">{v.userName}</p>
                    <p className="text-xs text-[#64748B]">
                      Type: {v.verificationType} · Document: {v.documentType} · Consent recorded: {v.consentRecorded ? 'Yes' : 'No'}
                    </p>
                  </div>
                  {v.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        variant="success"
                        size="sm"
                        onClick={() => {
                          reviewVerification(v.id, 'approved', '', user?.fullName || 'Admin');
                          pushToast({ title: `Approved ${v.userName}`, variant: 'success' });
                        }}
                      >
                        <CheckCircle2 className="h-4 w-4" /> Approve
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          reviewVerification(v.id, 'rejected', rejectReason || 'Document unclear', user?.fullName || 'Admin');
                          pushToast({ title: `Rejected ${v.userName}` });
                        }}
                      >
                        <XCircle className="h-4 w-4" /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </Card>
          )}

          {tab === 'categories' && (
            <Card className="p-5 space-y-4">
              <h2 className="font-bold text-lg">Manage Categories ({categories.length})</h2>
              <div className="flex gap-2 max-w-md">
                <Input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name (e.g. Solar Technician)"
                />
                <Button
                  onClick={() => {
                    if (!newCatName.trim()) return;
                    const slug = newCatName.trim().toLowerCase().replace(/\s+/g, '-');
                    toggleCategory(slug, newCatName.trim());
                    setNewCatName('');
                    pushToast({ title: 'Category added', variant: 'success' });
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <Badge key={c.id} variant="blue">{c.name}</Badge>
                ))}
              </div>
            </Card>
          )}

          {tab === 'jobs' && (
            <Card className="p-5 space-y-3">
              <h2 className="font-bold text-lg">Job Listings Moderation ({jobs.length})</h2>
              {jobs.slice(0, 12).map((j) => (
                <div key={j.id} className="p-3 rounded-[12px] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-bold">{j.title}</p>
                    <p className="text-xs text-[#64748B]">{j.employerName} · {j.city} · Status: {j.status}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => updateJobStatus(j.id, 'removed')}>
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </Card>
          )}

          {tab === 'bookings' && (
            <Card className="p-5 space-y-3">
              <h2 className="font-bold text-lg">Platform Bookings ({bookings.length})</h2>
              {bookings.map((b) => (
                <div key={b.id} className="p-3 rounded-[12px] border border-[#E2E8F0] flex justify-between text-sm">
                  <div>
                    <p className="font-bold">{b.bookingCode} — {b.title}</p>
                    <p className="text-xs text-[#64748B]">{b.customerName} ↔ {b.workerName} · {b.startDate}</p>
                  </div>
                  <Badge variant="blue">{b.status}</Badge>
                </div>
              ))}
            </Card>
          )}

          {tab === 'reviews' && (
            <Card className="p-5 space-y-3">
              <h2 className="font-bold text-lg">Reviews Moderation ({reviews.length})</h2>
              {reviews.map((r) => (
                <div key={r.id} className="p-3 rounded-[12px] border border-[#E2E8F0] text-sm">
                  <div className="flex justify-between">
                    <span className="font-bold">{r.reviewerName} → {r.revieweeName}</span>
                    <Badge variant="orange">★ {r.overallRating}</Badge>
                  </div>
                  <p className="text-[#475569] mt-1">{r.comment}</p>
                </div>
              ))}
            </Card>
          )}

          {tab === 'complaints' && (
            <Card className="p-5 space-y-3">
              <h2 className="font-bold text-lg">Complaints & Disputes</h2>
              {complaints.map((c) => (
                <div key={c.id} className="p-4 rounded-[12px] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div>
                    <Badge variant={c.status === 'resolved' ? 'green' : 'red'}>{c.status}</Badge>
                    <p className="font-bold mt-1">{c.category} · Reported by {c.reporterName}</p>
                    <p className="text-[#475569]">{c.description}</p>
                  </div>
                  {c.status !== 'resolved' && (
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => {
                        resolveComplaint(c.id, 'resolved', 'Reviewed and resolved by admin', user?.fullName || 'Admin');
                        pushToast({ title: 'Complaint marked resolved', variant: 'success' });
                      }}
                    >
                      Resolve
                    </Button>
                  )}
                </div>
              ))}
            </Card>
          )}

          {tab === 'settings' && (
            <Card className="p-5 space-y-4">
              <h2 className="font-bold text-lg">Administrative Audit Logs</h2>
              <div className="space-y-2">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                    <p className="font-bold text-[#0F172A]">
                      {log.action} · {log.targetTable}
                    </p>
                    <p className="text-[#64748B] mt-0.5">
                      By {log.adminName} · {log.details}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
