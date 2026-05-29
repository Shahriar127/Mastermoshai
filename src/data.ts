import { NCTBChapter, ScanSample, StuckStudentReport } from './types';

export const NCTB_CURRICULUM: NCTBChapter[] = [
  {
    id: 'sci_class5_p1',
    class: 'শ্রেণী ৫ (Class 5)',
    subject: 'science',
    titleBn: 'উদ্ভিদ ও সালোকসংশ্লেষণ',
    titleEn: 'Plants & Photosynthesis',
    lessons: [
      {
        id: 'sci_c5_l1',
        title: 'সালোকসংশ্লেষণ কী? (What is Photosynthesis?)',
        content: 'উদ্ভিদ সূর্যের আলো, পানি এবং কার্বন ডাই-অক্সাইড ব্যবহার করে নিজের খাদ্য নিজে তৈরি করে। এই প্রক্রিয়ার নাম সালোকসংশ্লেষণ। উদ্ভিদের সবুজ পাতার ক্লোরোফিল এই খাদ্য তৈরিতে সাহায্য করে। অতিরিক্ত খাদ্য উদ্ভিদ তার কাণ্ড, মূল বা ফলে জমা রাখে যা আমরা খেয়ে থাকি।',
        audioPrompt: 'বন্ধুরা, তোমরা কি জানো গাছ কীভাবে নিজের খাবার তৈরি করে? গাছ তো আমাদের মতো রান্নাঘরে যায় না! তার ক্লোরোফিল নামক সবুজ পাতা দিয়ে সূর্যের আলো ঢেকে খাবার বানায়। একেই সালোকসংশ্লেষণ বলে।',
        quiz: [
          {
            question: 'উদ্ভিদের পাতা সবুজ দেখায় কেন?',
            options: [
              'ক্লোরোফিলের কারণে',
              'অক্সিজেনের কারণে',
              'পানির উপস্থিতির কারণে',
              'নাইট্রোজেনের কারণে'
            ],
            answerIndex: 0,
            explanation: 'ক্লোরোফিলের কারণে উদ্ভিদের পাতা সবুজ দেখায় এবং এটি সূর্যের আলো শোষণ করে খাদ্য উৎপাদন করতে পারে।'
          },
          {
            question: 'সালোকসংশ্লেষণ প্রক্রিয়ায় গাছ কোন গ্যাস গ্রহণ করে?',
            options: [
              'অক্সিজেন',
              'কার্বন ডাই-অক্সাইড',
              'নাইট্রোজেন',
              'হাইড্রোজেন'
            ],
            answerIndex: 1,
            explanation: 'গাছ আমাদের ছেড়ে দেওয়া কার্বন ডাই-অক্সাইড গ্রহণ করে এবং নিজের খাদ্য তৈরি করে অক্সিজেন বাতাসে ছাড়ে।'
          }
        ]
      }
    ]
  },
  {
    id: 'math_class8_p1',
    class: 'শ্রেণী ৮ (Class 8)',
    subject: 'math',
    titleBn: 'প্যাটার্ন ও জ্যামিতি',
    titleEn: 'Patterns & Geometry',
    lessons: [
      {
        id: 'math_c8_l1',
        title: 'ফিবোনাচ্চি সংখ্যা ও জ্যামিতিক প্যাটার্ন (Fibonacci Patterns)',
        content: 'এমন একটি সংখ্যা তালিকা যেখানে প্রতিটি সংখ্যা তার আগের দুটি সংখ্যার সমষ্টি। যেমন: ০, ১, ১, ২, ৩, ৫, ৮, ১৩...। প্রকৃতির ফুল, ঝিনুকের সর্পিলাকার গঠন, এমনকি গাছের ডালপালার বিন্যাসে এই প্যাটার্ন লক্ষ্য করা যায়।',
        audioPrompt: 'গণিত মানেই কিন্তু জাদু! ফিবোনাচ্চি সংখ্যা হলো একটি সংখ্যার সাথে আগের সংখ্যার যোগফলের সিকোয়েন্স। যেমন ০ আর ১ যোগ করলে ১, আবার ১ আর ১ যোগ করলে হয় ২। এভাবে ৫ আর ৮ যোগ করলে হয় ১৩!',
        quiz: [
          {
            question: '০, ১, ১, ২, ৩, ৫, ৮ এর পরের ফিবোনাচ্চি সংখ্যাটি কত?',
            options: ['১০', '১১', '১২', '১৩'],
            answerIndex: 3,
            explanation: '৫ এবং ৮ যোগ করলে ১৩ পাওয়া যায়, তাই পরবর্তী সংখ্যাটি ১৩।'
          },
          {
            question: 'কোন জ্যামিতিক প্যাটার্নে ফিবোনাচ্চি সংখ্যার অনুপাত দেখতে পাই?',
            options: [
              'সর্পিলাকার গোল্ডেন স্পাইরাল',
              'সোজা চতুর্ভুজ',
              'ত্রিভুজাকার কোণ',
              'বৃত্তাকার পরিধি'
            ],
            answerIndex: 0,
            explanation: 'গোল্ডেন স্পাইরালে ফিবোনাচ্চি সংখ্যার অনুপাত স্পষ্ট ফুটে ওঠে, যা প্রকৃতির অনেক সর্পিলাকার অংশে দেখা যায়।'
          }
        ]
      }
    ]
  },
  {
    id: 'beng_class3_p1',
    class: 'শ্রেণী ৩ (Class 3)',
    subject: 'bengali',
    titleBn: 'আমাদের ভাষা আন্দোলনের গল্প',
    titleEn: 'Our Language Movement',
    lessons: [
      {
        id: 'beng_c3_l1',
        title: 'একুশে ফেব্রুয়ারির মহিমা',
        content: '১৯৫২ সালের ২১শে ফেব্রুয়ারি আমাদের বীর সন্তানেরা বাংলা ভাষার মর্যাদার জন্য বুকের রক্ত ঢেলে দিয়েছিলেন। সালাম, বরকত, রফিক, জব্বার এবং আরও অনেকে শহীদ হন। এটি এখন আন্তর্জাতিক মাতৃভাষা দিবস হিসেবে সারা বিশ্বে পালিত হয়।',
        audioPrompt: 'ছোট্ট বন্ধুরা, আমরা যে আজ বাংলায় সুন্দর করে কৌতুক বলি, গল্প করি—এই মায়ের ভাষা বাংলাকে রক্ষা করতে কিন্তু আমাদের দাদুরা রক্ত দিয়েছিলেন। তাঁদের এই ত্যাগের কথা মনে রাখতে আমরা প্রতি বছর শহীদ মিনারে ফুল দিতে যাই।',
        quiz: [
          {
            question: 'বিশ্বজুড়ে একুশে ফেব্রুয়ারি কী দিবস হিসেবে পালিত হয়?',
            options: [
              'আন্তর্জাতিক মাতৃভাষা দিবস',
              'জাতীয় সাহিত্য দিবস',
              'বিশ্ব মানবাধিকার দিবস',
              'আন্তর্জাতিক শিক্ষক দিবস'
            ],
            answerIndex: 0,
            explanation: '১৯৯৯ সালে ইউনেস্কো আমাদের একুশে ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবস হিসেবে ঘোষণা করে।'
          }
        ]
      }
    ]
  },
  {
    id: 'eng_class6_p1',
    class: 'শ্রেণী ৬ (Class 6)',
    subject: 'english',
    titleBn: 'Part of Speech - Noun and Verb',
    titleEn: 'Parts of Speech',
    lessons: [
      {
        id: 'eng_c6_l1',
        title: 'Identifying Action Words (Verbs)',
        content: 'A Noun is a naming word (e.g., Sundarbans, Padma, Karim) and a Verb makes an action or a state (e.g., run, write, read, sing). To make a proper English sentence, you always need a Verb.',
        audioPrompt: 'Hello learning stars! In English, every action you do is a Verb. For example "I eat of rice" - here "eat" is the action! If you walk to school, "walk" is the verb.',
        quiz: [
          {
            question: 'Identify the verb in: "The student reads a science book."',
            options: ['student', 'reads', 'science', 'book'],
            answerIndex: 1,
            explanation: '"reads" refers to the action of reading, so it is the verb in this sentence.'
          }
        ]
      }
    ]
  }
];

