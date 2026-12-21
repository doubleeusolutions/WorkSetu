import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatRelativeDate } from '@/lib/utils';
import type { AppNotification } from '@/types';

export function NotificationItem({
  notification,
  onMarkRead,
}: {
  notification: AppNotification;
  onMarkRead: (id: string) => void;
}) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => {
        onMarkRead(notification.id);
        if (notification.actionUrl) navigate(notification.actionUrl);
      }}
      className={`w-full text-left p-4 rounded-[16px] border transition-colors flex items-start gap-3 ${
        notification.isRead
          ? 'bg-white border-[#E2E8F0]'
          : 'bg-[#EFF6FF] border-[#BFDBFE]'
      }`}
    >
      <div
        className={`h-10 w-10 rounded-[12px] flex items-center justify-center shrink-0 ${
          notification.isRead ? 'bg-[#F1F5F9] text-[#64748B]' : 'bg-[#2563EB] text-white'
        }`}
      >
        <Bell className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-[#0F172A]">{notification.title}</p>
          <span className="text-xs text-[#64748B] shrink-0">
            {formatRelativeDate(notification.createdAt)}
          </span>
        </div>
        <p className="text-sm text-[#475569] mt-0.5">{notification.body}</p>
      </div>
      {!notification.isRead && (
        <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB] mt-2 shrink-0" />
      )}
    </button>
  );
}
