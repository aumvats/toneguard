export type ToxicityAttribute =
  | 'TOXICITY'
  | 'SEVERE_TOXICITY'
  | 'INSULT'
  | 'PROFANITY'
  | 'THREAT'
  | 'IDENTITY_ATTACK';

export const TOXICITY_ATTRIBUTES: ToxicityAttribute[] = [
  'TOXICITY',
  'SEVERE_TOXICITY',
  'INSULT',
  'PROFANITY',
  'THREAT',
  'IDENTITY_ATTACK',
];

export type ToxicityScores = {
  TOXICITY: number;
  SEVERE_TOXICITY: number;
  INSULT: number;
  PROFANITY: number;
  THREAT: number;
  IDENTITY_ATTACK: number;
};

export type Severity = 'low' | 'medium' | 'high' | 'severe' | 'error';

export type AnalysisRow = {
  index: number;
  message: string;
  scores: ToxicityScores | null;
  error: string | null;
  severity: Severity;
};

export type AnalysisSession = {
  rows: AnalysisRow[];
  totalExpected: number;
  isStreaming: boolean;
  fatalError: string | null;
};

export type UserTier = 'free' | 'pro' | 'team';

export const TIER_LIMITS: Record<
  UserTier,
  { messagesPerAnalysis: number; analysesPerDay: number }
> = {
  free: { messagesPerAnalysis: 50, analysesPerDay: 3 },
  pro: { messagesPerAnalysis: 500, analysesPerDay: Infinity },
  team: { messagesPerAnalysis: 2000, analysesPerDay: Infinity },
};

export type SortField = 'index' | ToxicityAttribute | 'severity';
export type SortDirection = 'asc' | 'desc';

export type SavedReport = {
  id: string;
  created_at: string;
  message_count: number;
  flagged_count: number;
  health_score: number;
  source: 'paste' | 'csv';
};