export const SCAN_SAMPLES: ScanSample[] = [
  {
    id: 'sample_photosynthesis',
    label: 'বিজ্ঞান বই: পাতা ২৮ (সালোকসংশ্লেষণ চিত্র)',
    type: 'diagram',
    imageUrl: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=600&auto=format&fit=crop',
    defaultExplanation: 'এটি বিজ্ঞান অধ্যায়ের সালোকসংশ্লেষণ প্রক্রিয়ার একটি চিত্র। সূর্যালোক পাতাটির উপর পতিত হচ্ছে, পাতা বাতাস থেকে কার্বন ডাই-অক্সাইড গ্রহণ করছে এবং মূল দ্বারা শোষিত পানি কান্ড হয়ে পাতায় পৌঁছাচ্ছে। এখানে পানি ও কার্বন ডাই-অক্সাইড ভেঙে গ্লুকোজ ও অক্সিজেন তৈরি হচ্ছে।'
  },
  {
    id: 'sample_geometry',
    label: 'গণিত খাতা: ত্রিভুজের ক্ষেত্রফল নির্ণয়',
    type: 'formula',
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=600&auto=format&fit=crop',
    defaultExplanation: 'চিত্রটিতে একটি সমকোণী ত্রিভুজ আঁকা আছে যার ভূমি ৮ সে.মি. এবং উচ্চতা ৬ সে.মি.। ত্রিভুজটির ক্ষেত্রফল নির্ণয়ের সূত্রটি হলো: ১/২ × ভূমি × উচ্চতা। অর্থাৎ ১/২ × ৮ × ৬ = ২৪ বর্গ সে.মি.।'
  },
  {
    id: 'sample_english_story',
    label: 'ইংরেজি বই: \"The Honest Woodcutter\"',
    type: 'text',
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=600&auto=format&fit=crop',
    defaultExplanation: 'The text tells a classic moral fable about a woodcutter who drops his iron axe in a river. A river fairy appears with silver and gold axes, but the honest woodcutter only accepts his original iron axe, receiving all three as a reward.'
  }
];

