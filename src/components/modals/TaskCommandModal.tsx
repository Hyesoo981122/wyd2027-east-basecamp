'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Inbox,
  Loader2,
  Lock,
  Play,
  Receipt,
  Save,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Stamp,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { shareOrCopyForKakao } from '@/lib/kakaoShare';
import type { PlayerProfile, TeamGroupId } from '@/types/basecamp';
import type {
  ExpenseApprovalItem,
  TaskOrderType,
  TaskReportItem,
} from '@/types/community';

interface TaskCommandModalProps {
  player: PlayerProfile;
  mySessionId?: string;
  initialTab?: 'orders' | 'reports' | 'approvals';
  onOpenPhotoAlbum: () => void;
  onClose: () => void;
}

const EAST_INSTAGRAM_URL = 'https://www.instagram.com/wydujb2027_east';

const LITURGY_PRESETS = [
  '목요 청년미사 & 촛불 성시간',
  '주일 청년미사 전례 해설·보편지향기도',
  'WYD 십자가 순회 환영 전례',
  '대림·사순 시기 참회 및 묵주기도',
  '성체조배 및 떼제(Taizé) 찬양 기도회',
];

async function compressReceiptFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1080;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => reject(new Error('영수증 이미지를 읽을 수 없습니다.'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('파일 읽기 실패'));
    reader.readAsDataURL(file);
  });
}

