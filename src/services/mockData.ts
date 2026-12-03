import { ScamCategory, Severity, CommunityReport, ThreatIntelItem, ScamAnalysis } from '../types';

export interface ThreatTickerItem {
  id: string;
  type: string;
  headline: string;
  location: string;
  timeAgo: string;
  severity: Severity;
}

export const THREAT_TICKER_ITEMS: ThreatTickerItem[] = [
  {
    id: 't-1',
    type: 'APK Malware',
    headline: 'Fake Mumbai Traffic Police "E-Challan" APK circulating via WhatsApp SMS',
    location: 'Mumbai, Maharashtra',
    timeAgo: '2m ago',
    severity: 'CRITICAL'
  },
  {
    id: 't-2',
    type: 'KYC Fraud',
    headline: 'Targeted SMS wave: "SBI YONO account suspended! Update Aadhaar at sbi-kyc-update.xyz"',
    location: 'Delhi NCR',
    timeAgo: '5m ago',
    severity: 'CRITICAL'
  },
  {
    id: 't-3',
    type: 'QR Scam',
    headline: 'Reverse-charge QR code scam on OLX furniture listings using Axis UPI sink',
    location: 'Bengaluru, Karnataka',
    timeAgo: '9m ago',
    severity: 'MEDIUM'
  },
  {
    id: 't-4',
    type: 'Electricity Bill',
    headline: 'Mass "Power will be cut at 9:30 PM tonight" SMS alert targeting senior citizens',
    location: 'Pune & Nagpur',
    timeAgo: '14m ago',
    severity: 'HIGH'
  },
  {
    id: 't-5',
    type: 'Job Scam',
    headline: 'Telegram "Review Google Maps Hotel & Earn ₹4500 daily" task trap taking registration fees',
    location: 'Hyderabad, Telangana',
    timeAgo: '21m ago',
    severity: 'HIGH'
  },
  {
    id: 't-6',
    type: 'Investment Fraud',
    headline: 'Fake SEBI-registered IPO allotment WhatsApp group siphoning crypto into offshore wallets',
    location: 'Ahmedabad, Gujarat',
    timeAgo: '27m ago',
    severity: 'HIGH'
  }
];

export interface PresetScamExample {
  id: string;
  name: string;
  category: ScamCategory;
  sender: string;
  text: string;
  evidenceHint?: string;
  realWorldContext: string;
}

export const PRESET_SCAM_EXAMPLES: PresetScamExample[] = [
  {
    id: 'sbi-kyc',
    name: 'SBI YONO KYC Block Threat',
    category: 'KYC Fraud',
    sender: 'VM-SBINB (+91 98214 77291)',
    text: 'Dear Customer, Your SBI YONO Netbanking Account will be blocked today within 24 hours due to pending KYC verification. Please click immediately on http://sbi-kyc-update.xyz/login to link your PAN and Aadhaar card or call cyber officer at +91 98214 77291. Do not ignore, last warning.',
    evidenceHint: 'sms_screenshot_sbi.png',
    realWorldContext: 'One of the most widespread smishing attacks in India, stealing netbanking passwords and OTPs.'
  },
  {
    id: 'job-telegram',
    name: 'Telegram Part-Time Like/Earn Task',
    category: 'Job Scam',
    sender: 'HR Ananya (+91 88921 44102)',
    text: 'Hello! I am HR from Google Marketing India. We have a part time work from home job for you. Just like 3 YouTube videos and earn daily ₹2,500 to ₹5,000 guaranteed returns. To activate your VIP employee merchant account send refundable processing fee ₹1,500 on UPI: taskmanager99@okhdfcbank immediately.',
    evidenceHint: 'whatsapp_chat_recruitment.jpg',
    realWorldContext: 'Task-based bait scam that pays ₹150 first, then traps victims into paying tens of thousands.'
  },
  {
    id: 'electricity-cut',
    name: 'Urgent Electricity Disconnection',
    category: 'Electricity Bill Scam',
    sender: 'BP-DISCOM (+91 79044 19283)',
    text: 'URGENT NOTICE: Dear consumer, your electricity power connection will be disconnected tonight at 9:30 PM from the power office because your previous month electricity bill was not updated. Please immediately contact our electricity officer Mr. Sharma at +91 79044 19283 or pay ₹10 update fee on discom-support@paytm to prevent power cutoff.',
    evidenceHint: 'sms_bill_notice.png',
    realWorldContext: 'Psychological panic attack convincing consumers their electricity will be disconnected in hours.'
  },
  {
    id: 'olx-qr',
    name: 'OLX Buyer "Scan QR to Receive"',
    category: 'QR Scam',
    sender: 'Army Officer Vikram Singh (+91 91238 65431)',
    text: 'Hello, I want to purchase your sofa listed on OLX right away. I am army officer posted at cantonment so my assistant will pick it up. I am sending you a payment QR code. Please scan this QR code on Google Pay or PhonePe to receive ₹18,000 in your bank account right now. Make sure to enter your UPI PIN to approve the receipt.',
    evidenceHint: 'gpay_qr_code.png',
    realWorldContext: 'Deceives seller into believing entering UPI PIN receives money; in reality, PIN authorizes debit.'
  },
  {
    id: 'police-challan-apk',
    name: 'Fake Police E-Challan APK',
    category: 'APK Malware',
    sender: 'Traffic Cell Notification',
    text: 'Your vehicle MH-02-CD-4912 has 2 pending court speed violations and arrest warrant. Download and install official Mumbai Police fine app http://mumbaipolice-echallan.site/fine_pay.apk to pay fine with 50% discount or your vehicle will be impounded under MV Act. Download and install app now.',
    evidenceHint: 'police_apk_file.apk',
    realWorldContext: 'Installs spyware APK that intercepts SMS OTPs, grants accessibility permissions, and drains bank accounts.'
  },
  {
    id: 'kbc-lottery',
    name: 'KBC 25 Lakh WhatsApp Lottery',
    category: 'Lottery Scam',
    sender: 'KBC Head Office (+91 96192 84729)',
    text: 'Congratulations! Dear customer your SIM card number has won ₹25,00,000 (Twenty Five Lakh Rupees) in KBC Kaun Banega Crorepati WhatsApp Lucky Draw 2026. To claim your prize money lottery file, deposit tax clearance fee of ₹12,500 via UPI to lotteryclearance@ybl immediately. Call KBC manager Rana Pratap.',
    evidenceHint: 'kbc_cheque_banner.jpg',
    realWorldContext: 'Classic lottery deception utilizing fake Amitabh Bachchan audio clips and forged cheques.'
  }
];

