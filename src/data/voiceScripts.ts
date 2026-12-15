import type { BusinessProfile, CampaignPlan, GuideLanguage, StageId } from '../types/campaign';
import type { MetaSuiteTab } from '../types/metaSuite';
import { tr } from './presets';

export interface VoiceContext {
  stage: StageId;
  activeWorkspace?: 'campaign' | 'suite' | 'intelligence';
  suiteTab?: MetaSuiteTab;
  guideLanguage: GuideLanguage;
  business: BusinessProfile;
  plan: CampaignPlan | null;
}

export function getStageIntroScript(ctx: VoiceContext): string {
  const { stage, activeWorkspace = 'campaign', suiteTab = 'reporting', guideLanguage: lang, business, plan } = ctx;
  const company = business.companyName || tr(lang, 'আপনার ব্যবসা', 'आपका बिज़नेस', 'your business');
  const objective = plan?.objectiveStep.recommendedObjective ?? 'Leads';
  const budget = plan?.campaignStep.recommendedDailyBudget ?? '';

  if (activeWorkspace === 'suite') {
    switch (suiteTab) {
      case 'reporting':
        return tr(
          lang,
          'এখন আমরা অ্যাডস রিপোর্টিং ও অডিট পেজে আছি। ধাপ ১ দেখে আসল Meta Ads Reporting থেকে জরুরি ১০টি কলাম (Spend, CPC, CPL, CTR, Frequency) এক্সপোর্ট করুন, আর ধাপ ২-এ জমা দিলেই আমি বলে দেব কোন অ্যাড স্কেল করবেন আর কোনটা বন্ধ করবেন।',
          'अब हम ऐड्स रिपोर्टिंग और ऑडिट पेज पर हैं। चरण 1 से ज़रूरी 10 कॉलम (Spend, CPC, CPL, CTR, Frequency) एक्सपोर्ट करें और चरण 2 में अपलोड करें—मैं बताऊंगा कौन सा ऐड बढ़ाना है और कौन सा बंद करना है।',
          'Welcome to Ads Reporting & Audit. Use Step 1 to export the 10 essential Meta columns (Spend, CPC, CPL, CTR, Frequency), then submit your report in Step 2 for instant scale-or-pause actions.'
        );
      case 'audiences':
        return tr(
          lang,
          'এটা কাস্টম ও লুকঅ্যালাইক অডিয়েন্স গাইড! ওয়েবসাইট না থাকলেও Facebook Page, Instagram বা Video Viewers সোর্স বেছে নিন—নিচেই কপি-রেডি নাম আর আসল Meta-তে বানানোর প্রতিটি ধাপ পেয়ে যাবেন।',
          'यह कस्टम और लुकअलाइक ऑडियंस गाइड है! बिना वेबसाइट के भी Facebook Page, Instagram या Video Viewers चुनें—नीचे कॉपी-रेडी नाम और Meta में बनाने के सभी चरण तैयार हैं।',
          'Welcome to Custom & Lookalike Audiences. Pick any source like Facebook Page, Instagram, or Video Viewers below to get a copy-ready Meta name and exact click-by-click steps.'
        );
      case 'reach_planner':
        return tr(
          lang,
          'এটা Meta Reach Planner — Ads Super Burst হাব! এখানে সবুজ "+ Create plan" বাটনে ক্লিক করে ৩ থেকে ৫ দিনের সুপার বার্স্ট রিচ, ফ্রিকোয়েন্সি ও CPM আগে থেকেই হিসাব করে তুলনা করুন।',
          'यह Meta Reach Planner — Ads Super Burst हब है! हरे "+ Create plan" बटन से 3 से 5 दिन का सुपर बर्स्ट रीच, फ्रीक्वेंसी और CPM पहले ही तुलना करें।',
          'Welcome to Reach Planner — Ads Super Burst! Click the green Create plan button to forecast and compare 3-to-5 day Super Burst reach, frequency, and CPM before spending.'
        );
      case 'settings':
        return tr(
          lang,
          'এখন আমরা অ্যাডভার্টাইজিং সেটিংস পেজে আছি। এখানে ৬টি জরুরি সেটিংস—Currency ও Time Zone, Audience Segments, Brand Safety, Advantage+ Creative আর 2FA সিকিউরিটি—এক এক করে মিলিয়ে টিক দিন।',
          'अब हम एडवरटाइजिंग सेटिंग्स पेज पर हैं। यहाँ 6 ज़रूरी सेटिंग्स—Currency, Time Zone, Audience Segments, Advantage+ Creative और 2FA सिक्योरिटी—एक-एक करके चेक करके टिक करें।',
          'You are on the Advertising Settings guide. Walk through the 6 essential Meta account settings—Currency & Time Zone, Audience Segments, Brand Safety, Advantage+ Creative, Connected Assets, and 2FA.'
        );
      case 'billing':
        return tr(
          lang,
          'এটা বিলিং অ্যান্ড পেমেন্টস গাইড। প্রথমে আপনার দেশ (INR, BDT, NPR বা USD) বেছে নিয়ে সেরা পেমেন্ট মেথড ও GST/VAT নিয়ম দেখুন, তারপর ক্যালকুলেটর থেকে সেফ Account Spending Limit কপি করে Meta-তে বসান।',
          'यह बिलिंग और पेमेंट्स गाइड है। पहले अपना देश (INR, BDT, NPR या USD) चुनें, टैक्स नियम देखें और नीचे कैलकुलेटर से सुरक्षित Account Spending Limit कॉपी करके Meta में सेट करें।',
          'Welcome to Billing & Payments. Pick your region to see the safest payment method and tax rules, then copy your recommended Account Spending Limit from the calculator below.'
        );
    }
  }

  if (activeWorkspace === 'intelligence') {
    return tr(
      lang,
      'এখন আমরা লিড কোয়ালিটি ও সেলস ইন্টেলিজেন্স পেজে আছি। এখানে আপনার ইনবক্স চ্যাট CSV আপলোড করুন, প্রোডাক্টের খরচ ও দাম বসান, আর জানুন কোথায় কাস্টমার ড্রপ করছে এবং কীভাবে আসল লাভ বাড়াবেন।',
      'अब हम लीड क्वालिटी और सेल्स इंटेलिजेंस पेज पर हैं। यहाँ अपनी चैट CSV अपलोड करें और प्रोडक्ट की लागत भरें ताकि पता चले ग्राहक कहाँ रुक रहे हैं।',
      'Welcome to Lead Quality & Sales Intelligence. Upload your inbox conversations CSV or enter your unit economics to see exact drop-off reasons and true profit per order.'
    );
  }

  switch (stage) {
    case 'intake':
      return tr(
        lang,
        'নমস্কার! আমি আপনার মেটা অ্যাডস ভয়েস গাইড। প্রথমে আপনার কোম্পানি, প্রোডাক্ট আর লোকেশন লিখুন, অথবা উপরের ডেমো উদাহরণে ক্লিক করুন। যেকোনো বক্সে মাউস নিলেই আমি বলে দেব কী লিখতে হবে।',
        'नमस्ते! मैं आपका मेटा ऐड्स वॉइस गाइड हूँ। पहले अपनी कंपनी, प्रोडक्ट और लोकेशन लिखें, या ऊपर के डेमो उदाहरण पर क्लिक करें। किसी भी बॉक्स पर माउस ले जाएं, मैं खुद बता दूंगा क्या करना है।',
        'Hello! I am your Meta Ads voice guide. Start by filling in your company, product, and location, or pick a quick example above. Hover over any box and I will tell you exactly what to do.'
      );
    case 'dashboard':
      return tr(
        lang,
        `দারুণ! ${company}-এর সম্পূর্ণ প্ল্যান তৈরি। এখন প্রথম ধাপ: বাম দিকে থাকা সবুজ ক্রিয়েট বাটনে ক্লিক করুন। আসল মেটা অ্যাডসেও ঠিক এখানেই ক্লিক করতে হবে।`,
        `बढ़िया! ${company} का पूरा प्लान तैयार है। पहला स्टेप: बाईं तरफ हरे Create बटन पर क्लिक करें। असली मेटा ऐड्स में भी ठीक यहीं क्लिक करना है।`,
        `Your plan for ${company} is ready! First step: click the green Create button on the toolbar, just like in real Meta Ads Manager.`
      );
    case 'objective':
      return tr(
        lang,
        `এখন ক্যাম্পেইন অবজেক্টিভ বেছে নিন। আপনার ব্যবসার জন্য ${objective} সবচেয়ে ভালো অপশন। এটি সিলেক্ট করে নিচের নীল কন্টিনিউ বাটনে ক্লিক করুন।`,
        `अब कैंपेन ऑब्जेक्टिव चुनें। आपके बिज़नेस के लिए ${objective} सबसे सही है। इसे चुनकर नीचे नीले Continue बटन पर क्लिक करें।`,
        `Now pick your campaign objective. For your business, ${objective} is the best choice. Select it and click the blue Continue button.`
      );
    case 'campaign':
      return tr(
        lang,
        `এটা ক্যাম্পেইন লেভেল। এখান থেকে ক্যাম্পেইনের নাম কপি করে আসল মেটা অ্যাডসে বসান এবং বাজেট ${budget} দেখে নিন। সব হয়ে গেলে নিচের নেক্সট বাটনে ক্লিক করুন।`,
        `यह कैंपेन लेवल है। यहाँ से कैंपेन का नाम कॉपी करके असली मेटा ऐड्स में पेस्ट करें और ${budget} बजट जांचें। फिर नीचे Next बटन दबाएं।`,
        `Welcome to the Campaign level. Copy your Campaign name into real Meta Ads Manager, review your ${budget} budget, then click Next.`
      );
    case 'adset':
      return tr(
        lang,
        'এখন আমরা অ্যাড সেট ধাপে আছি—এটাই সবচেয়ে জরুরি অংশ। এখানে আপনার লোকেশন, বয়স আর ইন্টারেস্ট কিওয়ার্ডগুলো এক ক্লিকে কপি করে আসল মেটা অ্যাডসে পেস্ট করুন।',
        'अब हम ऐड सेट स्टेप में हैं—यह सबसे ज़रूरी हिस्सा है। यहाँ से अपनी लोकेशन, उम्र और इंटरेस्ट कीवर्ड एक क्लिक में कॉपी करके असली मेटा ऐड्स में पेस्ट करें।',
        'Now you are on the Ad Set level, where you set who sees your ad. Copy your locations and detailed targeting keywords into real Meta Ads Manager, then click Next.'
      );
    case 'ad':
      return tr(
        lang,
        'এখন শেষ তৈরি ধাপ—অ্যাড কপি ও ক্রিয়েটিভ! এখান থেকে প্রাইমারি টেক্সট, হেডলাইন আর ডেসক্রিপশন কপি করুন, ডান পাশে লাইভ প্রিভিউ দেখুন, তারপর সবুজ পাবলিশ বাটনে ক্লিক করুন।',
        'अब आखिरी तैयारी—ऐड कॉपी और क्रिएटिव! यहाँ से प्राइमरी टेक्स्ट, हेडलाइन और डिस्क्रिप्शन कॉपी करें, दाईं ओर लाइव प्रीव्यू देखें, फिर हरे Publish बटन पर क्लिक करें।',
        'Final setup step: your Ad copy and creative! Copy your Primary text, Headline, and Description, check the live preview on the right, and click green Publish.'
      );
    case 'publish':
      return tr(
        lang,
        'অভিনন্দন! আপনার সম্পূর্ণ মাস্টার কপি শীট তৈরি। ডান পাশের চেকলিস্ট মিলিয়ে নিয়ে আসল মেটা অ্যাডসে সবুজ পাবলিশ বাটনে ক্লিক করে দিন।',
        'बधाई हो! आपकी पूरी मास्टर कॉपी शीट तैयार है। दाईं ओर की चेकलिस्ट जांचें और असली मेटा ऐड्स में हरा Publish बटन दबा दें।',
        'Congratulations! Your Master Copy Sheet is ready. Tick off the pre-publish checklist on the right and hit Publish in real Meta Ads Manager.'
      );
  }
}

