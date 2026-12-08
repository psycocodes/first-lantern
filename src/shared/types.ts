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
  townsfolk: number;
  tipBarPct: number;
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
  pivotal: boolean;
  delta: number;
};

export type Mood = 'cautious' | 'bold' | 'split';

export type UserStats = { streak: number; points: number; played: number };

export type InitResponse = {
  today: Goal;
  townsfolk?: number;
  currentForecast?: Pick<CommitResponse, "forecast" | "mine">;
  myThreshold: number | null;
  commitments: number;
  mood: Mood;
  resetAtISO: string;
  yesterday: { goal: Goal; resolution: Resolution; mine: MyOutcome | null } | null;
  username: string | null;
  stats: UserStats;
};

export type CommitRequest = {
  day: number;
  /** A percentage from 0 through 100, in steps of ten. */
  threshold: number;
};

export type CommitResponse = {
  commitments: number;
  stats: UserStats;
  forecast: Resolution;
  mine: MyOutcome;
};
export type ShareRequest = { day: number };
export type ShareResponse = { commentId: string };

export type CascadeSceneProps = {
  resolution: Resolution;
  mine: MyOutcome | null;
  onDone?: () => void;
};