export const MOCK_STUCK_REPORTS: StuckStudentReport[] = [
  {
    studentName: 'মং মারমা (Mong Marma)',
    subject: 'শতকরা ও অনুপাত (Math)',
    chapter: 'অধ্যায় ৫: হিসাব নিকাশ',
    lastAttemptDate: '২৮ মে, ২০২৬',
    status: 'critical',
    issuesCount: 4
  },
  {
    studentName: 'আবির হোসেন (Abir Hossain)',
    subject: 'সালোকসংশ্লেষণ (Science)',
    chapter: 'অধ্যায় ২: উদ্ভিদ জগত',
    lastAttemptDate: '২৭ মে, ২০২৬',
    status: 'warning',
    issuesCount: 2
  },
  {
    studentName: 'উপমা চাকমা (Upoma Chakma)',
    subject: 'Noun and Verbs (English)',
    chapter: 'Unit 3: My Daily Routine',
    lastAttemptDate: '২৯ মে, ২০২৬',
    status: 'completed',
    issuesCount: 0
  },
  {
    studentName: 'রিমু গারো (Rimu Garo)',
    subject: 'হৃদযন্ত্রের কাজ (Science)',
    chapter: 'অধ্যায় ৮: দেহ কাঠামো',
    lastAttemptDate: '২৬ মে, ২০২৬',
    status: 'critical',
    issuesCount: 3
  }
];

export const DIALECT_GREETINGS: Record<string, { welcome: string; status: string; voiceWelcome: string }> = {
  bangla: {
    welcome: 'আসসালামু আলাইকুম / নমস্কার। মাস্টারমশাই শিক্ষাকেন্দ্রে তোমাকে স্বাগতম!',
    status: 'চলুন একসাথে মাতৃভাষায় শিখি!',
    voiceWelcome: 'ছোট বন্ধুরা, আমি তোমাদের মাস্টারমশাই। আজকে আমরা নতুন কী শিখবো বলো তো?'
  },
  chakma: {
    welcome: 'জুজু চেই! মাস্টারমশাইয়ত তুমারে সাবগতম!',
    status: 'আইয়ো একলগে চিঙি ভাষালৈ শিকোন করি!',
    voiceWelcome: 'নমস্কার পেক্কান। মুই তুমার মাস্টারমশাই। আইজ্যা আমে নতুন কী শিকিবো কমো চেই?'
  },
  marma: {
    welcome: 'কাই চোজু বে! মাস্টারমশাইতে নোঙহ্লাবা পা রে!',
    status: 'দউ দো কাই নে মার্মা বা চাগে চা লো মে!',
    voiceWelcome: 'মাস্টারমশাই কাইয়া ম্রঙবা রে। আইজ্যা আমে কী পইত্যে রে কমো?'
  },
  garo: {
    welcome: 'মিতিলিম্! মাস্টারমশাইয়োনা দংচিপা রে!',
    status: 'না আন নি আচিক কুসিকচি আচিকা কুসিকচি স্কোনি!',
    voiceWelcome: 'না আংনি মাস্টারমশাই। আচিকচি গীত সেঙ্গা নতুন স্কোনি?'
  }
};
