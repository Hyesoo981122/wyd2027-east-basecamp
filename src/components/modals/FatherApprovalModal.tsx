'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Instagram,
  KeyRound,
  Loader2,
  Lock,
  Receipt,
  RefreshCw,
  Save,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import type { PlayerProfile } from '@/types/basecamp';
import type { ExpenseApprovalItem, TaskReportItem } from '@/types/community';

interface FatherApprovalModalProps {
  player: PlayerProfile;
  mySessionId?: string;
  onClose: () => void;
}

const EAST_INSTAGRAM_URL = 'https://www.instagram.com/wydujb2027_east';
const FATHER_SIGNER_NAME = 'Fr. 차풍 요한드라살';

export default function FatherApprovalModal({
  mySessionId = '',
  onClose,
}: FatherApprovalModalProps) {
  // Passcode vault state
  const [authLoaded, setAuthLoaded] = useState(false);
  const [isCustomSet, setIsCustomSet] = useState(false);
  const [authHint, setAuthHint] = useState('');
  const [authUpdatedAt, setAuthUpdatedAt] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [unlockError, setUnlockError] = useState('');
  const [verifying, setVerifying] = useState(false);

  // Active tab inside unlocked vault
  const [activeTab, setActiveTab] = useState<'receipts' | 'instagram' | 'passcode'>('receipts');

  // Data from /api/tasks
  const [reports, setReports] = useState<TaskReportItem[]>([]);
  const [approvals, setApprovals] = useState<ExpenseApprovalItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  // Revealed bank accounts cache
  const [revealedAccounts, setRevealedAccounts] = useState<
    Record<string, { bankName: string; accountNumber: string; accountHolder: string }>
  >({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Instagram inline editing
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');

  // Change passcode form state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [newHint, setNewHint] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savingPwd, setSavingPwd] = useState(false);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  // Load vault metadata (hint / custom status)
  useEffect(() => {
    let active = true;
    fetch('/api/father-approval-auth', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data: { isCustomSet?: boolean; hint?: string; updatedAt?: string | null }) => {
        if (!active) return;
        setIsCustomSet(Boolean(data.isCustomSet));
        setAuthHint(data.hint || '');
        setAuthUpdatedAt(data.updatedAt || null);
      })
      .catch(() => {
        if (active) setAuthHint('최초 기본 암호(용기) · 입장 후 신부님 암호로 변경 가능합니다.');
      })
      .finally(() => {
        if (active) setAuthLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadTasksData = useCallback(async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/tasks', { cache: 'no-store' });
      const data = (await res.json()) as {
        reports?: TaskReportItem[];
        approvals?: ExpenseApprovalItem[];
      };
      if (Array.isArray(data.reports)) setReports(data.reports);
      if (Array.isArray(data.approvals)) setApprovals(data.approvals);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadTasksData();
    }
  }, [unlocked, loadTasksData]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcodeInput.trim() || verifying) return;
    setVerifying(true);
    setUnlockError('');
    try {
      const res = await fetch('/api/father-approval-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          passcode: passcodeInput.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setUnlockError(data.error || '암호가 일치하지 않습니다.');
        return;
      }
      setUnlocked(true);
      setCurrentPwd(passcodeInput.trim());
      setPasscodeInput('');
    } catch {
      setUnlockError('인증 확인 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSignReceiptAsFather = async (approvalId: string) => {
    setBusyId(approvalId);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sign-approval',
          id: approvalId,
          step: 'priest',
          signerName: FATHER_SIGNER_NAME,
        }),
      });
      const data = (await res.json()) as {
        approvals?: ExpenseApprovalItem[];
        reports?: TaskReportItem[];
        error?: string;
      };
      if (!res.ok) {
        showToastMsg(`⚠️ ${data.error || '결재 처리에 실패했습니다.'}`);
        return;
      }
      if (Array.isArray(data.approvals)) setApprovals(data.approvals);
      if (Array.isArray(data.reports)) setReports(data.reports);
      showToastMsg('✝️ 담당신부 최종 결재(사인)가 완료되었습니다.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRevealBankAccount = async (approvalId: string) => {
    setBusyId(`reveal-${approvalId}`);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reveal-account',
          id: approvalId,
          viewerSessionId: mySessionId,
          viewerRole: '지도 신부님',
          viewerName: FATHER_SIGNER_NAME,
        }),
      });
      const data = (await res.json()) as {
        bankName?: string;
        accountNumber?: string;
        accountHolder?: string;
        error?: string;
      };
      if (!res.ok) {
        showToastMsg(`⚠️ ${data.error || '계좌 조회에 실패했습니다.'}`);
        return;
      }
      setRevealedAccounts((prev) => ({
        ...prev,
        [approvalId]: {
          bankName: data.bankName || '',
          accountNumber: data.accountNumber || '',
          accountHolder: data.accountHolder || '',
        },
      }));
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveInstagramEdit = async (reportId: string) => {
    if (!editingDraft.trim()) return;
    setBusyId(`edit-${reportId}`);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-report',
          id: reportId,
          content: editingDraft.trim(),
        }),
      });
      const data = (await res.json()) as { reports?: TaskReportItem[] };
      if (Array.isArray(data.reports)) setReports(data.reports);
      setEditingReportId(null);
      showToastMsg('✅ 인스타그램 게시글 초안이 수정되었습니다.');
    } finally {
      setBusyId(null);
    }
  };

  const handleApproveInstagram = async (reportId: string) => {
    setBusyId(`approve-${reportId}`);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve-report',
          id: reportId,
          reviewer: FATHER_SIGNER_NAME,
        }),
      });
      const data = (await res.json()) as { reports?: TaskReportItem[] };
      if (Array.isArray(data.reports)) setReports(data.reports);
      showToastMsg('✝️ 신부님 최종 승인 완료! 이제 동부지역 인스타그램에 게시할 수 있습니다.');
    } finally {
      setBusyId(null);
    }
  };

  const handleChangePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if (!currentPwd.trim()) {
      setPwdMsg({ type: 'err', text: '현재 암호를 입력해 주세요.' });
      return;
    }
    if (newPwd.trim().length < 4) {
      setPwdMsg({ type: 'err', text: '새 암호는 4자 이상으로 설정해 주세요.' });
      return;
    }
    if (newPwd.trim() !== confirmPwd.trim()) {
      setPwdMsg({ type: 'err', text: '새 암호와 확인 암호가 일치하지 않습니다.' });
      return;
    }

    setSavingPwd(true);
    try {
      const res = await fetch('/api/father-approval-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'change-passcode',
          currentPasscode: currentPwd.trim(),
          newPasscode: newPwd.trim(),
          hint: newHint.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        hint?: string;
        updatedAt?: string;
      };
      if (!res.ok || !data.ok) {
        setPwdMsg({ type: 'err', text: data.error || '암호 변경에 실패했습니다.' });
        return;
      }
      setIsCustomSet(true);
      setAuthHint(data.hint || '신부님께서 직접 설정하신 개인 암호');
      setAuthUpdatedAt(data.updatedAt || new Date().toISOString());
      setCurrentPwd(newPwd.trim());
      setNewPwd('');
      setConfirmPwd('');
      setNewHint('');
      setPwdMsg({
        type: 'ok',
        text: '🔐 신부님 전용 결재함 암호가 안전하게 변경되었습니다! 다음 접속부터 새 암호가 적용됩니다.',
      });
    } catch {
      setPwdMsg({ type: 'err', text: '암호 저장 중 오류가 발생했습니다.' });
    } finally {
      setSavingPwd(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const instagramReports = reports.filter((r) => r.taskType === 'pr-instagram');
  const pendingReceipts = approvals.filter((a) => !a.approvals.priest.signed);
  const completedReceipts = approvals.filter((a) => a.approvals.priest.signed);
  const pendingInstagrams = instagramReports.filter((r) => r.reviewStatus !== 'approved');
  const approvedInstagrams = instagramReports.filter((r) => r.reviewStatus === 'approved');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 backdrop-blur-sm p-2.5 sm:p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-300/60 overflow-hidden max-h-[92vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1C1917] via-[#44291A] to-[#78350F] px-5 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-extrabold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Fr. 차풍 요한드라살 · 신부님 집무실 전용
            </div>
            <h2 className="mt-1 text-base sm:text-xl font-black tracking-tight truncate">
              ✝️ 신부님 결재 · 승인함
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {unlocked && (
              <>
                <button
                  type="button"
                  onClick={loadTasksData}
                  title="새로고침"
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUnlocked(false);
                    setPasscodeInput('');
                    setRevealedAccounts({});
                  }}
                  title="결재함 잠그기"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/40 text-amber-100 text-xs font-extrabold transition"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">잠그기</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
              aria-label="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Locked View: Passcode Gate */}
        {!unlocked ? (
          <div className="p-6 sm:p-10 flex flex-col items-center justify-center text-center bg-gradient-to-b from-[#FAF5EB] to-[#FFFDF9] overflow-y-auto">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#78350F] to-[#1C1917] text-amber-300 flex items-center justify-center shadow-lg border border-amber-400/40">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="mt-4 text-lg sm:text-xl font-black text-stone-900">
              신부님 전용 암호를 입력해 주세요
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-stone-600 max-w-md leading-relaxed">
              영수증 최종 결재(계좌 확인·담당신부 사인) 및 인스타그램 최종 게시 승인은{' '}
              <strong className="text-stone-900">Fr. 차풍 요한드라살 신부님 전용 암호</strong>로
              보호됩니다.
            </p>

            {authLoaded && (
              <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs font-semibold text-amber-950 max-w-md w-full">
                {isCustomSet ? (
                  <span>🔑 암호 힌트: {authHint}</span>
                ) : (
                  <span>
                    💡 최초 기본 암호는 <strong className="underline">용기</strong>입니다. 잠금 해제
                    후 <strong>[🔐 암호 변경 · 설정]</strong> 탭에서 신부님만의 암호로 직접
                    변경해 주세요.
                  </span>
                )}
              </div>
            )}

            <form onSubmit={handleUnlock} className="mt-5 w-full max-w-sm space-y-3">
              <div className="relative">
                <input
                  type={showPasscode ? 'text' : 'password'}
                  autoFocus
                  value={passcodeInput}
                  onChange={(e) => {
                    setPasscodeInput(e.target.value);
                    if (unlockError) setUnlockError('');
                  }}
                  placeholder="신부님 결재함 암호 입력"
                  className="w-full rounded-2xl border-2 border-amber-300/80 bg-white px-4 py-3 pr-11 text-sm font-bold text-stone-900 text-center tracking-wider focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                  aria-label="암호 표시 토글"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {unlockError && (
                <p className="text-xs font-bold text-rose-600">⚠️ {unlockError}</p>
              )}

              <button
                type="submit"
                disabled={verifying || !passcodeInput.trim()}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#78350F] via-[#B45309] to-[#D97706] text-white text-sm font-extrabold shadow-lg hover:brightness-105 disabled:opacity-50 transition"
              >
                {verifying ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Unlock className="w-4 h-4" />
                )}
                잠금 해제하고 결재 · 승인함 열기
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Unlocked Sub-tabs */}
            <div className="px-4 py-2.5 bg-stone-100/90 border-b border-stone-200 flex items-center gap-2 overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('receipts')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                  activeTab === 'receipts'
                    ? 'bg-stone-900 text-amber-300 shadow'
                    : 'bg-white text-stone-700 border border-stone-200 hover:bg-amber-50'
                }`}
              >
                <Receipt className="w-3.5 h-3.5" />
                영수증 최종 결재
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    pendingReceipts.length > 0
                      ? 'bg-rose-500 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  대기 {pendingReceipts.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('instagram')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                  activeTab === 'instagram'
                    ? 'bg-stone-900 text-amber-300 shadow'
                    : 'bg-white text-stone-700 border border-stone-200 hover:bg-amber-50'
                }`}
              >
                <Instagram className="w-3.5 h-3.5" />
                인스타 게시 승인
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    pendingInstagrams.length > 0
                      ? 'bg-pink-500 text-white'
                      : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  대기 {pendingInstagrams.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('passcode')}
                className={`ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                  activeTab === 'passcode'
                    ? 'bg-amber-600 text-white shadow'
                    : 'bg-white text-stone-700 border border-stone-200 hover:bg-amber-50'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                암호 변경 · 설정
              </button>
            </div>

            {toast && (
              <div className="mx-4 mt-3 rounded-xl bg-emerald-600 text-white px-3.5 py-2 text-xs font-bold shadow shrink-0">
                {toast}
              </div>
            )}

            {/* Tab Content Body */}
            <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-4 bg-[#FAF6EE]">
              {loadingData && activeTab !== 'passcode' ? (
                <div className="py-16 flex flex-col items-center justify-center text-stone-400 gap-2">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <span className="text-xs font-bold">결재 및 승인 목록을 불러오는 중...</span>
                </div>
              ) : activeTab === 'receipts' ? (
                /* TAB 1: 영수증 최종 결재 */
                <div className="space-y-4">
                  <div className="rounded-2xl bg-white border border-amber-200/80 p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-black text-stone-900">
                        🧾 영수증 결산 신부님 최종 결재함
                      </h3>
                      <p className="text-[11px] text-stone-500">
                        대표 ✍️ → 회계 ✍️ → 담당신부(Fr. 차풍 요한드라살) ✍️ 최종 결재 및 입금 계좌
                        확인을 한곳에서 처리합니다.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-extrabold">
                      <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                        결재 대기 {pendingReceipts.length}건
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        결재 완료 {completedReceipts.length}건
                      </span>
                    </div>
                  </div>

                  {approvals.length === 0 ? (
                    <div className="rounded-2xl bg-white border border-stone-200 py-14 text-center text-xs font-bold text-stone-400">
                      현재 등록된 영수증 결산 요청이 없습니다.
                    </div>
                  ) : (
                    [...pendingReceipts, ...completedReceipts].map((item) => {
                      const revealed = revealedAccounts[item.id];
                      const isDone = Boolean(item.approvals.priest.signed);
                      const readyForPriest = Boolean(item.approvals.accounting.signed);
                      return (
                        <div
                          key={item.id}
                          className={`rounded-2xl bg-white border p-4 shadow-xs space-y-3 ${
                            isDone ? 'border-emerald-200/90 opacity-90' : 'border-amber-300'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                    isDone
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-800'
                                  }`}
                                >
                                  {isDone ? '✅ 신부님 결재 완료' : '⏳ 신부님 결재 대기'}
                                </span>
                                <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold">
                                  {item.kind} · {item.teamLabel}
                                </span>
                                <span className="text-[11px] font-semibold text-stone-500">
                                  요청자: {item.requester}
                                </span>
                              </div>
                              <h4 className="text-sm sm:text-base font-black text-stone-900">
                                {item.title}
                              </h4>
                              {item.note && (
                                <p className="text-xs text-stone-600">{item.note}</p>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-base sm:text-lg font-black text-amber-800">
                                ₩ {item.amount.toLocaleString()}
                              </div>
                              <div className="text-[10px] text-stone-400">
                                {item.date || item.createdAt}
                              </div>
                            </div>
                          </div>

                          {item.receiptImageUrl && (
                            <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-50 max-h-56 flex items-center justify-center">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={item.receiptImageUrl}
                                alt="첨부 영수증"
                                className="max-h-56 object-contain"
                              />
                            </div>
                          )}

                          {/* Bank Account Privacy Row */}
                          {item.hasBankAccount && (
                            <div className="rounded-xl bg-amber-50/70 border border-amber-200 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                              <div className="text-xs font-bold text-stone-800">
                                {revealed ? (
                                  <span className="text-emerald-900">
                                    🏦 입금 계좌: {revealed.bankName} {revealed.accountNumber} (예금주:{' '}
                                    {revealed.accountHolder})
                                  </span>
                                ) : (
                                  <span>
                                    🔒 등록된 계좌: {item.accountMasked || '마스킹 보호 중'}
                                  </span>
                                )}
                              </div>
                              {revealed ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCopy(
                                      `acc-${item.id}`,
                                      `${revealed.bankName} ${revealed.accountNumber} ${revealed.accountHolder}`
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold"
                                >
                                  {copiedId === `acc-${item.id}` ? (
                                    <Check className="w-3 h-3" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                  {copiedId === `acc-${item.id}` ? '복사됨' : '계좌 복사'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={busyId === `reveal-${item.id}`}
                                  onClick={() => handleRevealBankAccount(item.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-900 text-amber-200 text-[11px] font-extrabold hover:bg-stone-800"
                                >
                                  <Eye className="w-3 h-3" />
                                  신부님 권한으로 계좌 확인
                                </button>
                              )}
                            </div>
                          )}

                          {/* 3-Step Approval Status + Father Sign Button */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-stone-100">
                            <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold">
                              <span
                                className={`px-2 py-1 rounded-lg border ${
                                  item.approvals.rep.signed
                                    ? 'bg-blue-50 text-blue-800 border-blue-200'
                                    : 'bg-stone-50 text-stone-400 border-stone-200'
                                }`}
                              >
                                1. 대표{' '}
                                {item.approvals.rep.signed
                                  ? `✅ ${item.approvals.rep.signerName || '완료'}`
                                  : '대기'}
                              </span>
                              <span className="text-stone-300">→</span>
                              <span
                                className={`px-2 py-1 rounded-lg border ${
                                  item.approvals.accounting.signed
                                    ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                                    : 'bg-stone-50 text-stone-400 border-stone-200'
                                }`}
                              >
                                2. 회계{' '}
                                {item.approvals.accounting.signed
                                  ? `✅ ${item.approvals.accounting.signerName || '완료'}`
                                  : '대기'}
                              </span>
                              <span className="text-stone-300">→</span>
                              <span
                                className={`px-2 py-1 rounded-lg border ${
                                  item.approvals.priest.signed
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-300'
                                }`}
                              >
                                3. 담당신부{' '}
                                {item.approvals.priest.signed
                                  ? `✅ ${item.approvals.priest.signerName || FATHER_SIGNER_NAME}`
                                  : '결재 대기'}
                              </span>
                            </div>

                            {!isDone && (
                              <button
                                type="button"
                                disabled={busyId === item.id || !readyForPriest}
                                title={
                                  readyForPriest
                                    ? '담당신부 최종 결재 사인하기'
                                    : '대표 및 회계 서명 완료 후 담당신부 결재가 가능합니다.'
                                }
                                onClick={() => handleSignReceiptAsFather(item.id)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#78350F] to-[#D97706] text-white text-xs font-extrabold shadow hover:brightness-105 disabled:opacity-45 transition"
                              >
                                {busyId === item.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                )}
                                {readyForPriest
                                  ? '✝️ 담당신부 최종 결재 · 사인'
                                  : '대표·회계 서명 대기 중'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : activeTab === 'instagram' ? (
                /* TAB 2: 인스타 게시 신부님 최종 승인 */
                <div className="space-y-4">
                  <div className="rounded-2xl bg-white border border-pink-200/80 p-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-black text-stone-900">
                        📸 동부지역 인스타그램 (@wydujb2027_east) 최종 승인함
                      </h3>
                      <p className="text-[11px] text-stone-500">
                        홍보팀에서 사진첩 `✅`으로 올린 인스타 초안을 신부님께서 최종 검토·수정 및
                        승인하시면 게시가 잠금 해제됩니다.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-extrabold">
                      <span className="px-2.5 py-1 rounded-full bg-pink-50 text-pink-700 border border-pink-200">
                        승인 대기 {pendingInstagrams.length}건
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        승인 완료 {approvedInstagrams.length}건
                      </span>
                    </div>
                  </div>

                  {instagramReports.length === 0 ? (
                    <div className="rounded-2xl bg-white border border-stone-200 py-14 text-center text-xs font-bold text-stone-400">
                      현재 승인 대기 중인 인스타그램 게시 초안이 없습니다.
                    </div>
                  ) : (
                    [...pendingInstagrams, ...approvedInstagrams].map((rep) => {
                      const approved = rep.reviewStatus === 'approved';
                      const isEditingThis = editingReportId === rep.id;
                      return (
                        <div
                          key={rep.id}
                          className={`rounded-2xl bg-white border p-4 shadow-xs space-y-3 ${
                            approved ? 'border-emerald-200' : 'border-pink-300'
                          }`}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                    approved
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-pink-100 text-pink-800'
                                  }`}
                                >
                                  {approved
                                    ? `✅ 신부님 승인 완료 (${rep.reviewedBy || FATHER_SIGNER_NAME})`
                                    : '⏳ 신부님 최종 승인 대기'}
                                </span>
                                <span className="text-[11px] font-semibold text-stone-500">
                                  작성자: {rep.staffName} · 요청: {rep.createdBy}
                                </span>
                              </div>
                              <h4 className="mt-1 text-sm font-black text-stone-900">
                                {rep.title}
                              </h4>
                            </div>

                            {!isEditingThis && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingReportId(rep.id);
                                  setEditingDraft(rep.content);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold"
                              >
                                <Edit3 className="w-3 h-3" />
                                문구 수정
                              </button>
                            )}
                          </div>

                          {rep.photoUrl && (
                            <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-50 max-h-56 flex items-center justify-center">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={rep.photoUrl}
                                alt={rep.title}
                                className="max-h-56 object-contain"
                              />
                            </div>
                          )}

                          {isEditingThis ? (
                            <div className="space-y-2">
                              <textarea
                                rows={6}
                                value={editingDraft}
                                onChange={(e) => setEditingDraft(e.target.value)}
                                className="w-full rounded-xl border border-amber-300 bg-amber-50/30 p-3 text-xs text-stone-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-amber-400"
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingReportId(null)}
                                  className="px-3 py-1.5 rounded-lg bg-stone-100 text-stone-600 text-xs font-bold"
                                >
                                  취소
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === `edit-${rep.id}`}
                                  onClick={() => handleSaveInstagramEdit(rep.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-900 text-amber-200 text-xs font-extrabold"
                                >
                                  <Save className="w-3 h-3" />
                                  수정 저장
                                </button>
                              </div>
                            </div>
                          ) : (
                            <pre className="rounded-xl bg-stone-50 border border-stone-200/80 p-3 text-xs text-stone-700 whitespace-pre-wrap font-sans leading-relaxed">
                              {rep.content}
                            </pre>
                          )}

                          <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-stone-100">
                            {!approved ? (
                              <button
                                type="button"
                                disabled={busyId === `approve-${rep.id}`}
                                onClick={() => handleApproveInstagram(rep.id)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#78350F] via-[#B45309] to-[#E11D48] text-white text-xs font-extrabold shadow hover:brightness-105 disabled:opacity-50 transition"
                              >
                                {busyId === `approve-${rep.id}` ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                )}
                                ✝️ 신부님 최종 승인하기 (인스타 업로드 허용)
                              </button>
                            ) : (
                              <a
                                href={EAST_INSTAGRAM_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-extrabold shadow hover:brightness-105 transition"
                              >
                                <Instagram className="w-3.5 h-3.5" />
                                @wydujb2027_east 바로가기
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                /* TAB 3: 신부님 전용 암호 변경 · 설정 */
                <div className="max-w-lg mx-auto rounded-2xl bg-white border border-amber-200 p-5 shadow-xs space-y-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold">
                      <KeyRound className="w-3.5 h-3.5" />
                      {isCustomSet ? '신부님 전용 암호 적용 중' : '초기 기본 암호 사용 중'}
                    </div>
                    <h3 className="mt-2 text-base font-black text-stone-900">
                      🔐 신부님 결재 · 승인함 암호 변경 및 설정
                    </h3>
                    <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                      신부님께서 직접 원하시는 암호로 변경해 두시면, 서버에 암호화(SHA-256)되어
                      안전하게 저장되며 앞으로 해당 암호를 아는 신부님만 결재·승인함을 열람하실 수
                      있습니다.
                    </p>
                    {authUpdatedAt && (
                      <p className="mt-1 text-[11px] text-stone-400">
                        최근 변경 일시: {new Date(authUpdatedAt).toLocaleString('ko-KR')}
                      </p>
                    )}
                  </div>

                  <form onSubmit={handleChangePasscode} className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        현재 암호 {!isCustomSet && '(최초 기본 암호: 용기)'}
                      </label>
                      <input
                        type={showNewPwd ? 'text' : 'password'}
                        value={currentPwd}
                        onChange={(e) => setCurrentPwd(e.target.value)}
                        placeholder="현재 사용 중인 암호 입력"
                        className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        새 암호 (4자 이상 · 숫자/문자 자유)
                      </label>
                      <input
                        type={showNewPwd ? 'text' : 'password'}
                        maxLength={30}
                        value={newPwd}
                        onChange={(e) => setNewPwd(e.target.value)}
                        placeholder="신부님 전용 새 암호 입력"
                        className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        새 암호 확인
                      </label>
                      <input
                        type={showNewPwd ? 'text' : 'password'}
                        maxLength={30}
                        value={confirmPwd}
                        onChange={(e) => setConfirmPwd(e.target.value)}
                        placeholder="새 암호 한 번 더 입력"
                        className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        암호 힌트 <span className="text-[10px] font-normal text-stone-400">(선택 · 잠금 화면에 표시)</span>
                      </label>
                      <input
                        type="text"
                        maxLength={40}
                        value={newHint}
                        onChange={(e) => setNewHint(e.target.value)}
                        placeholder="예: 축일 날짜 4자리, 좋아하는 성구 등"
                        className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>

                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showNewPwd}
                        onChange={(e) => setShowNewPwd(e.target.checked)}
                        className="rounded border-stone-300"
                      />
                      입력한 암호 글자 보기
                    </label>

                    {pwdMsg && (
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-xs font-bold ${
                          pwdMsg.type === 'ok'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {pwdMsg.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={savingPwd}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#78350F] via-[#B45309] to-[#D97706] text-white text-sm font-extrabold shadow hover:brightness-105 disabled:opacity-50 transition"
                    >
                      {savingPwd ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      신부님 새 암호 저장하기
                    </button>
                  </form>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