export function getZoneHoverScript(zone: string, ctx: VoiceContext): string | null {
  const { guideLanguage: lang, plan } = ctx;
  const objective = plan?.objectiveStep.recommendedObjective ?? 'Leads';
  const budget = plan?.campaignStep.recommendedDailyBudget ?? '';
  const conversionLoc = plan?.adSetStep.conversionLocation ?? 'Instant forms';
  const cta = plan?.adStep.callToAction ?? 'Learn More';

  switch (zone) {
    // Intake zones
    case 'intake-presets':
      return tr(
        lang,
        'নিজে লিখতে না চাইলে এখানে যেকোনো একটি ডেমো উদাহরণে ক্লিক করুন—পুরো ফর্ম এক ক্লিকেই ভরে যাবে।',
        'जल्दी टेस्ट करना चाहते हैं तो किसी भी डेमो उदाहरण पर क्लिक करें—पूरा फॉर्म एक क्लिक में भर जाएगा।',
        'Click any business example here to auto-fill the form in one click.'
      );
    case 'intake-company':
      return tr(
        lang,
        'এখানে আপনার কোম্পানি বা ব্র্যান্ডের নাম লিখুন। বুঝতে না পারলে আমাকে জিজ্ঞাসা করলে আমি ভালো নাম সাজিয়ে দেব।',
        'यहाँ अपनी कंपनी या ब्रांड का नाम लिखें। समझ न आए तो मुझसे पूछें, मैं सुझाव दे दूंगा।',
        'Enter your company or brand name here, or ask me to suggest one.'
      );
    case 'intake-page':
      return tr(
        lang,
        'এখানে আপনার ফেসবুক পেজের নাম দিন—অ্যাডের লাইভ প্রিভিউতে ঠিক এই নামটাই দেখাবে।',
        'यहाँ अपने फेसबुक पेज का नाम डालें—ऐड प्रीव्यू में यही नाम दिखेगा।',
        'Enter your Facebook Page name here—this appears at the top of your ad preview.'
      );
    case 'intake-product':
      return tr(
        lang,
        'আপনি কী প্রোডাক্ট বা সার্ভিস দিচ্ছেন তা সহজ ভাষায় লিখুন বা ভয়েস টাইপিং করে বলুন—এর উপর ভিত্তি করেই আমি অ্যাড লিখব।',
        'आप क्या प्रोडक्ट या सर्विस देते हैं वह सरल भाषा में लिखें या बोलकर टाइप करें—इसी से मैं आपका ऐड बनाऊंगा।',
        'Describe your product or service here—or use Voice Typing—so I can write tailored ad copy.'
      );
    case 'intake-offer':
      return tr(
        lang,
        'কোনো ডিসকাউন্ট, ফ্রি ডেমো বা বিশেষ অফার থাকলে এখানে লিখুন—অফার থাকলে অ্যাডে রেজাল্ট অনেক ভালো আসে।',
        'कोई डिस्काउंट, फ्री डेमो या खास ऑफर हो तो यहाँ लिखें—अच्छे ऑफर से ऐड का रिज़ल्ट बढ़ता है।',
        'Add any special offer, discount, or freebie here to boost ad conversions.'
      );
    case 'intake-audience':
      return tr(
        lang,
        'এখানে আপনার কাস্টমার কারা তা লিখুন—যেমন ছাত্রছাত্রী, চাকরিপ্রার্থী বা দোকানের ক্রেতা।',
        'यहाँ बताएं कि आपके ग्राहक कौन हैं—जैसे छात्र, नौकरी खोजने वाले या खरीदार।',
        'Enter who your ideal customers are here, or ask me who you should target.'
      );
    case 'intake-location':
      return tr(
        lang,
        'কোন শহর, জেলা বা এলাকায় অ্যাড দেখাতে চান তা এখানে লিখুন—যেমন কলকাতা, হাওড়া বা ঢাকা।',
        'किस शहर, राज्य या इलाके में ऐड दिखाना चाहते हैं वह यहाँ लिखें—जैसे दिल्ली, मुंबई या कोलकाता।',
        'Enter the exact cities or regions where you want to show your ads.'
      );
    case 'intake-website':
      return tr(
        lang,
        'আপনার ওয়েবসাইট বা হোয়াটসঅ্যাপ নম্বর থাকলে এখানে দিন, না থাকলে ফাঁকা রাখুন—আমি ইনস্ট্যান্ট ফর্ম সাজিয়ে দেব।',
        'वेबसाइट लिंक या व्हाट्सएप नंबर हो तो यहाँ डालें, वरना खाली छोड़ दें—मैं Instant Form सुझा दूंगा।',
        'Add your website URL or WhatsApp number here, or leave blank to use Meta Instant Forms.'
      );
    case 'intake-goal':
      return tr(
        lang,
        'আপনি কী চান সেটা বেছে নিন—ফোন কল বা ফর্মের জন্য লিড, বিক্রি করার জন্য সেলস, আর চ্যাটের জন্য হোয়াটসঅ্যাপ সিলেক্ট করুন।',
        'अपना मुख्य लक्ष्य चुनें—कॉल या फॉर्म के लिए Leads, बिक्री के लिए Sales, या चैट के लिए WhatsApp चुनें।',
        'Pick your main business goal: Leads for inquiries, Sales for purchases, or WhatsApp for chats.'
      );
    case 'intake-budget':
      return tr(
        lang,
        'প্রতিদিন কত টাকা খরচ করতে চান তা এখানে দিন। নতুন হলে ৩০০ থেকে ৫০০ টাকা দিয়ে শুরু করা নিরাপদ।',
        'रोज़ाना कितना बजट खर्च करना चाहते हैं वह यहाँ लिखें। शुरुआत में 300 से 500 रुपये सुरक्षित रहते हैं।',
        'Set your comfortable daily budget and currency here.'
      );
    case 'intake-ad-lang':
      return tr(
        lang,
        'আপনার কাস্টমাররা যে ভাষায় অ্যাড পড়বে—বাংলা, হিন্দি বা ইংরেজি—সেটা এখান থেকে বেছে নিন।',
        'आपके ग्राहक किस भाषा में ऐड पढ़ेंगे—बांग्ला, हिन्दी या अंग्रेज़ी—यहाँ से चुनें।',
        'Choose which language you want your customer-facing ad copy written in.'
      );
    case 'intake-submit':
      return tr(
        lang,
        'সব লেখা হয়ে গেলে এই নীল বাটনে ক্লিক করুন—আমি আপনার পুরো মেটা অ্যাডস গাইড বানিয়ে দেব।',
        'सब जानकारी भर गई हो तो इस नीले बटन पर क्लिक करें—मैं आपका पूरा मेटा ऐड्स गाइड बना दूंगा।',
        'Ready? Click this blue button and I will generate your full step-by-step Meta Ads blueprint.'
      );

    // Dashboard zones
    case 'dashboard-create-btn':
      return tr(
        lang,
        'এই সবুজ ক্রিয়েট বাটনে ক্লিক করুন! আপনার আসল মেটা অ্যাডস ম্যানেজারে গিয়েও ঠিক এই সবুজ বাটনেই ক্লিক করবেন।',
        'इस हरे Create बटन पर क्लिक करें! अपने असली मेटा ऐड्स मैनेजर में भी ठीक इसी बटन पर क्लिक करना है।',
        'Click this green Create button! In your real Meta Ads Manager tab, click this exact button to start.'
      );
    case 'dashboard-tabs':
      return tr(
        lang,
        'মেটা অ্যাডসে ৩টি ধাপ থাকে—ক্যাম্পেইন, অ্যাড সেট আর অ্যাড। প্রথমে সবসময় ক্যাম্পেইন ট্যাব থেকে শুরু করবেন।',
        'मेटा ऐड्स में 3 हिस्से होते हैं—Campaigns, Ad sets और Ads। शुरुआत हमेशा Campaigns टैब से करें।',
        'Meta Ads has three levels: Campaigns, Ad sets, and Ads. Always start from Campaigns.'
      );
    case 'dashboard-open-meta':
      return tr(
        lang,
        'পাশের ট্যাবে আসল মেটা অ্যাডস ম্যানেজার খুলতে এই বাটনে ক্লিক করুন, যাতে এখান থেকে কপি করে ওখানে বসাতে পারেন।',
        'दूसरे टैब में असली मेटा ऐड्स मैनेजर खोलने के लिए यहाँ क्लिक करें ताकि कॉपी-पेस्ट कर सकें।',
        'Click here to open your real Meta Ads Manager in a side tab for easy copy-pasting.'
      );

    // Objective Modal zones
    case 'objective-buying-type':
      return tr(
        lang,
        'বাইয়িং টাইপ সবসময় অকশন রাখবেন, এটা বদলানোর কোনো দরকার নেই।',
        'Buying type हमेशा Auction ही रहने दें, इसे बदलने की ज़रूरत नहीं है।',
        'Keep Buying type set to Auction—do not change this setting.'
      );
    case 'objective-list':
      return tr(
        lang,
        `এখান থেকে ${objective} অপশনটি সিলেক্ট করুন। আপনার ব্যবসার লক্ষ্যের জন্য এটাই সেরা।`,
        `यहाँ से ${objective} विकल्प चुनें। आपके बिज़नेस के लक्ष्य के लिए यही सबसे अच्छा है।`,
        `Select ${objective} here—it is the recommended objective for your business goal.`
      );
    case 'objective-continue':
      return tr(
        lang,
        'অবজেক্টিভ সিলেক্ট করা হয়ে গেলে এখন নীল কন্টিনিউ বাটনে ক্লিক করে পরের ধাপে যান।',
        'ऑब्जेक्टिव चुनने के बाद अब नीले Continue बटन पर क्लिक करके अगले स्टेप में जाएं।',
        'Once your objective is selected, click the blue Continue button to move forward.'
      );

    // Campaign Level zones
    case 'campaign-tree':
      return tr(
        lang,
        'এখান থেকে আপনি ক্যাম্পেইন, অ্যাড সেট আর অ্যাড—এই তিনটি ধাপের যেকোনোটিতে সরাসরি যেতে পারবেন।',
        'यहाँ से आप Campaign, Ad Set और Ad—इन तीनों लेवल में सीधे जा सकते हैं।',
        'Use this left tree to jump directly between Campaign, Ad Set, and Ad levels.'
      );
    case 'campaign-name':
      return tr(
        lang,
        'এই কপি বাটনে ক্লিক করে ক্যাম্পেইনের নাম কপি করুন, আর আসল মেটা অ্যাডসের ক্যাম্পেইন নেম বক্সে পেস্ট করুন।',
        'इस कॉपी बटन से कैंपेन का नाम कॉपी करें और असली मेटा ऐड्स के Campaign name बॉक्स में पेस्ट कर दें।',
        'Click Copy here and paste this Campaign name into real Meta Ads Manager.'
      );
    case 'campaign-details':
      return tr(
        lang,
        'ক্যাম্পেইন ডিটেইলস একবার দেখে নিন। আপনার ব্যবসা জব বা হাউজিং সংক্রান্ত হলে স্পেশাল অ্যাড ক্যাটাগরি অবশ্যই সিলেক্ট করবেন।',
        'कैंपेन डिटेल्स जांच लें। अगर आपका बिज़नेस जॉब या हाउसिंग से जुड़ा है तो Special Ad Category ज़रूर चुनें।',
        'Review your Campaign details and verify whether a Special Ad Category applies to your business.'
      );
    case 'campaign-budget':
      return tr(
        lang,
        `এখানে আপনার দৈনিক বাজেট ${budget} দেওয়া আছে। আসল মেটা অ্যাডসেও ঠিক একই বাজেট বসাবেন।`,
        `यहाँ आपका रोज़ाना बजट ${budget} दिया गया है। असली मेटा ऐड्स में भी ठीक यही बजट सेट करें।`,
        `Your recommended daily budget is ${budget}. Match this budget setting in real Meta Ads Manager.`
      );
    case 'campaign-next':
      return tr(
        lang,
        'ক্যাম্পেইন ধাপ শেষ! এবার অ্যাড সেট আর অডিয়েন্স সেট করতে নিচের নীল নেক্সট বাটনে ক্লিক করুন।',
        'कैंपेन स्टेप पूरा हुआ! अब ऑडियंस और लोकेशन सेट करने के लिए नीचे नीले Next बटन पर क्लिक करें।',
        'Campaign level done! Click the blue Next button to configure your Ad Set and audience.'
      );

    // Ad Set Level zones
    case 'adset-name':
      return tr(
        lang,
        'অ্যাড সেটের নামটি এখান থেকে কপি করে আসল মেটা অ্যাডসের অ্যাড সেট নেম ঘরে বসিয়ে দিন।',
        'यहाँ से Ad set का नाम कॉपी करके असली मेटा ऐड्स के Ad set name बॉक्स में पेस्ट करें।',
        'Copy this Ad set name and paste it into your real Meta Ads Manager.'
      );
    case 'adset-conversion':
      return tr(
        lang,
        `কনভার্সন লোকেশনে অবশ্যই ${conversionLoc} সিলেক্ট করুন এবং নিচে আপনার সঠিক ফেসবুক পেজটি বেছে নিন।`,
        `Conversion location में ${conversionLoc} चुनें और नीचे अपना सही फेसबुक पेज सेलेक्ट करें।`,
        `Select ${conversionLoc} as your Conversion location and verify your Facebook Page below.`
      );
    case 'adset-value-rules':
      return tr(
        lang,
        'নতুন বা ছোট বাজেটের ক্যাম্পেইনে প্রথম সাত দিন ভ্যালু রুলস বাদ দিয়ে চালানোই সবচেয়ে নিরাপদ। কখনোই মেটার ডিফল্ট ৫০ শতাংশ বিড ইনক্রিজ রাখবেন না—আর জব বা এমপ্লয়মেন্ট অ্যাডে বয়স বা জেন্ডার দিয়ে কোনো ভ্যালু রুল বানাবেন না।',
        'नए या छोटे बजट कैंपेन में पहले 7 दिन Value rules छोड़कर चलाना सबसे सुरक्षित है। कभी भी Meta का डिफ़ॉल्ट 50 प्रतिशत बिड इनक्रीज़ न रखें, और जॉब ऐड्स में उम्र या जेंडर रूल न लगाएं।',
        'On a new or small-budget campaign, skipping Value rules for the first 7 days is safest. Never keep Meta’s default 50 percent bid increase, and never use Age or Gender value rules on Employment ads.'
      );
    case 'adset-locations':
      return tr(
        lang,
        'লোকেশন বক্সে ক্লিক করে প্রতিটি শহরের নাম কপি করুন, আর আসল মেটা অ্যাডসের লোকেশন সার্চ বক্সে বসিয়ে দিন।',
        'हर शहर के नाम पर क्लिक करके कॉपी करें और असली मेटा ऐड्स के Locations बॉक्स में डालें।',
        'Click any location below to copy it and paste it into the Meta Ads Locations box.'
      );
    case 'adset-demographics':
      return tr(
        lang,
        'আসল মেটা অ্যাডসে ঠিক এই বয়স, জেন্ডার আর ভাষা সেট করে দিন যাতে সঠিক মানুষ আপনার অ্যাড দেখে।',
        'असली मेटा ऐड्स में ठीक यही उम्र, जेंडर और भाषा सेट करें ताकि सही लोग आपका ऐड देखें।',
        'Set this exact Age range, Gender, and Language in real Meta Ads Manager.'
      );
    case 'adset-interests':
      return tr(
        lang,
        'প্রতিটি ইন্টারেস্ট কিওয়ার্ডে ক্লিক করলেই কপি হয়ে যাবে। একে একে আসল মেটা অ্যাডসের ডিটেইলড টার্গেটিং বক্সে পেস্ট করুন।',
        'किसी भी इंटरेस्ट कीवर्ड पर क्लिक करते ही कॉपी हो जाएगा। एक-एक करके असली मेटा ऐड्स के Detailed Targeting बॉक्स में पेस्ट करें।',
        'Click each interest keyword to copy it, then paste them one by one into Meta Detailed Targeting.'
      );
    case 'adset-placements':
      return tr(
        lang,
        'নতুনদের জন্য প্লেসমেন্টে অ্যাডভান্টেজ প্লাস প্লেসমেন্ট রাখাই সবচেয়ে ভালো—এটা বদলাতে হবে না।',
        'शुरुआत में Placements को Advantage+ placements पर ही छोड़ दें, इसे बदलने की ज़रूरत नहीं।',
        'Keep Advantage+ placements enabled so Meta automatically delivers your ad where it performs best.'
      );

    // Ad Level zones
    case 'ad-name':
      return tr(
        lang,
        'এখান থেকে অ্যাডের নাম কপি করে আসল মেটা অ্যাডসের অ্যাড নেম বক্সে বসান।',
        'यहाँ से Ad name कॉपी करके असली मेटा ऐड्स में पेस्ट करें।',
        'Copy your Ad name here and paste it into the Ad name field in Meta Ads Manager.'
      );
    case 'ad-primary-text':
      return tr(
        lang,
        'এটাই আপনার অ্যাডের মূল লেখা যা ছবির উপরে দেখাবে। ৩টি অপশনের মধ্যে পছন্দেরটি বেছে নিয়ে কপি করে পেস্ট করুন।',
        'यह आपके ऐड का मुख्य टेक्स्ट है जो इमेज के ऊपर दिखेगा। तीनों ऑप्शन में से सबसे अच्छा चुनें और कॉपी करें।',
        'This is your Primary text shown above the ad visual. Pick your favorite variation and click Copy.'
      );
    case 'ad-headline':
      return tr(
        lang,
        'এই হেডলাইনটি ছবির ঠিক নিচে বোল্ড অক্ষরে দেখাবে। কপি বাটনে ক্লিক করে আসল মেটা অ্যাডসের হেডলাইন ঘরে বসান।',
        'यह हेडलाइन इमेज के ठीक नीचे बोल्ड में दिखेगी। इसे कॉपी करके Headline बॉक्स में पेस्ट करें।',
        'This bold Headline appears directly below your ad image. Copy and paste it into Meta Headline.'
      );
    case 'ad-description':
      return tr(
        lang,
        'এটি হেডলাইনের নিচের ছোট সাপোর্টিং লাইন। কপি করে ডেসক্রিপশন বক্সে বসিয়ে দিন।',
        'यह हेडलाइन के नीचे की छोटी लाइन है। इसे कॉपी करके Description बॉक्स में पेस्ट करें।',
        'Copy this short supporting line into the Description field.'
      );
    case 'ad-cta':
      return tr(
        lang,
        `কল টু অ্যাকশন ড্রপডাউন থেকে ${cta} বাটনটি বেছে নিন—এতে কাস্টমার সহজে ক্লিক করবে।`,
        `Call to action ड्रॉपडाउन से ${cta} बटन चुनें ताकि ग्राहक तुरंत क्लिक कर सकें।`,
        `Choose ${cta} from the Call to action dropdown in real Meta Ads Manager.`
      );
    case 'ad-creative':
      return tr(
        lang,
        'এখানে আপনার ব্যানার ডিজাইন আর ১৫ সেকেন্ডের রিলস স্ক্রিপ্ট দেওয়া আছে। চাইলে নিজের ছবি আপলোড করেও প্রিভিউ দেখতে পারবেন।',
        'यहाँ आपके बैनर का टेक्स्ट और 15 सेकंड की रील्स स्क्रिप्ट है। आप अपनी इमेज अपलोड करके भी प्रीव्यू देख सकते हैं।',
        'Here is your banner layout text and 15-second Reels script. You can also upload your own image to preview it live.'
      );
    case 'ad-destination':
      return tr(
        lang,
        'কাস্টমার অ্যাডে ক্লিক করলে কী দেখবে তা এখানে সাজানো আছে—ফর্মের প্রশ্ন বা হোয়াটসঅ্যাপ মেসেজ এখান থেকে কপি করুন।',
        'ग्राहक ऐड पर क्लिक करने के बाद जो फॉर्म या मैसेज देखेगा वह यहाँ तैयार है—इसे कॉपी करके लगा दें।',
        'Copy these ready-made Instant Form questions or WhatsApp greeting messages into your Destination setup.'
      );
    case 'ad-preview':
      return tr(
        lang,
        'এটা আপনার অ্যাডের লাইভ প্রিভিউ! উপরের ট্যাব থেকে ফেসবুক ফিড, ইনস্টাগ্রাম ফিড আর স্টোরিজ কেমন দেখাবে তা দেখে নিন।',
        'यह आपके ऐड का लाइव प्रीव्यू है! ऊपर के टैब से देखें कि Facebook, Instagram और Stories में ऐड कैसा दिखेगा।',
        'This is your live Ad Preview! Switch between Facebook Feed, Instagram Feed, and Stories above.'
      );
    case 'ad-publish':
      return tr(
        lang,
        'সব কিছু ঠিক থাকলে এই সবুজ পাবলিশ বাটনে ক্লিক করে আপনার ফাইনাল মাস্টার কপি শীট ও চেকলিস্ট দেখে নিন।',
        'सब कुछ तैयार हो तो इस हरे Publish बटन पर क्लिक करके अपनी फाइनल कॉपी शीट और चेकलिस्ट देखें।',
        'Everything looks great! Click the green Publish button to open your Master Copy Sheet and launch checklist.'
      );

    // Publish zones
    case 'publish-actions':
      return tr(
        lang,
        'এখান থেকে পুরো ক্যাম্পেইন প্ল্যান এক ক্লিকে কপি বা ডাউনলোড করুন, আর সবুজ বাটনে ক্লিক করে আসল মেটা অ্যাডস খুলুন।',
        'यहाँ से पूरा प्लान एक क्लिक में कॉपी या डाउनलोड करें और हरे बटन से असली मेटा ऐड्स खोलें।',
        'Copy or download your complete campaign sheet here, or open real Meta Ads Manager directly.'
      );
    case 'publish-checklist':
      return tr(
        lang,
        'আসল মেটা অ্যাডসে পাবলিশ করার আগে এই চেকলিস্টের প্রতিটি পয়েন্টে টিক দিয়ে নিশ্চিত হয়ে নিন।',
        'असली मेटा ऐड्स में Publish करने से पहले इस चेकलिस्ट के हर पॉइंट पर टिक करके जांच लें।',
        'Tick off each pre-publish check here before clicking Publish in real Meta Ads Manager.'
      );

    // Meta Suite: Ads Reporting, Custom Audiences, Advertising Settings, Billing & Payments
    case 'suite-reporting-columns':
      return tr(
        lang,
        'আসল Meta Ads Reporting-এ Pivot table খুলে এই ১০টি জরুরি কলাম—Campaign, Ad set, Ad name, Spend, Frequency, CTR, CPC, CPM আর Cost per result—টিক দিয়ে CSV ডাউনলোড করুন।',
        'असली Meta Ads Reporting में Pivot table खोलकर ये 10 ज़रूरी कॉलम टिक करें और CSV डाउनलोड करें।',
        'In real Meta Ads Reporting, tick these 10 required Breakdowns and Metrics in Pivot table mode, then export as CSV.'
      );
    case 'suite-reporting-submit':
      return tr(
        lang,
        'এখানে আপনার ডাউনলোড করা CSV ফাইল আপলোড করুন অথবা হাতে সংখ্যা লিখুন—সাথে সাথেই CPC, CPL, Frequency আর প্রতিটি অ্যাডের স্কেল বা পজ অ্যাকশন দেখাবে।',
        'यहाँ अपनी CSV फाइल अपलोड करें या मैन्युअल नंबर डालें—तुरंत CPC, CPL और Scale/Pause एक्शन दिखेंगे।',
        'Upload your exported Meta CSV here or add rows manually to get instant CPC, CPL, Frequency, and Scale or Pause actions.'
      );
    case 'suite-audiences-sources':
      return tr(
        lang,
        'এখান থেকে যেকোনো একটি অডিয়েন্স সোর্স বেছে নিন (যেমন Facebook Page বা Video 50% Viewers) এবং কত দিনের ডেটা নেবেন তা সিলেক্ট করুন।',
        'यहाँ से कोई भी ऑडियंस सोर्स चुनें (जैसे Facebook Page या Video 50% Viewers) और Retention दिन चुनें।',
        'Pick an audience source here—such as Facebook Page Engagers or Video 50% Viewers—and choose your retention window.'
      );
    case 'suite-audiences-steps':
      return tr(
        lang,
        'উপরের কপি-রেডি Custom Audience নামটি কপি করে নিচের ধাপগুলো দেখে আসল Meta Audiences-এ বসিয়ে দিন।',
        'ऊपर का कॉपी-रेडी Custom Audience नाम कॉपी करें और नीचे दिए चरणों से असली Meta Audiences में बनाएं।',
        'Copy the ready-made Custom Audience name above and follow these exact clicks inside real Meta Audiences.'
      );
    case 'suite-audiences-lookalike':
      return tr(
        lang,
        'কাস্টম অডিয়েন্সে ১০০+ মানুষ জমলে এখান থেকে 1% Lookalike Audience বানিয়ে নতুন ক্রেতা খুঁজুন।',
        'कस्टम ऑडियंस में 100+ लोग होने पर यहाँ से 1% Lookalike Audience बनाकर नए ग्राहक खोजें।',
        'Once your Custom Audience reaches 100+ people, use these steps to build a 1% Lookalike Audience.'
      );
    case 'suite-settings-header':
      return tr(
        lang,
        'এখান থেকে ক্যাটাগরি ফিল্টার করে অ্যাকাউন্ট, অডিয়েন্স, Advantage+ Creative বা সিকিউরিটি সেটিংস আলাদাভাবে দেখতে পারবেন।',
        'यहाँ से कैटेगरी चुनकर अकाउंट, ऑडियंस, Advantage+ Creative या सिक्योरिटी सेटिंग्स देखें।',
        'Filter settings by category here—Account & Assets, Audience Controls, Advantage+ Creative, or Security & Alerts.'
      );
    case 'suite-settings-list':
      return tr(
        lang,
        'আসল Meta Advertising Settings-এ প্রতিটি সেটিংস মিলিয়ে নিন—বিশেষ করে Currency, Time Zone এবং 2FA সিকিউরিটি অবশ্যই আগে যাচাই করবেন।',
        'असली Meta Advertising Settings में हर सेटिंग जांचें—खासकर Currency, Time Zone और 2FA सिक्योरिटी पहले चेक करें।',
        'Verify each setting in real Meta Ads Manager—especially Currency, Time Zone, and Two-Factor Authentication before launching.'
      );
    case 'suite-billing-region':
      return tr(
        lang,
        'আপনার দেশ সিলেক্ট করলে সেই দেশের সবচেয়ে নিরাপদ পেমেন্ট মেথড (যেমন ভারতের UPI Prepaid বা বাংলাদেশের Dual-Currency Card) এবং GST/VAT নিয়ম দেখাবে।',
        'अपना देश चुनें ताकि सबसे सुरक्षित पेमेंट मेथड (जैसे UPI Prepaid या इंटरनेशनल कार्ड) और टैक्स नियम दिखें।',
        'Select your country here to see the most reliable local payment method and GST or VAT invoice rules.'
      );
    case 'suite-billing-calculator':
      return tr(
        lang,
        'দৈনিক বাজেট ও দিন বসালে ট্যাক্সসহ মোট কত টাকা লোড করতে হবে এবং নিরাপদ Account Spending Limit কত হবে তা সাথে সাথেই হিসাব হয়ে যাবে।',
        'दैनिक बजट और दिन डालें—टैक्स सहित कुल फंड और सुरक्षित Account Spending Limit तुरंत निकल आएगा।',
        'Enter your daily budget and run days to compute total funding with tax and copy a safe Account Spending Limit.'
      );
    case 'suite-billing-steps':
      return tr(
        lang,
        'পেমেন্ট মেথড যোগ করার আগে অবশ্যই ধাপ ২ দেখে Business Info ও GSTIN/BIN সেভ করে নেবেন, তারপর টিক দিয়ে এগোন।',
        'पेमेंट मेथड जोड़ने से पहले चरण 2 से Business Info और GSTIN/BIN ज़रूर सेव करें।',
        'Follow these 5 steps in order—always save Business Info and Tax ID before adding funds or a card.'
      );
    case 'suite-billing-errors':
      return tr(
        lang,
        'পেমেন্ট ফেইল, UPI পেন্ডিং বা কার্ড অ্যাড করে অ্যাকাউন্ট আটকে গেলে যেকোনো সমস্যায় ক্লিক করে সাথে সাথে সমাধান দেখুন।',
        'पेमेंट फेल, UPI पेंडिंग या अकाउंट रिस्ट्रिक्शन होने पर किसी भी प्रश्न पर क्लिक करके तुरंत समाधान देखें।',
        'Click any common payment error here to see the exact fix for failed cards, pending UPI funds, or billing reviews.'
      );
    case 'suite-reach-toolbar':
      return tr(
        lang,
        'আসল Meta Reach Planner-এর মতোই এখান থেকে সব সেভ করা প্ল্যান দেখুন, ১০টি কলাম বদলান, সার্চ করুন বা সবুজ "+ Create plan" ক্লিক করে নতুন Super Burst বানান।',
        'असली Meta Reach Planner की तरह यहाँ से सभी प्लान देखें, 10 कॉलम बदलें, सर्च करें या हरे "+ Create plan" से नया Super Burst बनाएं।',
        'Just like real Meta Reach Planner, view saved plans, toggle all 10 columns, search, or click green Create plan to launch a Super Burst.'
      );
    case 'suite-reach-builder':
      return tr(
        lang,
        'এখান থেকে ৩-দিন বা ৫-দিনের Super Burst প্রিসেট বেছে বাজেট, অডিয়েন্স সাইজ ও ফ্রিকোয়েন্সি দিন—ডান পাশে সাথে সাথেই রিচ, CPM ও ডেইলি কার্ভ দেখাবে।',
        'यहाँ से 3-दिन या 5-दिन का Super Burst प्रीसेट चुनें—दाईं ओर तुरंत अनुमानित रीच, CPM और डेली कर्व दिखेगा।',
        'Pick a 3-day or 5-day Super Burst preset and adjust budget, audience size, and frequency to forecast reach, CPM, and daily acceleration live.'
      );
    case 'suite-reach-compare':
      return tr(
        lang,
        'একই বাজেটে Super Burst, Balanced আর Evergreen—কোনটায় সবচেয়ে বেশি রিচ বা কম CPM আসবে তা এখানে পাশাপাশি তুলনা করুন।',
        'एक ही बजट में Super Burst, Balanced और Evergreen में से किसमें बेहतर रीच और कम CPM मिलेगा, यहाँ तुलना करें।',
        'Compare Super Burst vs Balanced vs Evergreen side-by-side on the exact same budget to pick your winning reach strategy before booking.'
      );
    case 'suite-reach-steps':
      return tr(
        lang,
        'এই ৬টি ধাপ দেখে আসল Meta Business Suite Reach Planner-এ আপনার Super Burst প্ল্যান বুক ও চালু করে টিক দিন।',
        'इन 6 चरणों को देखकर असली Meta Business Suite Reach Planner में अपना Super Burst सेटअप करें।',
        'Follow these 6 numbered steps to recreate and launch your Ads Super Burst inside real Meta Business Suite Reach Planner.'
      );

    default:
      return null;
  }
}

