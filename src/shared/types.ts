export type Block = {
  id: string;
  weight: number;
};

export type Puzzle = {
  day: number;
  dateISO: string;
  tray: Block[];
  beamLength: number;
  tipLimitDeg: number;
};

export type Placement = {
  blockId: string;
  /** Normalized distance from the fulcrum, from -1 (left) to 1 (right). */
  pos: number;
};

export type Result = {
  tiltDeg: number;
  tipped: boolean;
  score: number;
  shareText: string;
};

export type UserStats = { streak: number; best: number; played: number };
export type CommunityStats = {
  finishers: number;
  meanTiltDeg: number;
  histogram: number[];
};

export type InitResponse = {
  puzzle: Puzzle;
  username: string | null;
  played: boolean;
  myResult?: Result;
  stats: UserStats;
  community: CommunityStats;
};

export type SubmitRequest = { day: number; placements: Placement[] };
export type SubmitResponse = { result: Result; stats: UserStats; community: CommunityStats };
export type CommunityResponse = CommunityStats;
export type ShareRequest = { day: number };
export type ShareResponse = { commentId: string };

export type GameSceneProps = {
  puzzle: Puzzle;
  onSubmit: (placements: Placement[]) => void | Promise<void>;
};
