import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import {
  Activity,
  BarChart2,
  BookOpen,
  Check,
  CreditCard,
  Flame,
  FolderKanban,
  HelpCircle,
  LayoutGrid,
  Plus,
  SlidersHorizontal,
  SquarePlay,
  Users,
} from 'lucide-react';
import type {
  BusinessProfile,
  CampaignPlan,
  ChatMessage,
  CurrencyCode,
  GuideLanguage,
  MetaObjectiveId,
  SavedCampaignRecord,
  StageId,
} from './types/campaign';
import type {
  ConversationRecord,
  CreativeAuditInput,
  LeadIntelligenceFilters,
  UnitEconomicsInput,
} from './types/leadIntelligence';
import type {
  AdsReportRowInput,
  AiReportReview,
  MetaSuiteTab,
  SavedReachPlan,
} from './types/metaSuite';
import { BUSINESS_PRESETS, UI_COPY, tr } from './data/presets';
import { DEFAULT_GUIDE_LANGUAGE } from './data/languages';
import { DEFAULT_STRATEGY_SELECTION } from './data/marketingStrategies';
import {
  buildLeadIntelligenceSnapshot,
  computeFunnelAndProfitability,
  evaluateAdCreativeQuality,
  filterConversations,
} from './engine/leadIntelligenceEngine';
import {
  analyzeAdsReportRows,
  buildAdsReportSnapshotForChat,
} from './engine/adsReportingEngine';
import { BusinessIntakeForm } from './components/BusinessIntakeForm';
import { MetaAdsDashboardView } from './components/MetaAdsDashboardView';
import { ObjectiveModalView } from './components/ObjectiveModalView';
import { CampaignTreeShell } from './components/CampaignTreeShell';
import { CampaignLevelView } from './components/CampaignLevelView';
import { AdSetLevelView } from './components/AdSetLevelView';
import { AdLevelView } from './components/AdLevelView';
import { PublishPlaybookView } from './components/PublishPlaybookView';
import { AgentCopilotSidebar } from './components/AgentCopilotSidebar';
import { FloatingVoiceGuide } from './components/FloatingVoiceGuide';
import { LeadIntelligenceDashboard } from './components/lead-intelligence/LeadIntelligenceDashboard';
import { MetaSuiteWorkspace } from './components/meta-suite/MetaSuiteWorkspace';
import { LanguageSelector } from './components/LanguageSelector';
import { safeParseJsonResponse } from './utils/safeFetchJson';
import { getI18nRevision, subscribeI18n } from './utils/i18nRuntime';

const STORAGE_KEY = 'adpilot_saved_campaigns_v1';
const LAST_ACTIVE_KEY = 'adpilot_last_active_campaign_id_v1';
const INTEL_CONV_KEY = 'adpilot_lead_intel_conversations_v1';
const INTEL_ECON_KEY = 'adpilot_lead_intel_economics_v1';
const INTEL_CREATIVE_KEY = 'adpilot_lead_intel_creative_v1';
const SUITE_REPORT_ROWS_KEY = 'adpilot_meta_suite_report_rows_v1';
const SUITE_CHECKLISTS_KEY = 'adpilot_meta_suite_checklists_v1';
const SUITE_REACH_PLANS_KEY = 'adpilot_meta_suite_reach_plans_v1';

const DEFAULT_PROFILE: BusinessProfile = {
  ...BUSINESS_PRESETS[0].profile,
  companyName: '',
  facebookPageName: '',
  productOrService: '',
  keyOffer: '',
  targetAudience: '',
  targetLocation: '',
  websiteOrPhone: '',
  strategySelection: DEFAULT_STRATEGY_SELECTION,
};

const EMPTY_ECONOMICS: UnitEconomicsInput = {
  currency: 'INR',
  productName: '',
  productSellingPrice: 0,
  productCost: 0,
  shippingCost: 0,
  packagingCost: 0,
  paymentGatewayFee: 0,
  otherVariableCosts: 0,
  advertisingSpend: 0,
  totalMessagesManual: null,
  priceInquiriesManual: null,
  productDetailInquiriesManual: null,
  qualifiedLeadsManual: null,
  confirmedOrdersManual: null,
  attributedRevenueManual: null,
};

const EMPTY_CREATIVE_INPUT: CreativeAuditInput = {
  productName: '',
  actualPrice: 0,
  currency: 'INR',
  adName: '',
  primaryText: '',
  headline: '',
  description: '',
  callToAction: 'Send Message',
  deliveryInfo: '',
  targetAudience: '',
};

const DEFAULT_FILTERS: LeadIntelligenceFilters = {
  dateFrom: '',
  dateTo: '',
  campaign: '',
  adSet: '',
  ad: '',
  product: '',
};

const TOTAL_CORE_COPY_FIELDS = 12;

