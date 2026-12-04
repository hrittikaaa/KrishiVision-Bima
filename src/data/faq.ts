import type { IconName } from '@/components/ui/Icon';
import type { Lang } from '@/lib/types';

export const OFFICER = { name: { bn: 'নাসরিন আক্তার', en: 'Nasrin Akter' }, tel: { bn: '০১৭১১-০০০২০৯', en: '01711-000209' } } as const;

export interface Faq { icon: IconName; tint: string; q: string; a: string; /** The phrase in `a` a farmer must not miss. */ hl: string }

export const FAQ: Record<Lang, Faq[]> = {
  bn: [
    { icon: 'camera', tint: 'tint-coral c-coral', q: 'ক্ষতি হলে কী করব?', a: 'ক্ষতির ৭২ ঘণ্টার মধ্যে আপনার মাঠকর্মীকে জানান। তিনি আপনার জমির ছবি তুলবেন।', hl: '৭২ ঘণ্টার মধ্যে' },
    { icon: 'wallet', tint: 'tint-leaf c-leaf', q: 'টাকা কখন পাব?', a: 'সাধারণত ২–৩ দিনে বীমা কোম্পানি সিদ্ধান্ত দেয়। অনুমোদন হলে আগে আপনার ঋণ শোধ হবে, বাকি টাকা বিকাশে যাবে।', hl: '২–৩ দিনে' },
    { icon: 'alert', tint: 'tint-amber c-amber', q: 'দাবি অনুমোদিত না হলে?', a: 'এসএমএসে কারণ জানানো হবে। মাঠকর্মীর সাথে কথা বলুন; ঋণ পুনঃতফসিলের সুযোগ থাকতে পারে।', hl: 'এসএমএসে কারণ জানানো হবে' },
  ],
  en: [
    { icon: 'camera', tint: 'tint-coral c-coral', q: 'What do I do if my crop is damaged?', a: 'Tell your field officer within 72 hours. They will photograph your field.', hl: 'within 72 hours' },
    { icon: 'wallet', tint: 'tint-leaf c-leaf', q: 'When will I get the money?', a: 'The insurer usually decides in 2–3 days. If approved, your crop loan is repaid first and the rest goes to your bKash.', hl: '2–3 days' },
    { icon: 'alert', tint: 'tint-amber c-amber', q: 'What if my claim is not approved?', a: 'You will get an SMS with the reason. Talk to your field officer; the loan may be rescheduled.', hl: 'SMS with the reason' },
  ],
};
