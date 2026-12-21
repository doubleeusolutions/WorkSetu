import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Ban, CheckCheck, Flag, Image as ImageIcon, Mic, Send } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/common/EmptyState';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMarketplaceStore } from '@/stores/useMarketplaceStore';
import { useAppStore } from '@/stores/useAppStore';
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/env';

const QUICK_TEMPLATE_KEYS = [
  'availableToday',
  'dailyWage',
  'comeTomorrow',
  'shareDetails',
  'acceptJob',
  'unavailableNow',
] as const;

export function MessagesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { pushToast } = useAppStore();
  const {
    conversations,
    messages,
    blockedUserIds,
    sendMessage,
    blockUser,
    submitComplaint,
  } = useMarketplaceStore();

  const [selectedConvId, setSelectedConvId] = useState(conversations[0]?.id || '');
  const activeConvId = id || selectedConvId;
  const [draft, setDraft] = useState('');

  // Subscribe to Supabase Realtime messages when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !activeConvId) return;
    const channel = supabase
      .channel(`conv:${activeConvId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'workset_messages', filter: `conversation_id=eq.${activeConvId}` },
        () => {
          // Real-time payload synced via TanStack Query / store in production
        }
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [activeConvId]);

  const currentUserId = user?.id || 'demo-customer-user-1';
  const currentUserName = user?.fullName || 'Guest';

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const counterparty = activeConv?.participants.find((p) => p.userId !== currentUserId);
  const isBlocked = counterparty ? blockedUserIds.includes(counterparty.userId) : false;
  const convMessages = messages.filter((m) => m.conversationId === activeConvId);

  const handleSend = (text: string, templateKey?: string) => {
    if (!text.trim() || !activeConvId || isBlocked) return;
    sendMessage(activeConvId, currentUserId, currentUserName, text.trim(), templateKey);
    setDraft('');
  };

  return (
    <AppShell hideFooter>
      <div className="mx-auto max-w-[1280px] px-4 md:px-8 lg:px-12 py-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-[calc(100vh-140px)] min-h-[520px]">
          {/* Conversations List */}
          <Card className="md:col-span-4 p-3 overflow-y-auto space-y-2">
            <h1 className="text-lg font-extrabold text-[#0F172A] px-2 py-1">Messages</h1>
            {conversations.length === 0 ? (
              <p className="text-sm text-[#64748B] px-2">No conversations yet.</p>
            ) : (
              conversations.map((conv) => {
                const other = conv.participants.find((p) => p.userId !== currentUserId) || conv.participants[0];
                const selected = conv.id === activeConvId;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      setSelectedConvId(conv.id);
                      navigate(`/messages/${conv.id}`);
                    }}
                    className={`w-full text-left p-3 rounded-[12px] border transition-colors ${
                      selected
                        ? 'bg-[#EFF6FF] border-[#2563EB]'
                        : 'bg-white border-[#E2E8F0] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm text-[#0F172A]">{other?.name}</p>
                      {conv.unreadCount > 0 && (
                        <span className="h-5 min-w-[20px] rounded-full bg-[#2563EB] text-white text-[11px] font-bold flex items-center justify-center px-1.5">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    {conv.contextTitle && (
                      <p className="text-[11px] font-semibold text-[#2563EB] truncate">
                        {conv.contextTitle}
                      </p>
                    )}
                    <p className="text-xs text-[#64748B] truncate mt-0.5">{conv.lastMessageText}</p>
                  </button>
                );
              })
            )}
          </Card>

          {/* Active Chat */}
          <Card className="md:col-span-8 flex flex-col overflow-hidden">
            {!activeConv ? (
              <div className="flex-1 flex items-center justify-center p-6">
                <EmptyState
                  title="Select a conversation"
                  description="Message workers or customers directly about job details and wages."
                />
              </div>
            ) : (
              <>
                <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between gap-2 bg-white">
                  <div>
                    <h2 className="font-bold text-[#0F172A]">{counterparty?.name}</h2>
                    {activeConv.contextTitle && (
                      <p className="text-xs text-[#64748B]">Job: {activeConv.contextTitle}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {counterparty && !isBlocked && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          blockUser(counterparty.userId);
                          pushToast({ title: `${counterparty.name} blocked` });
                        }}
                      >
                        <Ban className="h-4 w-4" /> Block
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        submitComplaint({
                          reporterId: currentUserId,
                          reporterName: currentUserName,
                          targetUserId: counterparty?.userId,
                          targetName: counterparty?.name,
                          category: 'harassment',
                          description: `Reported conversation ${activeConv.id}`,
                        });
                        pushToast({ title: 'Conversation reported to moderation team', variant: 'success' });
                      }}
                    >
                      <Flag className="h-4 w-4 text-[#DC2626]" /> Report
                    </Button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
                  {convMessages.map((msg) => {
                    const isMine = msg.senderId === currentUserId;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-[14px] px-4 py-2.5 text-sm ${
                            isMine
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-white border border-[#E2E8F0] text-[#0F172A]'
                          }`}
                        >
                          <p>{msg.body}</p>
                          <div
                            className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                              isMine ? 'text-blue-100' : 'text-[#64748B]'
                            }`}
                          >
                            <span>
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            {isMine && <CheckCheck className="h-3 w-3" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Multilingual Templates */}
                <div className="px-4 py-2 border-t border-[#E2E8F0] bg-white flex gap-1.5 overflow-x-auto no-scrollbar">
                  {QUICK_TEMPLATE_KEYS.map((key) => {
                    const label = t(`quickReplies.${key}`);
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={isBlocked}
                        onClick={() => handleSend(label, key)}
                        className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F172A] hover:border-[#2563EB]"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {isBlocked ? (
                  <div className="p-4 bg-[#FEF2F2] text-center text-sm text-[#DC2626] font-semibold">
                    You have blocked this user. Messaging is disabled.
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend(draft);
                    }}
                    className="p-3 border-t border-[#E2E8F0] bg-white flex items-center gap-2"
                  >
                    <label
                      title="Attach image"
                      className="p-2.5 rounded-[10px] border border-[#E2E8F0] text-[#64748B] cursor-pointer hover:bg-[#F8FAFC]"
                    >
                      <ImageIcon className="h-4 w-4" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleSend(`[Image attachment: ${file.name}]`);
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      title="Voice note"
                      onClick={() =>
                        pushToast({
                          title: 'Voice message recording ready when microphone permission is granted.',
                        })
                      }
                      className="p-2.5 rounded-[10px] border border-[#E2E8F0] text-[#64748B] hover:bg-[#F8FAFC]"
                    >
                      <Mic className="h-4 w-4" />
                    </button>
                    <Input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Type a message..."
                    />
                    <Button type="submit" variant="primary" size="md">
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                )}
              </>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
