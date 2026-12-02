import type { BadgeKind, Lang, Stage } from '@/lib/types';

export interface FarmerStrings {
  appSub: string; hello: string; name: string; policyActive: string; season: string; insuredTitle: string; insuredSub: string;
  sumInsured: string; field: string; fieldVal: string; mfiLine: string; myClaim: string; seeDetails: string; callOfficer: string;
  officerName: string; listen: string; listenSub: string; policyTitle: string; covered: string; photosTitle: string; claimTitle: string;
  noClaim: string; noClaimSub: string; now: string; payTitle: string; payExplain: string; approvedAmt: string; loanRepay: string;
  toYou: string; legendLoan: string; legendYou: string; bkashTo: string; illustrative: string; msgTitle: string; voice: string;
  inApp: string; channelsNote: string;
}

export const FARMER_T: Record<Lang, FarmerStrings> = {
  bn: {
    appSub: 'ফসল বীমা', hello: 'শুভ সকাল,', name: 'রহিম উদ্দিন', policyActive: 'বীমা চালু আছে', season: 'বোরো ২০২৭',
    insuredTitle: 'আপনার বোরো ধান বীমা করা আছে', insuredSub: 'শিবপুরের মাঠ · ০.৭১ একর', sumInsured: 'বীমার পরিমাণ', field: 'বীমাকৃত জমি', fieldVal: '০.৭১ একর',
    mfiLine: 'হাওর উন্নয়ন সংস্থা (ডেমো) · জামালগঞ্জ শাখা', myClaim: 'আমার দাবি', seeDetails: 'বিস্তারিত দেখুন', callOfficer: 'মাঠকর্মীকে ফোন', officerName: 'নাসরিন আক্তার',
    listen: 'বার্তা শুনুন', listenSub: 'ভয়েস ও এসএমএস', policyTitle: 'আমার বীমা', covered: 'যেসব ক্ষতি কভার করে', photosTitle: 'ফসলের ছবির রেকর্ড',
    claimTitle: 'দাবির অবস্থা', noClaim: 'কোনো দাবি নেই', noClaimSub: 'ক্ষতি হলে ৭২ ঘণ্টার মধ্যে মাঠকর্মীকে জানান।', now: 'এখন কী হচ্ছে',
    payTitle: 'টাকা কীভাবে ভাগ হবে', payExplain: 'দাবি অনুমোদিত হলে প্রথমে বকেয়া কৃষিঋণ পরিশোধ হবে। বাকি টাকা আপনার বিকাশ অ্যাকাউন্টে যাবে।',
    approvedAmt: 'অনুমোদিত দাবি', loanRepay: 'কৃষিঋণ পরিশোধ', toYou: 'আপনার বিকাশে', legendLoan: 'ঋণ পরিশোধ', legendYou: 'আপনি পাবেন', bkashTo: 'যে বিকাশ নম্বরে যাবে',
    illustrative: 'ডেমো হিসাব — প্রকৃত পরিমাণ পলিসির শর্তে ঠিক হয়।', msgTitle: 'বার্তা', voice: 'ভয়েস কল', inApp: 'অ্যাপ', channelsNote: 'সব জরুরি খবর এসএমএস-এও আসে',
  },
  en: {
    appSub: 'Crop insurance', hello: 'Good morning,', name: 'Rahim Uddin', policyActive: 'Insurance active', season: 'Boro 2027',
    insuredTitle: 'Your Boro rice is insured', insuredSub: 'Shibpur field · 0.71 acre', sumInsured: 'Sum insured', field: 'Insured field', fieldVal: '0.71 acre',
    mfiLine: 'Haor Unnayan Sangstha (demo) · Jamalganj branch', myClaim: 'My claim', seeDetails: 'See details', callOfficer: 'Call field officer', officerName: 'Nasrin Akter',
    listen: 'Listen to updates', listenSub: 'Voice and SMS', policyTitle: 'My insurance', covered: 'Damage that is covered', photosTitle: 'Crop photo record',
    claimTitle: 'Claim status', noClaim: 'No claims', noClaimSub: 'If your crop is damaged, tell your field officer within 72 hours.', now: 'What is happening now',
    payTitle: 'How the money is shared', payExplain: 'When a claim is approved, the outstanding crop loan is settled first. Any remaining payout is transferred to your bKash wallet.',
    approvedAmt: 'Approved claim', loanRepay: 'Crop loan repaid', toYou: 'To your bKash', legendLoan: 'Loan repaid', legendYou: 'You receive', bkashTo: 'bKash number',
    illustrative: 'Demo figures — real amounts follow the policy terms.', msgTitle: 'Messages', voice: 'Voice call', inApp: 'App', channelsNote: 'Important updates also come by SMS',
  },
};

