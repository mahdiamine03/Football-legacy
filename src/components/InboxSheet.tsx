import { getCurrency } from "../utils/currency";
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Mail,
  AlertTriangle,
  Trophy,
  Newspaper,
  ArrowRightLeft,
  Star,
  FileText,
  Search,
  CheckCheck,
  BarChart3,
  Heart,
  Shield,
  Activity,
  Award,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { InboxMessage, StageStat, KeyMetric } from "../types";

interface Props {
  messages: InboxMessage[];
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onAction?: (msg: InboxMessage, actionType: string, label: string, summaryText: string) => void;
}

export const InboxSheet: React.FC<Props> = ({ messages, onClose, onMarkRead, onAction }) => {
  const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [repliedState, setRepliedState] = useState<Record<string, { replied: boolean; text: string }>>({});

  const selectedMsg = messages.find((m) => m.id === selectedMsgId);
  const selectedIndex = selectedMsg ? messages.findIndex((m) => m.id === selectedMsgId) : -1;

  const getIcon = (type?: string) => {
    switch (type) {
      case "injury":
        return <AlertTriangle className="w-5 h-5 text-rose-500" />;
      case "transfer":
        return <ArrowRightLeft className="w-5 h-5 text-blue-500" />;
      case "national":
        return <Trophy className="w-5 h-5 text-amber-500" />;
      case "stats":
        return <BarChart3 className="w-5 h-5 text-emerald-500" />;
      case "award":
        return <Star className="w-5 h-5 text-yellow-500" />;
      case "tactics":
        return <Activity className="w-5 h-5 text-indigo-400" />;
      case "fan_mail":
        return <Heart className="w-5 h-5 text-pink-500" />;
      default:
        return <FileText className="w-5 h-5 text-[var(--text-muted)]" />;
    }
  };

  const filteredMessages = [...messages].reverse().filter((msg) => {
    // Type filter
    if (activeFilter === "stats" && msg.type !== "stats") return false;
    if (activeFilter === "transfers" && msg.type !== "transfer") return false;
    if (activeFilter === "medical" && msg.type !== "injury") return false;
    if (activeFilter === "national" && msg.type !== "national" && msg.type !== "award") return false;
    if (activeFilter === "club" && msg.type !== "tactics" && msg.type !== "fan_mail" && msg.type !== "general") return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchSubject = msg.subject.toLowerCase().includes(q);
      const matchSender = msg.sender.toLowerCase().includes(q);
      const matchContent = (msg.content || msg.body || "").toLowerCase().includes(q);
      return matchSubject || matchSender || matchContent;
    }
    return true;
  });

  const unreadCount = messages.filter((m) => !m.read).length;

  const handleMarkAllRead = () => {
    messages.forEach((m) => {
      if (!m.read) onMarkRead(m.id);
    });
  };

  const handleActionClick = (msg: InboxMessage, actionType: string, label: string) => {
    if (msg.replied || repliedState[msg.id]?.replied) return;

    let text = "Official Acknowledgement Recorded";
    if (actionType === "claim_bonus") text = "Performance Bonus Claimed (+€25,000)";
    else if (actionType === "accept_praise") text = "Thanks Sent to Supporters & Board (+Morale, +Fans)";
    else if (actionType === "reply") text = `Replied: ${label} (+Morale, +Manager Trust)`;

    setRepliedState((prev) => ({
      ...prev,
      [msg.id]: { replied: true, text }
    }));

    if (onAction) {
      onAction(msg, actionType, label, text);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="w-full max-w-lg bg-[var(--bg-secondary)] border-l-2 border-[var(--border-color)] h-full relative z-10 flex flex-col shadow-[-10px_0_30px_rgba(0,0,0,0.5)]"
      >
        {/* Header */}
        <div className="p-5 border-b-2 border-[var(--border-color)] paper-darker relative flex flex-col gap-4 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
                <Mail className="w-6 h-6 text-amber-500" />
              </div>
              <div>
                <h2 className="text-xl font-display font-black text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                  INBOX TRAY
                  {unreadCount > 0 && (
                    <span className="bg-rose-500 text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded-full animate-pulse">
                      {unreadCount} NEW
                    </span>
                  )}
                </h2>
                <p className="text-[10px] text-[var(--text-faint)] font-mono">Official Club & Stage Dispatch</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  title="Mark All as Read"
                  className="p-2 hover:bg-[var(--bg-tertiary)] rounded-lg text-amber-500 hover:text-amber-400 transition-colors border border-amber-500/30 text-xs font-bold flex items-center gap-1"
                >
                  <CheckCheck className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 hover:bg-[var(--bg-tertiary)] rounded-full transition-colors border border-transparent hover:border-[var(--border-color)]"
              >
                <X className="w-5 h-5 text-[var(--text-primary)]" />
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--text-faint)]" />
            <input
              type="text"
              placeholder="Search by sender, subject, or stage..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl pl-9 pr-4 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-faint)] focus:outline-none focus:border-amber-500/70"
            />
          </div>

          {/* Filter Categories */}
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1 text-[11px] font-bold">
            {[
              { id: "all", label: "All", icon: Mail },
              { id: "stats", label: "Stage Stats", icon: BarChart3 },
              { id: "transfers", label: "Transfers", icon: ArrowRightLeft },
              { id: "national", label: "Awards & FA", icon: Trophy },
              { id: "medical", label: "Medical", icon: AlertTriangle },
              { id: "club", label: "Tactics & Fan", icon: Heart }
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg border flex items-center gap-1.5 shrink-0 transition-all ${
                    isActive
                      ? "bg-amber-500/20 border-amber-500/60 text-amber-700 dark:text-amber-400 font-bold"
                      : "paper-bg border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 relative">
          {filteredMessages.length === 0 ? (
            <div className="text-center text-[var(--text-faint)] my-12 font-mono text-xs uppercase tracking-widest border-t border-b border-[var(--border-color)] py-8 flex flex-col items-center gap-2">
              <Mail className="w-8 h-8 opacity-30" />
              No messages found in this category
            </div>
          ) : (
            filteredMessages.map((msg) => {
              const isSelected = selectedMsgId === msg.id;
              const isReplied = Boolean(msg.replied || repliedState[msg.id]?.replied);

              return (
                <motion.div
                  key={msg.id}
                  onClick={() => {
                    setSelectedMsgId(msg.id);
                    if (!msg.read) onMarkRead(msg.id);
                  }}
                  whileHover={{ scale: 1.01 }}
                  className={`cursor-pointer relative transition-all duration-200 ${
                    msg.read ? "opacity-75" : "z-10"
                  }`}
                >
                  <div
                    className={`p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? "bg-amber-500/15 border-amber-500 shadow-md"
                        : !msg.read
                        ? "paper-bg border-[var(--text-primary)] shadow-[3px_3px_0_var(--text-primary)]"
                        : "bg-[var(--bg-tertiary)]/70 border-[var(--border-color)]"
                    }`}
                  >
                    {!msg.read && (
                      <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-600 border-2 border-[var(--text-primary)] shadow-sm flex items-center justify-center text-white text-[9px] font-black">
                        !
                      </div>
                    )}

                    <div className="flex items-start gap-3.5">
                      <div
                        className={`mt-0.5 p-2 rounded-lg border shrink-0 ${
                          !msg.read
                            ? "border-[var(--text-primary)] bg-[var(--bg-secondary)]"
                            : "border-[var(--border-color)] bg-[var(--bg-quaternary)]"
                        }`}
                      >
                        {getIcon(msg.type)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <span
                            className={`text-xs font-bold uppercase tracking-wider truncate max-w-[180px] ${
                              !msg.read ? "text-amber-500 font-extrabold" : "text-[var(--text-muted)]"
                            }`}
                          >
                            {msg.sender}
                          </span>
                          <span className="text-[10px] text-[var(--text-faint)] font-mono shrink-0">
                            {msg.date}
                          </span>
                        </div>

                        <div
                          className={`text-sm font-bold truncate mb-1 ${
                            !msg.read ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                          }`}
                        >
                          {msg.subject}
                        </div>

                        {/* Priority / Badges / Stage Stats Indicator */}
                        <div className="flex items-center gap-2 mt-2 flex-wrap">
                          {msg.priority === "urgent" && (
                            <span className="bg-rose-500/20 text-rose-400 border border-rose-500/40 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">
                              URGENT
                            </span>
                          )}
                          {msg.priority === "high" && (
                            <span className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded">
                              HIGH
                            </span>
                          )}
                          {msg.stageStats && msg.stageStats.length > 0 && (
                            <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                              <BarChart3 className="w-3 h-3" />
                              {msg.stageStats.length} STAGES ATTACHED
                            </span>
                          )}
                          {isReplied && (
                            <span className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded flex items-center gap-1">
                              <CheckCheck className="w-3 h-3" />
                              REPLIED
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </motion.div>

      {/* Detailed Document Modal */}
      <AnimatePresence>
        {selectedMsg && (
          <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
              onClick={() => setSelectedMsgId(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", damping: 22, stiffness: 280 }}
              className="w-full max-w-3xl bg-slate-50 border border-slate-300 shadow-2xl relative z-10 flex flex-col min-h-[55vh] max-h-[92dvh] overflow-hidden rounded-t-3xl sm:rounded-2xl pb-safe"
            >
              {/* Header Bar */}
              <div className="bg-[#1e293b] text-white px-4 sm:px-6 py-4 flex justify-between items-center shrink-0 gap-2">
                <div className="font-sans font-semibold tracking-[0.15em] uppercase text-xs flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg border border-white/20 bg-white/10 flex items-center justify-center shrink-0">
                    {getIcon(selectedMsg.type)}
                  </div>
                  <div className="min-w-0">
                    <span className="block text-slate-300 text-[10px]">Official Dispatch</span>
                    <span className="font-bold text-amber-400 truncate block">{selectedMsg.sender}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Prev / Next controls */}
                  {selectedIndex > 0 && (
                    <button
                      onClick={() => setSelectedMsgId(messages[selectedIndex - 1].id)}
                      className="min-w-[40px] min-h-[40px] p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white text-xs font-bold flex items-center justify-center"
                      title="Previous Message"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  )}
                  {selectedIndex < messages.length - 1 && (
                    <button
                      onClick={() => setSelectedMsgId(messages[selectedIndex + 1].id)}
                      className="min-w-[40px] min-h-[40px] p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white text-xs font-bold flex items-center justify-center"
                      title="Next Message"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedMsgId(null)}
                    aria-label="Close message"
                    className="min-w-[44px] min-h-[44px] hover:text-red-400 transition-colors p-2 rounded-lg bg-white/10 hover:bg-white/20 ml-1 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Main Document Area */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-10 relative bg-[#faf8f5] text-slate-800">
                {/* Modern Verification Sign */}
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-[10px] font-semibold uppercase tracking-wider mb-4 select-none">
                  <CheckCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Verified Dispatch</span>
                </div>

                {/* Sender & Date Header */}
                <div className="border-b border-slate-300 pb-6 mb-6 relative">
                  <div className="flex justify-between items-start gap-4 mb-4 relative z-10">
                    <div>
                      <div className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider mb-1">
                        SENDER / ORIGIN
                      </div>
                      <h3 className="text-xl font-serif font-bold text-slate-900 tracking-tight">
                        {selectedMsg.sender}
                      </h3>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider mb-1">
                        DATE / TIMESTAMP
                      </div>
                      <div className="font-mono text-sm font-semibold text-slate-700 bg-slate-200/60 px-2.5 py-1 rounded">
                        {selectedMsg.date}
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10">
                    <div className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider mb-1">
                      SUBJECT
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 leading-tight">
                      {selectedMsg.subject}
                    </h2>
                  </div>
                </div>

                {/* Main Text Content */}
                <div className="whitespace-pre-wrap text-slate-700 leading-relaxed font-serif text-base sm:text-lg mb-8 relative z-10">
                  {selectedMsg.content || selectedMsg.body}
                </div>

                {/* STAGE STATS BREAKDOWN CARD (If present) */}
                {selectedMsg.stageStats && selectedMsg.stageStats.length > 0 && (
                  <div className="my-8 p-5 bg-white rounded-xl border border-slate-300 shadow-md relative z-10">
                    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-200">
                      <BarChart3 className="w-5 h-5 text-emerald-600" />
                      <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider font-mono">
                        Season Competition Stages Breakdown
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedMsg.stageStats.map((stg, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/80 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-bold text-xs text-slate-900">{stg.stageName}</span>
                              <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
                                Rating: {stg.avgRating}
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center my-2 bg-white p-2 rounded border border-slate-200 font-mono">
                              <div>
                                <span className="block text-[9px] text-slate-400 font-bold uppercase">Matches</span>
                                <span className="text-sm font-bold text-slate-800">{stg.matches}</span>
                              </div>
                              <div>
                                <span className="block text-[9px] text-slate-400 font-bold uppercase">Goals</span>
                                <span className="text-sm font-bold text-emerald-600">{stg.goals}</span>
                              </div>
                              <div>
                                <span className="block text-[9px] text-slate-400 font-bold uppercase">Assists</span>
                                <span className="text-sm font-bold text-blue-600">{stg.assists}</span>
                              </div>
                            </div>
                          </div>

                          {stg.highlight && (
                            <p className="text-[10px] text-slate-500 font-serif italic mt-1 border-t border-slate-200 pt-1.5">
                              ⭐ {stg.highlight}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* KEY METRICS GRID (If present) */}
                {selectedMsg.keyMetrics && selectedMsg.keyMetrics.length > 0 && (
                  <div className="my-6 p-4 bg-slate-100 rounded-xl border border-slate-300 relative z-10">
                    <div className="text-[10px] uppercase font-mono font-bold text-slate-500 mb-2">
                      Key Evaluation Metrics
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {selectedMsg.keyMetrics.map((km, idx) => (
                        <div key={idx} className="bg-white p-2.5 rounded-lg border border-slate-200">
                          <span className="block text-[10px] font-bold text-slate-500 truncate">
                            {km.label}
                          </span>
                          <span className="text-base font-black text-slate-900 font-mono">
                            {km.value}
                          </span>
                          {km.badge && (
                            <span className="inline-block text-[8px] font-mono font-bold bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded border border-amber-300 mt-0.5">
                              {km.badge}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Reply Status */}
                {(selectedMsg.replied || repliedState[selectedMsg.id]?.replied) && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-6 p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-3 text-emerald-900 text-xs font-semibold shadow-xs"
                  >
                    <CheckCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-emerald-700 font-bold">
                        Response Recorded
                      </span>
                      {selectedMsg.replyText || repliedState[selectedMsg.id]?.text || "Action Recorded"}
                    </div>
                  </motion.div>
                )}

                {/* Signature Area */}
                <div className="mt-12 pt-6 border-t border-slate-200 flex justify-end relative z-10">
                  <div className="text-center w-48">
                    <div
                      className="font-hand text-4xl text-slate-800 mb-1 opacity-90 -rotate-2"
                      style={{ fontFamily: "Brush Script MT, cursive" }}
                    >
                      {selectedMsg.sender.split(" ")[0]}
                    </div>
                    <div className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider border-t border-slate-200 pt-1.5 px-4">
                      Signed & Verified
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-4 bg-slate-100 border-t border-slate-300 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedMsg.actions &&
                    !(selectedMsg.replied || repliedState[selectedMsg.id]?.replied) &&
                    selectedMsg.actions.map((act) => (
                      <button
                        key={act.id}
                        onClick={() => handleActionClick(selectedMsg, act.actionType, act.label)}
                        className="min-h-[44px] px-4 py-2 bg-amber-500 text-slate-950 font-black uppercase tracking-wider text-xs hover:bg-amber-400 transition-colors rounded-lg shadow flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {act.label}
                      </button>
                    ))}
                </div>

                <button
                  onClick={() => setSelectedMsgId(null)}
                  className="min-h-[44px] px-6 py-2 bg-[#0f172a] text-white font-bold uppercase tracking-wider text-xs hover:opacity-90 transition-colors rounded-lg shadow flex items-center gap-1.5 ml-auto cursor-pointer"
                >
                  Close Message
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