function downloadCsvFile(filename: string, csvContent: string) {
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function TaskCommandModal({
  player,
  mySessionId = '',
  initialTab = 'orders',
  onOpenPhotoAlbum,
  onClose,
}: TaskCommandModalProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'reports' | 'approvals'>(initialTab);
  const [reports, setReports] = useState<TaskReportItem[]>([]);
  const [approvals, setApprovals] = useState<ExpenseApprovalItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningTask, setRunningTask] = useState<TaskOrderType | null>(null);
  const [reportTeamFilter, setReportTeamFilter] = useState<'all' | TeamGroupId>('all');
  const [toastMsg, setToastMsg] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Per-task optional inputs
  const [researchQuery, setResearchQuery] = useState('');
  const [eventTheme, setEventTheme] = useState('');
  const [copyProduct, setCopyProduct] = useState('');
  const [instaTopic, setInstaTopic] = useState('');
  const [liturgyTopic, setLiturgyTopic] = useState(LITURGY_PRESETS[0]);

  // Report review/edit state (for Instagram priest final approval)
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [editingReportText, setEditingReportText] = useState('');

  // 3-step Receipt Approval Form + Private Bank Account
  const [expKind, setExpKind] = useState<'지출' | '수입'>('지출');
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expTeam, setExpTeam] = useState('대표단');
  const [expDate, setExpDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [expNote, setExpNote] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [revealedAccounts, setRevealedAccounts] = useState<
    Record<string, { bankName: string; accountNumber: string; accountHolder: string }>
  >({});
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [submittingExp, setSubmittingExp] = useState(false);
  const receiptInputRef = useRef<HTMLInputElement | null>(null);

  const displayName = player.baptismalName
    ? `${player.nickname} · ${player.baptismalName}`
    : player.nickname || '운영진';

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4200);
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/tasks', { cache: 'no-store' });
        const data = (await res.json()) as {
          reports?: TaskReportItem[];
          approvals?: ExpenseApprovalItem[];
        };
        setReports(data.reports || []);
        setApprovals(data.approvals || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleRunTask = async (taskType: TaskOrderType, promptInput = '') => {
    setRunningTask(taskType);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'run-task',
          taskType,
          promptInput,
          createdBy: `${displayName} (${player.role})`,
        }),
      });
      const data = (await res.json()) as {
        report?: TaskReportItem;
        reports?: TaskReportItem[];
        error?: string;
      };
      if (res.ok && data.reports) {
        setReports(data.reports);
        setActiveTab('reports');
        setReportTeamFilter('all');
        notify(`✅ [${data.report?.teamLabel} · ${data.report?.staffRole}] 업무가 완료되어 보고함에 등록되었습니다!`);
      } else if (data.error) {
        notify(`⚠️ ${data.error}`);
      }
    } finally {
      setRunningTask(null);
    }
  };

  const handleDeleteReport = async (id: string) => {
    if (!window.confirm('이 보고서를 보고함에서 삭제할까요?')) return;
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete-report', id }),
    });
    const data = (await res.json()) as { reports?: TaskReportItem[] };
    if (res.ok && data.reports) setReports(data.reports);
  };

  const handleSaveReportEdit = async (id: string) => {
    if (!editingReportText.trim()) return;
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update-report', id, content: editingReportText.trim() }),
    });
    const data = (await res.json()) as { reports?: TaskReportItem[] };
    if (res.ok && data.reports) {
      setReports(data.reports);
      setEditingReportId(null);
      notify('✏️ 게시글 검토 수정 내용이 저장되었습니다!');
    }
  };

  const handleApproveInstagramReport = async (id: string) => {
    if (
      !window.confirm(
        'Fr. 차풍 요한드라살 신부님 최종 승인을 완료하시겠습니까?\n승인 후 동부지역 인스타그램(@wydujb2027_east) 게시 버튼이 활성화됩니다.'
      )
    ) {
      return;
    }
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'approve-report',
        id,
        reviewer: 'Fr. 차풍 요한드라살',
      }),
    });
    const data = (await res.json()) as { reports?: TaskReportItem[] };
    if (res.ok && data.reports) {
      setReports(data.reports);
      notify('✅ Fr. 차풍 요한드라살 최종 승인 완료! 이제 인스타그램에 게시할 수 있습니다.');
    }
  };

  const handleRevealAccount = async (id: string) => {
    const attemptReveal = async (passcode = '') => {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reveal-account',
          id,
          viewerRole: player.role,
          viewerName: player.nickname,
          viewerSessionId: mySessionId,
          passcode,
        }),
      });
      const data = (await res.json()) as {
        bankName?: string;
        accountNumber?: string;
        accountHolder?: string;
        error?: string;
      };
      if (res.ok && data.accountNumber) {
        setRevealedAccounts((prev) => ({
          ...prev,
          [id]: {
            bankName: data.bankName || '',
            accountNumber: data.accountNumber || '',
            accountHolder: data.accountHolder || '',
          },
        }));
        notify('🔓 개인 계좌가 안전하게 열람되었습니다.');
        return true;
      }
      if (res.status === 403 && !passcode) {
        const inputCode = window.prompt(
          '🔒 본인·정산 담당자·담당 신부님 전용 열람입니다.\n담당자 확인 코드를 입력해 주세요 (힌트: WYD 2027 주제 성구):'
        );
        if (inputCode && inputCode.trim()) {
          return attemptReveal(inputCode.trim());
        }
        return false;
      }
      if (data.error) notify(`⚠️ ${data.error}`);
      return false;
    };
    await attemptReveal();
  };

  const handleReceiptChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressReceiptFile(file);
      setReceiptDataUrl(compressed);
      setReceiptFileName(file.name);
    } catch {
      notify('⚠️ 영수증 이미지 처리 중 오류가 발생했습니다.');
    }
  };

  const handleCreateApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(expAmount.replace(/,/g, ''));
    if (!expTitle.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      notify('⚠️ 항목명과 올바른 금액을 입력해 주세요.');
      return;
    }
    setSubmittingExp(true);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-approval',
          kind: expKind,
          title: expTitle.trim(),
          amount: numericAmount,
          teamLabel: expTeam,
          date: expDate,
          note: expNote.trim(),
          bankName: bankName.trim(),
          accountNumber: accountNumber.trim(),
          accountHolder: accountHolder.trim(),
          receiptDataUrl,
          requester: `${displayName} (${player.role})`,
          requesterSessionId: mySessionId,
        }),
      });
      const data = (await res.json()) as { approvals?: ExpenseApprovalItem[]; error?: string };
      if (res.ok && data.approvals) {
        setApprovals(data.approvals);
        setExpTitle('');
        setExpAmount('');
        setExpNote('');
        setBankName('');
        setAccountNumber('');
        setAccountHolder('');
        setReceiptDataUrl('');
        setReceiptFileName('');
        if (receiptInputRef.current) receiptInputRef.current.value = '';
        notify('🧾 영수증 결산 품의가 등록되었습니다! [대표 ➡️ 회계 ➡️ 담당신부] 순으로 서명해 주세요.');
      } else if (data.error) {
        notify(`⚠️ ${data.error}`);
      }
    } finally {
      setSubmittingExp(false);
    }
  };

  const handleSignApproval = async (id: string, step: 'rep' | 'accounting' | 'priest') => {
    const stepLabel =
      step === 'rep' ? '대표' : step === 'accounting' ? '회계' : '담당신부(Fr. 차풍 요한드라살)';
    const defaultSigner = step === 'priest' ? 'Fr. 차풍 요한드라살' : displayName;
    const signer =
      step === 'priest'
        ? 'Fr. 차풍 요한드라살'
        : window.prompt(`${stepLabel} 전자서명 이름을 입력해 주세요:`, defaultSigner);
    if (!signer || !signer.trim()) return;

    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sign-approval',
        id,
        step,
        signerName: signer.trim(),
      }),
    });
    const data = (await res.json()) as {
      approvals?: ExpenseApprovalItem[];
      reports?: TaskReportItem[];
      error?: string;
    };
    if (res.ok && data.approvals) {
      setApprovals(data.approvals);
      if (data.reports) setReports(data.reports);
      notify(
        step === 'priest'
          ? '🏆 최종 담당신부 서명 완료! 결산 승인 기록이 보고함에 자동 등록되었습니다.'
          : `✅ [${stepLabel}] 서명이 완료되었습니다!`
      );
    } else if (data.error) {
      notify(`⚠️ ${data.error}`);
    }
  };

  const handleDeleteApproval = async (id: string) => {
    if (!window.confirm('이 결산 내역을 삭제할까요?')) return;
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete-approval', id }),
    });
    const data = (await res.json()) as { approvals?: ExpenseApprovalItem[] };
    if (res.ok && data.approvals) setApprovals(data.approvals);
  };

  const handleExportApprovalsCsv = () => {
    const header = '날짜,구분,부서,항목명,금액(원),요청자,대표서명,회계서명,담당신부서명,비고';
    const rows = approvals.map((a) =>
      [
        a.date,
        a.kind,
        a.teamLabel,
        `"${a.title.replace(/"/g, '""')}"`,
        a.amount,
        `"${a.requester}"`,
        a.approvals.rep.signed ? `승인(${a.approvals.rep.signerName})` : '대기',
        a.approvals.accounting.signed ? `승인(${a.approvals.accounting.signerName})` : '대기',
        a.approvals.priest.signed ? `승인(${a.approvals.priest.signerName})` : '대기',
        `"${(a.note || '').replace(/"/g, '""')}"`,
      ].join(',')
    );
    downloadCsvFile('WYD2027_동부지역_결산내역.csv', [header, ...rows].join('\n'));
  };

  const filteredReports = useMemo(() => {
    if (reportTeamFilter === 'all') return reports;
    return reports.filter((r) => r.teamId === reportTeamFilter);
  }, [reports, reportTeamFilter]);

  const financeSummary = useMemo(() => {
    const income = approvals
      .filter((a) => a.kind === '수입')
      .reduce((acc, cur) => acc + cur.amount, 0);
    const expense = approvals
      .filter((a) => a.kind === '지출')
      .reduce((acc, cur) => acc + cur.amount, 0);
    return { income, expense, balance: income - expense };
  }, [approvals]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-sm p-2 sm:p-4">
      <div className="w-full max-w-6xl rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-200/80 overflow-hidden h-[91vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#18181B] via-[#292524] to-[#78350F] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-0.5 rounded-full text-amber-200">
              <Sparkles className="w-3.5 h-3.5" />
              WYD 2027 동부지역 베이스캠프 · AI 업무지시 · 보고함 · 3단계 결산
            </div>
            <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold">
              팀별 업무지시 & 자동 보고함 · 영수증 전자결재
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Tabs */}
        <div className="px-4 sm:px-6 py-2.5 bg-white border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition ${
                activeTab === 'orders'
                  ? 'bg-black text-amber-300 shadow-sm'
                  : 'bg-stone-100 text-black hover:bg-stone-200'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              ⚡ 팀별 업무지시 목록
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition ${
                activeTab === 'reports'
                  ? 'bg-black text-amber-300 shadow-sm'
                  : 'bg-stone-100 text-black hover:bg-stone-200'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              📥 완료 보고함 ({reports.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('approvals')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition ${
                activeTab === 'approvals'
                  ? 'bg-black text-amber-300 shadow-sm'
                  : 'bg-stone-100 text-black hover:bg-stone-200'
              }`}
            >
              <Receipt className="w-3.5 h-3.5" />
              🧾 영수증 결산 · 3단계 서명 ({approvals.length})
            </button>
          </div>

          <span className="text-[11px] font-bold text-stone-500 hidden md:inline">
            버튼을 누르면 담당자가 즉시 수행하고 결과가 [완료 보고함]에 자동 등록됩니다.
          </span>
        </div>

        {toastMsg && (
          <div className="mx-5 mt-3 rounded-2xl bg-emerald-600 text-white px-4 py-2.5 text-xs font-bold flex items-center gap-2 shadow shrink-0 animate-fade-in-up">
            <Check className="w-4 h-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* TAB 1: Team Task Orders */}
        {activeTab === 'orders' && (
          <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-6 bg-[#FAF8F4]">
            {/* 1. 기획팀 */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-black text-xs font-black border border-emerald-300">
                  🌿 기획팀
                </span>
                <span className="text-xs font-bold text-stone-500">
                  프란체스카 로마나 · 엘리사벳 · 비비안나 · 엘리사벳
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* 조사 직원 */}
                <div className="rounded-3xl bg-white border border-stone-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-black">🔍 조사 직원 (프란체스카 로마나)</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
                        실시간 검색·조사
                      </span>
                    </div>
                    <p className="text-xs text-stone-600">
                      WYD 2027, 교구대회 사례, 가톨릭 청년 행사 등 필요한 키워드를 검색하면 조사 보고서를 작성해 보고함에 등록합니다.
                    </p>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={researchQuery}
                        onChange={(e) => setResearchQuery(e.target.value)}
                        placeholder="검색할 WYD 조사 주제 (예: 리스본 WYD 폭염 대책)"
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 pl-8 pr-3 py-2 text-xs text-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={runningTask !== null}
                    onClick={() => handleRunTask('planning-research', researchQuery)}
                    className="w-full py-2.5 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 transition"
                  >
                    {runningTask === 'planning-research' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> 조사 수행 중...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-amber-300" /> 조사 검색 실행 → 보고함 등록
                      </>
                    )}
                  </button>
                </div>

                {/* 기획 직원 */}
                <div className="rounded-3xl bg-white border border-stone-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-black">💡 기획 직원 (엘리사벳 · 비비안나)</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900">
                        아이디어 3선
                      </span>
                    </div>
                    <p className="text-xs text-stone-600">
                      이벤트 아이디어 3개를 제안하며, 각각의 <strong>목표</strong>와 <strong>구체적 진행 방법</strong>을 포함해 보고서에 정리합니다.
                    </p>
                    <input
                      type="text"
                      value={eventTheme}
                      onChange={(e) => setEventTheme(e.target.value)}
                      placeholder="테마 입력 (선택 · 예: 대림 시기 청년 친교 행사)"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-black focus:bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={runningTask !== null}
                    onClick={() => handleRunTask('planning-events', eventTheme)}
                    className="w-full py-2.5 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 transition"
                  >
                    {runningTask === 'planning-events' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> 기획안 작성 중...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-amber-300" /> 이벤트 아이디어 3개 제안 실행
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>

            {/* 2. 홍보팀 */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-violet-100 text-black text-xs font-black border border-violet-300">
                  🎬 홍보팀
                </span>
                <span className="text-xs font-bold text-stone-500">
                  막시모 · 피데스 · 헬레나 · 소피아 · @wydujb2027_east
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {/* 카피 직원 */}
                <div className="rounded-3xl bg-white border border-stone-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <span className="text-xs font-black text-black block">✍️ 카피 직원 (피데스)</span>
                    <p className="text-xs text-stone-600">
                      신상품·굿즈·행사 상세페이지 첫 문단을 <strong>3가지 버전</strong>(감성형·트렌디형·스토리형)으로 작성합니다.
                    </p>
                    <input
                      type="text"
                      value={copyProduct}
                      onChange={(e) => setCopyProduct(e.target.value)}
                      placeholder="신상품/행사명 (예: WYD 용기 에코백)"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-black focus:bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={runningTask !== null}
                    onClick={() => handleRunTask('pr-copy', copyProduct)}
                    className="w-full py-2.5 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 transition"
                  >
                    {runningTask === 'pr-copy' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> 카피 작성 중...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-amber-300" /> 첫 문단 3버전 작성 실행
                      </>
                    )}
                  </button>
                </div>

                {/* SNS 직원 - 사진첩 연동 인스타그램 */}
                <div className="rounded-3xl bg-gradient-to-b from-white to-pink-50/50 border border-pink-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <span className="text-xs font-black text-black block">
                      📸 SNS 직원 · 사진첩 ✅ 인스타 연동 (소피아)
                    </span>
                    <p className="text-xs text-stone-600">
                      사진첩에서 사진의 <strong>✅ 버튼</strong>을 누르거나 아래에 주제를 입력하면{' '}
                      <a
                        href={EAST_INSTAGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-700 font-bold underline"
                      >
                        @wydujb2027_east
                      </a>{' '}
                      게시글을 작성해 보고함에 등록합니다.
                    </p>
                    <input
                      type="text"
                      value={instaTopic}
                      onChange={(e) => setInstaTopic(e.target.value)}
                      placeholder="사진/행사 내용 입력 (또는 사진첩에서 ✅ 클릭)"
                      className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs text-black"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      disabled={runningTask !== null}
                      onClick={() => handleRunTask('pr-instagram', instaTopic)}
                      className="w-full py-2 rounded-xl bg-gradient-to-r from-[#FD5949] via-[#D6249F] to-[#285AEB] text-white text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {runningTask === 'pr-instagram' ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> 인스타 글 작성 중...
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-white" /> 인스타 게시글 작성 → 보고함 등록
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPhotoAlbum();
                      }}
                      className="w-full py-2 rounded-xl bg-white border border-pink-300 text-pink-800 hover:bg-pink-50 text-xs font-extrabold flex items-center justify-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" /> 사진첩에서 사진 ✅ 선택하러 가기
                    </button>
                  </div>
                </div>

                {/* SNS 직원 - 이번 주 릴스 5개 */}
                <div className="rounded-3xl bg-white border border-stone-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <span className="text-xs font-black text-black block">
                      🎥 SNS 직원 · 이번 주 릴스 (막시모 · 헬레나)
                    </span>
                    <p className="text-xs text-stone-600">
                      <strong>이번 주 릴스 주제 5개</strong>와 시청자의 시선을 단숨에 사로잡는{' '}
                      <strong>각 주제의 첫 문장(훅)</strong>을 작성해 보고함에 등록합니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={runningTask !== null}
                    onClick={() => handleRunTask('pr-reels', '')}
                    className="w-full py-2.5 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 transition"
                  >
                    {runningTask === 'pr-reels' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> 릴스 5선 기획 중...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-amber-300" /> 릴스 주제 5개 & 훅 작성 실행
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>

            {/* 3. 대표단 */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-sky-100 text-black text-xs font-black border border-sky-300">
                  🧭 대표단
                </span>
                <span className="text-xs font-bold text-stone-500">
                  라이문도 · 모니카 · 데레사 · 루치아
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* CS 직원 */}
                <div className="rounded-3xl bg-white border border-stone-200 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <span className="text-xs font-black text-black block">
                      💬 CS 직원 (모니카 · 데레사)
                    </span>
                    <p className="text-xs text-stone-600">
                      자주 들어오는 문의 5개에 대한 <strong>따뜻하고 친절한 말투의 답변 초안</strong>을 작성해 보고함에 등록합니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={runningTask !== null}
                    onClick={() => handleRunTask('leaders-cs', '')}
                    className="w-full py-2.5 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 transition"
                  >
                    {runningTask === 'leaders-cs' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> CS 답변 작성 중...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-amber-300" /> 자주 묻는 문의 5개 답변 작성 실행
                      </>
                    )}
                  </button>
                </div>

                {/* 정산 직원 + 3단계 전자결재 */}
                <div className="rounded-3xl bg-gradient-to-b from-white to-amber-50/60 border border-amber-300 p-4 shadow-xs flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <span className="text-xs font-black text-black block">
                      📊 정산 직원 · 3단계 영수증 결산 (라이문도 · 루치아)
                    </span>
                    <p className="text-xs text-stone-600">
                      이번 달 매출·지출 정리 표 양식을 제작(엑셀 CSV 지원)하고, 영수증 첨부 후{' '}
                      <strong>대표 ➡️ 회계 ➡️ 담당신부</strong> 순으로 서명·결산합니다.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={runningTask !== null}
                      onClick={() => handleRunTask('leaders-accounting', '')}
                      className="py-2.5 px-3 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 transition"
                    >
                      {runningTask === 'leaders-accounting' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                      )}
                      정산표 양식 제작
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('approvals')}
                      className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-black flex items-center justify-center gap-1.5 transition"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      영수증 첨부 · 3단계 서명
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. 전례팀 */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-rose-100 text-black text-xs font-black border border-rose-300">
                  🕊️ 전례팀
                </span>
                <span className="text-xs font-bold text-stone-500">
                  안젤라 · 레지나 · 마더데레사 · 라파엘 · 마리아 · 소화데레사 · 요한나 · 안젤라
                </span>
              </div>
              <div className="rounded-3xl bg-white border border-rose-200 p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-black text-black">
                    ✝️ 전례 담당 — 미사 · 천주교 전례 전반 진행 기획
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800">
                    전례 순서 · 해설 · 성가 · 보편지향기도 일괄 생성
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LITURGY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setLiturgyTopic(preset)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                        liturgyTopic === preset
                          ? 'bg-black text-amber-300 border-black'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={liturgyTopic}
                    onChange={(e) => setLiturgyTopic(e.target.value)}
                    placeholder="원하시는 미사·기도회·전례 주제를 자유롭게 입력해 주세요..."
                    className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs sm:text-sm text-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                  <button
                    type="button"
                    disabled={runningTask !== null}
                    onClick={() => handleRunTask('liturgy-guide', liturgyTopic)}
                    className="px-5 py-2.5 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0 transition"
                  >
                    {runningTask === 'liturgy-guide' ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> 전례안 작성 중...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-amber-300" /> 전례 진행안 실행 → 보고함 등록
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: Completed Reports Box */}
        {activeTab === 'reports' && (
          <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-4 bg-[#FAF8F4]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all', label: `전체 (${reports.length})` },
                    { id: 'planning', label: '🌿 기획팀' },
                    { id: 'pr', label: '🎬 홍보팀' },
                    { id: 'leaders', label: '🧭 대표단' },
                    { id: 'liturgy', label: '🕊️ 전례팀' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setReportTeamFilter(t.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition ${
                      reportTeamFilter === t.id
                        ? 'bg-black text-amber-300 shadow-xs'
                        : 'bg-white border border-stone-200 text-black hover:bg-stone-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-16 flex justify-center text-stone-400">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : filteredReports.length === 0 ? (
              <div className="py-16 text-center rounded-3xl bg-white border border-stone-200 p-6 space-y-2">
                <p className="text-sm font-extrabold text-black">
                  아직 완료 보고함에 등록된 보고서가 없습니다.
                </p>
                <p className="text-xs text-stone-500">
                  [⚡ 팀별 업무지시 목록] 탭에서 실행 버튼을 누르면 담당자가 즉시 수행해 이곳에 등록합니다!
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="mt-2 px-4 py-2 rounded-xl bg-black text-amber-300 text-xs font-extrabold"
                >
                  업무지시 목록 보러 가기
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReports.map((rep) => (
                  <article
                    key={rep.id}
                    className="rounded-3xl bg-white border border-stone-200 p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-stone-100 border border-stone-300 text-black text-[10px] font-black">
                            {rep.teamLabel} · {rep.staffRole}
                          </span>
                          <span className="text-[11px] font-bold text-stone-600">
                            담당: {rep.staffName}
                          </span>
                          <span className="text-[10px] text-stone-400">{rep.createdAt}</span>
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-black">{rep.title}</h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteReport(rep.id)}
                        className="p-1.5 rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-600 shrink-0"
                        title="보고서 삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {rep.photoUrl && (
                      <div className="flex items-center gap-3">
                        <img
                          src={rep.photoUrl}
                          alt="첨부 이미지"
                          onClick={() => setPreviewImage(rep.photoUrl || null)}
                          className="w-24 h-24 rounded-2xl object-cover border border-stone-200 cursor-pointer hover:opacity-90"
                        />
                        <span className="text-[11px] text-stone-500 font-semibold">
                          첨부된 사진/영수증 (클릭 시 확대)
                        </span>
                      </div>
                    )}

                    {editingReportId === rep.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={7}
                          value={editingReportText}
                          onChange={(e) => setEditingReportText(e.target.value)}
                          className="w-full rounded-2xl border-2 border-amber-400 bg-white p-3.5 text-xs sm:text-sm text-black leading-relaxed focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingReportId(null)}
                            className="px-3 py-1.5 rounded-xl bg-stone-100 text-stone-600 text-xs font-bold"
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveReportEdit(rep.id)}
                            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-black text-amber-300 text-xs font-black"
                          >
                            <Save className="w-3.5 h-3.5" />
                            수정본 저장
                          </button>
                        </div>
                      </div>
                    ) : (
                      <pre className="rounded-2xl bg-[#FAF8F4] border border-stone-200 p-4 text-xs sm:text-sm text-stone-800 whitespace-pre-wrap font-sans leading-relaxed">
                        {rep.content}
                      </pre>
                    )}

                    {/* Instagram Review & Priest Final Approval Bar */}
                    {rep.taskType === 'pr-instagram' && (
                      <div
                        className={`rounded-2xl p-3.5 border flex flex-wrap items-center justify-between gap-2 ${
                          rep.reviewStatus === 'approved'
                            ? 'bg-emerald-50 border-emerald-300'
                            : 'bg-amber-50 border-amber-300'
                        }`}
                      >
                        <div className="text-xs font-extrabold">
                          {rep.reviewStatus === 'approved' ? (
                            <span className="text-emerald-900 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              최종 승인 완료 ({rep.reviewedBy} · {rep.reviewedAt}) — 이제 인스타그램에 올릴 수 있습니다!
                            </span>
                          ) : (
                            <span className="text-amber-950 flex items-center gap-1.5">
                              <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                              검토 대기 중 · 내용을 확인하고 마지막 신부님 승인을 눌러야 인스타그램에 게시됩니다.
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {rep.reviewStatus !== 'approved' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingReportId(rep.id);
                                  setEditingReportText(rep.content);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-amber-300 text-black text-[11px] font-extrabold hover:bg-amber-100"
                              >
                                <Edit3 className="w-3 h-3" />
                                검토·수정
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApproveInstagramReport(rep.id)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-[11px] font-black shadow-xs"
                              >
                                <Stamp className="w-3.5 h-3.5" />
                                ✝️ 신부님 최종 승인하기
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] text-stone-400 font-semibold">
                        지시자: {rep.createdBy}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {rep.csvContent && (
                          <button
                            type="button"
                            onClick={() =>
                              downloadCsvFile(`WYD2027_정산표_${rep.id}.csv`, rep.csvContent || '')
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"
                          >
                            <Download className="w-3.5 h-3.5" />
                            엑셀(CSV) 다운로드
                          </button>
                        )}
                        {rep.instagramUrl &&
                          (rep.taskType !== 'pr-instagram' || rep.reviewStatus === 'approved' ? (
                            <a
                              href={rep.instagramUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FD5949] via-[#D6249F] to-[#285AEB] text-white text-xs font-extrabold transition shadow-xs"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              @wydujb2027_east 인스타 게시하기
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-200 text-stone-500 text-xs font-bold cursor-not-allowed">
                              <Lock className="w-3 h-3" />
                              신부님 승인 후 게시 가능
                            </span>
                          ))}
                        <button
                          type="button"
                          onClick={async () => {
                            const r = await shareOrCopyForKakao(rep.title, rep.content);
                            notify(
                              r === 'shared'
                                ? '공유 창이 열렸습니다!'
                                : '보고서 본문이 복사되었습니다! 카톡이나 인스타에 바로 붙여넣으세요.'
                            );
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-black text-xs font-black transition"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          복사 / 카톡 공유
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Receipt Upload & 3-Step Sequential Signature Approval (대표 -> 회계 -> 담당신부) */}
        {activeTab === 'approvals' && (
          <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-5 bg-[#FAF8F4]">
            {/* Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-white border border-stone-200 p-4">
                <span className="text-[11px] font-bold text-stone-500">총 수입 (매출·후원)</span>
                <div className="mt-1 text-lg font-black text-sky-700 tabular-nums">
                  +{financeSummary.income.toLocaleString()}원
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-stone-200 p-4">
                <span className="text-[11px] font-bold text-stone-500">총 지출 (물품·행사)</span>
                <div className="mt-1 text-lg font-black text-rose-600 tabular-nums">
                  -{financeSummary.expense.toLocaleString()}원
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-stone-200 p-4">
                <span className="text-[11px] font-bold text-stone-500">현재 잔액</span>
                <div className="mt-1 text-lg font-black text-black tabular-nums">
                  {financeSummary.balance.toLocaleString()}원
                </div>
              </div>
              <button
                type="button"
                onClick={handleExportApprovalsCsv}
                className="rounded-2xl bg-black hover:bg-stone-800 text-amber-300 p-4 flex flex-col items-center justify-center gap-1 text-xs font-black transition"
              >
                <Download className="w-5 h-5" />
                <span>결산 내역 CSV 다운로드</span>
              </button>
            </div>

            {/* New Receipt & Expense Submission Form */}
            <form
              onSubmit={handleCreateApproval}
              className="rounded-3xl bg-white border-2 border-amber-300 p-5 shadow-xs space-y-3.5"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-sm font-black text-black flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-amber-600" />
                  물품 결제 영수증 첨부 & 결산 품의 등록 (대표 ➡️ 회계 ➡️ 담당신부)
                </h3>
                <div className="flex items-center gap-1">
                  {(['지출', '수입'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setExpKind(k)}
                      className={`px-3 py-1 rounded-full text-xs font-black border transition ${
                        expKind === k
                          ? k === '지출'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-sky-600 text-white border-sky-600'
                          : 'bg-stone-100 text-stone-700 border-stone-200'
                      }`}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <select
                  value={expTeam}
                  onChange={(e) => setExpTeam(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-black"
                >
                  <option value="대표단">🧭 대표단</option>
                  <option value="기획팀">🌿 기획팀</option>
                  <option value="전례팀">🕊️ 전례팀</option>
                  <option value="홍보팀">🎬 홍보팀</option>
                </select>
                <input
                  type="text"
                  required
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  placeholder="결제 항목 (예: 목요 청년미사 다과·음료)"
                  className="sm:col-span-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs sm:text-sm font-bold text-black focus:bg-white"
                />
                <input
                  type="number"
                  required
                  min={1}
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="금액 (원)"
                  className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs sm:text-sm font-bold text-black focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-center">
                <input
                  type="date"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-black"
                />
                <input
                  type="text"
                  value={expNote}
                  onChange={(e) => setExpNote(e.target.value)}
                  placeholder="결제 수단 / 사용처 메모 (선택)"
                  className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-black focus:bg-white"
                />
                <div>
                  <input
                    ref={receiptInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => receiptInputRef.current?.click()}
                    className={`w-full py-2 px-3 rounded-xl border-2 border-dashed text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                      receiptDataUrl
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                        : 'bg-stone-50 border-stone-300 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span className="truncate">
                      {receiptFileName ? `영수증 첨부됨: ${receiptFileName}` : '영수증 사진 첨부하기'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Private Personal Bank Account Section with Security Notice */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div className="text-[11px] leading-relaxed text-slate-700">
                    <strong className="text-black">
                      🔒 정산 입금용 개인 계좌 입력 (선택 · 보안 보호)
                    </strong>
                    <p className="mt-0.5 text-slate-600">
                      입력하신 계좌번호는 일반 방문자에게 <strong>마스킹(****)</strong> 처리되며,{' '}
                      <strong className="text-emerald-800">
                        작성자 본인 · 정산 담당자(대표단/회계) · 담당 신부님(Fr. 차풍 요한드라살)
                      </strong>
                      만 안전하게 열람할 수 있습니다.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="은행명 (예: 국민, 신한, 카카오뱅크)"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-black"
                  />
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="계좌번호 (- 포함 입력)"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-black"
                  />
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    placeholder="예금주 성명"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-black"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-stone-500">
                  요청자: <strong className="text-black">{displayName}</strong>
                </span>
                <button
                  type="submit"
                  disabled={submittingExp}
                  className="px-5 py-2.5 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black disabled:opacity-50"
                >
                  {submittingExp ? '등록 중...' : '영수증 결산 품의 등록'}
                </button>
              </div>
            </form>

            {/* Approval Cards with 3-Step Signature Chain */}
            {approvals.length === 0 ? (
              <div className="py-12 text-center rounded-3xl bg-white border border-stone-200 text-xs text-stone-500">
                아직 등록된 영수증 결산 내역이 없습니다. 위 양식에서 영수증을 첨부해 등록해 보세요!
              </div>
            ) : (
              <div className="space-y-3.5">
                {approvals.map((item) => {
                  const allSigned =
                    item.approvals.rep.signed &&
                    item.approvals.accounting.signed &&
                    item.approvals.priest.signed;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-3xl bg-white border-2 p-4 sm:p-5 shadow-xs space-y-3 ${
                        allSigned ? 'border-emerald-300 bg-emerald-50/20' : 'border-stone-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="flex items-start gap-3">
                          {item.receiptImageUrl ? (
                            <img
                              src={item.receiptImageUrl}
                              alt="영수증"
                              onClick={() => setPreviewImage(item.receiptImageUrl || null)}
                              className="w-16 h-16 rounded-2xl object-cover border border-stone-300 cursor-pointer shrink-0 hover:opacity-90"
                              title="클릭하여 영수증 크게 보기"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-400 shrink-0">
                              <Receipt className="w-6 h-6" />
                            </div>
                          )}

                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                  item.kind === '지출'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-sky-100 text-sky-800'
                                }`}
                              >
                                {item.kind}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-stone-100 text-black text-[10px] font-black">
                                {item.teamLabel}
                              </span>
                              {allSigned && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-black">
                                  <CheckCircle2 className="w-3 h-3" /> 최종 결재 완료
                                </span>
                              )}
                              <span className="text-[11px] text-stone-400">{item.date}</span>
                            </div>
                            <h4 className="text-sm sm:text-base font-black text-black">
                              {item.title}{' '}
                              <span
                                className={`ml-1 tabular-nums ${
                                  item.kind === '지출' ? 'text-rose-600' : 'text-sky-700'
                                }`}
                              >
                                {item.kind === '지출' ? '-' : '+'}
                                {item.amount.toLocaleString()}원
                              </span>
                            </h4>
                            <p className="text-[11px] text-stone-500">
                              요청: {item.requester} {item.note ? `· ${item.note}` : ''}
                            </p>

                            {/* Private Bank Account Pill (Masked for public, Revealable by Self/Staff/Priest) */}
                            {item.hasBankAccount && (
                              <div className="mt-1.5 inline-flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-[11px]">
                                <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                {revealedAccounts[item.id] ? (
                                  <>
                                    <span className="font-black text-black">
                                      {revealedAccounts[item.id].bankName}{' '}
                                      {revealedAccounts[item.id].accountNumber} (
                                      {revealedAccounts[item.id].accountHolder})
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const acc = revealedAccounts[item.id];
                                        navigator.clipboard?.writeText(
                                          `${acc.bankName} ${acc.accountNumber} ${acc.accountHolder}`
                                        );
                                        notify('📋 정산 계좌번호가 복사되었습니다!');
                                      }}
                                      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[10px] font-bold"
                                    >
                                      <Copy className="w-2.5 h-2.5" /> 복사
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <span className="font-bold text-slate-600">
                                      입금 계좌: {item.accountMasked}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleRevealAccount(item.id)}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black text-amber-300 text-[10px] font-extrabold hover:bg-stone-800"
                                    >
                                      <Eye className="w-3 h-3" />
                                      본인·담당자·신부님 계좌 확인
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteApproval(item.id)}
                          className="p-1.5 rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                          title="삭제"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* 3-Step Sequential Signature Boxes: 대표 -> 회계 -> 담당신부 */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-stone-100">
                        {(
                          [
                            {
                              key: 'rep' as const,
                              stepNum: '1단계',
                              label: '대표 서명',
                              slot: item.approvals.rep,
                              canSign: !item.approvals.rep.signed,
                            },
                            {
                              key: 'accounting' as const,
                              stepNum: '2단계',
                              label: '회계 서명',
                              slot: item.approvals.accounting,
                              canSign: item.approvals.rep.signed && !item.approvals.accounting.signed,
                            },
                            {
                              key: 'priest' as const,
                              stepNum: '3단계',
                              label: '담당신부 서명',
                              slot: item.approvals.priest,
                              canSign:
                                item.approvals.accounting.signed && !item.approvals.priest.signed,
                            },
                          ]
                        ).map((st) => (
                          <div
                            key={st.key}
                            className={`rounded-2xl p-3 border flex items-center justify-between gap-2 ${
                              st.slot.signed
                                ? 'bg-emerald-50 border-emerald-300'
                                : st.canSign
                                ? 'bg-amber-50/70 border-amber-300'
                                : 'bg-stone-50 border-stone-200 opacity-65'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-[10px] font-extrabold text-stone-500">
                                {st.stepNum} · {st.label}
                              </div>
                              {st.slot.signed ? (
                                <div className="mt-0.5 text-xs font-black text-emerald-900 truncate">
                                  ✅ {st.slot.signerName}
                                  <span className="block text-[9px] font-semibold text-emerald-700">
                                    {st.slot.signedAt}
                                  </span>
                                </div>
                              ) : (
                                <div className="mt-0.5 text-xs font-bold text-stone-500">
                                  {st.canSign ? '서명 대기 중' : '이전 단계 대기'}
                                </div>
                              )}
                            </div>

                            {!st.slot.signed && (
                              <button
                                type="button"
                                disabled={!st.canSign}
                                onClick={() => handleSignApproval(item.id, st.key)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black shrink-0 transition ${
                                  st.canSign
                                    ? 'bg-black text-amber-300 hover:bg-stone-800'
                                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                                }`}
                              >
                                <Stamp className="w-3 h-3" />
                                서명하기
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Receipt / Photo Zoom Lightbox */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <img
            src={previewImage}
            alt="영수증 확대"
            className="max-h-[85vh] max-w-full rounded-2xl shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
