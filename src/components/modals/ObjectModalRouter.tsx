'use client';

import React from 'react';
import type { AmbientTrackId } from '@/lib/ambientAudio';
import type {
  InteractiveObjectId,
  OpsChecklistItem,
  PlayerProfile,
  PrayerNote,
} from '@/types/basecamp';
import EcoTourModal from './EcoTourModal';
import FatherApprovalModal from './FatherApprovalModal';
import FatherNoticeModal from './FatherNoticeModal';
import MediaStudioModal from './MediaStudioModal';
import MeetingRoomModal from './MeetingRoomModal';
import OpsWhiteboardModal from './OpsWhiteboardModal';
import PlazaBoardModal from './PlazaBoardModal';
import RosaryChapelModal from './RosaryChapelModal';
import TeamDigitalBoardModal from './TeamDigitalBoardModal';

interface ObjectModalRouterProps {
  activeObjectId: InteractiveObjectId | null;
  player: PlayerProfile;
  mySessionId?: string;
  rosaryCount: number;
  prayerNotes: PrayerNote[];
  opsChecklist: OpsChecklistItem[];
  soundOn: boolean;
  track: AmbientTrackId;
  onOfferRosary: (decades: number) => void;
  onAddPrayerNote: (message: string, color: PrayerNote['color']) => void;
  onToggleOpsChecklist: (id: string) => void;
  onAddOpsChecklist: (title: string, category: 'VOC' | 'POC' | '공통') => void;
  onToggleSound: () => void;
  onChangeTrack: (track: AmbientTrackId) => void;
  onVolumeChange: (vol: number) => void;
  onOpenAllMinutes: () => void;
  onClose: () => void;
}

export default function ObjectModalRouter({
  activeObjectId,
  player,
  mySessionId = '',
  rosaryCount,
  prayerNotes,
  opsChecklist,
  soundOn,
  track,
  onOfferRosary,
  onAddPrayerNote,
  onToggleOpsChecklist,
  onAddOpsChecklist,
  onToggleSound,
  onChangeTrack,
  onVolumeChange,
  onOpenAllMinutes,
  onClose,
}: ObjectModalRouterProps) {
  if (!activeObjectId) return null;

  switch (activeObjectId) {
    case 'plaza-board':
      return <PlazaBoardModal onClose={onClose} />;
    case 'father-notice-board':
      return <FatherNoticeModal player={player} onClose={onClose} />;
    case 'father-approval-desk':
      return (
        <FatherApprovalModal
          player={player}
          mySessionId={mySessionId}
          onClose={onClose}
        />
      );
    case 'ops-whiteboard':
      return (
        <OpsWhiteboardModal
          checklist={opsChecklist}
          onToggleItem={onToggleOpsChecklist}
          onAddItem={onAddOpsChecklist}
          onClose={onClose}
        />
      );
    case 'rosary-altar':
      return (
        <RosaryChapelModal
          initialTab="rosary"
          rosaryCount={rosaryCount}
          prayerNotes={prayerNotes}
          player={player}
          onOfferRosary={onOfferRosary}
          onAddPrayerNote={onAddPrayerNote}
          onClose={onClose}
        />
      );
    case 'prayer-wall':
      return (
        <RosaryChapelModal
          initialTab="wall"
          rosaryCount={rosaryCount}
          prayerNotes={prayerNotes}
          player={player}
          onOfferRosary={onOfferRosary}
          onAddPrayerNote={onAddPrayerNote}
          onClose={onClose}
        />
      );
    case 'eco-signpost':
      return <EcoTourModal onClose={onClose} />;
    case 'media-jukebox':
      return (
        <MediaStudioModal
          soundOn={soundOn}
          track={track}
          onToggleSound={onToggleSound}
          onChangeTrack={onChangeTrack}
          onVolumeChange={onVolumeChange}
          onClose={onClose}
        />
      );
    case 'meeting-room-screen':
      return (
        <MeetingRoomModal
          player={player}
          onOpenAllMinutes={onOpenAllMinutes}
          onClose={onClose}
        />
      );
    case 'board-leaders':
      return <TeamDigitalBoardModal initialTeamId="leaders" player={player} onClose={onClose} />;
    case 'board-liturgy':
      return <TeamDigitalBoardModal initialTeamId="liturgy" player={player} onClose={onClose} />;
    case 'board-planning':
      return <TeamDigitalBoardModal initialTeamId="planning" player={player} onClose={onClose} />;
    case 'board-pr':
      return <TeamDigitalBoardModal initialTeamId="pr" player={player} onClose={onClose} />;
    default:
      return null;
  }
}
