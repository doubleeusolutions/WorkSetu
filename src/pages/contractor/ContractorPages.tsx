import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ClipboardCheck, Download, FolderKanban, PlusCircle, Users } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { DashboardStatCard } from '@/components/common/DashboardStatCard';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { exportRowsToCsv, formatCurrencyINR } from '@/lib/utils';

export function ContractorPages({
  section,
}: {
  section:
    | 'dashboard'
    | 'projects'
    | 'workforce'
    | 'jobs'
    | 'applicants'
    | 'attendance'
    | 'payments'
    | 'reports';
}) {
  const { user } = useAuthStore();
  const { pushToast } = useAppStore();
  const {
    contractors,
    projects,
    bookings,
    jobs,
    applications,
    attendance,
    payments,
    createProject,
    markAttendance,
    updateApplicationStatus,
  } = useMarketplaceStore();

  const contractor = contractors[0];
  const [projTitle, setProjTitle] = useState('');
  const [projCity, setProjCity] = useState('Pattambi');

  const handleExportAttendanceCsv = () => {
    exportRowsToCsv(
      'worksetu-attendance-report.csv',
      attendance.map((a) => ({
        WorkDate: a.workDate,
        Worker: a.workerName,
        Status: a.status,
        HoursWorked: a.hoursWorked,
        WorkerAcknowledged: a.workerAcknowledged ? 'Yes' : 'Pending',
        Notes: a.notes || '',
      }))
    );
    pushToast({ title: 'CSV exported', variant: 'success' });
  };

  const handleExportPaymentsCsv = () => {
    exportRowsToCsv(
      'worksetu-payments-report.csv',
      payments.map((p) => ({
        BookingCode: p.bookingCode,
        Worker: p.payeeName,
        AgreedAmount: p.agreedAmount,
        AmountPaid: p.amountPaid,
        Method: p.paymentMethod,
        Status: p.status,
      }))
    );
    pushToast({ title: 'Payments CSV exported', variant: 'success' });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6 sm:py-8 space-y-6">
        {/* Header */}
        <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-[14px] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <Badge variant="blue">Contractor / Business</Badge>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] mt-0.5">
                {user?.fullName || contractor?.companyName}
              </h1>
              <p className="text-xs text-[#64748B]">
                {contractor?.currentCity}, {contractor?.currentDistrict}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/customer/post-job">
              <Button variant="primary" size="sm">
                <PlusCircle className="h-4 w-4" /> Post Bulk Job
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleExportAttendanceCsv}>
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          </div>
        </Card>

        {/* Sub-nav */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { label: 'Overview', to: '/contractor/dashboard' },
            { label: 'Projects', to: '/contractor/projects' },
            { label: 'Workforce', to: '/contractor/workforce' },
            { label: 'Jobs', to: '/contractor/jobs' },
            { label: 'Applicants', to: '/contractor/applicants' },
            { label: 'Attendance', to: '/contractor/attendance' },
            { label: 'Payments', to: '/contractor/payments' },
            { label: 'Reports', to: '/contractor/reports' },
          ].map((tab) => (
            <Link key={tab.to} to={tab.to}>
              <Button
                variant={section === tab.to.split('/').pop() ? 'primary' : 'outline'}
                size="sm"
                className="shrink-0"
              >
                {tab.label}
              </Button>
            </Link>
          ))}
        </div>

        {(section === 'dashboard' || section === 'projects') && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <DashboardStatCard label="Active Projects" value={projects.length} icon={FolderKanban} tone="blue" />
              <DashboardStatCard label="Active Workforce" value={bookings.length} icon={Users} tone="green" />
              <DashboardStatCard label="Open Site Jobs" value={jobs.filter((j) => j.employerType === 'contractor').length} icon={ClipboardCheck} tone="orange" />
              <DashboardStatCard label="Attendance Logs" value={attendance.length} icon={ClipboardCheck} tone="navy" />
            </div>

            {section === 'projects' && (
              <Card className="p-5 flex flex-col sm:flex-row gap-2">
                <Input
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="New project name (e.g. Villa Construction — Shoranur)"
                />
                <Input
                  value={projCity}
                  onChange={(e) => setProjCity(e.target.value)}
                  placeholder="City"
                  className="sm:w-44"
                />
                <Button
                  onClick={() => {
                    if (!projTitle.trim()) return;
                    createProject({
                      contractorId: user?.id || 'demo-contractor-user-1',
                      title: projTitle.trim(),
                      description: 'Bulk workforce project',
                      district: 'Palakkad',
                      city: projCity,
                      locality: projCity,
                      status: 'active',
                      startDate: new Date().toISOString().slice(0, 10),
                      requirements: [
                        { categorySlug: 'mason', roleLabel: 'Masons', required: 5, confirmed: 0 },
                        { categorySlug: 'construction-helper', roleLabel: 'Helpers', required: 10, confirmed: 0 },
                      ],
                    });
                    setProjTitle('');
                    pushToast({ title: 'Project created', variant: 'success' });
                  }}
                >
                  Create Project
                </Button>
              </Card>
            )}

            <div className="space-y-4">
              {projects.map((proj) => (
                <Card key={proj.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <Badge variant="green">{proj.status}</Badge>
                      <h2 className="text-lg font-extrabold text-[#0F172A] mt-1">{proj.title}</h2>
                      <p className="text-xs text-[#64748B]">
                        {proj.locality}, {proj.city}, {proj.district}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {proj.requirements.map((req) => {
                      const remaining = Math.max(0, req.required - req.confirmed);
                      return (
                        <div
                          key={req.categorySlug}
                          className="p-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] text-sm"
                        >
                          <p className="font-bold text-[#0F172A]">{req.roleLabel}</p>
                          <p className="text-xs text-[#64748B] mt-1">
                            Required: <strong>{req.required}</strong> · Confirmed:{' '}
                            <strong className="text-[#16A34A]">{req.confirmed}</strong> · Remaining:{' '}
                            <strong className="text-[#F97316]">{remaining}</strong>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {(section === 'workforce' || section === 'attendance') && (
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F172A]">Site Workforce & Daily Attendance</h2>
              <Button size="sm" variant="outline" onClick={handleExportAttendanceCsv}>
                <Download className="h-4 w-4" /> Export Attendance CSV
              </Button>
            </div>
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-[12px] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#0F172A]">{b.workerName}</p>
                    <p className="text-xs text-[#64748B]">
                      {b.workerProfession} · Agreed {formatCurrencyINR(b.agreedWage)}/{b.wageUnit}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(['present', 'half_day', 'absent'] as const).map((st) => (
                      <Button
                        key={st}
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          markAttendance({
                            bookingId: b.id,
                            projectId: b.projectId,
                            contractorId: user?.id || 'demo-contractor-user-1',
                            workerUserId: b.workerUserId,
                            workerName: b.workerName,
                            workDate: new Date().toISOString().slice(0, 10),
                            status: st,
                            hoursWorked: st === 'present' ? 8 : st === 'half_day' ? 4 : 0,
                            workerAcknowledged: false,
                          });
                          pushToast({ title: `Marked ${b.workerName} as ${st}`, variant: 'success' });
                        }}
                      >
                        Mark {st.replace('_', ' ')}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {section === 'jobs' && (
          <div className="space-y-3">
            {jobs
              .filter((j) => j.employerType === 'contractor')
              .map((j) => (
                <Card key={j.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#0F172A]">{j.title}</p>
                    <p className="text-xs text-[#64748B]">
                      {j.workersHired}/{j.workersNeeded} hired · {j.city}
                    </p>
                  </div>
                  <Badge variant="blue">{j.status}</Badge>
                </Card>
              ))}
          </div>
        )}

        {section === 'applicants' && (
          <div className="space-y-3">
            {applications.map((app) => (
              <Card key={app.id} className="p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold">{app.workerName}</p>
                  <p className="text-xs text-[#64748B]">
                    {app.workerHeadline} · Expected {formatCurrencyINR(app.expectedWage)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => updateApplicationStatus(app.id, 'shortlisted')}>
                    Shortlist
                  </Button>
                  <Button size="sm" variant="success" onClick={() => updateApplicationStatus(app.id, 'accepted')}>
                    Hire
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {(section === 'payments' || section === 'reports') && (
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0F172A]">Wage & Payment Records</h2>
              <Button variant="primary" size="sm" onClick={handleExportPaymentsCsv}>
                <Download className="h-4 w-4" /> Export Payments CSV
              </Button>
            </div>
            {payments.map((p) => (
              <div key={p.id} className="p-3.5 rounded-[12px] border border-[#E2E8F0] flex justify-between text-sm">
                <div>
                  <p className="font-bold">{p.payeeName}</p>
                  <p className="text-xs text-[#64748B]">Booking {p.bookingCode} · {p.paymentMethod}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">{formatCurrencyINR(p.agreedAmount)}</p>
                  <Badge variant={p.status === 'payment_confirmed' ? 'green' : 'orange'}>{p.status}</Badge>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </AppShell>
  );
}
