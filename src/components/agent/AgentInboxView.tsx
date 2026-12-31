import React, { useState, useMemo } from "react";
import { AgentCareerSave, AgentInboxItem, AgentInboxMessage } from "../../types/agentCareer";
import {
  Inbox,
  AlertTriangle,
  AlertCircle,
  Info,
  MessageSquare,
  Check,
  CheckCircle2,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  DollarSign,
  Briefcase,
  Ticket,
  Users,
  Compass,
  Building2,
  FileText
} from "lucide-react";
import { HorizontalTabStrip } from "./HorizontalTabStrip";

export interface UnifiedInboxMessage {
  id: string;
  sender: string;
  senderRole?: string;
  subject: string;
  body: string;
  priority: "URGENT" | "IMPORTANT" | "NORMAL" | "INFORMATION";
  date: string;
  isRead: boolean;
  category: "CLIENT" | "CLUB" | "TRANSFER" | "SCOUTING" | "MEDIA" | "STAFF" | "FINANCE" | "OTHER";
  actionable?: boolean;
  actionId?: string;
  relatedClientId?: string;
  rawSource: "inbox" | "inboxMessages";
}

interface Props {
  saveState: AgentCareerSave;
  onMarkRead: (messageId: string, source: "inbox" | "inboxMessages") => void;
  onMarkAllRead?: () => void;
  onTakeAction: (message: UnifiedInboxMessage) => void;
}

