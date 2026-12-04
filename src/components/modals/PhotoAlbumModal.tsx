'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  FolderPlus,
  ImagePlus,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import { TEAM_GROUPS } from '@/data/eastRegionConfig';
import type { PlayerProfile } from '@/types/basecamp';
import type { AlbumPhoto, BoardScopeId, PhotoFolder, TaskReportItem } from '@/types/community';

interface PhotoAlbumModalProps {
  player: PlayerProfile;
  onOpenReportBox?: () => void;
  onClose: () => void;
}

/** 클라이언트 측 자동 이미지 리사이즈/압축 (최대 1400px, JPEG 0.82) */
async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1400;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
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
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
    reader.readAsDataURL(file);
  });
}

export default function PhotoAlbumModal({
  player,
  onOpenReportBox,
  onClose,
}: PhotoAlbumModalProps) {
  const [folders, setFolders] = useState<PhotoFolder[]>([]);
  const [photos, setPhotos] = useState<AlbumPhoto[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Create Folder Form
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [folderDate, setFolderDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [folderDesc, setFolderDesc] = useState('');
  const [folderTeam, setFolderTeam] = useState<BoardScopeId>('all');

  // Upload Photo Caption
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Lightbox & Instagram Auto-Post
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [postingInstaId, setPostingInstaId] = useState<string | null>(null);
  const [instaDraft, setInstaDraft] = useState<TaskReportItem | null>(null);

  const displayName = player.baptismalName
    ? `${player.nickname} · ${player.baptismalName}`
    : player.nickname || '동부청년';

  const fetchAlbums = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/albums', { cache: 'no-store' });
      const data = (await res.json()) as { folders?: PhotoFolder[]; photos?: AlbumPhoto[] };
      const fList = data.folders || [];
      setFolders(fList);
      setPhotos(data.photos || []);
      setSelectedFolderId((prev) =>
        prev && fList.some((f) => f.id === prev) ? prev : fList[0]?.id || ''
      );
    } catch {
      setStatusMsg('사진첩을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlbums();
  }, []);

  const currentFolder = folders.find((f) => f.id === selectedFolderId) ?? null;
  const folderPhotos = photos.filter((p) => p.folderId === selectedFolderId);

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    setUploading(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-folder',
          name: folderName.trim(),
          eventDate: folderDate.replace(/-/g, '.'),
          description: folderDesc.trim(),
          teamId: folderTeam,
          createdBy: `${displayName} (${player.role})`,
        }),
      });
      const data = (await res.json()) as {
        folder?: PhotoFolder;
        folders?: PhotoFolder[];
        error?: string;
      };
      if (!res.ok || !data.folder) {
        setStatusMsg(data.error || '폴더 생성에 실패했습니다.');
        return;
      }
      setFolders(data.folders || []);
      setSelectedFolderId(data.folder.id);
      setFolderName('');
      setFolderDesc('');
      setShowFolderForm(false);
      setStatusMsg(`📁 "${data.folder.name}" 폴더가 생성되었습니다!`);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFolder = async (folderId: string, name: string) => {
    if (!window.confirm(`"${name}" 폴더와 안의 사진을 모두 삭제할까요?`)) return;
    setUploading(true);
    try {
      const res = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-folder', folderId }),
      });
      const data = (await res.json()) as { folders?: PhotoFolder[]; photos?: AlbumPhoto[] };
      const nextFolders = data.folders || [];
      setFolders(nextFolders);
      setPhotos(data.photos || []);
      if (selectedFolderId === folderId) {
        setSelectedFolderId(nextFolders[0]?.id || '');
      }
      setStatusMsg('폴더를 삭제했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !selectedFolderId) return;

    setUploading(true);
    setStatusMsg('');
    let uploadedCount = 0;

    try {
      for (const file of Array.from(files)) {
        const dataUrl = await compressImageToDataUrl(file);
        const defaultTitle =
          photoTitle.trim() || file.name.replace(/\.[^.]+$/, '') || '행사 사진';
        const res = await fetch('/api/albums', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'upload-photo',
            folderId: selectedFolderId,
            title: files.length > 1 && photoTitle.trim() ? `${photoTitle.trim()} (${uploadedCount + 1})` : defaultTitle,
            caption: photoCaption.trim(),
            uploader: displayName,
            uploaderParish: player.parish,
            dataUrl,
          }),
        });
        const data = (await res.json()) as { photos?: AlbumPhoto[]; error?: string };
        if (res.ok && data.photos) {
          setPhotos(data.photos);
          uploadedCount += 1;
        } else if (data.error) {
          setStatusMsg(data.error);
        }
      }

      if (uploadedCount > 0) {
        setPhotoTitle('');
        setPhotoCaption('');
        setStatusMsg(`📸 사진 ${uploadedCount}장이 공유 사진첩에 업로드되었습니다!`);
      }
    } catch {
      setStatusMsg('사진 업로드 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleCreateInstaPostFromPhoto = async (photo: AlbumPhoto) => {
    setPostingInstaId(photo.id);
    setStatusMsg('');
    try {
      const folder = folders.find((f) => f.id === photo.folderId);
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'run-task',
          taskType: 'pr-instagram',
          photoTitle: photo.title,
          photoCaption: photo.caption,
          folderName: folder?.name || 'WYD 2027 동부지역',
          photoUrl: photo.imageUrl,
          createdBy: `${displayName} (${player.role})`,
        }),
      });
      const data = (await res.json()) as { report?: TaskReportItem; error?: string };
      if (res.ok && data.report) {
        setInstaDraft(data.report);
        setStatusMsg(
          '⏳ 인스타 게시글 초안이 [검토 대기] 상태로 보고함에 등록되었습니다. 신부님 최종 승인 후 게시할 수 있습니다!'
        );
      } else if (data.error) {
        setStatusMsg(`⚠️ ${data.error}`);
      }
    } finally {
      setPostingInstaId(null);
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!window.confirm('이 사진을 삭제할까요?')) return;
    setUploading(true);
    try {
      const res = await fetch('/api/albums', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-photo', photoId }),
      });
      const data = (await res.json()) as { photos?: AlbumPhoto[] };
      if (data.photos) {
        setPhotos(data.photos);
        setLightboxIdx(null);
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-2 sm:p-4">
      <div className="w-full max-w-5xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#F45D48] via-[#EC4899] to-[#7C3AED] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-0.5 rounded-full">
              <Camera className="w-3.5 h-3.5" />
              WYD 2027 동부지역 공유 사진첩 게시판
            </div>
            <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold">
              행사 폴더별 사진첩 (직접 업로드 · 실시간 공유)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Split Layout */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Left Sidebar: Folders */}
          <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/80 flex flex-col shrink-0 max-h-[34vh] md:max-h-none">
            <div className="p-3.5 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4 text-[#F45D48]" />
                행사 폴더 ({folders.length})
              </span>
              <button
                type="button"
                onClick={() => setShowFolderForm((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-900 text-white text-[11px] font-bold hover:bg-slate-800 transition"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                새 폴더
              </button>
            </div>

            {showFolderForm && (
              <form
                onSubmit={handleCreateFolder}
                className="p-3 bg-white border-b border-slate-200 space-y-2"
              >
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="행사 폴더명 (예: 12월 성탄 청년미사)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="date"
                    value={folderDate}
                    onChange={(e) => setFolderDate(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-700"
                  />
                  <select
                    value={folderTeam}
                    onChange={(e) => setFolderTeam(e.target.value as BoardScopeId)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-bold text-slate-700"
                  >
                    <option value="all">전체 공용</option>
                    {TEAM_GROUPS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  maxLength={80}
                  value={folderDesc}
                  onChange={(e) => setFolderDesc(e.target.value)}
                  placeholder="간단한 행사 설명 (선택)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800"
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowFolderForm(false)}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-500 hover:bg-slate-100"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-3 py-1.5 rounded-lg bg-[#F45D48] text-white text-[11px] font-bold hover:brightness-105 disabled:opacity-50"
                  >
                    폴더 만들기
                  </button>
                </div>
              </form>
            )}

            <div className="flex-1 overflow-y-auto custom-scroll p-2.5 space-y-1.5">
              {loading ? (
                <div className="py-8 flex justify-center text-slate-400">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              ) : folders.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">
                  아직 폴더가 없습니다. 상단 &lsquo;새 폴더&rsquo;를 눌러 만들어 보세요!
                </p>
              ) : (
                folders.map((folder) => {
                  const count = photos.filter((p) => p.folderId === folder.id).length;
                  const active = folder.id === selectedFolderId;
                  return (
                    <div
                      key={folder.id}
                      onClick={() => setSelectedFolderId(folder.id)}
                      className={`group cursor-pointer rounded-2xl p-3 border transition ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                          : 'bg-white border-slate-200 hover:border-rose-300 text-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold leading-snug break-words">
                            📁 {folder.name}
                          </div>
                          <div
                            className={`mt-1 text-[10px] ${
                              active ? 'text-slate-300' : 'text-slate-400'
                            }`}
                          >
                            {folder.eventDate} · 사진 {count}장
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteFolder(folder.id, folder.name);
                          }}
                          title="폴더 삭제"
                          className={`p-1 rounded-lg opacity-0 group-hover:opacity-100 transition ${
                            active
                              ? 'hover:bg-white/20 text-rose-300'
                              : 'hover:bg-rose-50 text-slate-400 hover:text-rose-600'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Pane: Selected Folder Photos + Direct Upload */}
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-[#FAF8F4]">
            {currentFolder ? (
              <>
                {/* Folder Action Bar & Uploader */}
                <div className="p-4 bg-white border-b border-slate-200 space-y-3 shrink-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                        {currentFolder.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {currentFolder.description || `${currentFolder.eventDate} 행사 사진 모음`} ·{' '}
                        <span className="font-semibold text-slate-600">
                          개설: {currentFolder.createdBy}
                        </span>
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-rose-50 text-[#F45D48] text-xs font-extrabold">
                      총 {folderPhotos.length}장
                    </span>
                  </div>

                  {/* Upload Controls */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      maxLength={40}
                      value={photoTitle}
                      onChange={(e) => setPhotoTitle(e.target.value)}
                      placeholder="사진 제목 (선택 · 비우면 파일명 사용)"
                      className="sm:w-48 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
                    />
                    <input
                      type="text"
                      maxLength={80}
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      placeholder="짧은 설명이나 코멘트 (선택)"
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileSelected}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F45D48] to-[#EC4899] text-white text-xs font-extrabold shadow-md hover:brightness-105 disabled:opacity-50 shrink-0"
                    >
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ImagePlus className="w-4 h-4" />
                      )}
                      {uploading ? '업로드 중...' : '사진 직접 올리기 (다중 선택)'}
                    </button>
                  </div>

                  {statusMsg && (
                    <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                      {statusMsg}
                    </div>
                  )}
                </div>

                {/* Photo Grid */}
                <div className="flex-1 overflow-y-auto custom-scroll p-4">
                  {folderPhotos.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-64 rounded-3xl border-2 border-dashed border-slate-300 bg-white/70 hover:bg-white hover:border-[#F45D48] transition flex flex-col items-center justify-center gap-2 text-slate-500 p-6"
                    >
                      <ImagePlus className="w-10 h-10 text-rose-400" />
                      <span className="text-sm font-extrabold text-slate-700">
                        아직 이 폴더에 올라온 행사 사진이 없어요!
                      </span>
                      <span className="text-xs text-slate-500">
                        여기를 클릭해 PC나 스마트폰에서 행사 사진을 바로 올려보세요 (여러 장 동시 가능)
                      </span>
                    </button>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                      {folderPhotos.map((photo, idx) => (
                        <div
                          key={photo.id}
                          className="group rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                        >
                          <div
                            onClick={() => setLightboxIdx(idx)}
                            className="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer"
                          >
                            <img
                              src={photo.imageUrl}
                              alt={photo.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeletePhoto(photo.id);
                              }}
                              title="사진 삭제"
                              className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/55 text-white opacity-0 group-hover:opacity-100 hover:bg-rose-600 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="p-3 flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                {photo.title}
                              </h4>
                              {photo.caption && (
                                <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                                  {photo.caption}
                                </p>
                              )}
                            </div>
                            <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[10px] text-slate-400 font-semibold">
                              <span className="truncate">
                                {photo.uploader} · {photo.createdAt}
                              </span>
                              <button
                                type="button"
                                disabled={postingInstaId !== null}
                                onClick={() => handleCreateInstaPostFromPhoto(photo)}
                                title="SNS 직원이 이 사진으로 @wydujb2027_east 인스타그램 게시글 작성 후 보고함에 등록합니다"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 hover:from-pink-100 hover:to-amber-100 border border-pink-300 text-pink-900 font-extrabold shrink-0 transition disabled:opacity-50"
                              >
                                {postingInstaId === photo.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <span>✅</span>
                                )}
                                <span>인스타 글쓰기</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-6">
                <FolderPlus className="w-10 h-10 mb-2" />
                <p className="text-sm font-bold">왼쪽에서 새 행사 폴더를 먼저 만들어 주세요!</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Instagram Auto-Draft Confirmation Sheet (Pending Priest Review) */}
      {instaDraft && (
        <div
          onClick={() => setInstaDraft(null)}
          className="fixed inset-0 z-[65] bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl bg-white shadow-2xl border border-amber-300 overflow-hidden animate-fade-in-up"
          >
            <div className="bg-gradient-to-r from-[#18181B] via-[#5C3A21] to-[#B45309] px-5 py-3.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-black">
                <Check className="w-4 h-4 text-amber-300" />
                인스타 게시글 초안 등록 완료 · 신부님 검토·승인 대기 중
              </div>
              <button
                type="button"
                onClick={() => setInstaDraft(null)}
                className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-bold text-amber-950">
                🔒 바로 인스타그램에 올라가지 않습니다! 보고함에서 내용을 검토·수정하고{' '}
                <strong>Fr. 차풍 요한드라살 신부님 최종 승인</strong>을 눌러야{' '}
                <span className="underline">@wydujb2027_east</span> 게시 버튼이 활성화됩니다.
              </div>
              <pre className="rounded-2xl bg-stone-50 border border-stone-200 p-3.5 text-xs text-stone-800 whitespace-pre-wrap font-sans leading-relaxed max-h-56 overflow-y-auto custom-scroll">
                {instaDraft.content}
              </pre>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInstaDraft(null)}
                  className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-black text-xs font-bold"
                >
                  닫기
                </button>
                {onOpenReportBox && (
                  <button
                    type="button"
                    onClick={() => {
                      setInstaDraft(null);
                      onClose();
                      onOpenReportBox();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black hover:bg-stone-800 text-amber-300 text-xs font-black"
                  >
                    📥 보고함에서 검토 · 신부님 승인하기
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Full-Screen Viewer */}
      {lightboxIdx !== null && folderPhotos[lightboxIdx] && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full flex flex-col items-center"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="absolute -top-10 right-0 p-2 rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-full flex items-center justify-center">
              {folderPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + folderPhotos.length) % folderPhotos.length)
                  }
                  className="absolute left-2 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/80"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}

              <img
                src={folderPhotos[lightboxIdx].imageUrl}
                alt={folderPhotos[lightboxIdx].title}
                className="max-h-[75vh] max-w-full rounded-2xl shadow-2xl object-contain"
              />

              {folderPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % folderPhotos.length)}
                  className="absolute right-2 p-2.5 rounded-full bg-black/50 text-white hover:bg-black/80"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>

            <div className="mt-3 text-center text-white">
              <h4 className="text-base font-extrabold">{folderPhotos[lightboxIdx].title}</h4>
              {folderPhotos[lightboxIdx].caption && (
                <p className="text-xs text-slate-300 mt-0.5">
                  {folderPhotos[lightboxIdx].caption}
                </p>
              )}
              <p className="text-[11px] text-slate-400 mt-1">
                {folderPhotos[lightboxIdx].uploader} ({folderPhotos[lightboxIdx].uploaderParish}) ·{' '}
                {folderPhotos[lightboxIdx].createdAt}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