export const FARMER_COVERED: Record<Lang, [label: string, icon: 'waves' | 'hail' | 'wind' | 'bug'][]> = {
  bn: [['বন্যা', 'waves'], ['আকস্মিক বন্যা', 'waves'], ['শিলাবৃষ্টি', 'hail'], ['ঝড়ে ধান হেলে পড়া', 'wind'], ['দৃশ্যমান পোকার ক্ষতি', 'bug']],
  en: [['Flood', 'waves'], ['Flash flood', 'waves'], ['Hail', 'hail'], ['Storm lodging', 'wind'], ['Visible pest damage', 'bug']],
};
export const STAGE_BN = ['রোপণ', 'কুশি', 'ফুল', 'পাকার আগে'] as const;

export const TRACK_LABELS: Record<Lang, string[]> = {
  bn: ['দাবি জমা হয়েছে', 'ছবি পরীক্ষা করা হচ্ছে', 'বীমা কোম্পানির পর্যালোচনা', 'অনুমোদিত', 'টাকা পাঠানো হচ্ছে', 'সম্পন্ন'],
  en: ['Claim submitted', 'Photos checked', 'Insurer review', 'Approved', 'Payout processing', 'Completed'],
};
export const TRACK_REJECTED_LABEL: Record<Lang, string> = { bn: 'অনুমোদিত হয়নি', en: 'Not approved' };

/** Sub-lines per tracker step. Keys with a stage suffix override the default for that stage. */
export const TRACK_SUBS: Record<Lang, Record<string, string>> = {
  bn: {
    '0': '১২ এপ্রিল, সকাল ৯:৪৮', '0:queued': 'মাঠকর্মীর ফোনে সংরক্ষিত — নেটওয়ার্ক পেলে পাঠানো হবে',
    '1': 'আপনার জমির ছবি ঠিক আছে কিনা দেখা হচ্ছে', '2': 'বীমা কর্মকর্তা প্রমাণ দেখছেন', '2:human': 'একজন বিশেষজ্ঞ দেখছেন; মাঠকর্মী আবার আসতে পারেন',
    '3': '১৪ এপ্রিল', '3:rejected': 'অনুমোদিত হয়নি — কারণ এসএমএসে পাঠানো হয়েছে', '4': 'আগে কৃষিঋণ, তারপর বিকাশে', '5': '৳৩,৭৫০ বিকাশে পাঠানো হয়েছে',
  },
  en: {
    '0': '12 Apr, 9:48 am', '0:queued': "Saved on the officer's phone — will be sent when there is network",
    '1': 'Checking that the photos are clear and from your field', '2': 'An insurance officer is reviewing', '2:human': 'A specialist is looking; the officer may visit again',
    '3': '14 Apr', '3:rejected': 'Not approved — the reason was sent by SMS', '4': 'Loan first, then your bKash', '5': 'Tk 3,750 sent to your bKash',
  },
};