export const AgentInboxView: React.FC<Props> = ({
  saveState,
  onMarkRead,
  onMarkAllRead,
  onTakeAction,
}) => {
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "URGENT" | "TRANSFER" | "CLIENT" | "SCOUTING" | "FINANCE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);

  // Normalize and combine messages from both saveState.inbox and saveState.inboxMessages
  const unifiedMessages: UnifiedInboxMessage[] = useMemo(() => {
    const list: UnifiedInboxMessage[] = [];

    // 1. From inboxMessages
    (saveState.inboxMessages || []).forEach((m) => {
      list.push({
        id: m.id,
        sender: m.sender || "Agency Office",
        senderRole: "Official Communication",
        subject: m.subject || "Incoming Notification",
        body: m.body || "",
        priority: m.priority || "NORMAL",
        date: m.date || `${saveState.currentYear}`,
        isRead: !!m.isRead,
        category: m.category || "OTHER",
        actionable: m.actionable ?? true,
        actionId: m.actionId || m.category,
        relatedClientId: m.relatedClientId,
        rawSource: "inboxMessages",
      });
    });

    // 2. From inbox (AgentInboxItem)
    (saveState.inbox || []).forEach((item) => {
      let priority: UnifiedInboxMessage["priority"] = "NORMAL";
      if (item.type === "POACH_ALERT" || item.type === "DILEMMA") priority = "URGENT";
      else if (item.type === "CONTRACT_EXPIRY" || item.type === "TRANSFER_OFFER") priority = "IMPORTANT";

      let category: UnifiedInboxMessage["category"] = "OTHER";
      if (item.type === "TRANSFER_OFFER") category = "TRANSFER";
      else if (item.type === "CONTRACT_EXPIRY" || item.type === "DILEMMA") category = "CLIENT";
      else if (item.type === "SCOUT_REPORT") category = "SCOUTING";
      else if (item.type === "POACH_ALERT") category = "STAFF";
      else if (item.type === "NEWS") category = "FINANCE";

      list.push({
        id: item.id,
        sender: item.sender || "Agency Wire",
        senderRole: item.senderRole || "Automated Briefing",
        subject: item.subject || "Status Update",
        body: item.body || "",
        priority,
        date: item.date || `${saveState.currentYear}`,
        isRead: !!item.isRead,
        category,
        actionable: item.actionRequired ?? true,
        actionId: item.type,
        rawSource: "inbox",
      });
    });

    // Deduplicate by ID if same message ID exists
    const seen = new Set<string>();
    const deduped: UnifiedInboxMessage[] = [];
    for (const msg of list) {
      if (!seen.has(msg.id)) {
        seen.add(msg.id);
        deduped.push(msg);
      }
    }

    return deduped;
  }, [saveState.inbox, saveState.inboxMessages, saveState.currentYear]);

  // Filter messages
  const filteredMessages = useMemo(() => {
    return unifiedMessages
      .filter((m) => {
        if (filter === "UNREAD" && m.isRead) return false;
        if (filter === "URGENT" && m.priority !== "URGENT") return false;
        if (filter === "TRANSFER" && m.category !== "TRANSFER") return false;
        if (filter === "CLIENT" && m.category !== "CLIENT") return false;
        if (filter === "SCOUTING" && m.category !== "SCOUTING") return false;
        if (filter === "FINANCE" && m.category !== "FINANCE") return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            m.subject.toLowerCase().includes(q) ||
            m.sender.toLowerCase().includes(q) ||
            m.body.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        // Unread first, then by priority
        if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
        const pOrder: Record<string, number> = { URGENT: 3, IMPORTANT: 2, NORMAL: 1, INFORMATION: 0 };
        return (pOrder[b.priority] || 0) - (pOrder[a.priority] || 0);
      });
  }, [unifiedMessages, filter, searchQuery]);

  const selectedMessage = useMemo(() => {
    if (!selectedMessageId) return filteredMessages[0] || null;
    return unifiedMessages.find((m) => m.id === selectedMessageId) || filteredMessages[0] || null;
  }, [selectedMessageId, filteredMessages, unifiedMessages]);

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return <AlertTriangle className="w-4 h-4 text-rose-500 animate-pulse shrink-0" />;
      case "IMPORTANT":
        return <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />;
      case "NORMAL":
        return <MessageSquare className="w-4 h-4 text-sky-500 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-[var(--text-muted)] shrink-0" />;
    }
  };

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case "TRANSFER":
        return "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30";
      case "CLIENT":
        return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
      case "CLUB":
        return "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30";
      case "SCOUTING":
        return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
      case "FINANCE":
        return "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30";
      case "STAFF":
        return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30";
      default:
        return "bg-slate-500/15 text-[var(--text-muted)] border-slate-500/30";
    }
  };

  const getActionButtonDetails = (msg: UnifiedInboxMessage) => {
    switch (msg.category) {
      case "TRANSFER":
        return { label: "Review Transfer Market & Offers", icon: ArrowRight };
      case "CLIENT":
        return { label: "Open Client Dossier / Contract Talks", icon: Users };
      case "SCOUTING":
        return { label: "Open Scouting & Wonderkids Hub", icon: Compass };
      case "CLUB":
        return { label: "Open Club Contacts & Pitches", icon: Building2 };
      case "FINANCE":
        return { label: "View Agency Financials & HQ", icon: DollarSign };
      case "STAFF":
        return { label: "Manage Staff & Regional Offices", icon: Briefcase };
      default:
        return { label: "Take Action", icon: CheckCircle2 };
    }
  };

  const unreadCount = unifiedMessages.filter((m) => !m.isRead).length;

  return (
    <div id="agent-inbox-view" className="flex flex-col lg:flex-row gap-5 h-[calc(100vh-170px)] min-h-[550px]">
      {/* Inbox List Sidebar */}
      <div className="w-full lg:w-5/12 flex flex-col gap-3 paper-darker rounded-2xl border border-[var(--border-color)] overflow-hidden shrink-0 shadow-lg">
        {/* Header */}
        <div className="p-3.5 sm:p-4 border-b border-[var(--border-color)] flex items-center justify-between paper-bg">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              <Inbox className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-black text-sm sm:text-base text-[var(--text-primary)]">Agency Wire & Inbox</h2>
              <span className="text-[10px] text-[var(--text-muted)] block">Official Communications</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
              {unreadCount} Unread
            </span>
            {onMarkAllRead && unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="text-[10px] font-bold text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors px-2 py-1 rounded paper-bg border border-[var(--border-color)]"
                title="Mark all as read"
              >
                Mark Read
              </button>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-3.5 pt-1">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Search sender, subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg paper-bg border border-[var(--border-color)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Scrollable Category Filters */}
        <div className="px-3.5 pb-2">
          <HorizontalTabStrip
            items={[
              { id: "ALL", label: "All" },
              { id: "UNREAD", label: "Unread", count: unreadCount > 0 ? unreadCount : undefined, badgeTone: "alert" },
              { id: "URGENT", label: "Urgent" },
              { id: "TRANSFER", label: "Transfers" },
              { id: "CLIENT", label: "Clients" },
              { id: "SCOUTING", label: "Scouts" },
              { id: "FINANCE", label: "Finance" },
            ]}
            activeId={filter}
            onChange={(id) => setFilter(id as any)}
            ariaLabel="Inbox category filters"
          />
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto px-3.5 pb-3 space-y-2 custom-scrollbar">
          {filteredMessages.length === 0 ? (
            <div className="text-center p-8 text-[var(--text-muted)] text-xs">
              No matching communications found in your inbox.
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const isSelected = selectedMessage?.id === msg.id;

              return (
                <button
                  key={msg.id}
                  id={`inbox-msg-${msg.id}`}
                  onClick={() => {
                    setSelectedMessageId(msg.id);
                    if (!msg.isRead) {
                      onMarkRead(msg.id, msg.rawSource);
                    }
                  }}
                  className={`w-full text-left p-3 sm:p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? "border-amber-500 bg-amber-500/10 shadow-sm"
                      : msg.isRead
                      ? "border-[var(--border-color)] paper-bg opacity-75 hover:opacity-100 hover:border-amber-500/40"
                      : "border-amber-500/40 paper-darker hover:border-amber-500 shadow-sm"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5 overflow-hidden">
                      {getPriorityIcon(msg.priority)}
                      <span className="font-bold text-xs text-[var(--text-primary)] truncate">
                        {msg.sender}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                      {msg.date}
                    </span>
                  </div>

                  <h3
                    className={`text-xs mb-1.5 truncate ${
                      msg.isRead ? "text-[var(--text-secondary)] font-medium" : "text-[var(--text-primary)] font-black"
                    }`}
                  >
                    {msg.subject}
                  </h3>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${getCategoryBadge(
                        msg.category
                      )}`}
                    >
                      {msg.category}
                    </span>

                    {!msg.isRead && (
                      <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Message Reader */}
      <div className="w-full lg:w-7/12 paper-darker rounded-2xl border border-[var(--border-color)] flex flex-col shadow-lg overflow-hidden flex-1">
        {selectedMessage ? (
          <>
            <div className="p-4 sm:p-6 border-b border-[var(--border-color)] paper-bg space-y-3">
              <div className="flex justify-between items-start gap-3">
                <div className="space-y-1">
                  <h2 className="text-lg sm:text-xl font-black text-[var(--text-primary)]">
                    {selectedMessage.subject}
                  </h2>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] flex-wrap">
                    <span className="font-bold text-[var(--text-primary)]">{selectedMessage.sender}</span>
                    {selectedMessage.senderRole && (
                      <>
                        <span>•</span>
                        <span>{selectedMessage.senderRole}</span>
                      </>
                    )}
                    <span>•</span>
                    <span className="font-mono text-[11px]">{selectedMessage.date}</span>
                  </div>
                </div>
                {getPriorityIcon(selectedMessage.priority)}
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md border inline-block ${getCategoryBadge(
                    selectedMessage.category
                  )}`}
                >
                  {selectedMessage.category}
                </span>

                <span className="text-[10px] font-bold text-[var(--text-muted)] bg-[var(--bg-tertiary)] px-2 py-0.5 rounded-md">
                  Priority: {selectedMessage.priority}
                </span>
              </div>
            </div>

            {/* Message Body */}
            <div className="p-4 sm:p-6 overflow-y-auto flex-1 custom-scrollbar text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed text-xs sm:text-sm">
              {selectedMessage.body}
            </div>

            {/* Action Bar */}
            {selectedMessage.actionable && (
              <div className="p-4 sm:p-5 border-t border-[var(--border-color)] paper-bg flex items-center justify-between gap-3">
                <div className="text-xs text-[var(--text-muted)] hidden sm:block">
                  ⚡ Operational dispatch linked to this memo
                </div>
                <button
                  id="inbox-take-action-btn"
                  onClick={() => onTakeAction(selectedMessage)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl font-black text-xs text-slate-950 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 shadow-lg shadow-orange-500/20 transform transition hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                >
                  {React.createElement(getActionButtonDetails(selectedMessage).icon, { className: "w-4 h-4 shrink-0" })}
                  {getActionButtonDetails(selectedMessage).label}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[var(--text-muted)] p-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl paper-bg border border-[var(--border-color)] flex items-center justify-center">
              <Inbox className="w-7 h-7 opacity-40 text-amber-500" />
            </div>
            <div>
              <p className="font-bold text-base text-[var(--text-primary)]">No Message Selected</p>
              <p className="text-xs max-w-sm mt-1">
                Select a communication from the inbox list to read incoming scout intelligence, transfer inquiries, or financial statements.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentInboxView;