export function getZoneDisplayLabel(zone: string | null, lang: GuideLanguage): string {
  switch (zone) {
    case 'intake-company':
      return tr(lang, 'কোম্পানির নাম (Company)', 'कंपनी का नाम', 'Company Name');
    case 'intake-page':
      return tr(lang, 'Facebook পেজের নাম', 'Facebook पेज नाम', 'Facebook Page Name');
    case 'intake-product':
      return tr(lang, 'প্রোডাক্ট / সার্ভিস', 'प्रोडक्ट / सर्विस', 'Product / Service');
    case 'intake-offer':
      return tr(lang, 'বিশেষ অফার / USP', 'खास ऑफर / USP', 'Special Offer / USP');
    case 'intake-audience':
      return tr(lang, 'টার্গেট অডিয়েন্স', 'टारगेट ऑडियंस', 'Target Audience');
    case 'intake-location':
      return tr(lang, 'টার্গেট লোকেশন', 'टारगेट लोकेशन', 'Target Location');
    case 'intake-budget':
      return tr(lang, 'দৈনিক বাজেট', 'रोज़ाना बजट', 'Daily Budget');
    case 'intake-website':
      return tr(lang, 'ওয়েবসাইট / WhatsApp', 'वेबसाइट / WhatsApp', 'Website / WhatsApp');
    case 'intake-goal':
      return tr(lang, 'ক্যাম্পেইনের লক্ষ্য', 'कैंपेन का लक्ष्य', 'Campaign Goal');
    case 'campaign-name':
      return tr(lang, 'Campaign name', 'Campaign name', 'Campaign name');
    case 'campaign-budget':
      return tr(lang, 'Daily Budget', 'Daily Budget', 'Daily Budget');
    case 'adset-name':
      return tr(lang, 'Ad set name', 'Ad set name', 'Ad set name');
    case 'adset-conversion':
      return tr(lang, 'Conversion location', 'Conversion location', 'Conversion location');
    case 'adset-locations':
      return tr(lang, 'Locations (টার্গেট এলাকা)', 'Locations (टारगेट शहर)', 'Locations');
    case 'adset-interests':
      return tr(lang, 'Detailed targeting (Interests)', 'Detailed targeting (Interests)', 'Detailed targeting');
    case 'ad-name':
      return tr(lang, 'Ad name', 'Ad name', 'Ad name');
    case 'ad-primary-text':
      return tr(lang, 'Primary text (মূল ক্যাপশন)', 'Primary text (मुख्य टेक्स्ट)', 'Primary text');
    case 'ad-headline':
      return tr(lang, 'Headline (বোল্ড টাইটেল)', 'Headline (बोल्ड टाइटल)', 'Headline');
    case 'ad-description':
      return tr(lang, 'Description (ছোট লাইন)', 'Description (छोटी लाइन)', 'Description');
    case 'ad-cta':
      return tr(lang, 'Call to action', 'Call to action', 'Call to action');
    case 'ad-creative':
      return tr(lang, 'Ad Creative / Banner', 'Ad Creative / Banner', 'Ad Creative / Banner');
    case 'ad-destination':
      return tr(lang, 'Destination / Form', 'Destination / Form', 'Destination / Form');
    case 'suite-reporting-columns':
      return tr(lang, 'অ্যাডস রিপোর্টিং কলাম চেকলিস্ট', 'ऐड्स रिपोर्टिंग कॉलम चेकलिस्ट', 'Ads Reporting Columns');
    case 'suite-reporting-submit':
      return tr(lang, 'রিপোর্ট জমা ও অডিট', 'रिपोर्ट सबमिट व ऑडिट', 'Submit Report & Audit');
    case 'suite-audiences-sources':
      return tr(lang, 'কাস্টম অডিয়েন্স সোর্স', 'कस्टम ऑडियंस सोर्स', 'Custom Audience Source');
    case 'suite-audiences-steps':
      return tr(lang, 'কাস্টম অডিয়েন্স ধাপ', 'कस्टम ऑडियंस चरण', 'Custom Audience Steps');
    case 'suite-audiences-lookalike':
      return tr(lang, 'Lookalike Audience (1%)', 'Lookalike Audience (1%)', 'Lookalike Audience (1%)');
    case 'suite-settings-header':
    case 'suite-settings-list':
      return tr(lang, 'অ্যাডভার্টাইজিং সেটিংস', 'एडवरटाइजिंग सेटिंग्स', 'Advertising Settings');
    case 'suite-billing-region':
      return tr(lang, 'রিজিয়ন ও পেমেন্ট মেথড', 'रीजन व पेमेंट मेथड', 'Billing Region & Payment');
    case 'suite-billing-calculator':
      return tr(lang, 'ট্যাক্স ও বাজেট ক্যালকুলেটর', 'टैक्स व बजट कैलकुलेटर', 'Funding & Tax Calculator');
    case 'suite-billing-steps':
      return tr(lang, 'বিলিং সেটআপ চেকলিস্ট', 'बिलिंग सेटअप चेकलिस्ट', 'Billing Setup Steps');
    case 'suite-billing-errors':
      return tr(lang, 'পেমেন্ট সমস্যা সমাধান', 'पेमेंट समस्या समाधान', 'Payment Troubleshooting');
    case 'suite-reach-toolbar':
      return tr(lang, 'রিচ প্ল্যানার টুলবার', 'रीच प्लानर टूलबार', 'Reach Planner Toolbar');
    case 'suite-reach-builder':
      return tr(lang, 'অ্যাডস সুপার বার্স্ট বিল্ডার', 'ऐड्स सुपर बर्स्ट बिल्डर', 'Ads Super Burst Builder');
    case 'suite-reach-compare':
      return tr(lang, 'সিনারিও তুলনা (Super Burst)', 'सिनेरियो तुलना (Super Burst)', 'Super Burst Comparison');
    case 'suite-reach-steps':
      return tr(lang, 'Reach Planner সেটআপ ধাপ', 'Reach Planner सेटअप चरण', 'Reach Planner Setup Steps');
    default:
      return tr(lang, 'বর্তমান ধাপ (Meta Ads)', 'मौजूदा स्टेप (Meta Ads)', 'Current Meta Ads Field');
  }
}