export interface ClaimCardCopy { title: string; sub: string; badge: BadgeKind; status: string }
export const CLAIM_CARD: Record<Lang, Record<Exclude<Stage, 'none'>, ClaimCardCopy>> = {
  bn: {
    queued: { title: 'ক্ষতির তথ্য নেওয়া হয়েছে', sub: 'নেটওয়ার্ক পেলে পাঠানো হবে', badge: 'b-amber', status: 'অপেক্ষায়' },
    verifying: { title: 'ছবি পরীক্ষা করা হচ্ছে', sub: 'আপনার বীমা দাবি যাচাই করা হচ্ছে', badge: 'b-sky', status: 'চলছে' },
    review: { title: 'বীমা কোম্পানি দেখছে', sub: 'সাধারণত ২–৩ দিন লাগে', badge: 'b-sky', status: 'চলছে' },
    human: { title: 'বিশেষজ্ঞ দেখছেন', sub: 'মাঠকর্মী আবার আসতে পারেন', badge: 'b-amber', status: 'চলছে' },
    approved: { title: 'দাবি অনুমোদিত হয়েছে', sub: 'আগে ঋণ সমন্বয়, তারপর বিকাশে টাকা', badge: 'b-green', status: 'অনুমোদিত' },
    paid: { title: 'টাকা পাঠানো হয়েছে', sub: '৳৩,৭৫০ আপনার বিকাশে', badge: 'b-green', status: 'সম্পন্ন' },
    rejected: { title: 'দাবি অনুমোদিত হয়নি', sub: 'মাঠকর্মীর সাথে কথা বলুন', badge: 'b-red', status: 'বাতিল' },
  },
  en: {
    queued: { title: 'Damage recorded', sub: 'Will be sent when there is network', badge: 'b-amber', status: 'Waiting' },
    verifying: { title: 'Photos being checked', sub: 'Your insurance claim is being verified', badge: 'b-sky', status: 'In progress' },
    review: { title: 'Insurer is reviewing', sub: 'Usually takes 2–3 days', badge: 'b-sky', status: 'In progress' },
    human: { title: 'A specialist is reviewing', sub: 'The field officer may visit again', badge: 'b-amber', status: 'In progress' },
    approved: { title: 'Your claim is approved', sub: 'Loan settled first, then money to bKash', badge: 'b-green', status: 'Approved' },
    paid: { title: 'Money sent', sub: 'Tk 3,750 to your bKash', badge: 'b-green', status: 'Completed' },
    rejected: { title: 'Claim not approved', sub: 'Please talk to your field officer', badge: 'b-red', status: 'Not approved' },
  },
};