export const MOCK_COMMUNITY_REPORTS: CommunityReport[] = [
  {
    id: 'CR-8891',
    title: 'Fake SBI Yono APK targeting Delhi NCR senior citizens via SMS',
    scamType: 'APK Malware',
    severity: 'CRITICAL',
    description: 'Received SMS stating netbanking blocked. Link directed to a clone website downloading "sbi_secure.apk" which requested full SMS & accessibility permissions.',
    upvotes: 412,
    downvotes: 3,
    timestamp: '18 mins ago',
    location: 'Delhi NCR',
    verified: true,
    indicatorsCount: 4,
    reporter: 'Rohit K. (Cyber Volunteer)',
    indicators: ['sbi-kyc-update.xyz', '+91 98214 77291', 'sbi_secure.apk', 'sbihelp@okhdfcbank'],
    targetAsset: 'State Bank of India'
  },
  {
    id: 'CR-8890',
    title: 'OLX Buyer sending fake "Receive Money" QR Code for laptop sale',
    scamType: 'QR Scam',
    severity: 'MEDIUM',
    description: 'Buyer claimed to be Indian Army officer. Sent QR code saying "Scan to receive ₹35,000 advance". PhonePe warned that scanning would DEBIT ₹35,000.',
    upvotes: 289,
    downvotes: 1,
    timestamp: '42 mins ago',
    location: 'Bengaluru, KA',
    verified: true,
    indicatorsCount: 3,
    reporter: 'Pooja M. (Verified Citizen)',
    indicators: ['armypay.ind@okicici', '+91 91238 65431', 'olx-pay-secure.live'],
    targetAsset: 'Google Pay / PhonePe'
  },
  {
    id: 'CR-8889',
    title: 'WhatsApp group posing as "Motilal Oswal VIP Institutional Trading"',
    scamType: 'Investment Fraud',
    severity: 'HIGH',
    description: 'Admin promised 15% weekly returns on unlisted pre-IPO tech shares. Demanded transfers into mule current accounts in Surat.',
    upvotes: 567,
    downvotes: 5,
    timestamp: '2 hours ago',
    location: 'Mumbai, MH',
    verified: true,
    indicatorsCount: 5,
    reporter: 'Aakash S. (Financial Analyst)',
    indicators: ['vipwealth@ybl', '+91 77123 99812', 'motilal-vip.top', '0x71C...49A2'],
    targetAsset: 'Stock Broking / Mutual Funds'
  },
  {
    id: 'CR-8888',
    title: 'Electricity Power Cut SMS at 9:30 PM with spoofed officer number',
    scamType: 'Electricity Bill Scam',
    severity: 'HIGH',
    description: 'Automated SMS blast claiming power would be cut tonight due to unpaid bill. The number +91 79044 19283 requested ₹15 recharge via AnyDesk.',
    upvotes: 341,
    downvotes: 2,
    timestamp: '3 hours ago',
    location: 'Pune, MH',
    verified: true,
    indicatorsCount: 3,
    reporter: 'Sunil V.',
    indicators: ['+91 79044 19283', 'discom-support@paytm', 'powerbill-pay.click'],
    targetAsset: 'MSEDCL / State Discom'
  },
  {
    id: 'CR-8887',
    title: 'Telegram Part-time hotel review job demanding ₹2,000 activation fee',
    scamType: 'Job Scam',
    severity: 'HIGH',
    description: 'Paid ₹150 for first 3 YouTube likes. Then forced into VIP task group requiring ₹2,000 deposit to withdraw earlier earnings. Classic task scam.',
    upvotes: 620,
    downvotes: 4,
    timestamp: '5 hours ago',
    location: 'Hyderabad, TS',
    verified: true,
    indicatorsCount: 4,
    reporter: 'Kavita R.',
    indicators: ['taskmanager99@okhdfcbank', '+91 88921 44102', 'telegram.me/task99_bot'],
    targetAsset: 'Telegram / UPI'
  }
];

