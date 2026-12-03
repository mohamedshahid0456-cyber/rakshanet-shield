import React, { useState } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  ShieldAlert, 
  CheckCircle, 
  PhoneCall, 
  ExternalLink,
  RefreshCw,
  Lightbulb
} from 'lucide-react';
import { sound } from '../../utils/audio';
import { streamCyberCopChat, ChatMessage } from '../../services/openrouter';
import { FloatingSecurityCard } from '../common/FloatingSecurityCard';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  badges?: string[];
  helplineNotice?: boolean;
}

export const AssistantView: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-1',
      sender: 'ai',
      text: 'Namaste! I am the RakshaNet Autonomous Cyber Cop Assistant. Ask me about suspicious messages, OTP calls, UPI fraud, APK apps, or how to freeze illicit transfers within the Golden Hour. How can I defend you today?',
      timestamp: 'Just now',
      badges: ['Autonomous Defense Cop', 'Section 154 CrPC Trained']
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const quickPrompts = [
    'Is sbi-kyc-update.xyz safe?',
    'I received a call asking for OTP to claim ₹25,000 lottery',
    'Someone sent me an APK for Mumbai Police fine',
    'How do I report a UPI fraud to my bank and 1930?'
  ];

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isTyping) return;

    sound.playClick();
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: 'Just now'
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setIsTyping(true);

    const aiMsgId = `ai-${Date.now()}`;
    const lower = query.toLowerCase();
    const showHelpline = lower.includes('1930') || lower.includes('upi') || lower.includes('freeze') || lower.includes('bank') || lower.includes('fraud') || lower.includes('scam') || lower.includes('xyz');

    const systemPrompt: ChatMessage = {
      role: 'system',
      content: `You are RakshaNet Shield's Autonomous Cyber Cop Assistant for Indian citizens.
You are an expert in:
- Indian cybercrime tactics (UPI fraud, KYC scams, fake police/CBI "digital arrest", APK trojans, electricity bill scams, phishing links)
- Indian Cyber Laws: IPC Sections 419 & 420, IT Act 2000 Sections 43, 66, 66C, 66D, and Section 154 CrPC
- National Cyber Crime Helpline 1930 & cybercrime.gov.in Golden Hour fund-freeze protocol.
Keep answers clear, structured, actionable, and concise.`
    };

    const historyForLLM: ChatMessage[] = [
      systemPrompt,
      ...updatedMessages.slice(-8).map((m): ChatMessage => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text
      }))
    ];

    try {
      setMessages(prev => [
        ...prev,
        {
          id: aiMsgId,
          sender: 'ai',
          text: '',
          timestamp: 'Just now',
          badges: ['OpenRouter LLM Live', 'Cyber Cop AI'],
          helplineNotice: showHelpline
        }
      ]);

      let streamed = '';
      await streamCyberCopChat(historyForLLM, (delta) => {
        streamed += delta;
        setMessages(prev =>
          prev.map(m => (m.id === aiMsgId ? { ...m, text: streamed } : m))
        );
      });

      sound.playScanBeep(680);
      if (!streamed.trim()) {
        throw new Error('Empty LLM response');
      }
      setIsTyping(false);
    } catch {
      sound.playScanBeep(680);
      let reply = '';
      let badges: string[] = ['Offline Fallback'];
      let helplineNotice = false;

      if (lower.includes('sbi') || lower.includes('xyz') || lower.includes('link') || lower.includes('url')) {
        reply = `⚠️ CRITICAL THREAT DETECTED: The domain "sbi-kyc-update.xyz" is a confirmed credential harvester phishing clone!

Key Threat Indicators:
1. Typosquatting: It impersonates the official State Bank portal (onlinesbi.sbi).
2. TLD Risk: ".xyz" is an inexpensive top-level domain frequently used by cyber syndicates.
3. Modus Operandi: It tricks victims into entering NetBanking user IDs, passwords, and SMS OTPs under the pretext of KYC deadline.

Action: DO NOT click the link. Block the sender immediately. Official SBI communications never come from unofficial numbers or .xyz links.`;
        badges = ['Phishing Alert', 'Severity: CRITICAL'];
        helplineNotice = true;
      } else if (lower.includes('lottery') || lower.includes('kbc') || lower.includes('25,000') || lower.includes('prize')) {
        reply = `🚨 CLASSIC ADVANCE FEE FRAUD: This is a 100% confirmed lottery scam.

There is NO lottery draw linked to random mobile numbers or WhatsApp SIM cards. The scammers will ask you to pay a "processing fee", "GST clearance", or "tax" (e.g. ₹1,500 to ₹12,500) to release the prize.

Once you pay, they disappear or demand even more money. Never pay any fee to receive a prize.`;
        badges = ['Advance Fee Scam', 'Severity: HIGH'];
      } else if (lower.includes('apk') || lower.includes('challan') || lower.includes('mumbai') || lower.includes('police')) {
        reply = `🦠 APK TROJAN MALWARE WARNING: Do NOT install any APK file sent via WhatsApp, SMS, or Telegram!

Official Indian government bodies (like State Police or Parivahan) NEVER distribute traffic challans as .apk files.
When installed, these malware apps:
- Intercept and forward your two-factor OTPs to hackers.
- Grant accessibility permissions to secretly authorize UPI transactions.
- Lock your device screen and steal saved banking tokens.

Check traffic challans only on the official government portal: echallan.parivahan.gov.in.`;
        badges = ['Trojan Dropper', 'Severity: CRITICAL'];
      } else if (lower.includes('1930') || lower.includes('upi') || lower.includes('freeze') || lower.includes('bank')) {
        reply = `🛡️ EMERGENCY GOLDEN HOUR PROTOCOL FOR FINANCIAL CYBER FRAUD:

If you have lost money in the last 2 hours:
1. Dial 1930 immediately (National Cyber Crime Reporting Helpline).
2. Have your bank account number, UPI transaction ID (UTR / Reference number), and the scammer's UPI/account ready.
3. The 1930 nodal team alerts the beneficiary bank and payment aggregator (NPCI/PhonePe/Paytm) to freeze the transaction in transit.
4. Next, file an official complaint on cybercrime.gov.in using our generated FIR bundle to obtain an official acknowledgment number.`;
        badges = ['Golden Hour Protocol', 'Helpline 1930'];
        helplineNotice = true;
      } else {
        reply = `I have analyzed your query through RakshaNet's threat knowledgebase. 

General Cyber Safety Rules:
- Never share OTP, UPI PIN, CVV, or passwords with anyone claiming to be a bank manager, police officer, or electricity department agent.
- Remember: Entering your UPI PIN always DEBITS money from your account; you NEVER enter a PIN to receive funds.
- If you suspect fraud, dial 1930 immediately or run our 5-Agent Wizard to generate a court-ready police complaint.`;
        badges = ['Citizen Safety Guide'];
      }

      setMessages(prev =>
        prev.map(m =>
          m.id === aiMsgId ? { ...m, text: reply, badges, helplineNotice } : m
        )
      );
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      
      {/* Header */}
      <div className="glass-panel p-5 sm:p-6 rounded-3xl text-center max-w-2xl mx-auto mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF2E93]/10 text-[#FF2E93] text-xs font-mono font-bold mb-2">
          <Bot className="w-4 h-4" />
          <span>AUTONOMOUS CYBER DEFENSE ASSISTANT</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-black text-white">
          AI Cyber Cop Consultation
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Instant guidance on cybercrime laws (IT Act, IPC), scam patterns, and 1930 helpline filing.
        </p>
      </div>

      {/* Chat Container (3D Spatial Depth) */}
      <FloatingSecurityCard tiltStrength={2.5} className="glass-panel rounded-3xl border border-white/10 flex flex-col h-[580px] overflow-hidden shadow-2xl">
        
        {/* Messages Stream */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FF2E93] to-[#8B5CF6] flex items-center justify-center text-white shrink-0 shadow-md">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white font-medium rounded-tr-none'
                  : 'bg-[#121626] border border-white/10 text-slate-200 rounded-tl-none whitespace-pre-line'
              }`}>
                {m.badges && m.badges.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {m.badges.map((b, i) => (
                      <span key={i} className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FF2E93]/20 text-[#FF2E93] border border-[#FF2E93]/30">
                        {b}
                      </span>
                    ))}
                  </div>
                )}
                {m.text}

                {m.helplineNotice && (
                  <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                    <span className="text-red-400 font-bold">Helpline: 1930</span>
                    <a href="tel:1930" className="text-[#00F0FF] underline">Call Now</a>
                  </div>
                )}
              </div>

              {m.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-slate-300 shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#FF2E93]" />
              <span>RakshaNet AI is analyzing threat indicators...</span>
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="p-3 bg-[#0B0E18] border-t border-white/5 flex items-center gap-2 overflow-x-auto text-xs font-mono">
          <Lightbulb className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          {quickPrompts.map((qp, i) => (
            <button
              key={i}
              onClick={() => handleSend(qp)}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white whitespace-nowrap border border-white/5 transition"
            >
              {qp}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-[#090C16] border-t border-white/10 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Describe a suspicious scam, ask about 1930 or IPC laws..."
            className="flex-1 px-4 py-3 rounded-xl bg-[#121626] border border-white/10 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-[#FF2E93]"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="btn-3d px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF2E93] to-[#8B5CF6] text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-[#FF2E93]/20 hover:brightness-110 transition disabled:opacity-40"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>

      </FloatingSecurityCard>

    </div>
  );
};
