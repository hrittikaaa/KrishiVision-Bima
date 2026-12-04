/** Bangla for the shell, navigation, notifications, demo guide and strings used by more than one workspace. */
export const bn: Record<string, string> = {
  // workspaces and navigation
  'Field Officer': 'মাঠকর্মী', Farmer: 'কৃষক', Insurer: 'বীমা কোম্পানি', MFI: 'এমএফআই', Mobile: 'মোবাইল', Desktop: 'ডেস্কটপ',
  Home: 'হোম', Farmers: 'কৃষক', Capture: 'ছবি তোলা', Claims: 'দাবি', Sync: 'সিঙ্ক', Overview: 'সারসংক্ষেপ', Queue: 'কিউ', Map: 'মানচিত্র',
  Loans: 'ঋণ', Payouts: 'পেআউট', Risk: 'ঝুঁকি', 'My farmers': 'আমার কৃষক', 'Register farmer': 'কৃষক নিবন্ধন', 'Plot map': 'জমির মানচিত্র',
  Camera: 'ক্যামেরা', Timeline: 'সময়রেখা', 'Damage claim': 'ক্ষতির দাবি', Alerts: 'সতর্কতা', Profile: 'প্রোফাইল', 'Claims queue': 'দাবির তালিকা',
  Policies: 'পলিসি', Assessments: 'মূল্যায়ন', Reports: 'প্রতিবেদন', 'Portfolio map': 'পোর্টফোলিও মানচিত্র', 'Insured loans': 'বীমাকৃত ঋণ',
  'Payouts & recovery': 'পেআউট ও আদায়', 'Risk analytics': 'ঝুঁকি বিশ্লেষণ', 'New enrolments': 'নতুন নিবন্ধন',
  '{label}, {n} waiting': '{label}, {n}টি অপেক্ষায়', '{ws} navigation': '{ws} নেভিগেশন', '{ws} sections': '{ws} বিভাগসমূহ', '{ws} workspace': '{ws} ওয়ার্কস্পেস',
  'Workspaces': 'ওয়ার্কস্পেস', 'Collapse sidebar': 'সাইডবার ছোট করুন', 'Expand sidebar': 'সাইডবার বড় করুন', Collapse: 'ছোট করুন',
  'Go back': 'পেছনে যান', Close: 'বন্ধ করুন', 'Go online': 'অনলাইনে যান',

  // header, status
  'Claims Management': 'দাবি ব্যবস্থাপনা', 'Portfolio Management': 'পোর্টফোলিও ব্যবস্থাপনা', 'Claims assessor': 'দাবি মূল্যায়নকারী',
  'Head of agri-finance': 'কৃষি-অর্থায়ন প্রধান', 'Field officer': 'মাঠকর্মী', 'Jamalganj · 42 farmers': 'জামালগঞ্জ · ৪২ জন কৃষক',
  'Search claim ID, farmer or upazila': 'দাবির আইডি, কৃষক বা উপজেলা খুঁজুন', 'Search farmer, policy or loan reference': 'কৃষক, পলিসি বা ঋণের রেফারেন্স খুঁজুন',
  'Search farmers, plots, villages': 'কৃষক, জমি বা গ্রাম খুঁজুন', '{title} home': '{title} হোম',
  'Notifications': 'বিজ্ঞপ্তি', 'Notifications, {n} new': 'বিজ্ঞপ্তি, {n}টি নতুন', Messages: 'বার্তা', 'Messages, {n} unread': 'বার্তা, {n}টি না-পড়া',
  '{user}, {role}. Open profile': '{user}, {role}। প্রোফাইল খুলুন',
  'Demo: in-app messaging is not connected': 'ডেমো: অ্যাপের বার্তা সুবিধা এখানে যুক্ত নেই', 'Demo: this prototype has a single organisation per workspace': 'ডেমো: এই প্রোটোটাইপে প্রতিটি ওয়ার্কস্পেসে একটি করে প্রতিষ্ঠান আছে',
  Online: 'অনলাইন', Offline: 'অফলাইন', 'Syncing…': 'সিঙ্ক হচ্ছে…',
  'Online. Switch to simulated offline mode': 'অনলাইন। ডেমো অফলাইন মোডে যান', 'Offline with {n} items waiting. Switch back online': 'অফলাইন, {n}টি অপেক্ষায়। আবার অনলাইনে যান',
  'Online. Tap to simulate going offline': 'অনলাইন। অফলাইন দেখতে চাপুন', 'Offline. Tap to reconnect': 'অফলাইন। আবার যুক্ত হতে চাপুন',
  'Offline · saved on this phone': 'অফলাইন · এই ফোনে সংরক্ষিত', '{n} items waiting': '{n}টি অপেক্ষায়', '{n} item waiting': '{n}টি অপেক্ষায়',
  'Reset demo': 'ডেমো রিসেট', 'Sync queue': 'সিঙ্ক তালিকা',
  Done: 'সম্পন্ন', Notice: 'সতর্কবার্তা', 'AI update': 'এআই আপডেট',

  // demo guide
  'Demo controls': 'ডেমো নিয়ন্ত্রণ', 'Switch workspace': 'ওয়ার্কস্পেস বদলান', 'Demo {step}': 'ডেমো {step}', 'Demo controls. Guided demo step {step}': 'ডেমো নিয়ন্ত্রণ। গাইডেড ডেমো ধাপ {step}',
  end: 'শেষ', 'Guided demo · step {step}': 'গাইডেড ডেমো · ধাপ {step}', 'View demo summary': 'ডেমোর সারসংক্ষেপ দেখুন', 'Claim progress': 'দাবির অগ্রগতি',
  done: 'সম্পন্ন', 'in progress': 'চলছে', rejected: 'বাতিল', 'not yet': 'এখনও নয়', 'Where the claim is now': 'দাবিটি এখন কোথায়',
  'File the flood claim': 'বন্যার দাবি জমা দিন', 'In the Field Officer app, open File Damage Claim, capture a damage photo (the first shot fails the blur check on purpose), then submit.': 'মাঠকর্মীর অ্যাপে “ক্ষতির দাবি” খুলুন, ক্ষতির একটি ছবি তুলুন (প্রথম ছবিটি ইচ্ছাকৃতভাবে ঝাপসা পরীক্ষায় ব্যর্থ হয়), তারপর জমা দিন।',
  'Open claim form': 'দাবির ফরম খুলুন', 'Reconnect to sync': 'সিঙ্ক করতে আবার যুক্ত হন', 'The claim is saved on the phone but has not reached the insurer. Go back online to sync it.': 'দাবিটি ফোনে সংরক্ষিত আছে কিন্তু বীমা কোম্পানির কাছে পৌঁছায়নি। সিঙ্ক করতে আবার অনলাইনে যান।',
  'Go online & sync': 'অনলাইনে গিয়ে সিঙ্ক করুন', 'AI verification is running': 'এআই যাচাই চলছে', 'Six checks run in sequence. Watch the claim arrive in the insurer queue.': 'ছয়টি যাচাই ধাপে ধাপে চলে। বীমা কোম্পানির তালিকায় দাবিটি পৌঁছানো দেখুন।',
  'Open insurer queue': 'বীমা কোম্পানির তালিকা খুলুন', 'Review the evidence and decide': 'প্রমাণ দেখে সিদ্ধান্ত নিন', 'Drag the before/after slider, expand the AI stages, switch satellite layers, then approve.': 'আগে/পরের স্লাইডার টানুন, এআই ধাপগুলো খুলুন, স্যাটেলাইট স্তর বদলান, তারপর অনুমোদন দিন।',
  'Open claim review': 'দাবি পর্যালোচনা খুলুন', 'Escalated to a human assessor': 'মানব মূল্যায়নকারীর কাছে পাঠানো হয়েছে', 'Flagged claims go to a person. Approve or reject once reviewed.': 'চিহ্নিত দাবি একজন ব্যক্তির কাছে যায়। পর্যালোচনার পর অনুমোদন বা বাতিল করুন।',
  'Back to claim review': 'দাবি পর্যালোচনায় ফিরুন', 'Settle the loan first': 'আগে ঋণ সমন্বয় করুন', 'In the MFI workspace, release the payout: Tk 26,250 settles the loan and Tk 3,750 goes to bKash.': 'এমএফআই ওয়ার্কস্পেসে পেআউট ছাড় করুন: ৳২৬,২৫০ ঋণ সমন্বয় করবে আর ৳৩,৭৫০ বিকাশে যাবে।',
  'Open MFI payouts': 'এমএফআই পেআউট খুলুন', 'See what Rahim receives': 'রহিম কী পান দেখুন', "Open the farmer's phone to read the Bangla SMS and the payout breakdown.": 'কৃষকের ফোন খুলে বাংলা এসএমএস ও টাকার ভাগ দেখুন।',
  'Open farmer messages': 'কৃষকের বার্তা খুলুন', 'Claim rejected': 'দাবি বাতিল', 'Rahim gets a plain-Bangla SMS with next steps. Reset the demo to try the approval path.': 'রহিম সহজ বাংলায় পরবর্তী করণীয়সহ এসএমএস পান। অনুমোদনের পথ দেখতে ডেমো রিসেট করুন।',
  'Open farmer view': 'কৃষকের ভিউ খুলুন',
  'Filed': 'জমা', 'AI verified': 'এআই যাচাই', 'Insurer decision': 'বীমার সিদ্ধান্ত', 'Loan settled': 'ঋণ সমন্বয়', 'Farmer paid': 'কৃষক টাকা পেলেন',

  // cross-workspace trace
  'Not filed yet': 'এখনও জমা হয়নি', 'Saved offline · waiting to sync': 'অফলাইনে সংরক্ষিত · সিঙ্কের অপেক্ষায়', 'Submitted 12 Apr, 09:48': 'জমা হয়েছে ১২ এপ্রিল, ০৯:৪৮',
  'Not received': 'পাওয়া যায়নি', 'Not received — still on the phone': 'পাওয়া যায়নি — এখনও ফোনে', 'AI verifying · stage {n} of 6': 'এআই যাচাই চলছে · ধাপ {n}/৬',
  'AI verified {c} · awaiting decision': 'এআই যাচাই {c} · সিদ্ধান্তের অপেক্ষায়', 'With a human assessor': 'মানব মূল্যায়নকারীর কাছে', 'Approved by Farhana Islam': 'ফারহানা ইসলাম অনুমোদন করেছেন',
  'Approved · paid': 'অনুমোদিত · পরিশোধিত', Rejected: 'বাতিল', 'Loan settlement pending': 'ঋণ সমন্বয় বাকি', 'Loan settled via insurance': 'বীমার টাকায় ঋণ সমন্বয় হয়েছে',
  'Loan due 30 May · reschedule': 'ঋণ ৩০ মে · পুনঃসূচি করুন', 'Loan current · due 30 May': 'ঋণ চালু · ৩০ মে-তে প্রদেয়',
  'Policy active': 'বীমা চালু আছে', 'Officer recorded the damage': 'মাঠকর্মী ক্ষতি রেকর্ড করেছেন', 'SMS: photos received': 'এসএমএস: ছবি পাওয়া গেছে', 'Claim under review': 'দাবি পর্যালোচনায়',
  'SMS: claim approved': 'এসএমএস: দাবি অনুমোদিত', 'SMS: {amt} to bKash': 'এসএমএস: বিকাশে {amt}', 'SMS: claim not approved': 'এসএমএস: দাবি অনুমোদিত হয়নি',

  // notifications and activity
  'Just now': 'এইমাত্র', Now: 'এখন', Today: 'আজ', Tomorrow: 'আগামীকাল', '10 Apr': '১০ এপ্রিল', '12 Apr, 09:55': '১২ এপ্রিল, ০৯:৫৫', '12 Apr, 09:48': '১২ এপ্রিল, ০৯:৪৮',
  '11 Apr, 17:20': '১১ এপ্রিল, ১৭:২০', '11 Apr, 15:02': '১১ এপ্রিল, ১৫:০২', '11 Apr, 12:40': '১১ এপ্রিল, ১২:৪০', '11 Apr, 13:05': '১১ এপ্রিল, ১৩:০৫',
  '14 Apr, 11:06': '১৪ এপ্রিল, ১১:০৬', '14 Apr, 11:24': '১৪ এপ্রিল, ১১:২৪', '14 Apr, 11:25': '১৪ এপ্রিল, ১১:২৫', '12–14 Apr': '১২–১৪ এপ্রিল',
  'Decision engine': 'সিদ্ধান্ত ইঞ্জিন', Settlement: 'নিষ্পত্তি', 'New claim': 'নতুন দাবি', 'Flood alert': 'বন্যা সতর্কতা',
  'settled loan for {id} and released {amt} to bKash': '{id}-এর ঋণ সমন্বয় করে বিকাশে {amt} ছাড় করেছে', 'approved {id} · {amt}': '{id} অনুমোদন করেছেন · {amt}',
  'rejected {id}': '{id} বাতিল করেছেন', 'escalated {id} for human assessment': '{id} মানব মূল্যায়নের জন্য পাঠিয়েছেন', 'verified {id} · confidence {c} · recommends approval': '{id} যাচাই করেছে · আস্থা {c} · অনুমোদনের সুপারিশ',
  'submitted {id} · flash flood · Jamalganj': '{id} জমা দিয়েছেন · আকস্মিক বন্যা · জামালগঞ্জ', 'escalated {id} — photo GPS {m} m outside the plot': '{id} পাঠিয়েছে — ছবির জিপিএস জমির {m} মিটার বাইরে',
  'escalated {id} — cloud cover on optical satellite pass': '{id} পাঠিয়েছে — স্যাটেলাইট ছবিতে মেঘ', 'approved {id} · Abdul Kader · Tahirpur': '{id} অনুমোদন করেছেন · আব্দুল কাদের · তাহিরপুর',
  'loan {ref} closed via insurance · {amt} to bKash': 'ঋণ {ref} বীমার টাকায় নিষ্পত্তি · বিকাশে {amt}', 'approved {id} · {amt} ready to settle': '{id} অনুমোদন করেছে · {amt} সমন্বয়ের জন্য প্রস্তুত',
  'rejected {id} · consider rescheduling the loan': '{id} বাতিল করেছে · ঋণ পুনঃসূচির কথা ভাবুন', '{id} is under review': '{id} পর্যালোচনায় আছে',
  '{id} from Fenarbak union · Rahim Uddin': '{id} · ফেনারবাক ইউনিয়ন · রহিম উদ্দিন', 'flood extent overlaps {p} of the Sunamganj book': 'বন্যার এলাকা সুনামগঞ্জের পোর্টফোলিওর {p} ছুঁয়েছে',
  'loan settled via insurance · {amt}': 'বীমার টাকায় ঋণ সমন্বয় · {amt}', 'raised a dispute on {id} · {reason}': '{id}-এ বিরোধ তুলেছে · {reason}',
  'Plot re-visit requested': 'জমি পুনর্পরিদর্শনের অনুরোধ', 'The insurer sent {id} for human review. Open the re-visit task.': 'বীমা কোম্পানি {id} মানব পর্যালোচনায় পাঠিয়েছে। পুনর্পরিদর্শনের কাজটি খুলুন।',
  '{n} items waiting to sync': '{n}টি সিঙ্কের অপেক্ষায়', 'Connection restored. Sync starts automatically.': 'সংযোগ ফিরেছে। সিঙ্ক নিজে থেকে শুরু হবে।',
  'Saved on this phone. They upload when you are back online.': 'এই ফোনে সংরক্ষিত। অনলাইনে ফিরলে আপলোড হবে।', 'Claim {id} approved': 'দাবি {id} অনুমোদিত',
  "The loan is settled and Rahim's bKash payout was sent.": 'ঋণ সমন্বয় হয়েছে এবং রহিমের বিকাশে টাকা পাঠানো হয়েছে।', "The MFI will settle Rahim's loan first.": 'এমএফআই আগে রহিমের ঋণ সমন্বয় করবে।',
  'Flash-flood alert for Jamalganj haors': 'জামালগঞ্জের হাওরে আকস্মিক বন্যার সতর্কতা', 'Photograph damaged plots within 72 hours of the event.': 'ঘটনার ৭২ ঘণ্টার মধ্যে ক্ষতিগ্রস্ত জমির ছবি তুলুন।',
  'Flowering photo due today': 'ফুল আসার ছবি আজ তুলতে হবে', 'Shafiq Mia · Beheli': 'শফিক মিয়া · বেহেলী', 'Pre-harvest photo tomorrow': 'পাকার আগের ছবি আগামীকাল', 'Rokeya Begum · Shibpur': 'রোকেয়া বেগম · শিবপুর',

  // officer top bar
  'Step {n} of 3': 'ধাপ {n}/৩', 'Crop photo record': 'ফসলের ছবির রেকর্ড', 'Growth timeline': 'বৃদ্ধির সময়রেখা', 'Boro 2027': 'বোরো ২০২৭',
  'File damage claim': 'ক্ষতির দাবি জমা দিন', 'Claim status': 'দাবির অবস্থা', 'Offline support': 'অফলাইন সহায়তা', 'KrishiVision Bima · Field': 'কৃষিভিশন বীমা · মাঠ',

  // demo summary
  'Field Officer files the claim': 'মাঠকর্মী দাবি জমা দেন', 'AI verifies, a human reviewer decides': 'এআই যাচাই করে, মানুষ সিদ্ধান্ত দেন', 'Insurer receives the claim': 'বীমা কোম্পানি দাবি পায়',
  'MFI settles the loan first': 'এমএফআই আগে ঋণ সমন্বয় করে', 'Farmer is told in Bangla': 'কৃষককে বাংলায় জানানো হয়',

  // landing
  'KrishiVision Bima': 'কৃষিভিশন বীমা', 'Round 1 mockup · demo data': 'রাউন্ড ১ মকআপ · ডেমো তথ্য', "Picture-based crop insurance for Bangladesh's haor farmers": 'বাংলাদেশের হাওরের কৃষকদের জন্য ছবিভিত্তিক ফসল বীমা',
  "When a flash flood wrecks a paddy field, phone photos of that exact field, checked by AI and satellite context, settle the claim in days. The payout clears the farmer's MFI loan first, so nobody is pushed into debt.": 'আকস্মিক বন্যায় ধানের জমি নষ্ট হলে, সেই জমিরই ফোনের ছবি এআই ও স্যাটেলাইট তথ্যে যাচাই হয়ে কয়েক দিনেই দাবি নিষ্পত্তি হয়। টাকা আগে কৃষকের এমএফআই ঋণ শোধ করে, তাই কেউ ঋণের ফাঁদে পড়েন না।',
  'Start guided demo': 'গাইডেড ডেমো শুরু করুন', 'How it works': 'কীভাবে কাজ করে', 'Choose a workspace': 'একটি ওয়ার্কস্পেস বেছে নিন', 'A demo entry point: no sign-in. Every workspace shows the same claim,': 'ডেমোর প্রবেশপথ: সাইন-ইন নেই। প্রতিটি ওয়ার্কস্পেসে একই দাবি দেখা যায়,', 'How a claim flows': 'দাবি কীভাবে এগোয়',
  'Phone · works offline': 'ফোন · অফলাইনেও চলে', 'Register farmers, walk plot boundaries and take quality-checked crop photos.': 'কৃষক নিবন্ধন করুন, জমির সীমানা হেঁটে দেখুন এবং মান-যাচাই করা ফসলের ছবি তুলুন।', 'Phone · Bangla first': 'ফোন · বাংলা আগে', 'See policy status, claim progress and the Bangla SMS in plain language.': 'পলিসির অবস্থা, দাবির অগ্রগতি ও বাংলা এসএমএস সহজ ভাষায় দেখুন।',
  'Desktop dashboard': 'ডেস্কটপ ড্যাশবোর্ড', 'Review the evidence and AI recommendation, then decide. A human always decides.': 'প্রমাণ ও এআইয়ের সুপারিশ দেখুন, তারপর সিদ্ধান্ত নিন। সিদ্ধান্ত সবসময় মানুষ নেয়।', 'MFI Head Office': 'এমএফআই প্রধান কার্যালয়', 'Track the loan book, flood exposure and loan-first payouts.': 'ঋণ পোর্টফোলিও, বন্যার ঝুঁকি ও ঋণ-আগে পেআউট অনুসরণ করুন।',
  Photograph: 'ছবি তোলা', 'The field officer photographs the exact plot at four crop stages, and again after damage.': 'মাঠকর্মী ফসলের চার ধাপে এবং ক্ষতির পর একই জমির ছবি তোলেন।', Verify: 'যাচাই', 'Six checks confirm the same plot, the damage and the satellite context. The AI recommends.': 'ছয়টি পরীক্ষায় একই জমি, ক্ষতি ও স্যাটেলাইট তথ্য নিশ্চিত হয়। এআই সুপারিশ করে।', Decide: 'সিদ্ধান্ত', 'A named insurer reviewer approves, escalates or rejects.': 'নামধারী বীমা পর্যালোচক অনুমোদন, উপরে প্রেরণ বা বাতিল করেন।', Settle: 'নিষ্পত্তি', 'The payout clears the farmer’s MFI loan first; the rest goes to bKash.': 'টাকা আগে কৃষকের এমএফআই ঋণ শোধ করে; বাকিটা বিকাশে যায়।',
  'Everything here is simulated demo content. Field, map and satellite images are AI-generated illustrations; figures are illustrative, not real statistics or validated AI performance.': 'এখানকার সবকিছু সিমুলেটেড ডেমো বিষয়বস্তু। মাঠ, মানচিত্র ও স্যাটেলাইট ছবি এআই-তৈরি চিত্র; সংখ্যাগুলো উদাহরণমাত্র, প্রকৃত পরিসংখ্যান বা যাচাইকৃত এআই পারফরম্যান্স নয়।',

  // about
  'About this demo': 'এই ডেমো সম্পর্কে', 'How KrishiVision Bima works': 'কৃষিভিশন বীমা কীভাবে কাজ করে', 'A picture-based crop insurance platform bundled with MFI crop loans. We are a technology partner: the insurer owns the policy and the risk, the MFI sells it, and we provide photo capture, verification, dashboards and the payout flow.': 'এমএফআই কৃষিঋণের সাথে যুক্ত ছবিভিত্তিক ফসল বীমা প্ল্যাটফর্ম। আমরা প্রযুক্তি সহযোগী: পলিসি ও ঝুঁকি বীমা কোম্পানির, বিক্রি এমএফআইয়ের, আর আমরা ছবি তোলা, যাচাই, ড্যাশবোর্ড ও পেআউট প্রবাহ দিই।',
  'Rules the product keeps': 'পণ্য যে নিয়মগুলো মেনে চলে', 'Loan first': 'আগে ঋণ', 'An approved payout settles the outstanding MFI loan first. Only the remainder goes to the farmer’s bKash. The full insured amount is never shown as going to the farmer.': 'অনুমোদিত পেআউট আগে বকেয়া এমএফআই ঋণ শোধ করে। কেবল বাকিটা কৃষকের বিকাশে যায়। পুরো বীমার টাকা কৃষকের কাছে যাচ্ছে—এমন কখনো দেখানো হয় না।',
  'Human in the loop': 'মানুষের সিদ্ধান্ত', 'The AI recommends; a named insurer reviewer decides. Confidence below 0.70 escalates to a human assessor.': 'এআই সুপারিশ করে; নামধারী বীমা পর্যালোচক সিদ্ধান্ত নেন। আস্থা ০.৭০-এর কম হলে মানব মূল্যায়নকারীর কাছে যায়।', 'Offline honesty': 'অফলাইনে সততা', 'While the officer is offline a claim is “saved on this phone”, not submitted. It does not appear in the insurer queue until it syncs.': 'মাঠকর্মী অফলাইন থাকলে দাবি “এই ফোনে সংরক্ষিত” থাকে, জমা হয় না। সিঙ্ক না হওয়া পর্যন্ত বীমা কোম্পানির তালিকায় আসে না।',
  'Satellite is context': 'স্যাটেলাইট প্রেক্ষাপট মাত্র', 'Satellite evidence only corroborates area-level flooding. Damage to a specific plot rests on the geotagged field photos.': 'স্যাটেলাইট প্রমাণ শুধু এলাকাভিত্তিক বন্যার সমর্থন দেয়। নির্দিষ্ট জমির ক্ষতি জিপিএস-ট্যাগ করা মাঠের ছবির ওপর নির্ভর করে।',
  'What is simulated': 'যা সিমুলেটেড', 'All data is mock data in local files; there is no backend, database, login or network call.': 'সব তথ্য স্থানীয় ফাইলের মকআপ; কোনো ব্যাকএন্ড, ডেটাবেস, লগইন বা নেটওয়ার্ক কল নেই।', 'Camera, GPS and connectivity are simulated with sample images and an online/offline switch.': 'ক্যামেরা, জিপিএস ও সংযোগ নমুনা ছবি এবং অনলাইন/অফলাইন সুইচ দিয়ে সিমুলেট করা।', 'Sync, AI verification and payout are timers driving a client-side state machine.': 'সিঙ্ক, এআই যাচাই ও পেআউট ক্লায়েন্ট-সাইড স্টেট মেশিন চালানো টাইমার।',
  'Field photos, aerial and district maps and satellite layers are AI-generated illustrations, labelled on screen.': 'মাঠের ছবি, আকাশ ও জেলার মানচিত্র এবং স্যাটেলাইট স্তর এআই-তৈরি চিত্র, পর্দায় চিহ্নিত।', 'Organisations (Haor Unnayan Sangstha, Sabuj General Insurance) are fictional. Sums insured and payout factors are illustrative.': 'প্রতিষ্ঠানগুলো (হাওর উন্নয়ন সংস্থা, সবুজ জেনারেল ইন্স্যুরেন্স) কাল্পনিক। বীমার পরিমাণ ও পেআউট গুণক উদাহরণমাত্র।',
  'Planned architecture (text only)': 'পরিকল্পিত কাঠামো (শুধু লেখা)', 'Phone app (PWA).': 'ফোন অ্যাপ (পিডব্লিউএ)।', 'A Field Officer app keeps an on-device queue of claims, plot boundaries and photos, runs the blur and quality gate locally, and syncs when a connection returns.': 'মাঠকর্মীর অ্যাপ ডিভাইসে দাবি, জমির সীমানা ও ছবির তালিকা রাখে, ঝাপসা ও মান পরীক্ষা সেখানেই চালায়, আর সংযোগ ফিরলে সিঙ্ক করে।',
  'Verification service.': 'যাচাই সেবা।', 'After sync, a pipeline checks photo quality, same-plot geometry and duplicates, classifies growth stage and damage, and cross-checks Sentinel-1 and Sentinel-2 context. It produces a confidence score and a recommendation, never a final decision.': 'সিঙ্কের পর একটি পাইপলাইন ছবির মান, একই জমির জ্যামিতি ও নকল পরীক্ষা করে, বৃদ্ধির ধাপ ও ক্ষতির ধরন নির্ণয় করে এবং সেন্টিনেল-১ ও সেন্টিনেল-২-এর সাথে মেলায়। এটি আস্থার স্কোর ও সুপারিশ দেয়, কখনো চূড়ান্ত সিদ্ধান্ত নয়।',
  'Decision and settlement.': 'সিদ্ধান্ত ও নিষ্পত্তি।', 'Insurer reviewers approve, escalate or reject. Approvals notify the MFI, which applies the payout to the loan first and releases any remainder through bKash. Farmers are told by Bangla SMS and voice.': 'বীমা পর্যালোচকেরা অনুমোদন, উপরে প্রেরণ বা বাতিল করেন। অনুমোদনে এমএফআইকে জানানো হয়, যারা আগে ঋণে টাকা সমন্বয় করে এবং বাকি টাকা বিকাশে ছাড় করে। কৃষককে বাংলা এসএমএস ও ভয়েসে জানানো হয়।',
  'Data.': 'তথ্য।', 'A relational store holds farmers, plots, photos, claims and the audit trail. Backend, database and AI code are built after Round 1; this repository is the static mockup only.': 'একটি রিলেশনাল স্টোরে কৃষক, জমি, ছবি, দাবি ও অডিট ট্রেইল থাকবে। ব্যাকএন্ড, ডেটাবেস ও এআই কোড রাউন্ড ১-এর পরে তৈরি হবে; এই রিপোজিটরি শুধু স্ট্যাটিক মকআপ।', 'Back to the demo': 'ডেমোতে ফিরুন',

  // summary
  'Demo summary · {id}': 'ডেমোর সারসংক্ষেপ · {id}', 'The claim is settled': 'দাবি নিষ্পত্তি হয়েছে', 'The claim was rejected': 'দাবি বাতিল হয়েছে', 'The claim so far': 'দাবির এখন পর্যন্ত অবস্থা', '{n} of 4 workspaces have completed their part. All figures are demo data.': '৪টি ওয়ার্কস্পেসের মধ্যে {n}টি নিজেদের অংশ শেষ করেছে। সব সংখ্যা ডেমো তথ্য।',
  'Nothing to summarise yet': 'সারসংক্ষেপ করার মতো কিছু নেই', 'Start the guided demo': 'গাইডেড ডেমো শুরু করুন', 'Nothing to summarise yet. Start the guided demo: file the flood claim from the Field Officer app.': 'সারসংক্ষেপ করার মতো কিছু নেই। গাইডেড ডেমো শুরু করুন: মাঠকর্মীর অ্যাপ থেকে বন্যার দাবি জমা দিন।',
  Payout: 'পেআউট', 'Loan first, then the farmer': 'আগে ঋণ, তারপর কৃষক', 'Applied to the loan': 'ঋণে সমন্বয়', '(outstanding balance incl. service charge, illustrative)': '(সার্ভিস চার্জসহ বকেয়া, উদাহরণ)', "To the farmer's bKash": 'কৃষকের বিকাশে', 'Back to the start': 'শুরুতে ফিরুন',

  // profile pages
  'Your account in this workspace': 'এই ওয়ার্কস্পেসে আপনার অ্যাকাউন্ট', Organisation: 'প্রতিষ্ঠান', Office: 'অফিস', Email: 'ইমেইল', 'Member since': 'সদস্য হয়েছেন', Access: 'অধিকার', 'Notify me when': 'আমাকে জানান যখন', 'Preferences stay in this browser tab for the demo.': 'ডেমোর জন্য পছন্দগুলো এই ব্রাউজার ট্যাবেই থাকে।',
  'Open messages': 'বার্তা খুলুন', 'Edit account': 'অ্যাকাউন্ট সম্পাদনা', 'Demo: password and account changes are not connected': 'ডেমো: পাসওয়ার্ড ও অ্যাকাউন্ট পরিবর্তন যুক্ত নেই', 'Dhaka head office': 'ঢাকা প্রধান কার্যালয়', 'Sylhet regional office': 'সিলেট আঞ্চলিক কার্যালয়', 'January 2025': 'জানুয়ারি ২০২৫', 'March 2024': 'মার্চ ২০২৪',
  'Review, approve, reject and escalate claims': 'দাবি পর্যালোচনা, অনুমোদন, বাতিল ও উপরে প্রেরণ', 'View insured loans, settle loans from payouts, export reports': 'বীমাকৃত ঋণ দেখা, পেআউট থেকে ঋণ সমন্বয়, প্রতিবেদন এক্সপোর্ট',
  'New claim reaches the review queue': 'নতুন দাবি পর্যালোচনার তালিকায় পৌঁছায়', 'A claim is escalated by the decision engine': 'সিদ্ধান্ত ইঞ্জিন কোনো দাবি উপরে পাঠায়', 'The MFI replies in Messages': 'এমএফআই বার্তায় উত্তর দেয়', 'Daily summary of decisions': 'সিদ্ধান্তের দৈনিক সারসংক্ষেপ',
  'A field officer enrols a new farmer': 'মাঠকর্মী নতুন কৃষক নিবন্ধন করেন', 'A claim payout is ready to settle': 'কোনো দাবির পেআউট সমন্বয়ের জন্য প্রস্তুত', 'The insurer replies in Messages': 'বীমা কোম্পানি বার্তায় উত্তর দেয়', 'Weekly exposure summary': 'সাপ্তাহিক ঝুঁকির সারসংক্ষেপ',
  
  '01700-000001 (demo)': '০১৭০০-০০০০০১ (ডেমো)', '01700-000002 (demo)': '০১৭০০-০০০০০২ (ডেমো)', 'Policy KVB-POL-B27-00417': 'পলিসি KVB-POL-B27-00417',
  

  // gated pages
  'The insurer has not made a decision on this claim yet.': 'বীমা কোম্পানি এই দাবিতে এখনও কোনো সিদ্ধান্ত নেয়নি।', 'No settlement receipt yet: the payout has not been released. Settle the approved claim in Payouts & recovery first.': 'এখনও রসিদ নেই: পেআউট ছাড় হয়নি। আগে “পেআউট ও আদায়” থেকে অনুমোদিত দাবি সমন্বয় করুন।',
  'No re-visit requested. The insurer asks for one when a claim is sent for human review.': 'কোনো পুনর্পরিদর্শনের অনুরোধ নেই। দাবি মানব পর্যালোচনায় গেলে বীমা কোম্পানি অনুরোধ করে।', 'Not available yet': 'এখনও পাওয়া যায় না',

  // image captions
  'Transplanting-stage paddy seen from the marker-stick position (demo image)': 'মার্কার-কাঠির জায়গা থেকে দেখা রোপণ ধাপের ধান (ডেমো ছবি)', 'Tillering-stage paddy seen from the marker-stick position (demo image)': 'মার্কার-কাঠির জায়গা থেকে দেখা কুশি ধাপের ধান (ডেমো ছবি)', 'Flowering-stage paddy seen from the marker-stick position (demo image)': 'মার্কার-কাঠির জায়গা থেকে দেখা ফুল ধাপের ধান (ডেমো ছবি)', 'Pre-harvest paddy seen from the marker-stick position (demo image)': 'মার্কার-কাঠির জায়গা থেকে দেখা পাকার আগের ধান (ডেমো ছবি)',
  'Flash-flood damage: the paddy field submerged under muddy water (demo image)': 'আকস্মিক বন্যার ক্ষতি: ঘোলা পানিতে ডুবে থাকা ধানের জমি (ডেমো ছবি)', 'Aerial imagery of paddy plots near Shibpur village, Jamalganj (demo imagery)': 'জামালগঞ্জের শিবপুর গ্রামের কাছে ধানের জমির আকাশচিত্র (ডেমো ছবি)', 'Map view of the same paddy plots, river channel and village (demo imagery)': 'একই ধানের জমি, নদীর শাখা ও গ্রামের মানচিত্র ভিউ (ডেমো ছবি)',
  'Sentinel-2 true colour image before the flood (simulated)': 'বন্যার আগের সেন্টিনেল-২ আসল রঙের ছবি (সিমুলেটেড)', 'Sentinel-2 true colour image after the flood (simulated)': 'বন্যার পরের সেন্টিনেল-২ আসল রঙের ছবি (সিমুলেটেড)', 'Sentinel-1 radar backscatter before the flood (simulated)': 'বন্যার আগের সেন্টিনেল-১ রাডার ব্যাকস্ক্যাটার (সিমুলেটেড)', 'Sentinel-1 radar after the flood with detected flood layer (simulated)': 'বন্যার পরের সেন্টিনেল-১ রাডার, শনাক্ত বন্যা স্তরসহ (সিমুলেটেড)',
  'Detected flood mask overlay (simulated)': 'শনাক্ত বন্যার মাস্ক স্তর (সিমুলেটেড)', 'NDVI crop health map before the flood (simulated)': 'বন্যার আগের এনডিভিআই ফসলের স্বাস্থ্য মানচিত্র (সিমুলেটেড)', 'NDVI crop health map after the flood (simulated)': 'বন্যার পরের এনডিভিআই ফসলের স্বাস্থ্য মানচিত্র (সিমুলেটেড)', 'Schematic base map of Sunamganj district: haors, rivers and the Meghalaya hills (demo imagery)': 'সুনামগঞ্জ জেলার প্রতীকী মানচিত্র: হাওর, নদী ও মেঘালয়ের পাহাড় (ডেমো ছবি)',
};