export const MOCK_THREAT_INTEL: ThreatIntelItem[] = [
  {
    id: 'TH-01',
    target: 'sbi-kyc-update.xyz',
    type: 'Domain',
    threatType: 'Phishing',
    reputation: 98,
    totalReports: 1420,
    firstSeen: '24 May 2026',
    lastActive: '5 mins ago',
    status: 'Blocked',
    threatLevel: 'CRITICAL',
    tags: ['Typosquatting', 'SBI Impersonation', 'Credential Harvester']
  },
  {
    id: 'TH-02',
    target: 'taskmanager99@okhdfcbank',
    type: 'UPI',
    threatType: 'Job Scam',
    reputation: 92,
    totalReports: 674,
    firstSeen: '21 May 2026',
    lastActive: '12 mins ago',
    status: 'Investigating',
    threatLevel: 'HIGH',
    tags: ['Telegram Fraud', 'Task Trap Sink', 'Mule VPA']
  },
  {
    id: 'TH-03',
    target: '+91 98214 77291',
    type: 'Phone',
    threatType: 'KYC Fraud',
    reputation: 95,
    totalReports: 890,
    firstSeen: '18 May 2026',
    lastActive: '2 mins ago',
    status: 'Blocked',
    threatLevel: 'CRITICAL',
    tags: ['Smishing Originator', 'Robocaller', 'Virtual SIM']
  },
  {
    id: 'TH-04',
    target: 'mumbaipolice-echallan.site',
    type: 'Domain',
    threatType: 'APK Malware',
    reputation: 99,
    totalReports: 1840,
    firstSeen: '26 May 2026',
    lastActive: '1 min ago',
    status: 'Blocked',
    threatLevel: 'CRITICAL',
    tags: ['Spyware Dropper', 'Govt Impersonation', 'Banking Trojan']
  },
  {
    id: 'TH-05',
    target: 'lotteryclearance@ybl',
    type: 'UPI',
    threatType: 'Lottery Scam',
    reputation: 88,
    totalReports: 312,
    firstSeen: '15 May 2026',
    lastActive: '1 hour ago',
    status: 'Blocked',
    threatLevel: 'HIGH',
    tags: ['KBC Lottery', 'Advance Fee Fraud', 'Yes Bank VPA']
  },
  {
    id: 'TH-06',
    target: '103.145.22.84',
    type: 'IP',
    threatType: 'Phishing',
    reputation: 96,
    totalReports: 2190,
    firstSeen: '10 May 2026',
    lastActive: 'Just now',
    status: 'Blocked',
    threatLevel: 'CRITICAL',
    tags: ['C2 Server', 'Phishing Host', 'Bulletproof Hosting']
  },
  {
    id: 'TH-07',
    target: 'discom-support@paytm',
    type: 'UPI',
    threatType: 'Electricity Bill Scam',
    reputation: 85,
    totalReports: 423,
    firstSeen: '22 May 2026',
    lastActive: '45 mins ago',
    status: 'Investigating',
    threatLevel: 'HIGH',
    tags: ['Bijli Bill Threat', 'Paytm VPA', 'Urgency Extortion']
  }
];