function readInitialSavedCampaigns(): SavedCampaignRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedCampaignRecord[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  // Re-render cleanly whenever a background translation batch arrives for non-BN/HI/EN languages
  useSyncExternalStore(subscribeI18n, getI18nRevision);

  const [guideLanguage, setGuideLanguage] = useState<GuideLanguage>(DEFAULT_GUIDE_LANGUAGE);
  const [activeWorkspace, setActiveWorkspace] = useState<'campaign' | 'suite' | 'intelligence'>('campaign');
  const [suiteTab, setSuiteTab] = useState<MetaSuiteTab>('reporting');

  useEffect(() => {
    document.documentElement.lang = guideLanguage;
  }, [guideLanguage]);

  const [savedCampaigns, setSavedCampaigns] = useState<SavedCampaignRecord[]>(readInitialSavedCampaigns);

  const initialActiveRecord = useMemo(() => {
    try {
      const lastId = localStorage.getItem(LAST_ACTIVE_KEY);
      if (lastId) {
        const matched = savedCampaigns.find((r) => r.id === lastId);
        if (matched) return matched;
      }
    } catch {
      // ignore
    }
    return savedCampaigns[0] ?? null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [stage, setStage] = useState<StageId>('intake');
  const [activeRecordId, setActiveRecordId] = useState<string | null>(initialActiveRecord?.id ?? null);
  const [business, setBusiness] = useState<BusinessProfile>(
    initialActiveRecord?.business ?? DEFAULT_PROFILE
  );
  const [plan, setPlan] = useState<CampaignPlan | null>(initialActiveRecord?.plan ?? null);
  const [copiedFieldIds, setCopiedFieldIds] = useState<string[]>(
    initialActiveRecord?.copiedFieldIds ?? []
  );
  const [checkedPublishItems, setCheckedPublishItems] = useState<number[]>(
    initialActiveRecord?.checkedPublishItems ?? []
  );
  const [customCreativeImage, setCustomCreativeImage] = useState<string | undefined>(
    initialActiveRecord?.customCreativeImage
  );

  // Independent Lead Quality & Sales Intelligence state (starts strictly empty — ZERO fake analytics)
  const [intelConversations, setIntelConversations] = useState<ConversationRecord[]>(() => {
    try {
      const raw = localStorage.getItem(INTEL_CONV_KEY);
      return raw ? (JSON.parse(raw) as ConversationRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [intelEconomics, setIntelEconomics] = useState<UnitEconomicsInput>(() => {
    try {
      const raw = localStorage.getItem(INTEL_ECON_KEY);
      return raw ? { ...EMPTY_ECONOMICS, ...(JSON.parse(raw) as Partial<UnitEconomicsInput>) } : EMPTY_ECONOMICS;
    } catch {
      return EMPTY_ECONOMICS;
    }
  });

  const [intelCreativeInput, setIntelCreativeInput] = useState<CreativeAuditInput>(() => {
    try {
      const raw = localStorage.getItem(INTEL_CREATIVE_KEY);
      return raw
        ? { ...EMPTY_CREATIVE_INPUT, ...(JSON.parse(raw) as Partial<CreativeAuditInput>) }
        : EMPTY_CREATIVE_INPUT;
    } catch {
      return EMPTY_CREATIVE_INPUT;
    }
  });

  const [intelCreativeAiOverlay, setIntelCreativeAiOverlay] = useState<{
    aiSummary?: string;
    priceMismatchExplanation?: string;
    recommendations?: string[];
  } | null>(null);

  const [intelFilters, setIntelFilters] = useState<LeadIntelligenceFilters>(DEFAULT_FILTERS);
  const [coachTabOverride, setCoachTabOverride] = useState<'guide' | 'chat' | undefined>(undefined);
  const [coachTabSignal, setCoachTabSignal] = useState(0);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [mobileCoachOpen, setMobileCoachOpen] = useState(false);

  // Meta Suite State (Ads Reporting, Custom Audiences, Advertising Settings, Billing & Payments)
  const [reportRows, setReportRows] = useState<AdsReportRowInput[]>(() => {
    try {
      const raw = localStorage.getItem(SUITE_REPORT_ROWS_KEY);
      return raw ? (JSON.parse(raw) as AdsReportRowInput[]) : [];
    } catch {
      return [];
    }
  });
  const [reportCurrency, setReportCurrency] = useState<CurrencyCode>(
    initialActiveRecord?.business.currency ?? 'INR'
  );
  const [targetCpl, setTargetCpl] = useState<string>('');
  const [aiReportReview, setAiReportReview] = useState<AiReportReview | null>(null);

  const [reachPlans, setReachPlans] = useState<SavedReachPlan[]>(() => {
    try {
      const raw = localStorage.getItem(SUITE_REACH_PLANS_KEY);
      return raw ? (JSON.parse(raw) as SavedReachPlan[]) : [];
    } catch {
      return [];
    }
  });

  const [suiteChecklists, setSuiteChecklists] = useState<{
    audiences: string[];
    reachPlanner: string[];
    settings: string[];
    billing: string[];
  }>(() => {
    try {
      const raw = localStorage.getItem(SUITE_CHECKLISTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<{
          audiences: string[];
          reachPlanner: string[];
          settings: string[];
          billing: string[];
        }>;
        return {
          audiences: Array.isArray(parsed.audiences) ? parsed.audiences : [],
          reachPlanner: Array.isArray(parsed.reachPlanner) ? parsed.reachPlanner : [],
          settings: Array.isArray(parsed.settings) ? parsed.settings : [],
          billing: Array.isArray(parsed.billing) ? parsed.billing : [],
        };
      }
    } catch {
      // ignore
    }
    return { audiences: [], reachPlanner: [], settings: [], billing: [] };
  });

  const t = UI_COPY[guideLanguage];

  const adsReportSummary = useMemo(() => {
    const parsedTarget = targetCpl.trim() !== '' ? Number(targetCpl) : null;
    return analyzeAdsReportRows(
      reportRows,
      reportCurrency,
      parsedTarget !== null && Number.isFinite(parsedTarget) && parsedTarget > 0 ? parsedTarget : null
    );
  }, [reportRows, reportCurrency, targetCpl]);

  const adsReportSnapshot = useMemo(
    () => buildAdsReportSnapshotForChat(adsReportSummary),
    [adsReportSummary]
  );

  const leadIntelligenceSnapshot = useMemo(() => {
    const filtered = filterConversations(intelConversations, intelFilters);
    const metrics = computeFunnelAndProfitability(filtered, intelEconomics);
    const baseCreative = evaluateAdCreativeQuality(intelCreativeInput, metrics, filtered);
    const mergedCreative = intelCreativeAiOverlay
      ? {
          ...baseCreative,
          aiSummary: intelCreativeAiOverlay.aiSummary ?? baseCreative.aiSummary,
          priceMismatchExplanation:
            intelCreativeAiOverlay.priceMismatchExplanation ?? baseCreative.priceMismatchExplanation,
          recommendations:
            intelCreativeAiOverlay.recommendations && intelCreativeAiOverlay.recommendations.length > 0
              ? intelCreativeAiOverlay.recommendations
              : baseCreative.recommendations,
        }
      : baseCreative;

    return buildLeadIntelligenceSnapshot(
      intelConversations,
      intelEconomics,
      intelFilters,
      mergedCreative
    );
  }, [intelConversations, intelEconomics, intelCreativeInput, intelCreativeAiOverlay, intelFilters]);

  // Persist saved campaigns to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedCampaigns));
    } catch {
      // Ignore quota errors on large custom images
    }
  }, [savedCampaigns]);

  useEffect(() => {
    try {
      if (activeRecordId) localStorage.setItem(LAST_ACTIVE_KEY, activeRecordId);
      else localStorage.removeItem(LAST_ACTIVE_KEY);
    } catch {
      // ignore
    }
  }, [activeRecordId]);

  useEffect(() => {
    try {
      localStorage.setItem(INTEL_CONV_KEY, JSON.stringify(intelConversations));
    } catch {
      // ignore
    }
  }, [intelConversations]);

  useEffect(() => {
    try {
      localStorage.setItem(INTEL_ECON_KEY, JSON.stringify(intelEconomics));
    } catch {
      // ignore
    }
  }, [intelEconomics]);

  useEffect(() => {
    try {
      localStorage.setItem(INTEL_CREATIVE_KEY, JSON.stringify(intelCreativeInput));
    } catch {
      // ignore
    }
  }, [intelCreativeInput]);

  useEffect(() => {
    try {
      localStorage.setItem(SUITE_REPORT_ROWS_KEY, JSON.stringify(reportRows));
    } catch {
      // ignore
    }
  }, [reportRows]);

  useEffect(() => {
    try {
      localStorage.setItem(SUITE_CHECKLISTS_KEY, JSON.stringify(suiteChecklists));
    } catch {
      // ignore
    }
  }, [suiteChecklists]);

  useEffect(() => {
    try {
      localStorage.setItem(SUITE_REACH_PLANS_KEY, JSON.stringify(reachPlans));
    } catch {
      // ignore
    }
  }, [reachPlans]);

  const toggleSuiteChecklistItem = (
    group: 'audiences' | 'reachPlanner' | 'settings' | 'billing',
    id: string
  ) => {
    setSuiteChecklists((prev) => {
      const list = prev[group];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...prev, [group]: next };
    });
  };

  const openMetaSuite = (tab: MetaSuiteTab) => {
    setActiveWorkspace('suite');
    setSuiteTab(tab);
  };

  // Sync active record edits back into savedCampaigns
  const persistActiveRecord = (
    nextPlan: CampaignPlan,
    nextCopied: string[],
    nextChecked: number[],
    nextImage?: string
  ) => {
    if (!activeRecordId) return;
    setSavedCampaigns((prev) =>
      prev.map((rec) =>
        rec.id === activeRecordId
          ? {
              ...rec,
              updatedAt: new Date().toISOString(),
              plan: nextPlan,
              copiedFieldIds: nextCopied,
              checkedPublishItems: nextChecked,
              customCreativeImage: nextImage,
            }
          : rec
      )
    );
  };

  const handleGeneratePlan = async (profile: BusinessProfile) => {
    setIsGenerating(true);
    setGenerateError(null);
    try {
      const response = await fetch('/api/agent/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const parsed = await safeParseJsonResponse<{ plan?: CampaignPlan }>(
        response,
        'Could not generate campaign plan. Please try again.'
      );
      if (!parsed.ok || !parsed.data?.plan) {
        throw new Error(parsed.error || 'Could not generate campaign plan. Please try again.');
      }

      const generatedPlan = parsed.data.plan;
      const newId = `cmp_${Date.now()}`;
      const newRecord: SavedCampaignRecord = {
        id: newId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        business: profile,
        plan: generatedPlan,
        copiedFieldIds: [],
        checkedPublishItems: [],
      };

      setBusiness(profile);
      setPlan(generatedPlan);
      setActiveRecordId(newId);
      setCopiedFieldIds([]);
      setCheckedPublishItems([]);
      setCustomCreativeImage(undefined);
      setChatMessages([]);
      setSavedCampaigns((prev) => [newRecord, ...prev.slice(0, 9)]);
      setActiveWorkspace('campaign');
      setStage('dashboard');
    } catch (err) {
      setGenerateError(err instanceof Error ? err.message : 'Unexpected error occurred.');
    } finally {
      setIsGenerating(false);
    }
  };

  const loadRecordAtStage = (record: SavedCampaignRecord, targetStage: StageId) => {
    setActiveRecordId(record.id);
    setBusiness(record.business);
    setPlan(record.plan);
    setGuideLanguage(record.business.guideLanguage || 'bn');
    setCopiedFieldIds(record.copiedFieldIds || []);
    setCheckedPublishItems(record.checkedPublishItems || []);
    setCustomCreativeImage(record.customCreativeImage);
    setChatMessages([]);
    setActiveWorkspace('campaign');
    setStage(targetStage);
  };

  const handleLoadSaved = (record: SavedCampaignRecord) => {
    loadRecordAtStage(record, 'dashboard');
  };

  const handleOpenSavedPublish = (record?: SavedCampaignRecord) => {
    if (record) {
      loadRecordAtStage(record, 'publish');
      return;
    }
    if (plan) {
      setActiveWorkspace('campaign');
      setStage('publish');
      return;
    }
    if (savedCampaigns.length > 0) {
      loadRecordAtStage(savedCampaigns[0], 'publish');
    }
  };

  const handleJumpCampaignStage = (targetStage: StageId) => {
    setActiveWorkspace('campaign');
    if (targetStage === 'intake') {
      setStage('intake');
      return;
    }
    if (plan) {
      setStage(targetStage);
      return;
    }
    if (savedCampaigns.length > 0) {
      loadRecordAtStage(savedCampaigns[0], targetStage);
    }
  };

  const handleDeleteSaved = (id: string) => {
    setSavedCampaigns((prev) => {
      const remaining = prev.filter((r) => r.id !== id);
      if (activeRecordId === id) {
        const nextRec = remaining[0] ?? null;
        setActiveRecordId(nextRec?.id ?? null);
        if (!nextRec) {
          setPlan(null);
          setStage('intake');
        }
      }
      return remaining;
    });
  };

  const handleMarkCopied = (fieldId: string) => {
    if (!plan || copiedFieldIds.includes(fieldId)) return;
    const next = [...copiedFieldIds, fieldId];
    setCopiedFieldIds(next);
    persistActiveRecord(plan, next, checkedPublishItems, customCreativeImage);
  };

  const handleTogglePublishCheck = (idx: number) => {
    if (!plan) return;
    const next = checkedPublishItems.includes(idx)
      ? checkedPublishItems.filter((i) => i !== idx)
      : [...checkedPublishItems, idx];
    setCheckedPublishItems(next);
    persistActiveRecord(plan, copiedFieldIds, next, customCreativeImage);
  };

  const handleUpdatePlan = (updater: (prev: CampaignPlan) => CampaignPlan) => {
    if (!plan) return;
    const next = updater(plan);
    setPlan(next);
    persistActiveRecord(next, copiedFieldIds, checkedPublishItems, customCreativeImage);
  };

  const handleUploadCreativeImage = (dataUrl: string | undefined) => {
    setCustomCreativeImage(dataUrl);
    if (plan) {
      persistActiveRecord(plan, copiedFieldIds, checkedPublishItems, dataUrl);
    }
  };

  const handleChooseObjective = (chosen: MetaObjectiveId) => {
    handleUpdatePlan((prev) => ({
      ...prev,
      objectiveStep: {
        ...prev.objectiveStep,
        recommendedObjective: chosen,
      },
    }));
    setStage('campaign');
  };

  const handleRefineStep = async (step: 'campaign' | 'adset' | 'ad', instruction: string) => {
    if (!plan) return;
    setIsRefining(true);
    setRefineError(null);
    try {
      const response = await fetch('/api/agent/refine-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business: { ...business, guideLanguage },
          currentPlan: plan,
          step,
          instruction,
        }),
      });
      const parsed = await safeParseJsonResponse<{ updatedSection?: unknown }>(
        response,
        'Could not refine this step.'
      );
      if (!parsed.ok || !parsed.data?.updatedSection) {
        throw new Error(parsed.error || 'Could not refine this step.');
      }

      const updatedSection = parsed.data.updatedSection;
      handleUpdatePlan((prev) => {
        if (step === 'campaign')
          return { ...prev, campaignStep: updatedSection as CampaignPlan['campaignStep'] };
        if (step === 'adset')
          return { ...prev, adSetStep: updatedSection as CampaignPlan['adSetStep'] };
        return { ...prev, adStep: updatedSection as CampaignPlan['adStep'] };
      });
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : 'Refinement failed.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleSendChat = async (userMessage: string) => {
    const userEntry: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: userMessage,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...chatMessages, userEntry];
    setChatMessages(nextHistory);
    setIsChatLoading(true);
    setChatError(null);

    try {
      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business: { ...business, guideLanguage },
          currentPlan: plan,
          currentStage:
            activeWorkspace === 'intelligence'
              ? 'lead_intelligence'
              : activeWorkspace === 'suite'
                ? `meta_suite_${suiteTab}`
                : stage,
          history: chatMessages.map((m) => ({ role: m.role, text: m.text })),
          userMessage,
          leadIntelligenceSnapshot,
          adsReportSnapshot,
        }),
      });
      const parsed = await safeParseJsonResponse<{ reply?: string }>(
        response,
        'Coach could not respond right now.'
      );
      if (!parsed.ok || !parsed.data?.reply) {
        throw new Error(parsed.error || 'Coach could not respond right now.');
      }
      const assistantEntry: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: parsed.data.reply,
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, assistantEntry]);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Chat error occurred.');
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleAskAiManagerFromIntelligence = (prompt: string) => {
    setCoachTabOverride('chat');
    setCoachTabSignal((s) => s + 1);
    setMobileCoachOpen(true);
    void handleSendChat(prompt);
  };

  const hasAnyCampaign = Boolean(plan) || savedCampaigns.length > 0;

  const stepperStages: Array<{ id: StageId; label: string }> = [
    { id: 'intake', label: t.stepIntake },
    { id: 'dashboard', label: t.stepDashboard },
    { id: 'objective', label: t.stepObjective },
    { id: 'campaign', label: t.stepCampaign },
    { id: 'adset', label: t.stepAdSet },
    { id: 'ad', label: t.stepAd },
    { id: 'publish', label: t.stepPublish },
  ];

  const currentStageIndex = stepperStages.findIndex((s) => s.id === stage);

  return (
    <div className="studio-backdrop flex h-screen flex-col overflow-hidden text-[#F1F5F9]">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-8 border-b border-[#818CF8]/20 bg-[#0B092A]/90 px-5 backdrop-blur-md">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setActiveWorkspace('campaign');
            setStage(plan ? 'dashboard' : 'intake');
          }}
          className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          AdPilot
        </button>

        {/* Zone 2: Clean single-line nav links (5 concise destinations — all Meta tools accessible) */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-[#94A3B8] md:flex">
          <button
            type="button"
            onClick={() => handleJumpCampaignStage('intake')}
            className={`transition-colors hover:text-white whitespace-nowrap shrink-0 ${
              activeWorkspace === 'campaign' && stage === 'intake' ? 'font-semibold text-[#A5B4FC]' : ''
            }`}
          >
            {tr(guideLanguage, 'ব্যবসার তথ্য', 'बिज़नेस जानकारी', 'Business Brief')}
          </button>
          <button
            type="button"
            onClick={() => (hasAnyCampaign ? handleJumpCampaignStage('dashboard') : handleJumpCampaignStage('intake'))}
            className={`transition-colors hover:text-white whitespace-nowrap shrink-0 ${
              activeWorkspace === 'campaign' && stage !== 'intake'
                ? 'font-semibold text-[#A5B4FC]'
                : ''
            }`}
          >
            {tr(guideLanguage, 'ক্যাম্পেইন', 'कैंपेन', 'Campaigns')}
          </button>
          <button
            type="button"
            onClick={() => openMetaSuite('reporting')}
            className={`inline-flex items-center gap-1.5 transition-colors hover:text-white whitespace-nowrap shrink-0 ${
              activeWorkspace === 'suite' && suiteTab === 'reporting'
                ? 'font-semibold text-[#A5B4FC]'
                : ''
            }`}
          >
            <BarChart2 className="h-3.5 w-3.5" />
            <span>{tr(guideLanguage, 'অ্যাডস রিপোর্টিং', 'ऐड्स रिपोर्टिंग', 'Ads Reporting')}</span>
          </button>
          <button
            type="button"
            onClick={() => openMetaSuite(suiteTab === 'reporting' ? 'audiences' : suiteTab)}
            className={`inline-flex items-center gap-1.5 transition-colors hover:text-white whitespace-nowrap shrink-0 ${
              activeWorkspace === 'suite' && suiteTab !== 'reporting'
                ? 'font-semibold text-[#A5B4FC]'
                : ''
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{tr(guideLanguage, 'অডিয়েন্স ও সেটিংস', 'ऑडियंस व सेटिंग्स', 'Meta Tools')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveWorkspace('intelligence')}
            className={`inline-flex items-center gap-1.5 transition-colors hover:text-white whitespace-nowrap shrink-0 ${
              activeWorkspace === 'intelligence' ? 'font-semibold text-[#34D399]' : ''
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>
              {tr(guideLanguage, 'লিড ইন্টেলিজেন্স', 'लीड इंटेलिजेंस', 'Lead Intelligence')}
            </span>
          </button>
        </nav>

        {/* Zone 3: Language Selector (English default) + Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <LanguageSelector
            value={guideLanguage}
            onChange={(lang) => {
              setGuideLanguage(lang);
              setBusiness((prev) => ({ ...prev, guideLanguage: lang }));
            }}
            compact
            ariaLabel="App language"
          />
          {(activeWorkspace === 'intelligence' ||
            activeWorkspace === 'suite' ||
            (plan && stage !== 'intake')) && (
            <button
              type="button"
              onClick={() => setMobileCoachOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#818CF8]/40 bg-[#6366F1]/20 px-3 py-1.5 text-xs font-semibold text-[#C7D2FE] lg:hidden whitespace-nowrap shrink-0"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>{tr(guideLanguage, 'গাইড', 'गाइड', 'Coach')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setActiveWorkspace('campaign');
              setStage('intake');
            }}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#6366F1] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4F46E5] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.newBusinessBtn}</span>
          </button>
        </div>
      </header>

      {/* Mobile Compact Workspace Switcher Bar */}
      <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[#818CF8]/18 bg-[#0E0B30]/95 px-3 py-1.5 md:hidden">
        <button
          type="button"
          onClick={() => handleJumpCampaignStage('intake')}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
            activeWorkspace === 'campaign' && stage === 'intake'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#CBD5E1]'
          }`}
        >
          {tr(guideLanguage, 'তথ্য', 'बिज़नेस', 'Brief')}
        </button>
        {hasAnyCampaign && (
          <button
            type="button"
            onClick={() => handleJumpCampaignStage('dashboard')}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
              activeWorkspace === 'campaign' && stage !== 'intake'
                ? 'bg-[#6366F1] text-white'
                : 'text-[#CBD5E1]'
            }`}
          >
            Campaigns
          </button>
        )}
        <button
          type="button"
          onClick={() => openMetaSuite('reporting')}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
            activeWorkspace === 'suite' && suiteTab === 'reporting'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#CBD5E1]'
          }`}
        >
          {tr(guideLanguage, 'রিপোর্টিং', 'रिपोर्टिंग', 'Reporting')}
        </button>
        <button
          type="button"
          onClick={() => openMetaSuite('audiences')}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
            activeWorkspace === 'suite' && suiteTab === 'audiences'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#CBD5E1]'
          }`}
        >
          {tr(guideLanguage, 'অডিয়েন্স', 'ऑडियंस', 'Audiences')}
        </button>
        <button
          type="button"
          onClick={() => openMetaSuite('reach_planner')}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
            activeWorkspace === 'suite' && suiteTab === 'reach_planner'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#CBD5E1]'
          }`}
        >
          {tr(guideLanguage, 'সুপার বার্স্ট', 'सुपर बर्स्ट', 'Super Burst')}
        </button>
        <button
          type="button"
          onClick={() => openMetaSuite('settings')}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
            activeWorkspace === 'suite' && suiteTab === 'settings'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#CBD5E1]'
          }`}
        >
          {tr(guideLanguage, 'সেটিংস', 'सेटिंग्स', 'Settings')}
        </button>
        <button
          type="button"
          onClick={() => openMetaSuite('billing')}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
            activeWorkspace === 'suite' && suiteTab === 'billing'
              ? 'bg-[#6366F1] text-white'
              : 'text-[#CBD5E1]'
          }`}
        >
          {tr(guideLanguage, 'বিলিং', 'बिलिंग', 'Billing')}
        </button>
        <button
          type="button"
          onClick={() => setActiveWorkspace('intelligence')}
          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${
            activeWorkspace === 'intelligence'
              ? 'bg-[#10B981] text-[#042F2E]'
              : 'text-[#CBD5E1]'
          }`}
        >
          <Activity className="h-3 w-3" />
          <span>Lead Intel</span>
        </button>
      </div>

      {/* Stepper Sub-Bar when a campaign plan is active in Campaign Workspace */}
      {activeWorkspace === 'campaign' && plan && stage !== 'intake' && (
        <div className="flex shrink-0 items-center justify-between gap-3 overflow-x-auto border-b border-[#818CF8]/18 bg-[#0E0B30]/90 px-4 py-2 backdrop-blur-sm">
          <div className="flex items-center gap-1.5">
            {stepperStages.map((stepItem, index) => {
              const isCurrent = stepItem.id === stage;
              const isDone = index < currentStageIndex;
              return (
                <button
                  key={stepItem.id}
                  type="button"
                  onClick={() => setStage(stepItem.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isCurrent
                      ? 'bg-[#6366F1] font-semibold text-white'
                      : isDone
                        ? 'bg-[#6366F1]/20 text-[#C7D2FE] hover:bg-[#6366F1]/30'
                        : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
                  }`}
                >
                  {isDone && <Check className="h-3 w-3" />}
                  <span>{stepItem.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden items-center gap-2 text-xs text-[#94A3B8] xl:flex shrink-0">
            <span>{t.copyProgress}:</span>
            <span className="font-mono-num font-bold text-[#6EE7B7]">
              {Math.min(copiedFieldIds.length, TOTAL_CORE_COPY_FIELDS)}/{TOTAL_CORE_COPY_FIELDS}
            </span>
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      {activeWorkspace === 'suite' ? (
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Authentic Meta Ads Manager Left All-Tools Icon Rail */}
          <nav
            aria-label="Meta Ads Manager All Tools"
            className="hidden w-12 shrink-0 flex-col items-center gap-2 border-r border-[#818CF8]/18 bg-[#0B092A]/95 py-3 sm:flex"
          >
            <button
              type="button"
              title="Campaigns"
              aria-label="Campaigns"
              onClick={() =>
                hasAnyCampaign ? handleJumpCampaignStage('dashboard') : handleJumpCampaignStage('intake')
              }
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#1B174D] hover:text-white"
            >
              <FolderKanban className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Ads Reporting"
              aria-label="Ads Reporting"
              onClick={() => setSuiteTab('reporting')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                suiteTab === 'reporting'
                  ? 'bg-[#6366F1]/25 text-[#A5B4FC]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <BarChart2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Custom Audiences"
              aria-label="Custom Audiences"
              onClick={() => setSuiteTab('audiences')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                suiteTab === 'audiences'
                  ? 'bg-[#6366F1]/25 text-[#A5B4FC]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <Users className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Reach Planner — Ads Super Burst"
              aria-label="Reach Planner — Ads Super Burst"
              onClick={() => setSuiteTab('reach_planner')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                suiteTab === 'reach_planner'
                  ? 'bg-[#F59E0B]/20 text-[#FBBF24]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <Flame className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Advertising Settings"
              aria-label="Advertising Settings"
              onClick={() => setSuiteTab('settings')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                suiteTab === 'settings'
                  ? 'bg-[#6366F1]/25 text-[#A5B4FC]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Billing & Payments"
              aria-label="Billing & Payments"
              onClick={() => setSuiteTab('billing')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                suiteTab === 'billing'
                  ? 'bg-[#6366F1]/25 text-[#A5B4FC]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <CreditCard className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Lead Quality & Sales Intelligence"
              aria-label="Lead Quality & Sales Intelligence"
              onClick={() => setActiveWorkspace('intelligence')}
              className="mt-2 flex h-9 w-9 items-center justify-center rounded-md border border-[#34D399]/30 bg-[#10B981]/12 text-[#6EE7B7] transition-colors hover:bg-[#10B981] hover:text-[#042F2E]"
            >
              <Activity className="h-4 w-4" />
            </button>
          </nav>

          <main className="min-w-0 flex-1 overflow-y-auto">
            <MetaSuiteWorkspace
              guideLanguage={guideLanguage}
              business={business}
              activeTab={suiteTab}
              onTabChange={setSuiteTab}
              reportRows={reportRows}
              onReportRowsChange={setReportRows}
              reportCurrency={reportCurrency}
              onReportCurrencyChange={setReportCurrency}
              targetCpl={targetCpl}
              onTargetCplChange={setTargetCpl}
              reportSummary={adsReportSummary}
              aiReportReview={aiReportReview}
              onAiReportReviewChange={setAiReportReview}
              reachPlans={reachPlans}
              onReachPlansChange={setReachPlans}
              completedReachStepIds={suiteChecklists.reachPlanner}
              onToggleReachStepComplete={(id) => toggleSuiteChecklistItem('reachPlanner', id)}
              completedAudienceIds={suiteChecklists.audiences}
              onToggleAudienceComplete={(id) => toggleSuiteChecklistItem('audiences', id)}
              completedSettingIds={suiteChecklists.settings}
              onToggleSettingComplete={(id) => toggleSuiteChecklistItem('settings', id)}
              completedBillingIds={suiteChecklists.billing}
              onToggleBillingComplete={(id) => toggleSuiteChecklistItem('billing', id)}
              onAskCoach={handleAskAiManagerFromIntelligence}
            />
          </main>

          {/* Docked AI Coach Sidebar with Contextual Meta Suite Guidance */}
          <div className="hidden h-full shrink-0 lg:block">
            <AgentCopilotSidebar
              business={business}
              plan={plan}
              currentStage={stage}
              guideLanguage={guideLanguage}
              onGuideLanguageChange={setGuideLanguage}
              onRefineStep={handleRefineStep}
              isRefining={isRefining}
              refineError={refineError}
              chatMessages={chatMessages}
              onSendChat={handleSendChat}
              isChatLoading={isChatLoading}
              chatError={chatError}
              suiteTab={suiteTab}
              activeTabOverride={coachTabOverride}
              tabSignal={coachTabSignal}
            />
          </div>

          {mobileCoachOpen && (
            <div className="fixed inset-0 z-50 flex justify-end bg-[#040214]/70 backdrop-blur-xs lg:hidden">
              <div className="h-full w-full max-w-[380px] bg-[#0D0A2E] shadow-2xl">
                <AgentCopilotSidebar
                  business={business}
                  plan={plan}
                  currentStage={stage}
                  guideLanguage={guideLanguage}
                  onGuideLanguageChange={setGuideLanguage}
                  onRefineStep={handleRefineStep}
                  isRefining={isRefining}
                  refineError={refineError}
                  chatMessages={chatMessages}
                  onSendChat={handleSendChat}
                  isChatLoading={isChatLoading}
                  chatError={chatError}
                  onCloseMobile={() => setMobileCoachOpen(false)}
                  suiteTab={suiteTab}
                  activeTabOverride={coachTabOverride}
                  tabSignal={coachTabSignal}
                />
              </div>
            </div>
          )}
        </div>
      ) : activeWorkspace === 'intelligence' ? (
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <main className="min-w-0 flex-1 overflow-y-auto">
            <LeadIntelligenceDashboard
              guideLanguage={guideLanguage}
              business={business}
              activePlan={plan}
              conversations={intelConversations}
              onConversationsChange={setIntelConversations}
              economics={intelEconomics}
              onEconomicsChange={setIntelEconomics}
              creativeInput={intelCreativeInput}
              onCreativeInputChange={setIntelCreativeInput}
              creativeAiOverlay={intelCreativeAiOverlay}
              onCreativeAiOverlayChange={setIntelCreativeAiOverlay}
              filters={intelFilters}
              onFiltersChange={setIntelFilters}
              onAskAiManager={handleAskAiManagerFromIntelligence}
            />
          </main>

          {/* Docked AI Manager Sidebar for Module 11 evidence-based answers */}
          <div className="hidden h-full shrink-0 lg:block">
            <AgentCopilotSidebar
              business={business}
              plan={plan}
              currentStage={stage}
              guideLanguage={guideLanguage}
              onGuideLanguageChange={setGuideLanguage}
              onRefineStep={handleRefineStep}
              isRefining={isRefining}
              refineError={refineError}
              chatMessages={chatMessages}
              onSendChat={handleSendChat}
              isChatLoading={isChatLoading}
              chatError={chatError}
              isIntelligenceMode
              activeTabOverride={coachTabOverride}
              tabSignal={coachTabSignal}
            />
          </div>

          {mobileCoachOpen && (
            <div className="fixed inset-0 z-50 flex justify-end bg-[#040214]/70 backdrop-blur-xs lg:hidden">
              <div className="h-full w-full max-w-[380px] bg-[#0D0A2E] shadow-2xl">
                <AgentCopilotSidebar
                  business={business}
                  plan={plan}
                  currentStage={stage}
                  guideLanguage={guideLanguage}
                  onGuideLanguageChange={setGuideLanguage}
                  onRefineStep={handleRefineStep}
                  isRefining={isRefining}
                  refineError={refineError}
                  chatMessages={chatMessages}
                  onSendChat={handleSendChat}
                  isChatLoading={isChatLoading}
                  chatError={chatError}
                  onCloseMobile={() => setMobileCoachOpen(false)}
                  isIntelligenceMode
                  activeTabOverride={coachTabOverride}
                  tabSignal={coachTabSignal}
                />
              </div>
            </div>
          )}
        </div>
      ) : stage === 'intake' || !plan ? (
        <main className="flex-1 overflow-y-auto">
          <BusinessIntakeForm
            initialProfile={business}
            onChangeProfile={setBusiness}
            guideLanguage={guideLanguage}
            onGuideLanguageChange={setGuideLanguage}
            onGenerate={handleGeneratePlan}
            isGenerating={isGenerating}
            errorMessage={generateError}
            savedCampaigns={savedCampaigns}
            onLoadSaved={handleLoadSaved}
            onOpenSavedPublish={handleOpenSavedPublish}
            onDeleteSaved={handleDeleteSaved}
          />
        </main>
      ) : (
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Authentic Narrow Meta Left Icon Rail (All Meta Ads Tools active) */}
          <nav
            aria-label="Meta Ads quick navigation"
            className="hidden w-12 shrink-0 flex-col items-center gap-2 border-r border-[#818CF8]/18 bg-[#0B092A]/95 py-3 sm:flex"
          >
            <button
              type="button"
              title="Campaigns Dashboard"
              aria-label="Campaigns Dashboard"
              onClick={() => setStage('dashboard')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                stage === 'dashboard' || stage === 'objective'
                  ? 'bg-[#6366F1]/25 text-[#A5B4FC]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <FolderKanban className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Ad Set & Audience"
              aria-label="Ad Set & Audience"
              onClick={() => setStage('adset')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                stage === 'adset'
                  ? 'bg-[#6366F1]/25 text-[#A5B4FC]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Ad Copy & Preview"
              aria-label="Ad Copy & Preview"
              onClick={() => setStage('ad')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                stage === 'ad'
                  ? 'bg-[#6366F1]/25 text-[#A5B4FC]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <SquarePlay className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Master Copy-Paste Playbook"
              aria-label="Master Copy-Paste Playbook"
              onClick={() => setStage('publish')}
              className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                stage === 'publish'
                  ? 'bg-[#10B981]/20 text-[#6EE7B7]'
                  : 'text-[#94A3B8] hover:bg-[#1B174D] hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4" />
            </button>
            <div className="my-1 h-px w-6 bg-[#818CF8]/25" />
            <button
              type="button"
              title="Ads Reporting & Audit"
              aria-label="Ads Reporting & Audit"
              onClick={() => openMetaSuite('reporting')}
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#1B174D] hover:text-white"
            >
              <BarChart2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Custom Audiences"
              aria-label="Custom Audiences"
              onClick={() => openMetaSuite('audiences')}
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#1B174D] hover:text-white"
            >
              <Users className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Reach Planner — Ads Super Burst"
              aria-label="Reach Planner — Ads Super Burst"
              onClick={() => openMetaSuite('reach_planner')}
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#1B174D] hover:text-[#FBBF24]"
            >
              <Flame className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Advertising Settings"
              aria-label="Advertising Settings"
              onClick={() => openMetaSuite('settings')}
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#1B174D] hover:text-white"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Billing & Payments"
              aria-label="Billing & Payments"
              onClick={() => openMetaSuite('billing')}
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-[#1B174D] hover:text-white"
            >
              <CreditCard className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Lead Quality & Sales Intelligence"
              aria-label="Lead Quality & Sales Intelligence"
              onClick={() => setActiveWorkspace('intelligence')}
              className="mt-1 flex h-9 w-9 items-center justify-center rounded-md border border-[#34D399]/30 bg-[#10B981]/12 text-[#6EE7B7] transition-colors hover:bg-[#10B981] hover:text-[#042F2E]"
            >
              <Activity className="h-4 w-4" />
            </button>
          </nav>

          {/* Center Meta Ads Manager Interactive Mirror Viewport */}
          <main className="min-w-0 flex-1 overflow-hidden">
            {stage === 'dashboard' && (
              <MetaAdsDashboardView
                business={business}
                plan={plan}
                guideLanguage={guideLanguage}
                savedCampaigns={savedCampaigns}
                onClickCreate={() => setStage('objective')}
                onEditCampaign={() => setStage('campaign')}
                onSelectSaved={handleLoadSaved}
                onOpenPublishSheet={handleOpenSavedPublish}
              />
            )}

            {stage === 'objective' && (
              <div className="h-full overflow-y-auto">
                <ObjectiveModalView
                  plan={plan}
                  guideLanguage={guideLanguage}
                  onCancel={() => setStage('dashboard')}
                  onContinue={handleChooseObjective}
                />
              </div>
            )}

            {(stage === 'campaign' || stage === 'adset' || stage === 'ad') && (
              <CampaignTreeShell
                plan={plan}
                activeStage={stage}
                guideLanguage={guideLanguage}
                copiedCount={Math.min(copiedFieldIds.length, TOTAL_CORE_COPY_FIELDS)}
                totalCopyableFields={TOTAL_CORE_COPY_FIELDS}
                onSelectStage={setStage}
                onClose={() => setStage('dashboard')}
                onBack={() => {
                  if (stage === 'campaign') setStage('objective');
                  else if (stage === 'adset') setStage('campaign');
                  else setStage('adset');
                }}
                onNext={() => {
                  if (stage === 'campaign') setStage('adset');
                  else if (stage === 'adset') setStage('ad');
                  else setStage('publish');
                }}
              >
                {stage === 'campaign' && (
                  <CampaignLevelView
                    plan={plan}
                    guideLanguage={guideLanguage}
                    copiedFieldIds={copiedFieldIds}
                    onCopied={handleMarkCopied}
                    onUpdateCampaignName={(name) =>
                      handleUpdatePlan((prev) => ({
                        ...prev,
                        campaignStep: { ...prev.campaignStep, campaignName: name },
                      }))
                    }
                    onToggleAdvantageBudget={(enabled) =>
                      handleUpdatePlan((prev) => ({
                        ...prev,
                        campaignStep: { ...prev.campaignStep, advantagePlusBudgetOn: enabled },
                      }))
                    }
                  />
                )}

                {stage === 'adset' && (
                  <AdSetLevelView
                    business={business}
                    plan={plan}
                    guideLanguage={guideLanguage}
                    copiedFieldIds={copiedFieldIds}
                    onCopied={handleMarkCopied}
                    onUpdateAdSetName={(name) =>
                      handleUpdatePlan((prev) => ({
                        ...prev,
                        adSetStep: { ...prev.adSetStep, adSetName: name },
                      }))
                    }
                    onUpdateValueRuleSet={(ruleSet) =>
                      handleUpdatePlan((prev) => ({
                        ...prev,
                        adSetStep: { ...prev.adSetStep, valueRuleSet: ruleSet },
                      }))
                    }
                  />
                )}

                {stage === 'ad' && (
                  <AdLevelView
                    business={business}
                    plan={plan}
                    guideLanguage={guideLanguage}
                    copiedFieldIds={copiedFieldIds}
                    customCreativeImage={customCreativeImage}
                    onCopied={handleMarkCopied}
                    onUploadCreativeImage={handleUploadCreativeImage}
                    onUpdateAdStep={(updater) =>
                      handleUpdatePlan((prev) => ({
                        ...prev,
                        adStep: updater(prev.adStep),
                      }))
                    }
                  />
                )}
              </CampaignTreeShell>
            )}

            {stage === 'publish' && (
              <PublishPlaybookView
                business={business}
                plan={plan}
                guideLanguage={guideLanguage}
                copiedFieldIds={copiedFieldIds}
                checkedItems={checkedPublishItems}
                onCopied={handleMarkCopied}
                onToggleCheck={handleTogglePublishCheck}
                onBackToAd={() => setStage('ad')}
                onJumpToStage={(target) => setStage(target)}
              />
            )}
          </main>

          {/* Docked Right-Hand AI Ads Agent Coach (Desktop) */}
          <div className="hidden h-full shrink-0 lg:block">
            <AgentCopilotSidebar
              business={business}
              plan={plan}
              currentStage={stage}
              guideLanguage={guideLanguage}
              onGuideLanguageChange={setGuideLanguage}
              onRefineStep={handleRefineStep}
              isRefining={isRefining}
              refineError={refineError}
              chatMessages={chatMessages}
              onSendChat={handleSendChat}
              isChatLoading={isChatLoading}
              chatError={chatError}
            />
          </div>

          {/* Mobile/Tablet Slide-Over AI Coach Drawer */}
          {mobileCoachOpen && (
            <div className="fixed inset-0 z-50 flex justify-end bg-[#040214]/70 backdrop-blur-xs lg:hidden">
              <div className="h-full w-full max-w-[380px] bg-[#0D0A2E] shadow-2xl">
                <AgentCopilotSidebar
                  business={business}
                  plan={plan}
                  currentStage={stage}
                  guideLanguage={guideLanguage}
                  onGuideLanguageChange={setGuideLanguage}
                  onRefineStep={handleRefineStep}
                  isRefining={isRefining}
                  refineError={refineError}
                  chatMessages={chatMessages}
                  onSendChat={handleSendChat}
                  isChatLoading={isChatLoading}
                  chatError={chatError}
                  onCloseMobile={() => setMobileCoachOpen(false)}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Proactive Mouse-Following Voice Agent with Interactive Field Suggestions & Voice Typing (Active on EVERY page) */}
      <FloatingVoiceGuide
        stage={stage}
        activeWorkspace={activeWorkspace}
        suiteTab={suiteTab}
        guideLanguage={guideLanguage}
        business={business}
        plan={plan}
          onApplySuggestion={(zoneId, text) => {
            const clean = text.trim();
            if (!clean) return false;

            if (stage === 'intake' || !plan) {
              switch (zoneId) {
                case 'intake-company':
                  setBusiness((prev) => ({ ...prev, companyName: clean }));
                  return true;
                case 'intake-page':
                  setBusiness((prev) => ({ ...prev, facebookPageName: clean }));
                  return true;
                case 'intake-product':
                  setBusiness((prev) => ({ ...prev, productOrService: clean }));
                  return true;
                case 'intake-offer':
                  setBusiness((prev) => ({ ...prev, keyOffer: clean }));
                  return true;
                case 'intake-audience':
                  setBusiness((prev) => ({ ...prev, targetAudience: clean }));
                  return true;
                case 'intake-location':
                  setBusiness((prev) => ({ ...prev, targetLocation: clean }));
                  return true;
                case 'intake-website':
                  setBusiness((prev) => ({ ...prev, websiteOrPhone: clean }));
                  return true;
                case 'intake-budget': {
                  const digits = Number(clean.replace(/[^\d]/g, ''));
                  if (digits > 0) {
                    setBusiness((prev) => ({ ...prev, dailyBudget: digits }));
                    return true;
                  }
                  return false;
                }
                default:
                  return false;
              }
            }

            switch (zoneId) {
              case 'campaign-name':
                handleUpdatePlan((prev) => ({
                  ...prev,
                  campaignStep: { ...prev.campaignStep, campaignName: clean },
                }));
                return true;
              case 'campaign-budget':
                handleUpdatePlan((prev) => ({
                  ...prev,
                  campaignStep: { ...prev.campaignStep, recommendedDailyBudget: clean },
                }));
                return true;
              case 'adset-name':
                handleUpdatePlan((prev) => ({
                  ...prev,
                  adSetStep: { ...prev.adSetStep, adSetName: clean },
                }));
                return true;
              case 'adset-locations': {
                const items = clean
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                if (items.length === 0) return false;
                handleUpdatePlan((prev) => ({
                  ...prev,
                  adSetStep: { ...prev.adSetStep, locations: items },
                }));
                return true;
              }
              case 'adset-interests': {
                const items = clean
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                if (items.length === 0) return false;
                handleUpdatePlan((prev) => ({
                  ...prev,
                  adSetStep: {
                    ...prev.adSetStep,
                    detailedTargetingInterests: Array.from(
                      new Set([...items, ...prev.adSetStep.detailedTargetingInterests])
                    ).slice(0, 12),
                  },
                }));
                return true;
              }
              case 'ad-name':
                handleUpdatePlan((prev) => ({
                  ...prev,
                  adStep: { ...prev.adStep, adName: clean },
                }));
                return true;
              case 'ad-primary-text':
                handleUpdatePlan((prev) => ({
                  ...prev,
                  adStep: {
                    ...prev.adStep,
                    primaryTextVariations: prev.adStep.primaryTextVariations.map((item, idx) =>
                      idx === 0 ? { ...item, text: clean } : item
                    ),
                  },
                }));
                return true;
              case 'ad-headline':
                handleUpdatePlan((prev) => ({
                  ...prev,
                  adStep: {
                    ...prev.adStep,
                    headlineVariations: prev.adStep.headlineVariations.map((item, idx) =>
                      idx === 0 ? { ...item, text: clean } : item
                    ),
                  },
                }));
                return true;
              case 'ad-description':
                handleUpdatePlan((prev) => ({
                  ...prev,
                  adStep: {
                    ...prev.adStep,
                    descriptionVariations: prev.adStep.descriptionVariations.map((item, idx) =>
                      idx === 0 ? { ...item, text: clean } : item
                    ),
                  },
                }));
                return true;
              default:
                return false;
            }
          }}
        />
    </div>
  );
}
