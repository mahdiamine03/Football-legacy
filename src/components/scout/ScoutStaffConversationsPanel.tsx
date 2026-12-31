import React, { useMemo, useState } from "react";
import {
  Briefcase,
  MessageSquare,
  Shield,
  UserCheck,
  Users,
} from "lucide-react";
import type { ClubStaffPersona, ScoutCareerSave } from "../../types/scoutCareer";
import { formatScoutDate } from "../../engine/ScoutCareerEngine";
import {
  executeStaffConversation,
  getStaffConversationOptions,
} from "../../engine/ScoutReworkEngine";
import { formatPersonalityTag } from "../../engine/IndustryCharactersEngine";

interface Props {
  save: ScoutCareerSave;
  onUpdateSave: (next: ScoutCareerSave) => void;
}

export const ScoutStaffConversationsPanel: React.FC<Props> = ({ save, onUpdateSave }) => {
  const staff = save.clubStaffPersonas || [];
  const [selectedStaffId, setSelectedStaffId] = useState<string>(staff[0]?.id || "");
  const [lastOutcome, setLastOutcome] = useState<{ reply: string; effect: string; name: string; role: string } | null>(
    null,
  );

  const selectedStaff: ClubStaffPersona | undefined = useMemo(
    () => staff.find((s) => s.id === selectedStaffId) || staff[0],
    [staff, selectedStaffId],
  );

  const options = useMemo(
    () => (selectedStaff ? getStaffConversationOptions(save, selectedStaff) : []),
    [save, selectedStaff],
  );

  if (save.employment.status !== "EMPLOYED" || !save.employment.clubName) {
    return (
      <div className="space-y-4">
        <div className="p-5 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
            Industry Network · Unemployed / Independent
          </div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            No Internal Club Leadership Yet
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Once you accept a scouting role at a club via <strong>Career &amp; Employment</strong>, this workspace displays your club&apos;s real decision-making hierarchy (Chairman, Sporting Director, Head of Recruitment, Chief Scout, Manager) with contextual meetings and relationship memory.
          </p>
        </div>

        {/* Show external football industry contacts */}
        <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-[var(--accent-primary)]" />
            External Football Contacts ({save.contacts.length})
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {save.contacts.map((c) => (
              <div key={c.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-[var(--text-primary)]">
                    {c.name} · <span className="text-[var(--accent-primary)]">{c.role.replace(/_/g, " ")}</span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    {c.clubName} ({c.league}) · Specialty: {c.specialty}
                  </div>
                </div>
                <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                  Trust {c.trust}% · Rel {c.relationship}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const handleSpeak = (topic: ReturnType<typeof getStaffConversationOptions>[number]) => {
    if (!selectedStaff) return;
    const res = executeStaffConversation(save, selectedStaff.id, topic.topic, topic.scoutLine);
    onUpdateSave(res.updatedSave);
    if (res.entry) {
      setLastOutcome({
        name: res.entry.staffName,
        role: res.entry.staffRole,
        reply: res.entry.staffReply,
        effect: res.entry.effectSummary,
      });
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-secondary)]/50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
            {save.employment.clubName} · Internal Leadership & Recruitment Desk
          </div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Staff Conversations & Relationship Management
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Each club figure holds distinct priorities (e.g., Chairman values sustainable resale; Manager demands tactical readiness) and remembers your previous meetings.
          </p>
        </div>
        <div className="text-xs font-mono text-[var(--text-secondary)]">
          Board Trust {save.employment.boardTrust}% · Manager Trust {save.employment.managerTrust}%
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Staff Roster Column */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Club Hierarchy ({staff.length})
          </div>
          {staff.map((person) => {
            const active = selectedStaff?.id === person.id;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  setSelectedStaffId(person.id);
                  setLastOutcome(null);
                }}
                className={`w-full p-3.5 text-left border transition-colors cursor-pointer space-y-1.5 ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/10"
                    : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent-primary)]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--text-primary)]">{person.name}</span>
                  <span className="text-[10px] font-mono font-bold text-[var(--accent-primary)]">
                    {person.roleLabel}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{person.priorityFocus}</div>
                <div className="flex items-center justify-between text-[11px] font-mono pt-1 border-t border-[var(--border-color)] tabular-nums">
                  <span>Trust {person.trust}% · Auth {person.authority ?? 70}</span>
                  <span>Exp {person.experience ?? 65}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Conversation Desk */}
        {selectedStaff && (
          <div className="lg:col-span-2 space-y-4">
            <div className="p-4 border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-base font-bold text-[var(--text-primary)]">
                    {selectedStaff.name} — {selectedStaff.roleLabel}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    Style: {formatPersonalityTag(selectedStaff.industryPersonality || selectedStaff.personality)} ·
                    Authority {selectedStaff.authority ?? 70}/100 · Experience {selectedStaff.experience ?? 65} ·{" "}
                    <strong className="text-[var(--text-primary)]">{selectedStaff.opinionOfScout}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                  <span className="px-2.5 py-1 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    Trust {selectedStaff.trust}%
                  </span>
                  <span className="px-2.5 py-1 border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    Rel {selectedStaff.relationship}%
                  </span>
                </div>
              </div>

              <div className="p-3 border border-[var(--border-color)] bg-[var(--bg-secondary)]/40 text-xs space-y-1">
                <div>
                  <strong className="text-[var(--text-primary)]">Philosophy:</strong>{" "}
                  <span className="text-[var(--text-secondary)]">{selectedStaff.recruitmentPhilosophy}</span>
                </div>
                <div>
                  <strong className="text-[var(--text-primary)]">Key Agenda:</strong>{" "}
                  <span className="text-[var(--text-secondary)]">{selectedStaff.priorityFocus}</span>
                </div>
                {(selectedStaff.preferences || []).length > 0 && (
                  <div>
                    <strong className="text-[var(--text-primary)]">Decision Preferences:</strong>{" "}
                    <span className="text-[var(--text-secondary)]">{selectedStaff.preferences!.join(" · ")}</span>
                  </div>
                )}
              </div>

              {lastOutcome && (
                <div className="p-4 border border-[var(--accent-primary)]/45 bg-[var(--accent-primary)]/8 space-y-1.5 text-xs">
                  <div className="font-bold text-[var(--accent-primary)] flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" />
                    {lastOutcome.name} ({lastOutcome.role}) replied:
                  </div>
                  <p className="text-[var(--text-primary)] leading-relaxed">&ldquo;{lastOutcome.reply}&rdquo;</p>
                  <div className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Outcome: {lastOutcome.effect}
                  </div>
                </div>
              )}

              {/* Contextual Dialogue Actions */}
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Contextual Meeting Topics
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {options.map((opt) => (
                    <button
                      key={opt.topic + opt.label}
                      type="button"
                      onClick={() => handleSpeak(opt)}
                      className="p-3 text-left border border-[var(--border-color)] bg-[var(--bg-secondary)]/25 hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/8 transition-colors cursor-pointer space-y-1"
                    >
                      <div className="text-xs font-bold text-[var(--text-primary)]">{opt.label}</div>
                      <div className="text-[11px] text-[var(--text-secondary)]">{opt.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Persistent Memory & Conversation History */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
                <div className="px-3.5 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  {selectedStaff.name}&apos;s Memory Log
                </div>
                <div className="divide-y divide-[var(--border-color)] text-xs max-h-56 overflow-y-auto">
                  {selectedStaff.memoryLog.map((mem, i) => (
                    <div key={i} className="px-3.5 py-2">
                      <div className="text-[10px] font-mono text-[var(--text-secondary)]">{mem.date}</div>
                      <div className="text-[var(--text-primary)]">{mem.summary}</div>
                    </div>
                  ))}
                  {selectedStaff.memoryLog.length === 0 && (
                    <div className="px-3.5 py-6 text-center text-[var(--text-secondary)]">
                      No recorded meetings yet.
                    </div>
                  )}
                </div>
              </div>

              <div className="border border-[var(--border-color)] bg-[var(--bg-primary)]">
                <div className="px-3.5 py-2.5 border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  Recent Club Transcripts
                </div>
                <div className="divide-y divide-[var(--border-color)] text-xs max-h-56 overflow-y-auto">
                  {(save.staffConversationLog || []).slice(0, 8).map((c) => (
                    <div key={c.id} className="px-3.5 py-2 space-y-0.5">
                      <div className="flex justify-between text-[10px] font-mono text-[var(--text-secondary)]">
                        <span>
                          {c.staffName} ({c.staffRole})
                        </span>
                        <span>{formatScoutDate(c.date)}</span>
                      </div>
                      <div className="font-semibold text-[var(--text-primary)]">{c.effectSummary}</div>
                    </div>
                  ))}
                  {(save.staffConversationLog || []).length === 0 && (
                    <div className="px-3.5 py-6 text-center text-[var(--text-secondary)]">
                      Start a conversation above to log club meetings.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
