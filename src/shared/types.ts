export type Goal = {
  day: number;
  dateISO: string;
  title: string;
  flavor: string;
  tipBarPct: number;
};

export type CascadeStep = {
  step: number;
  /** Cumulative Joiners after this wave. */
  joined: number;
};

export type Resolution = {
  day: number;
  players: number;
  joined: number;
  tipped: boolean;
  steps: CascadeStep[];
  /** Eleven buckets for Thresholds from 0 through 100. */
  thresholdHistogram: number[];
};

export type MyOutcome = {
  threshold: number;
  joined: boolean;
  joinStep: number | null;
  delta: number;
};

export type UserStats = { streak: number; points: number; played: number };

export type InitResponse = {
  today: Goal;
  myThreshold: number | null;
  commitments: number;
  resetAtISO: string;
  yesterday: { goal: Goal; resolution: Resolution; mine: MyOutcome | null } | null;
  username: string | null;
  stats: UserStats;
};

export type CommitRequest = {
  day: number;
  /** A whole percentage from 0 through 100. */
  threshold: number;
};

export type CommitResponse = { commitments: number };
export type ShareRequest = { day: number };
export type ShareResponse = { commentId: string };

export type CascadeSceneProps = {
  resolution: Resolution;
  mine: MyOutcome | null;
  onDone?: () => void;
};
