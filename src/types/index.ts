export interface Word {
  id: number;
  text: string;
  category: string;
  enabled: number;
  sort_order: number;
}

export interface Contribution {
  id: number;
  visitor_name: string;
  word_id: number;
  word_text: string;
  word_category: string;
  idempotency_key: string;
  created_at: string;
  moderation_status: 'approved' | 'hidden' | 'flagged';
  display_order: number;
}

export interface WallState {
  isPaused: boolean;
  watermarkId: number;
  totalCount: number;
  activeCount: number;
}

export type InputStationState =
  | 'WELCOME'
  | 'NAME_ENTRY'
  | 'WORD_SELECTION'
  | 'CONFIRMATION'
  | 'SUCCESS';

export interface SpatialWordItem {
  id: number;
  contribution: Contribution;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  color: string;
  isNew: boolean;
}
