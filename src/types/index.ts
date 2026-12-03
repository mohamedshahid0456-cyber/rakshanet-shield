export type ScamCategory =
  | 'Phishing'
  | 'Investment Fraud'
  | 'Job Scam'
  | 'Romance Scam'
  | 'QR Scam'
  | 'APK Malware'
  | 'Banking Fraud'
  | 'KYC Fraud'
  | 'Lottery Scam'
  | 'Crypto Scam'
  | 'Electricity Bill Scam';

export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface ThreatIndicator {
  id: string;
  type: 'UPI' | 'URL' | 'PHONE' | 'EMAIL' | 'WALLET' | 'BANK_ACC';
  value: string;
  risk: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  confidence: number;
  description: string;
  source: string;
}

export interface AgentStepResult {
  id: string;
  agentName: string;
  role: string;
  weight: string;
  status: 'pending' | 'running' | 'completed' | 'flagged';
  summary: string;
  details: string[];
  scoreContribution: number;
  durationMs: number;
}

export interface ExtractedEntities {
  upiIds: string[];
  phoneNumbers: string[];
  urls: string[];
  emails: string[];
  bankAccounts: string[];
  cryptoWallets: string[];
  amounts: string[];
  keywords: string[];
}

export interface VirusTotalVendorFlag {
  engine: string;
  result: string;
  category: string;
}

export interface VirusTotalReport {
  mode: 'live' | 'simulated';
  target: string;
  type: 'url' | 'domain' | 'ip' | 'file_hash';
  malicious: number;
  suspicious: number;
  harmless: number;
  undetected: number;
  totalEngines: number;
  reputation?: number;
  flaggedVendors: VirusTotalVendorFlag[];
  permalink?: string;
  pending?: boolean;
  notFoundInVT?: boolean;
  error?: string;
}

export interface ScamAnalysis {
  id: string;
  timestamp: string;
  scamType: ScamCategory;
  severity: Severity;
  riskScore: number;
  confidence: number;
  explanation: string;
  indicators: ThreatIndicator[];
  recommendations: string[];
  aiReasoning: string[];
  extractedEntities: ExtractedEntities;
  relatedPatterns: string[];
  stepsExecution: AgentStepResult[];
  rawInput: string;
  evidenceName?: string;
  evidenceHash?: string;
  virusTotal?: VirusTotalReport;
}

export interface CommunityReport {
  id: string;
  title: string;
  scamType: ScamCategory;
  severity: Severity;
  description: string;
  upvotes: number;
  downvotes: number;
  userVoted?: 'up' | 'down';
  timestamp: string;
  location: string;
  verified: boolean;
  indicatorsCount: number;
  reporter: string;
  indicators: string[];
  targetAsset: string;
}

export interface ThreatIntelItem {
  id: string;
  target: string;
  type: 'UPI' | 'Domain' | 'IP' | 'APK' | 'Phone';
  threatType: ScamCategory;
  reputation: number; // 0-100 (higher = worse/malicious)
  totalReports: number;
  firstSeen: string;
  lastActive: string;
  status: 'Active' | 'Blocked' | 'Investigating';
  threatLevel: Severity;
  tags: string[];
}

export interface FIRDetails {
  firNumber: string;
  complainantName: string;
  incidentDate: string;
  lossAmount: string;
  accusedEntities: string[];
  policeJurisdiction: string;
  legalActs: string[];
  fullSummary: string;
  evidenceCount: number;
  generatedAt: string;
  evidenceHashes: string[];
}

export interface UserPreferences {
  soundEnabled: boolean;
  theme: 'neon-pink' | 'cyber-cyan' | 'matrix-green' | 'electric-purple';
  autoScanUrls: boolean;
  notifications: boolean;
  offlineFallback: boolean;
  emergencyContact: string;
}