export type MsgKey = 'paid' | 'voice' | 'approved' | 'rejected' | 'human' | 'received' | 'queuedApp' | 'preharvest' | 'policy';
export const MESSAGES: Record<Lang, Record<MsgKey, { text: string; time: string }>> = {
  bn: {
    paid: { text: 'আপনার কৃষিঋণ ৳২৬,২৫০ বীমার টাকা থেকে সমন্বয় করা হয়েছে। অবশিষ্ট ৳৩,৭৫০ আপনার বিকাশ অ্যাকাউন্টে পাঠানো হয়েছে।', time: '১৪ এপ্রিল, ১১:২৫' },
    voice: { text: 'স্বয়ংক্রিয় কল: দাবি অনুমোদনের খবর ও টাকা ভাগের নিয়ম বাংলায় শোনানো হয়েছে।', time: '১৪ এপ্রিল, ১১:০৭ · ৪৫ সেকেন্ড' },
    approved: { text: 'আপনার বীমা দাবি অনুমোদিত হয়েছে। প্রথমে বকেয়া কৃষিঋণ সমন্বয় হবে। অবশিষ্ট অর্থ আপনার বিকাশ অ্যাকাউন্টে পাঠানো হবে।', time: '১৪ এপ্রিল, ১১:০৬' },
    rejected: { text: 'দুঃখিত, আপনার বীমা দাবি অনুমোদিত হয়নি। কারণ ও পরবর্তী করণীয় জানতে মাঠকর্মী নাসরিন আক্তারের সাথে যোগাযোগ করুন।', time: '১৪ এপ্রিল, ১১:০৬' },
    human: { text: 'আপনার দাবি একজন বিশেষজ্ঞ পর্যালোচনা করছেন। প্রয়োজনে মাঠকর্মী আবার আপনার জমিতে আসবেন।', time: '১৩ এপ্রিল, ১৬:২০' },
    received: { text: 'আপনার বোরো ধানের ক্ষতির ছবি পাওয়া গেছে। আপনার বীমা দাবি যাচাই করা হচ্ছে।', time: '১২ এপ্রিল, ০৯:৫০' },
    queuedApp: { text: 'মাঠকর্মী আপনার জমির ক্ষতির ছবি তুলেছেন। নেটওয়ার্ক পেলে দাবি পাঠানো হবে।', time: '১২ এপ্রিল, ০৯:৪৮' },
    preharvest: { text: 'পাকার আগের ছবি তোলা হয়েছে। আপনার ৪টি ছবির রেকর্ড সম্পূর্ণ।', time: '৮ এপ্রিল' },
    policy: { text: 'আপনার বোরো ধানের বীমা চালু হয়েছে। পলিসি নং KVB-POL-B27-00417। প্রিমিয়াম আপনার কৃষিঋণের সাথে যুক্ত।', time: '৪ জানুয়ারি' },
  },
  en: {
    paid: { text: 'Your crop loan of Tk 26,250 has been settled from the insurance payout. The remaining Tk 3,750 has been sent to your bKash account.', time: '14 Apr, 11:25' },
    voice: { text: 'Automated call: approval news and how the money is shared, read out in Bangla.', time: '14 Apr, 11:07 · 45 sec' },
    approved: { text: 'Your insurance claim has been approved. The outstanding crop loan will be settled first. The remaining amount will be sent to your bKash account.', time: '14 Apr, 11:06' },
    rejected: { text: 'Sorry, your insurance claim was not approved. Contact field officer Nasrin Akter for the reason and next steps.', time: '14 Apr, 11:06' },
    human: { text: 'A specialist is reviewing your claim. The field officer may visit your field again.', time: '13 Apr, 16:20' },
    received: { text: 'Photos of the damage to your Boro rice have been received. Your insurance claim is being verified.', time: '12 Apr, 09:50' },
    queuedApp: { text: 'Your field officer photographed the damage. The claim will be sent when there is network.', time: '12 Apr, 09:48' },
    preharvest: { text: 'Pre-harvest photo taken. Your 4-photo record is complete.', time: '8 Apr' },
    policy: { text: 'Your Boro rice insurance is active. Policy no. KVB-POL-B27-00417. The premium is included in your crop loan.', time: '4 Jan' },
  },
};

export const GUIDE_COPY: Record<Stage, { step: string; title: string; text: string; cta: string }> = {
  none: { step: '1 of 5', title: 'File the flood claim', text: 'In the Field Officer app, open File Damage Claim, capture a damage photo (the first shot fails the blur check on purpose), then submit.', cta: 'Open claim form' },
  queued: { step: '1 of 5', title: 'Reconnect to sync', text: 'The claim is saved on the phone but has not reached the insurer. Go back online to sync it.', cta: 'Go online & sync' },
  verifying: { step: '2 of 5', title: 'AI verification is running', text: 'Six checks run in sequence. Watch the claim arrive in the insurer queue.', cta: 'Open insurer queue' },
  review: { step: '3 of 5', title: 'Review the evidence and decide', text: 'Drag the before/after slider, expand the AI stages, switch satellite layers, then approve.', cta: 'Open claim review' },
  human: { step: '3 of 5', title: 'Escalated to a human assessor', text: 'Flagged claims go to a person. Approve or reject once reviewed.', cta: 'Back to claim review' },
  approved: { step: '4 of 5', title: 'Settle the loan first', text: 'In the MFI workspace, release the payout: Tk 26,250 settles the loan and Tk 3,750 goes to bKash.', cta: 'Open MFI payouts' },
  paid: { step: '5 of 5', title: 'See what Rahim receives', text: "Open the farmer's phone to read the Bangla SMS and the payout breakdown.", cta: 'Open farmer messages' },
  rejected: { step: 'end', title: 'Claim rejected', text: 'Rahim gets a plain-Bangla SMS with next steps. Reset the demo to try the approval path.', cta: 'Open farmer view' },
};