export const MOCK_SAVED_REPORTS: ScamAnalysis[] = [
  {
    id: 'RN-914285',
    timestamp: '2026-05-30T07:22:10.000Z',
    scamType: 'KYC Fraud',
    severity: 'CRITICAL',
    riskScore: 94,
    confidence: 0.96,
    explanation: 'High-severity KYC credential harvester spoofing State Bank of India. Employs psychological panic claiming 24-hour account suspension.',
    indicators: [
      {
        id: 'i-1',
        type: 'URL',
        value: 'http://sbi-kyc-update.xyz/login',
        risk: 'CRITICAL',
        confidence: 0.98,
        description: 'Typosquatted domain impersonating onlinesbi.sbi with malicious .xyz TLD',
        source: 'URLThreatAgent'
      },
      {
        id: 'i-2',
        type: 'PHONE',
        value: '+91 98214 77291',
        risk: 'HIGH',
        confidence: 0.91,
        description: 'Unregistered VoIP number used for outbound smishing campaigns',
        source: 'EntityExtractionAgent'
      }
    ],
    recommendations: [
      'Do not click the link or provide any Aadhaar or PAN details.',
      'Call 1930 Cyber Fraud Helpline immediately.',
      'Check account status only via the official SBI YONO app or bank branch.'
    ],
    aiReasoning: [
      'High-urgency keywords detected: "within 24 hours", "account blocked", "last warning".',
      'Typosquatting detected: sbi-kyc-update.xyz mimics onlinesbi.sbi.',
      'Direct harvesting of national identification credentials (PAN/Aadhaar).'
    ],
    extractedEntities: {
      upiIds: [],
      phoneNumbers: ['+91 98214 77291'],
      urls: ['http://sbi-kyc-update.xyz/login'],
      emails: [],
      bankAccounts: [],
      cryptoWallets: [],
      amounts: [],
      keywords: ['blocked', 'within 24 hours', 'urgent', 'kyc verification']
    },
    relatedPatterns: ['KYC Fraud', 'Phishing', 'Banking Fraud'],
    stepsExecution: [],
    rawInput: 'Dear Customer, Your SBI YONO Netbanking Account will be blocked today within 24 hours due to pending KYC verification. Please click immediately on http://sbi-kyc-update.xyz/login to link your PAN and Aadhaar card or call cyber officer at +91 98214 77291. Do not ignore, last warning.',
    evidenceName: 'sbi_warning_sms.png'
  }
];

export const STATE_HEATMAP_DATA = [
  { state: 'Maharashtra', reports: 3840, capitalLoss: '₹1.12 Cr', hotCategory: 'APK Malware', trend: '+14%' },
  { state: 'Delhi NCR', reports: 3410, capitalLoss: '₹98.4 L', hotCategory: 'KYC Fraud', trend: '+18%' },
  { state: 'Karnataka', reports: 2790, capitalLoss: '₹84.2 L', hotCategory: 'Job Scam', trend: '+9%' },
  { state: 'Telangana', reports: 2150, capitalLoss: '₹62.7 L', hotCategory: 'QR Scam', trend: '+12%' },
  { state: 'Uttar Pradesh', reports: 2010, capitalLoss: '₹55.1 L', hotCategory: 'Electricity Bill', trend: '+22%' },
  { state: 'Gujarat', reports: 1890, capitalLoss: '₹51.0 L', hotCategory: 'Investment Fraud', trend: '+8%' },
  { state: 'West Bengal', reports: 1420, capitalLoss: '₹39.5 L', hotCategory: 'Lottery Scam', trend: '+5%' },
  { state: 'Tamil Nadu', reports: 1280, capitalLoss: '₹34.8 L', hotCategory: 'Banking Fraud', trend: '+7%' }
];

export const ATTACK_CHANNELS_DATA = [
  { channel: 'WhatsApp Messages', percentage: 38, count: 6021, icon: 'MessageSquare' },
  { channel: 'SMS / Smishing', percentage: 29, count: 4595, icon: 'Smartphone' },
  { channel: 'Telegram Groups', percentage: 17, count: 2694, icon: 'Send' },
  { channel: 'Voice Calls (Robocalls)', percentage: 11, count: 1743, icon: 'PhoneCall' },
  { channel: 'Malicious Ads / Web', percentage: 5, count: 794, icon: 'Globe' }
];

export const CATEGORY_BREAKDOWN_DATA = [
  { name: 'Phishing & KYC', value: 32, count: 5071, color: '#FF2E93' },
  { name: 'Job & Task Scams', value: 24, count: 3803, color: '#C084FC' },
  { name: 'APK Trojans', value: 16, count: 2535, color: '#EF4444' },
  { name: 'Investment & Crypto', value: 14, count: 2218, color: '#00F0FF' },
  { name: 'QR & OLX Fraud', value: 9, count: 1426, color: '#F59E0B' },
  { name: 'Lottery & Others', value: 5, count: 794, color: '#10B981' }
];
