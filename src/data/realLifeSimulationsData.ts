import { CEFRLevel } from '../types';

export interface DialogueOption {
  textEn: string;
  textAr: string;
  isOptimal: boolean;
  score: number;
  feedbackAr: string;
  nextStepId?: string;
}

export interface SimulationTurn {
  id: string;
  speaker: string;
  speakerRole: string;
  speakerAvatar?: string;
  textEn: string;
  textAr: string;
  options: DialogueOption[];
  expectedKeywordsForFreeText?: string[];
  grammarTipAr?: string;
}

export interface SimulationScenario {
  id: string;
  title: string;
  titleAr: string;
  category: 'travel' | 'hospitality' | 'healthcare' | 'daily' | 'professional';
  categoryAr: string;
  level: CEFRLevel;
  locationName: string;
  locationIcon: string;
  backdropImage: string;
  // Optional dialogue-matched photo shown in full instead of the dimmed backdrop.
  topicPhoto?: string;
  descriptionAr: string;
  keyVocabulary: { en: string; ar: string; phonetic?: string }[];
  turns: SimulationTurn[];
  rewardXp: number;
}

export const REAL_LIFE_SCENARIOS: SimulationScenario[] = [
  {
    "id": "sim-airport-checkin",
    "title": "Airport Check-in & Baggage Drop",
    "titleAr": "إنهاء إجراءات المطار وتسليم الحقائب",
    "category": "travel",
    "categoryAr": "السفر والمطارات",
    "level": "A2",
    "locationName": "Cairo International Airport - Terminal 3",
    "locationIcon": "",
    "backdropImage": "/images/reallife/sim-airport-checkin.webp",
    "descriptionAr": "تعلم كيف تتحدث مع موظف الطيران عند شباك التذاكر، تسليم الأمتعة، واختيار مقعد الطائرة المفضل بثقة.",
    "keyVocabulary": [
      {
        "en": "Boarding pass",
        "ar": "بطاقة صعود الطائرة",
        "phonetic": "/ˈbɔːrdɪŋ pæs/"
      },
      {
        "en": "Window seat",
        "ar": "مقعد بجانب النافذة",
        "phonetic": "/ˈwɪndoʊ siːt/"
      },
      {
        "en": "Aisle seat",
        "ar": "مقعد بجانب الممر",
        "phonetic": "/aɪl siːt/"
      },
      {
        "en": "Luggage / Baggage",
        "ar": "حقائب السفر والأمتعة",
        "phonetic": "/ˈlʌɡɪdʒ/"
      },
      {
        "en": "Carry-on bag",
        "ar": "حقيبة اليد المسموح بها في الطائرة",
        "phonetic": "/ˈkæri ɒn/"
      }
    ],
    "rewardXp": 120,
    "turns": [
      {
        "id": "turn-1",
        "speaker": "Sarah Jenkins",
        "speakerRole": "Airline Ground Agent",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Good morning! Welcome to British Airways. May I please have your passport and booking reference?",
        "textAr": "صباح الخير! مرحباً بكم على متن الخطوط الجوية البريطانية. هل يمكنني الحصول على جواز سفرك ورقم الحجز من فضلك؟",
        "grammarTipAr": "ممكن تبدأ بتحية لو مناسبة، وتقول مثلاً: \"Here you go\" وإنت بتقدّم المستندات. دي أمثلة، مش بداية إلزامية لكل رد مهذب.",
        "expectedKeywordsForFreeText": [
          "here",
          "passport",
          "booking",
          "morning"
        ],
        "options": [
          {
            "textEn": "Good morning! Here is my passport and e-ticket confirmation.",
            "textAr": "صباح الخير! تفضلي جواز سفري وتأكيد التذكرة الإلكترونية.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "ممتاز جداً! صياغة طبيعية ومهذبة للغاية كما يتحدث أهل اللغة."
          },
          {
            "textEn": "Take passport and ticket now.",
            "textAr": "خذي الجواز والتذكرة الآن.",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "الطلب هنا مباشر وجاف. ممكن تقدّم المستندات بصيغة \"Here is my passport.\" دي صيغة مناسبة للموقف، مش الصيغة الوحيدة المهذبة."
          },
          {
            "textEn": "Yes, I am having passport in pocket.",
            "textAr": "نعم، أنا أملك جواز سفر في جيبي.",
            "isOptimal": false,
            "score": 5,
            "feedbackAr": "فعل have بمعنى الملكية هو stative verb ولا يفضل وضعه في المضارع المستمر am having."
          },
          {
            "textEn": "Here is my restaurant reservation.",
            "textAr": "ده حجز المطعم بتاعي.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الموظفة طلبت جواز السفر ومرجع حجز الطيران، مش حجز مطعم."
          }
        ]
      },
      {
        "id": "turn-2",
        "speaker": "Sarah Jenkins",
        "speakerRole": "Airline Ground Agent",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Thank you. Do you have any luggage to check in today, or just this carry-on bag?",
        "textAr": "شكراً لك. هل لديك أي حقائب ترغب في شحنها اليوم، أم مجرد هذه الحقيبة المحمولة؟",
        "grammarTipAr": "للإشارة لعدد الحقائب: \"I have two bags to check in\".",
        "expectedKeywordsForFreeText": [
          "bags",
          "suitcases",
          "carry",
          "check"
        ],
        "options": [
          {
            "textEn": "My suitcase has already boarded the plane by itself.",
            "textAr": "شنطتي ركبت الطيارة لوحدها بالفعل.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الشنطة مش بتسافر لوحدها. وضّح إذا كنت هتسلّمها ولا هتاخدها معاك."
          },
          {
            "textEn": "I have one suitcase to check in, and this backpack as a carry-on.",
            "textAr": "لدي حقيبة سفر واحدة لشحنها، وهذه الحقيبة كحقيبة يد محمولة.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "إجابة مثالية ودقيقة بمصطلحات السفر المعتمدة."
          },
          {
            "textEn": "No check in bag, all bags with me inside plane.",
            "textAr": "لا حقائب شحن، كل الحقائب معي داخل الطائرة.",
            "isOptimal": false,
            "score": 4,
            "feedbackAr": "قواعدياً ضعيفة، الأصح أن تقول: Just this carry-on bag, please."
          },
          {
            "textEn": "I would like a window seat, please.",
            "textAr": "عايز كرسي جنب الشباك، من فضلك.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "السؤال دلوقتي عن الحقائب، مش نوع المقعد."
          }
        ]
      },
      {
        "id": "turn-3",
        "speaker": "Sarah Jenkins",
        "speakerRole": "Airline Ground Agent",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Would you prefer a window seat or an aisle seat for this flight?",
        "textAr": "هل تفضل مقعداً بجوار النافذة أم مقعداً بجانب الممر لهذه الرحلة؟",
        "grammarTipAr": "ممكن تعبّر عن تفضيلك بـ \"I would prefer a window seat\" أو ترد باختصار: \"A window seat, please\". اختار رد يناسب السؤال.",
        "expectedKeywordsForFreeText": [
          "window",
          "aisle",
          "prefer",
          "please"
        ],
        "options": [
          {
            "textEn": "I would prefer a table by the window.",
            "textAr": "أفضل ترابيزة جنب الشباك.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "إحنا في الطيارة. المطلوب window seat مش ترابيزة."
          },
          {
            "textEn": "I would like to check in one suitcase.",
            "textAr": "عايز أسلّم شنطة واحدة.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده رد عن الحقائب، مش اختيار المقعد."
          },
          {
            "textEn": "I would prefer a window seat if possible, please.",
            "textAr": "أفضل مقعداً بجوار النافذة إذا كان متاحاً، من فضلك.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "رائع جداً! استخدام if possible يظهر لباقة عالية في الحديث."
          },
          {
            "textEn": "Give me window!",
            "textAr": "أعطني نافذة!",
            "isOptimal": false,
            "score": 2,
            "feedbackAr": "أسلوب غير لائق في المحادثات الرسمية. استخدم I would prefer a window seat, please."
          }
        ]
      }
    ]
  },
      {
    "id": "sim-restaurant-ordering",
    "title": "Ordering at a Fine Dining Restaurant",
    "titleAr": "طلب الطعام وحجز الطاولة في مطعم راقٍ",
    "category": "hospitality",
    "categoryAr": "الضيافة والمطاعم",
    "level": "B1",
    "locationName": "The Willow Room - London",
    "locationIcon": "",
    "backdropImage": "/images/reallife/restaurant-order-taking.webp",
    "descriptionAr": "أربع محطات في مطعم راقٍ: تأكيد الحجز، طلب المشروب، طلب المقبل والطبق الرئيسي مع ذكر الحساسية، وبعد كده الفاتورة وملاحظة لبقة. تدريب على الإنجليزي في موقف حقيقي.",
    "keyVocabulary": [
      {
        "en": "Appetizer / Starter",
        "ar": "المقبل (الطبق اللي بتبدأ بيه)",
        "phonetic": "/ˈæpɪtaɪzər/"
      },
      {
        "en": "Main course",
        "ar": "الطبق الرئيسي",
        "phonetic": "/meɪn kɔːrs/"
      },
      {
        "en": "Allergic to",
        "ar": "عندي حساسية من",
        "phonetic": "/əˈlɜːrdʒɪk tuː/"
      },
      {
        "en": "Could we have the bill?",
        "ar": "ممكن الحساب، لو سمحت؟",
        "phonetic": "/bɪl/"
      },
      {
        "en": "Sparkling or still water",
        "ar": "مياه فوارة ولا مياه عادية؟",
        "phonetic": "/ˈspɑːrklɪŋ/"
      }
    ],
    "rewardXp": 140,
    "turns": [
      {
        "id": "rest-turn-1",
        "speaker": "Marco Rossi",
        "speakerRole": "Head Waiter",
        "speakerAvatar": "/images/reallife/restaurant-waiter-avatar.webp",
        "textEn": "Good evening, sir. Welcome to The Willow Room. Do you have a reservation for this evening?",
        "textAr": "مساء الخير يا فندم. أهلاً بيك في The Willow Room. عندك حجز لليلة دي؟",
        "grammarTipAr": "لو عندك حجز، ممكن تقول: \"A table for two under the name of...\" وتضيف الاسم المسجّل. دي صيغة مقترحة، وممكن تعرّف الحجز بصياغة تانية واضحة.",
        "expectedKeywordsForFreeText": [
          "reservation",
          "name",
          "table",
          "two"
        ],
        "options": [
          {
            "textEn": "I want food now without table booking.",
            "textAr": "عايز أكل دلوقتي من غير حجز ترابيزة.",
            "isOptimal": false,
            "score": 2,
            "feedbackAr": "الصياغة دي مش مناسبة في مطعم راقٍ. لو مفيش معاك حجز، اسأل: Do you have a table for two available?"
          },
          {
            "textEn": "Could I have the bill, please?",
            "textAr": "ممكن الحساب، من فضلك؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "لسه داخل المطعم والسؤال عن الحجز، فطلب الحساب بدري أوي هنا."
          },
          {
            "textEn": "Yes, my flight leaves at eight.",
            "textAr": "أيوه، رحلتي هتقلع الساعة 8.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "السؤال عن حجز المطعم، مش ميعاد الطيران."
          },
          {
            "textEn": "Good evening. Yes, I have a reservation for two under the name of Karim.",
            "textAr": "مساء الخير. أيوه، عندي حجز لشخصين باسم كريم.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "رد مهذب ومختصر: حيّيت الأول، وأكدت الحجز، وقولت الاسم وكام واحد معاك."
          }
        ]
      },
      {
        "id": "rest-turn-2",
        "speaker": "Marco Rossi",
        "speakerRole": "Head Waiter",
        "speakerAvatar": "/images/reallife/restaurant-waiter-avatar.webp",
        "textEn": "Right this way, please. Here are the menus. Can I start you off with something to drink while you decide?",
        "textAr": "اتفضل من هنا، لو سمحت. دي المنيوهات. تحب أبدألك بمشروب وانت بتختار؟",
        "grammarTipAr": "من صيغ الطلب المهذب هنا: \"Could I have...\" أو \"We would like...\". كمّل باسم الطلب، وممكن تضيف \"please\".",
        "expectedKeywordsForFreeText": [
          "water",
          "drink",
          "sparkling",
          "still",
          "please"
        ],
        "options": [
          {
            "textEn": "Could we please have a bottle of sparkling water with lemon to start?",
            "textAr": "ممكن لو سمحت زجاجة مياه فوارة بالليمون نبدأ بيها؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "طلب مهذب وواضح بـ Could we please have، وكمان حددت نوع المية والكمية."
          },
          {
            "textEn": "Bring me water fast.",
            "textAr": "هاتلي مياه بسرعة.",
            "isOptimal": false,
            "score": 2,
            "feedbackAr": "الأمر مع الاستعجال هنا ممكن يبان حاد مع النادل. طلب زي \"Could we have some water, please?\" ألطف في الموقف ده؛ مش كل صيغة أمر غير مهذبة في كل سياق."
          },
          {
            "textEn": "I have a reservation under Karim.",
            "textAr": "عندي حجز باسم كريم.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الحجز اتأكد خلاص. دلوقتي المطلوب تختار مشروب."
          },
          {
            "textEn": "Could you weigh my suitcase, please?",
            "textAr": "ممكن توزن شنطتي، من فضلك؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "وزن الشنطة موقف مطار، مش طلب مشروب في مطعم."
          }
        ]
      },
      {
        "id": "rest-turn-3",
        "speaker": "Marco Rossi",
        "speakerRole": "Head Waiter",
        "textEn": "Are you ready to order, or would you like a few more minutes? And is there anything you cannot eat?",
        "textAr": "تحب تطلب دلوقتي ولا محتاج كام دقيقة كمان؟ وفيه حاجة مش بتاكلها؟",
        "grammarTipAr": "لما تطلب، \"I'd like...\" أهدى من \"I want...\". ولو عندك حساسية، قول \"I'm allergic to nuts\" وكمّل بـ \"Could you check the sauce?\" عشان تتأكد من المكونات.",
        "expectedKeywordsForFreeText": [
          "starter",
          "main",
          "allergic",
          "salmon",
          "check"
        ],
        "options": [
          {
            "textEn": "Bring me the steak and make it fast.",
            "textAr": "هاتلي الستيك بسرعة.",
            "isOptimal": false,
            "score": 2,
            "feedbackAr": "الأمر المباشر ده مش مناسب في مطعم راقي. الأحسن: Could I have the steak, please?"
          },
          {
            "textEn": "I am allergic to nuts, so I want the soup.",
            "textAr": "عندي حساسية من المكسرات، فعايز الشوربة.",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "ذكرت الحساسية، لكن لسه محددتش الطبق الرئيسي. قول المقبل والرئيسي مع بعض."
          },
          {
            "textEn": "I'd like the soup as a starter, and the grilled salmon for my main. I'm allergic to nuts, so could you check the sauce?",
            "textAr": "عايز الشوربة مقبل، والسلمون المشوي طبق رئيسي. عندي حساسية من المكسرات، ممكن تتأكد من الصوص؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "كده طلبت المقبل والرئيسي، وذكرت الحساسية، وطلبت من النادل يتأكد من الصوص بأدب."
          },
          {
            "textEn": "The bill, please. We are in a hurry.",
            "textAr": "الحساب، من فضلك. إحنا مستعجلين.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "لسه مطلبتش الأكل، فطلب الحساب بدري هنا."
          }
        ],
        "speakerAvatar": "/images/reallife/restaurant-waiter-avatar.webp"
      },
      {
        "id": "rest-turn-4",
        "speaker": "Marco Rossi",
        "speakerRole": "Head Waiter",
        "textEn": "I hope you enjoyed your meal. Would you like to see the dessert menu, or shall I bring the bill?",
        "textAr": "أتمنى تكون استمتعت بالأكل. تحب تشوف منيو الحلويات، ولا أجيبلك الحساب؟",
        "grammarTipAr": "لو عندك ملاحظة، خفّفها بـ \"a little\": الملاحظة تبقى \"The main was a little cold\". وكلمة \"though\" بتربط الملاحظة بالمدح: \"It was lovely, though...\".",
        "expectedKeywordsForFreeText": [
          "lovely",
          "though",
          "cold",
          "bill"
        ],
        "options": [
          {
            "textEn": "The food was bad. Give me the bill.",
            "textAr": "الأكل كان وحش. هات الحساب.",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "طلب الحساب صح، لكن bad مع أمر مباشر بيخلي الملاحظة حادة. خففها بـ a little واطلب بـ Could we have."
          },
          {
            "textEn": "It was lovely, though my main was a little cold. Could we have the bill, please?",
            "textAr": "الأكل كان حلو، بس الطبق الرئيسي كان ساقع شوية. ممكن الحساب، لو سمحت؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "ملاحظة مهذبة: مدحت التجربة الأول، وخففت الملاحظة بـ a little، وبعدها طلبت الحساب بأدب."
          },
          {
            "textEn": "Yes, I have a reservation under Karim.",
            "textAr": "أيوه، عندي حجز باسم كريم.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الحجز خلص من أول محطة. السؤال دلوقتي عن الحلويات أو الحساب."
          },
          {
            "textEn": "I will have the same as my friend.",
            "textAr": "هاخد نفس طلب صاحبي.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده رد على طلب أكل، مش على سؤال عن الحلويات والفاتورة."
          }
        ],
        "speakerAvatar": "/images/reallife/restaurant-waiter-avatar.webp"
      }
    ],
    "topicPhoto": "/images/reallife/restaurant-order-taking.webp"
  },
  {
    "id": "sim-doctor-appointment",
    "title": "Describing Symptoms to a Doctor",
    "titleAr": "وصف الأعراض في زيارة للدكتورة",
    "category": "healthcare",
    "categoryAr": "الرعاية الصحية والعيادات",
    "level": "B1",
    "locationName": "St. Mary Medical Center",
    "locationIcon": "",
    "backdropImage": "/images/reallife/doctor-history-taking.webp",
    "topicPhoto": "/images/reallife/doctor-history-taking.webp",
    "descriptionAr": "زيارة خيالية في 4 خطوات: احكي عن الأعراض، وضّح إمتى بتزيد، قول إيه اللي اتغيّر، واسأل عن اللي مش واضح. ده تدريب على الإنجليزي، مش نصيحة طبية.",
    "keyVocabulary": [
      {
        "en": "Throbbing headache",
        "ar": "صداع نابض"
      },
      {
        "en": "Fever",
        "ar": "سخونية"
      },
      {
        "en": "Gets worse",
        "ar": "بيزيد أو بيبقى أشدّ"
      },
      {
        "en": "Eases",
        "ar": "بيخفّ شوية"
      },
      {
        "en": "Has changed",
        "ar": "اتغيّر"
      },
      {
        "en": "Follow-up appointment",
        "ar": "زيارة متابعة"
      }
    ],
    "rewardXp": 150,
    "turns": [
      {
        "id": "doc-turn-1",
        "speaker": "Dr. Emily Watson",
        "speakerRole": "General Practitioner",
        "textEn": "Hello there, please take a seat. What seems to be the problem today?",
        "textAr": "أهلاً بيك، اتفضل اقعد. إيه المشكلة اللي جايباك النهاردة؟",
        "grammarTipAr": "لو الصداع مستمر من الثلاثاء، ممكن تقول: \"I have had a headache since Tuesday\". ولو بتوصف أعراض متكررة خلال الفترة، ممكن تستخدم صيغة مستمرة. الزمن حسب المعنى، مش قاعدة واحدة لكل الأعراض.",
        "expectedKeywordsForFreeText": [
          "headache",
          "pain",
          "fever",
          "days",
          "sick"
        ],
        "options": [
          {
            "textEn": "My appointment is feeling a fever.",
            "textAr": "موعدي حاسس بسخونية.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الشخص هو اللي عنده حمى. قول I have a fever واشرح المدة."
          },
          {
            "textEn": "Doctor, I have been experiencing a severe throbbing headache and fever for the past three days.",
            "textAr": "دكتورة، عندي صداع نابض شديد وسخونية من 3 أيام.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "وصف طبي رائع ودقيق باستخدام المضارع التام المستمر (have been experiencing)."
          },
          {
            "textEn": "My head is broken since yesterday.",
            "textAr": "رأسي مكسور منذ الأمس.",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "broken تستخدم لكسور العظام (broken bone). للصداع نستخدم severe headache."
          },
          {
            "textEn": "I would like a return ticket, please.",
            "textAr": "عايز تذكرة ذهاب وعودة، من فضلك.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الطبيب بيسأل عن الأعراض، مش حجز السفر."
          }
        ]
      },
      {
        "id": "doc-turn-2",
        "speaker": "Dr. Emily Watson",
        "speakerRole": "General Practitioner",
        "textEn": "Is the headache worse at a particular time of day?",
        "textAr": "الصداع بيزيد في وقت معيّن من اليوم؟",
        "grammarTipAr": "استخدم \"in the morning\" علشان تقول إمتى الصداع بيزيد. وكلمة \"usually\" بتبيّن إن ده اللي بيحصل في العادة، مش كل يوم بالضرورة.",
        "options": [
          {
            "textEn": "It started three days ago.",
            "textAr": "الصداع بدأ من 3 أيام.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "دي بداية الصداع، لكن السؤال عن وقت زيادته خلال اليوم."
          },
          {
            "textEn": "Yes, it gets worse sometimes.",
            "textAr": "أيوه، ساعات الصداع بيزيد.",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "الرد مفهوم، بس حدّد الوقت بدل ما تكتفي بإنه بيزيد ساعات."
          },
          {
            "textEn": "I still have a fever too.",
            "textAr": "لسه عندي سخونية كمان.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "دي معلومة عن السخونية؛ السؤال دلوقتي عن وقت زيادة الصداع."
          },
          {
            "textEn": "It is usually worse in the morning and eases a little by the afternoon.",
            "textAr": "غالبًا الصداع بيزيد الصبح وبعد الضهر بيخفّ شوية.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "كده حدّدت إمتى الصداع بيزيد، ووضّحت إنه بيخف بعد الضهر من غير ما تقول إنه بيروح خالص."
          }
        ]
      },
      {
        "id": "doc-turn-3",
        "speaker": "Dr. Emily Watson",
        "speakerRole": "General Practitioner",
        "textEn": "What has changed about your fever since it started?",
        "textAr": "إيه اللي اتغيّر في السخونية من ساعة ما بدأت؟",
        "grammarTipAr": "قارن البداية بدلوقتي: \"It was higher on the first day\" وبعدين \"it has been lower since then\". الأولى عن وقت خلص، والتانية عن الفترة من وقتها لحد دلوقتي.",
        "options": [
          {
            "textEn": "It was higher on the first day, and it has been lower since then.",
            "textAr": "السخونية كانت أعلى أول يوم، ومن ساعتها وهي أقل.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "مظبوط: قارنت أول يوم بباقي الفترة ووضّحت التغيير."
          },
          {
            "textEn": "I first noticed it three days ago.",
            "textAr": "لاحظت السخونية أول مرة من 3 أيام.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده توقيت البداية، مش وصف للتغيير بعدها."
          },
          {
            "textEn": "Yes, it is different now.",
            "textAr": "أيوه، السخونية مختلفة دلوقتي.",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "قلت إن فيه تغيير، لكن قول كمان التغيير كان إيه."
          },
          {
            "textEn": "The headache gets worse in the morning.",
            "textAr": "الصداع بيزيد الصبح.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الرد عن الصداع؛ الدكتورة بتسأل دلوقتي عن السخونية."
          }
        ]
      },
      {
        "id": "doc-turn-4",
        "speaker": "Dr. Emily Watson",
        "speakerRole": "General Practitioner",
        "textEn": "You look unsure. Would you like me to explain what I mean by a follow-up appointment?",
        "textAr": "شكلك مش متأكد. تحب أوضّح قصدي إيه بزيارة متابعة؟",
        "grammarTipAr": "لو فهمت الكلمة نفسها بس مش المعنى، اسأل \"Could you explain what you mean by...?\". الطلب ده مختلف عن إنك تطلب من الشخص يكرر نفس الكلمة.",
        "options": [
          {
            "textEn": "Yes, I understand. Thank you.",
            "textAr": "أيوه، فهمت. شكرًا.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "لو المعنى مش واضح ليك، متقولش إنك فهمت. اسأل عن المقصود."
          },
          {
            "textEn": "Could you say \"follow-up\" again, please?",
            "textAr": "ممكن تقولي «زيارة متابعة» تاني، من فضلك؟",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "ده طلب تكرار. لو سمعت الكلمة بس مش فاهم معناها، اطلب شرحها."
          },
          {
            "textEn": "I am not sure. Could you explain what you mean by a follow-up appointment?",
            "textAr": "مش متأكد. ممكن توضّحي تقصدي إيه بزيارة متابعة؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "رد واضح ومهذب: قلت إنك مش متأكد وسألت عن معنى التعبير بالتحديد."
          },
          {
            "textEn": "My headache started three days ago.",
            "textAr": "الصداع بدأ عندي من 3 أيام.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "دي معلومة اتقالت قبل كده، ومش بتوضّح فهمك لمعنى زيارة متابعة."
          }
        ]
      }
    ]
  },
  {
    "id": "sim-job-interview",
    "title": "Global Tech Company Job Interview",
    "titleAr": "مقابلة عمل رسمية في شركة برمجيات وتكنولوجيا دولية",
    "category": "professional",
    "categoryAr": "إنجليزي الأعمال والوظائف",
    "level": "B2",
    "locationName": "Canary Wharf Tech Headquarters",
    "locationIcon": "",
    "backdropImage": "/images/reallife/sim-job-interview.webp",
    "descriptionAr": "مقابلة خيالية من أربع مراحل: اشرح مشروع، واتعامل مع تعطّل خطة، واحكي عن التعاون، واسأل عن الدور. الأمثلة للتدريب؛ في مقابلة حقيقية استخدم خبرتك وتفاصيلك الصادقة.",
    "keyVocabulary": [
      {
        "en": "Accomplishment",
        "ar": "إنجاز ملموس",
        "phonetic": "/əˈkɑːmplɪʃmənt/"
      },
      {
        "en": "Cross-functional team",
        "ar": "فريق عمل متعدد التخصصات",
        "phonetic": "/krɔːs ˈfʌŋkʃənl tiːm/"
      },
      {
        "en": "Scale the product",
        "ar": "توسيع نطاق المنتج البرمجي",
        "phonetic": "/skeɪl/"
      },
      {
        "en": "Deadline-driven",
        "ar": "ملتزم بالمواعيد النهائية بصرامة",
        "phonetic": "/ˈdedlaɪn drɪvn/"
      }
    ],
    "rewardXp": 180,
    "turns": [
      {
        "id": "job-turn-1",
        "speaker": "David Miller",
        "speakerRole": "VP of Engineering",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Welcome, we are thrilled to meet you. To kick things off, could you walk us through your most impactful recent project?",
        "textAr": "مرحباً بك، يسعدنا جداً مقابلتك. في البداية، هل يمكنك أن تحدثنا بإيجاز عن أكثر مشروعاتك الأخيرة تأثيراً ونجاحاً؟",
        "grammarTipAr": "لو السؤال عن تجربة سابقة، طريقة STAR ممكن تساعدك ترتّب الموقف والمهمة والخطوات والنتيجة. اختار تفاصيل وأفعال دقيقة عن اللي عملته فعلاً، مش كلمات كبيرة أو أرقام مخترعة.",
        "expectedKeywordsForFreeText": [
          "project",
          "team",
          "led",
          "delivered",
          "improved"
        ],
        "options": [
          {
            "textEn": "I always arrive early and enjoy coffee.",
            "textAr": "أنا دايمًا بوصل بدري وبحب القهوة.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "معلومة عامة مش مثال على مشروع وتأثيره."
          },
          {
            "textEn": "Could you tell me when the flight boards?",
            "textAr": "ممكن تقول لي الصعود للطيارة إمتى؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده سؤال مطار، مش إجابة عن مشروعك في مقابلة عمل."
          },
          {
            "textEn": "Certainly. In my previous role, I spearheaded a team that restructured our cloud database, reducing latency by 45%.",
            "textAr": "بكل تأكيد. في دوري السابق، قدت فريقاً أعاد هيكلة قاعدة البيانات السحابية، مما قلل زمن الاستجابة بنسبة 45%.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "المثال الخيالي بيوضح دور وخطوة ونتيجة. في إجابتك الحقيقية استخدم أفعال وتفاصيل دقيقة عنك؛ مش لازم تستخدم كلمات كبيرة أو نسبة مئوية، وما تنسبش إنجاز المثال لنفسك."
          },
          {
            "textEn": "I worked on a lot of things, everything was fine and I do my best.",
            "textAr": "عملت على الكثير من الأشياء، كل شيء كان جيداً وأبذل ما بوسعي.",
            "isOptimal": false,
            "score": 4,
            "feedbackAr": "الإجابة عامة ومش بتوضح دورك أو نتيجة. اختار مثال حقيقي واشرح إنت عملت إيه وإيه اللي حصل أو اتعلمته؛ الأرقام مفيدة بس لو دقيقة ومناسبة."
          }
        ]
      },
      {
        "id": "job-turn-2",
        "speaker": "David Miller",
        "speakerRole": "VP of Engineering",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Tell me about a time a project did not go as planned. How did you respond?",
        "textAr": "احكي لي عن مرة مشروع ما مشيش حسب الخطة. اتصرفت إزاي؟",
        "grammarTipAr": "في السؤال عن تعطّل خطة، وضّح المشكلة وخطوتك واللي اتعلمته. استخدم الماضي لو بتحكي عن موقف انتهى؛ اعترف بدورك من غير ما تلوم الآخرين أو تخترع نتيجة.",
        "expectedKeywordsForFreeText": [
          "problem",
          "plan",
          "tested",
          "learned",
          "changed"
        ],
        "options": [
          {
            "textEn": "Nothing has ever gone wrong on any of my projects.",
            "textAr": "ولا مرة حصلت أي مشكلة في أي مشروع اشتغلت عليه.",
            "isOptimal": false,
            "score": 2,
            "feedbackAr": "الادعاء المطلق مش بيقدم مثال على التعامل مع مشكلة. اختار موقف صادق واشرح استجابتك، حتى لو النتيجة ما كانتش مثالية."
          },
          {
            "textEn": "A test failed before a release. I told the team, helped find the cause, and added a check before we tried again.",
            "textAr": "اختبار فشل قبل إصدار. بلّغت الفريق، وساعدت نلاقي السبب، وضفت فحص قبل ما نحاول تاني.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "المثال الخيالي بيحدد مشكلة وخطوات واضحة بدل اللوم. لو هتستخدم الفكرة في مقابلة حقيقية، بدّلها بموقف حصل لك فعلاً واشرح اللي اتعلمته."
          },
          {
            "textEn": "It was entirely my colleagues' fault, so I waited for them to fix everything.",
            "textAr": "كانت غلطة زمايلي بالكامل، فاستنيتهم يصلحوا كل حاجة.",
            "isOptimal": false,
            "score": 1,
            "feedbackAr": "الرد بيركّز على لوم الزملاء ومش بيوضح مساهمتك. اشرح إيه اللي كان تحت سيطرتك وإزاي ساعدت أو طلبت مساعدة."
          },
          {
            "textEn": "The deadline was difficult.",
            "textAr": "الموعد النهائي كان صعب.",
            "isOptimal": false,
            "score": 4,
            "feedbackAr": "الجملة مرتبطة بالمشكلة بس ناقصة. أضف خطوة محددة عملتها، وبعدها النتيجة أو اللي اتعلمته لو تعرفه."
          }
        ]
      },
      {
        "id": "job-turn-3",
        "speaker": "David Miller",
        "speakerRole": "VP of Engineering",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "How have you worked with colleagues who had a different view from yours?",
        "textAr": "اشتغلت إزاي مع زمايل كان رأيهم مختلف عن رأيك؟",
        "grammarTipAr": "فرّق بين الاختلاف والهجوم الشخصي. صف إزاي سمعت الرأي التاني وقارنتوا البدائل. ممكن تستخدم الماضي لو بتحكي مثال، ومش لازم تدّعي إنك كسبت النقاش.",
        "expectedKeywordsForFreeText": [
          "listened",
          "team",
          "agreed",
          "compared",
          "tested"
        ],
        "options": [
          {
            "textEn": "I explained my idea.",
            "textAr": "شرحت فكرتي.",
            "isOptimal": false,
            "score": 4,
            "feedbackAr": "بداية مناسبة، بس السؤال عن التعاون مع اختلاف الرأي. أضف إزاي سمعت زميلك أو اتفقتوا على خطوة مشتركة."
          },
          {
            "textEn": "I always insist on my idea because disagreement wastes time.",
            "textAr": "أنا دايمًا بتمسك بفكرتي لأن الاختلاف تضييع وقت.",
            "isOptimal": false,
            "score": 1,
            "feedbackAr": "الرد بيستبعد وجهة النظر التانية. وضّح إزاي بتناقشوا الأسباب وتقارنوا الاختيارات بدل فرض رأي واحد."
          },
          {
            "textEn": "I listened to their concerns, explained my reasons, and suggested a small test so we could compare both ideas.",
            "textAr": "سمعت مخاوفهم، وشرحت أسبابي، واقترحت تجربة صغيرة عشان نقارن الفكرتين.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "المثال الخيالي بيوضح الاستماع وشرح الأسباب وخطوة مشتركة. في إجابتك استخدم موقف حقيقي وحدد مساهمتك من غير ما تنسب شغل الفريق كله لنفسك."
          },
          {
            "textEn": "Could I have the restaurant menu, please?",
            "textAr": "ممكن قائمة الأكل من فضلك؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الطلب مهذب لكنه مش متعلق بالسؤال عن التعاون في الشغل. ارجع لمثال عن اختلاف رأي وطريقة التعامل معاه."
          }
        ]
      },
      {
        "id": "job-turn-4",
        "speaker": "David Miller",
        "speakerRole": "VP of Engineering",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Before we finish, what would you like to ask about the role or the team?",
        "textAr": "قبل ما نخلص، تحب تسأل إيه عن الدور أو الفريق؟",
        "grammarTipAr": "السؤال عن توقعات الدور أو طريقة تعاون الفريق ممكن يساعدك تفهم الوظيفة. صيغة سؤال زي What would success look like? مناسبة هنا؛ مفيش سؤال واحد إلزامي، ومناقشة الشروط ليها سياقها.",
        "expectedKeywordsForFreeText": [
          "role",
          "team",
          "success",
          "expectations",
          "months"
        ],
        "options": [
          {
            "textEn": "What would success look like in the first few months, and how does the team support a new colleague?",
            "textAr": "النجاح في أول كام شهر هيبقى شكله إيه، والفريق بيساعد الزميل الجديد إزاي؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "السؤال بيطلب توقعات واضحة وفهم لدعم الفريق. ده اختيار مناسب من اختيارات كتير؛ اسأل عن اللي يهمك فعلاً، وممكن تناقش الراتب والشروط في وقت مناسب."
          },
          {
            "textEn": "I have no questions because I already know everything about this team.",
            "textAr": "ما عنديش أسئلة لأني عارف كل حاجة عن الفريق ده.",
            "isOptimal": false,
            "score": 2,
            "feedbackAr": "مش لازم تسأل لو كل أسئلتك اتجاوبت، لكن ادعاء معرفة كل حاجة مش مبرر مفيد. ممكن توضح إن أسئلتك اتجاوبت أو تسأل عن تفصيلة ناقصة."
          },
          {
            "textEn": "Tell me the job is mine before I ask anything.",
            "textAr": "قول لي إن الوظيفة ليا قبل ما أسأل أي حاجة.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الرد بيطلب ضمان تعيين بدل سؤال عن الدور. اسأل عن المسؤوليات أو الخطوات الجاية من غير ما تفترض إنك اتقبلت."
          },
          {
            "textEn": "What is the team like?",
            "textAr": "الفريق عامل إزاي؟",
            "isOptimal": false,
            "score": 6,
            "feedbackAr": "سؤال متعلق بالموضوع ومقبول، لكنه واسع. ممكن تحدده بسؤال عن التعاون اليومي أو دعم الزميل الجديد عشان تحصل على تفاصيل أنفع."
          }
        ]
      }
    ]
  },
  {
    "id": "sim-coffee-shop",
    "title": "Coffee Shop Order & Friendly Small Talk",
    "titleAr": "طلب القهوة والدردشة الودية في الكافيه",
    "category": "daily",
    "categoryAr": "الحياة اليومية",
    "level": "A1",
    "locationName": "Downtown Specialty Coffee House",
    "locationIcon": "Cafe",
    "backdropImage": "/images/reallife/sim-coffee-shop.webp",
    "descriptionAr": "أشهر موقف يومي على الإطلاق: اطلب قهوتك بالمواصفات اللي تعجبك، اسأل عن الواي فاي، ورد على الدردشة الودية من الباريستا بثقة.",
    "keyVocabulary": [
      {
        "en": "Medium roast",
        "ar": "بن محمص وسط",
        "phonetic": "/ˈmiːdiəm roʊst/"
      },
      {
        "en": "Iced latte",
        "ar": "لاتيه مثلج",
        "phonetic": "/aɪst ˈlɑːteɪ/"
      },
      {
        "en": "For here or to go?",
        "ar": "هنا في الكافيه ولا تيك أواي؟",
        "phonetic": "/fər hɪr ɔːr tə ɡoʊ/"
      },
      {
        "en": "Wifi password",
        "ar": "كلمة سر الواي فاي",
        "phonetic": "/ˈwaɪfaɪ ˈpæswɜːrd/"
      },
      {
        "en": "Keep the change",
        "ar": "اتفضل الباقي (بقشيش)",
        "phonetic": "/kiːp ðə tʃeɪndʒ/"
      }
    ],
    "rewardXp": 100,
    "turns": [
      {
        "id": "turn-1",
        "speaker": "Mona Adel",
        "speakerRole": "Barista",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Hi there! Welcome to Downtown Coffee. What can I get started for you today?",
        "textAr": "أهلاً بك! مرحباً بك في كافيه وسط البلد. ماذا يمكنني أن أحضر لك اليوم؟",
        "grammarTipAr": "ممكن تطلب هنا بـ \"Can I have...\" أو \"I would like...\". صيغة \"I want...\" مباشرة وممكن تبان حادة حسب النبرة والسياق، لكنها مش ممنوعة في كل موقف.",
        "expectedKeywordsForFreeText": [
          "have",
          "like",
          "coffee",
          "please"
        ],
        "options": [
          {
            "textEn": "Give me coffee. Big one. Fast.",
            "textAr": "هات قهوة. كبيرة. بسرعة.",
            "isOptimal": false,
            "score": 2,
            "feedbackAr": "الأمر والاستعجال هنا ممكن يبانوا حادّين مع الموظف. ممكن تقول \"Can I have a coffee, please?\" أو طلب مهذب تاني يناسب الموقف؛ صيغة الأمر مش ممنوعة في كل السياقات."
          },
          {
            "textEn": "I am wanting one coffee, if you are okay.",
            "textAr": "أنا أريد قهوة واحدة، إذا كان ذلك مناسباً لك.",
            "isOptimal": false,
            "score": 4,
            "feedbackAr": "فعل want من أفعال الحالة (Stative Verbs) ولا يستخدم في المستمر. الصح: I would like a coffee, please."
          },
          {
            "textEn": "A table for four, please.",
            "textAr": "ترابيزة لأربعة، من فضلك.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الموظف بيسأل عن طلبك. ده رد لحجز ترابيزة مش تحديد مشروب."
          },
          {
            "textEn": "Hi! Can I have a large iced latte with caramel, please?",
            "textAr": "أهلاً! ممكن لاتيه مثلج كبير بالكراميل من فضلك؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "طلب مثالي: مهذب، واضح، وبالمواصفات الكاملة زي أهل اللغة بالظبط."
          }
        ]
      },
      {
        "id": "turn-2",
        "speaker": "Mona Adel",
        "speakerRole": "Barista",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Great choice! For here or to go?",
        "textAr": "اختيار رائع! هتشربها هنا في الكافيه ولا تيك أواي؟",
        "grammarTipAr": "السؤال \"For here or to go?\" بيسأل هتاخد الطلب معاك ولا هتقعد. ممكن ترد: \"To go, please\". الصياغة بتختلف حسب المكان؛ في بريطانيا هتسمع كمان \"takeaway\".",
        "expectedKeywordsForFreeText": [
          "here",
          "go",
          "takeaway",
          "stay"
        ],
        "options": [
          {
            "textEn": "To go, please. I am running a little late for work.",
            "textAr": "تيك أواي من فضلك. أنا متأخر شوية عن الشغل.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "إجابة طبيعية جداً، والتعبير running late هو الأدق للتأخير البسيط."
          },
          {
            "textEn": "I would like an aisle seat, please.",
            "textAr": "عايز مقعد على الممر، من فضلك.",
            "isOptimal": false,
            "score": 5,
            "feedbackAr": "ده رد لاختيار مقعد طيارة، مش لتحديد مكان شرب القهوة."
          },
          {
            "textEn": "Yes, I would like oat milk.",
            "textAr": "أيوه، عايز لبن شوفان.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده رد عن نوع اللبن. المطلوب تحدد هتشرب هنا ولا تاخده معاك."
          },
          {
            "textEn": "The cup is made of paper.",
            "textAr": "الكوباية مصنوعة من الورق.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "نوع الكوباية مش إجابة مباشرة على For here or to go?"
          }
        ]
      },
      {
        "id": "turn-3",
        "speaker": "Mona Adel",
        "speakerRole": "Barista",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Sure! That will be 4.50. Anything else with that? A muffin or a cookie maybe?",
        "textAr": "حاضر! الحساب 4.50. أي حاجة تانية معاها؟ مافين أو كوكيز مثلاً؟",
        "grammarTipAr": "لو مش محتاج حاجة تانية، ممكن تقول: \"No, thanks. That is all\". ولو هتضيف طلب، ممكن تبدأ بـ \"Yes, please\" وتوضّح الإضافة.",
        "expectedKeywordsForFreeText": [
          "thanks",
          "all",
          "also",
          "cookie"
        ],
        "options": [
          {
            "textEn": "I would like to reserve a room for tonight.",
            "textAr": "عايز أحجز أوضة لليلة دي.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "السؤال عن إضافة حاجة للطلب، مش حجز فندق."
          },
          {
            "textEn": "No, thanks. That is all for today. Oh, and could I get the wifi password, please?",
            "textAr": "لا شكراً. ده كل حاجة النهاردة. آه، وممكن كلمة سر الواي فاي من فضلك؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "رد متكامل: رفض مهذب ثم طلب إضافي بصيغة Could I get الاحترافية."
          },
          {
            "textEn": "No. I do not want more things from you now.",
            "textAr": "لا. لا أريد أشياء إضافية منك الآن.",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "الرد ده ممكن يبان جاف مع الموظف. \"No, thanks.\" طريقة شائعة لرفض الإضافة بلطف، لكن النبرة والسياق مهمين؛ مش كل رد بكلمة \"No\" قليل الأدب."
          },
          {
            "textEn": "Could I check in my luggage here?",
            "textAr": "ممكن أسلّم شنطي هنا؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "إحنا عند الكاشير في الكافيه، مش شباك المطار."
          }
        ]
      },
      {
        "id": "turn-4",
        "speaker": "Mona Adel",
        "speakerRole": "Barista",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Of course! The password is on your receipt. Your latte will be ready in two minutes. Have a great day!",
        "textAr": "طبعاً! كلمة السر على الإيصال. اللاتيه بتاعك هيكون جاهز خلال دقيقتين. أتمنى لك يوماً سعيداً!",
        "grammarTipAr": "رد ممكن على \"Have a great day\" هو \"Thanks, you too!\" لو بتتمنى نفس الشيء للشخص. وممكن تكتفي بالشكر؛ مش لازم رد ثابت.",
        "expectedKeywordsForFreeText": [
          "thanks",
          "too",
          "day",
          "thank"
        ],
        "options": [
          {
            "textEn": "Could I have the menu before I order?",
            "textAr": "ممكن المنيو قبل ما أطلب؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "إنت طلبت بالفعل والمشروب بيتجهز. ده مش رد مناسب على الوداع."
          },
          {
            "textEn": "My passport expires next month.",
            "textAr": "جواز سفري هينتهي الشهر الجاي.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "معلومة غير مرتبطة بالوداع في الكافيه."
          },
          {
            "textEn": "Thanks so much, you too! Have a wonderful shift.",
            "textAr": "شكراً جزيلاً، وأنتي كمان! أتمنى لك وردية عمل سعيدة.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "ده ختام ودود يناسب التمنّي بيوم سعيد هنا. \"Thanks, you too!\" رد ممكن، مش رد إلزامي أو صيغة تنفع لكل أنواع الوداع."
          },
          {
            "textEn": "Could I have my boarding pass now?",
            "textAr": "ممكن بطاقة صعود الطيارة دلوقتي؟",
            "isOptimal": false,
            "score": 5,
            "feedbackAr": "إحنا في كافيه، مش مطار؛ طلب بطاقة الصعود مش مرتبط بالوداع. ممكن ترد بالشكر أو تمنّي يوم سعيد حسب السياق، من غير صيغة ثابتة إلزامية."
          }
        ]
      }
    ]
  },
    {
    "id": "sim-hotel-checkin",
    "title": "Hotel Check-in & Room Requests",
    "titleAr": "الحجز والاستقبال في الفندق",
    "category": "hospitality",
    "categoryAr": "الفنادق والضيافة",
    "level": "A2",
    "locationName": "Nile View Grand Hotel",
    "locationIcon": "Hotel",
    "backdropImage": "/images/reallife/sim-hotel-checkin.webp",
    "descriptionAr": "موقف أساسي لأي مسافر: استلم غرفتك في الفندق، اسأل عن مواعيد الإفطار والواي فاي، واطلب أي احتياجات إضافية بأدب واحترافية.",
    "keyVocabulary": [
      {
        "en": "Reservation under the name...",
        "ar": "حجز باسم...",
        "phonetic": "/ˌrezərˈveɪʃən ˈʌndər ðə neɪm/"
      },
      {
        "en": "Check-in / Check-out",
        "ar": "تسجيل الوصول / المغادرة",
        "phonetic": "/tʃek ɪn - tʃek aʊt/"
      },
      {
        "en": "Complimentary breakfast",
        "ar": "إفطار مجاني",
        "phonetic": "/ˌkɑːmplɪˈmentri ˈbrekfəst/"
      },
      {
        "en": "Room service",
        "ar": "خدمة الغرف",
        "phonetic": "/ruːm ˈsɜːrvɪs/"
      },
      {
        "en": "Late check-out",
        "ar": "مغادرة متأخرة",
        "phonetic": "/leɪt ˈtʃek aʊt/"
      }
    ],
    "rewardXp": 120,
    "turns": [
      {
        "id": "hotel-turn-1",
        "speaker": "Karim Samy",
        "speakerRole": "Front Desk Receptionist",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Good evening, welcome to Nile View Grand Hotel. How may I help you?",
        "textAr": "مساء الخير، مرحباً بك في فندق إطلالة النيل الكبير. كيف يمكنني مساعدتك؟",
        "grammarTipAr": "ممكن تعرّف الحجز بـ \"I have a reservation under the name...\" وتضيف الاسم. دي صيغة مفيدة، مش صيغة إلزامية في كل الفنادق.",
        "expectedKeywordsForFreeText": [
          "reservation",
          "booking",
          "name",
          "check"
        ],
        "options": [
          {
            "textEn": "I booked room here. Give me key fast, I am tired.",
            "textAr": "حجزت أوضة هنا. هات المفتاح بسرعة، أنا تعبان.",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "طلب المفتاح بسرعة هنا ممكن يبان حاد، وكمان تركيب الجملة محتاج تعديل. ممكن تقول \"I have a reservation. Could I check in, please?\" التحية اختيار لطيف في بداية الكلام، مش شرط في كل رد مهذب."
          },
          {
            "textEn": "Is this hotel? I want sleeping place for night time.",
            "textAr": "هل هذا فندق؟ أريد مكاناً للنوم في الليل.",
            "isOptimal": false,
            "score": 4,
            "feedbackAr": "«هل هذا فندق؟» سؤال مش طبيعي وإنت واقف في الاستقبال، و\"sleeping place\" مش اللي بنقوله. الأوضح تقول إن عندك حجز: I have a reservation. I would like to check in."
          },
          {
            "textEn": "I would like a boarding pass, please.",
            "textAr": "عايز بطاقة صعود الطيارة، من فضلك.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده مكتب استقبال فندق، مش مطار."
          },
          {
            "textEn": "Good evening. I have a reservation under the name Alhinawi for three nights.",
            "textAr": "مساء الخير. عندي حجز باسم الحيناوي لمدة ٣ ليالي.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "افتتاحية مثالية: تحية مهذبة ثم تفاصيل الحجز بالاسم والمدة مباشرة."
          }
        ]
      },
      {
        "id": "hotel-turn-2",
        "speaker": "Karim Samy",
        "speakerRole": "Front Desk Receptionist",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Certainly, Mr. Alhinawi. I found your booking. Would you prefer a room with a Nile view or a city view?",
        "textAr": "بالتأكيد يا مستر الحيناوي. وجدت حجزك. هل تفضل غرفة بإطلالة على النيل أم على المدينة؟",
        "grammarTipAr": "ممكن تعبّر عن تفضيل الغرفة بـ \"I would prefer...\" أو \"I would like...\". دي اختيارات أقل مباشرة من \"I want...\"، والنبرة والسياق لهم دور.",
        "expectedKeywordsForFreeText": [
          "prefer",
          "view",
          "Nile",
          "like"
        ],
        "options": [
          {
            "textEn": "I would prefer a Nile view, please. And if possible, a quiet room on a high floor.",
            "textAr": "أفضل إطلالة على النيل من فضلك. وإذا أمكن، غرفة هادئة في دور عالي.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "رد راقٍ جداً: I would prefer للتفضيل + if possible لطلب إضافي مهذب."
          },
          {
            "textEn": "Nile. And no noise. I hate noise very much.",
            "textAr": "النيل. وبدون صوت. أنا أكره الصوت جداً.",
            "isOptimal": false,
            "score": 4,
            "feedbackAr": "مفهومة لكن حادة ومباشرة أكثر من اللازم. استخدم I would prefer a quiet room بدلاً من no noise."
          },
          {
            "textEn": "I would prefer the aisle seat.",
            "textAr": "أفضل المقعد اللي على الممر.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "السؤال عن إطلالة الأوضة، مش مقعد طيارة."
          },
          {
            "textEn": "Could I have my coffee to go?",
            "textAr": "ممكن أخد قهوتي معايا؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده مش رد على الاختيار بين إطلالة النيل والمدينة."
          }
        ]
      },
      {
        "id": "hotel-turn-3",
        "speaker": "Karim Samy",
        "speakerRole": "Front Desk Receptionist",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Perfect. Your room is 1205 on the twelfth floor. Breakfast is complimentary from 6:30 to 10:30 in the main restaurant. Is there anything else you need?",
        "textAr": "ممتاز. غرفتك رقم 1205 في الدور الثاني عشر. الإفطار مجاني من 6:30 إلى 10:30 في المطعم الرئيسي. هل تحتاج أي شيء آخر؟",
        "grammarTipAr": "للسؤال عن خدمة ممكن تبدأ بـ \"Could you tell me...\" لطلب معلومة، أو \"Could I get...\" لطلب شيء. دي أمثلة مهذبة، مش صيغ رسمية إلزامية.",
        "expectedKeywordsForFreeText": [
          "wifi",
          "password",
          "check-out",
          "could"
        ],
        "options": [
          {
            "textEn": "I need a prescription for antibiotics.",
            "textAr": "محتاج روشتة مضاد حيوي.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده طلب طبي، مش خدمة من خدمات استقبال الفندق."
          },
          {
            "textEn": "Yes, please. Could you tell me the wifi password? And could I get a late check-out on Friday?",
            "textAr": "أيوه من فضلك. ممكن تقولي كلمة سر الواي فاي؟ وممكن مغادرة متأخرة يوم الجمعة؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "استفسار احترافي متكامل بصيغتي Could you tell me و Could I get."
          },
          {
            "textEn": "No. Everything is finished. Goodbye.",
            "textAr": "لا. كل شيء انتهى. وداعاً.",
            "isOptimal": false,
            "score": 5,
            "feedbackAr": "مقبولة لكن جافة. الألطف: No, that is all, thank you very much."
          },
          {
            "textEn": "Please cancel my flight to London.",
            "textAr": "من فضلك الغي رحلتي للندن.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الاستقبال بيسأل عن احتياجات إقامتك في الفندق، مش إلغاء رحلة."
          }
        ]
      }
    ]
  },
  {
    "id": "sim-pharmacy-visit",
    "title": "Pharmacy Visit & Medicine Instructions",
    "titleAr": "زيارة الصيدلية وتعليمات الدواء",
    "category": "healthcare",
    "categoryAr": "الصحة والمستشفيات",
    "level": "A2",
    "locationName": "City Care Pharmacy",
    "locationIcon": "Pharmacy",
    "backdropImage": "/images/reallife/sim-pharmacy-visit.webp",
    "descriptionAr": "موقف صحي يومي: اشرح أعراضك للصيدلي، اسأل عن الجرعة والأعراض الجانبية، وافهم تعليمات الاستخدام بدقة.",
    "keyVocabulary": [
      {
        "en": "Dosage",
        "ar": "الجرعة المحددة",
        "phonetic": "/ˈdoʊsɪdʒ/"
      },
      {
        "en": "Side effects",
        "ar": "الآثار الجانبية للدواء",
        "phonetic": "/saɪd ɪˈfekts/"
      },
      {
        "en": "Twice a day",
        "ar": "مرتين يومياً",
        "phonetic": "/twaɪs ə deɪ/"
      },
      {
        "en": "On an empty stomach",
        "ar": "على معدة فارغة",
        "phonetic": "/ɑːn ən ˈempti ˈstʌmək/"
      },
      {
        "en": "Prescription",
        "ar": "روشتة طبية",
        "phonetic": "/prɪˈskrɪpʃən/"
      }
    ],
    "rewardXp": 120,
    "turns": [
      {
        "id": "pharm-turn-1",
        "speaker": "Dr. Nour Adel",
        "speakerRole": "Pharmacist",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Good evening! How can I help you today?",
        "textAr": "مساء الخير! أقدر أساعدك إزاي النهاردة؟",
        "grammarTipAr": "ممكن تستخدم \"I have been feeling...\" لوصف إحساس خلال فترة قريبة. وممكن تصف حالة مستمرة بصيغة تانية زي \"I have had a cough for two days\". اختار الزمن حسب المعنى.",
        "expectedKeywordsForFreeText": [
          "headache",
          "feeling",
          "pain",
          "since"
        ],
        "options": [
          {
            "textEn": "Head hurt. Want medicine.",
            "textAr": "الراس بتوجع. عايز دوا.",
            "isOptimal": false,
            "score": 5,
            "feedbackAr": "مفهومة لكن ناقصة القواعد. الصح: My head hurts. I need some medicine, please."
          },
          {
            "textEn": "Could I try this jacket in a larger size?",
            "textAr": "ممكن أجرّب الجاكيت ده بمقاس أكبر؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "إحنا في الصيدلية. المطلوب توضح المشكلة الصحية."
          },
          {
            "textEn": "Good evening. I have been having a strong headache since yesterday, and I need something for it.",
            "textAr": "مساء الخير. عندي صداع قوي من امبارح ومحتاج حاجة ليه.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "وصف دقيق للأعراض بالمضارع التام المستمر مع تحديد بدايتها (since yesterday)."
          },
          {
            "textEn": "My head is exploding! Give me your strongest pill immediately!",
            "textAr": "راسي بتنفجر! هات أقوى حباية عندك فوراً!",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "الصيغة انفعالية وغير مناسبة للموقف الطبي. صف الأعراض بهدوء ودقة بدلاً من طلب \"أقوى دواء\"."
          }
        ]
      },
      {
        "id": "pharm-turn-2",
        "speaker": "Dr. Nour Adel",
        "speakerRole": "Pharmacist",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "I am sorry to hear that. Are you allergic to any medication, or are you taking anything else at the moment?",
        "textAr": "متأسفة لسماع ذلك. هل لديك حساسية من أي دواء، أو بتاخد أي أدوية تانية حالياً؟",
        "grammarTipAr": "للإجابة عن الحساسية استخدم: \"I am allergic to...\" أو للنفي \"No, I am not allergic to anything.\"",
        "expectedKeywordsForFreeText": [
          "allergic",
          "no",
          "yes",
          "taking"
        ],
        "options": [
          {
            "textEn": "I do not know. Doctors never told me these things.",
            "textAr": "مش عارف. الدكاترة ماقالوليش الحاجات دي قبل كده.",
            "isOptimal": false,
            "score": 5,
            "feedbackAr": "الرد غامض وقد يكون خطيراً. إذا لم تكن متأكداً قل: I am not sure, could you check?"
          },
          {
            "textEn": "I would prefer a window seat.",
            "textAr": "أفضل مقعد جنب الشباك.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "الصيدلي سأل عن الحساسية والأدوية الحالية، مش السفر."
          },
          {
            "textEn": "This medicine looks very expensive.",
            "textAr": "الدواء ده شكله غالي أوي.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "السعر مش إجابة عن الحساسية. لازم تجاوب السؤال الصحي بوضوح."
          },
          {
            "textEn": "No, I am not allergic to anything, and I am not taking any other medicine right now.",
            "textAr": "لا، ماعنديش حساسية من أي حاجة، ومش باخد أي دوا تاني حالياً.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "إجابة كاملة وآمنة: نفت الحساسية والأدوية الأخرى بوضوح."
          }
        ]
      },
      {
        "id": "pharm-turn-3",
        "speaker": "Dr. Nour Adel",
        "speakerRole": "Pharmacist",
        "speakerAvatar": "/images/reallife/rl-avatar.webp",
        "textEn": "Alright. This painkiller should help. Take one tablet twice a day after meals for three days. Any questions about the dosage?",
        "textAr": "حسناً. المسكن ده المفروض يساعدك. خد قرص واحد مرتين يومياً بعد الأكل لمدة ٣ أيام. أي أسئلة عن الجرعة؟",
        "grammarTipAr": "للتأكد من الفهم استخدم: \"Just to confirm, should I take it before or after meals?\" صيغة should I للاستفسار عن التعليمات.",
        "expectedKeywordsForFreeText": [
          "confirm",
          "should",
          "meals",
          "after"
        ],
        "options": [
          {
            "textEn": "Just to confirm, should I take it after meals even in the morning? And what should I do if the pain continues?",
            "textAr": "للتأكيد بس، آخده بعد الأكل حتى في الصبح؟ ولو الوجع استمر أعمل إيه؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "سؤال تأكيد احترافي يوضح الجرعة ويستفسر عن الخطة الاحتياطية."
          },
          {
            "textEn": "No questions. Pills are pills. Thanks.",
            "textAr": "مفيش أسئلة. الحبوب حبوب. شكراً.",
            "isOptimal": false,
            "score": 4,
            "feedbackAr": "رد مستعجل قد يضيع معلومات مهمة عن الجرعة والتحذيرات. استغل الفرصة للتأكد من التعليمات."
          },
          {
            "textEn": "I will take all the tablets at once.",
            "textAr": "هاخد كل الأقراص مرة واحدة.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده مخالف للتعليمات المذكورة وقد يكون خطرًا. اتبع تعليمات الصيدلي واسأل لو مش فاهم."
          },
          {
            "textEn": "Does this tablet come in blue?",
            "textAr": "القرص ده موجود باللون الأزرق؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "اللون مش السؤال المهم هنا. اتأكد من الجرعة ومواعيد الاستخدام."
          }
        ]
      }
    ]
  },
        {
    "id": "sim-clothing-shopping",
    "title": "Clothes Shopping",
    "titleAr": "شراء الملابس",
    "category": "daily",
    "categoryAr": "الحياة اليومية",
    "level": "A1",
    "locationName": "Clothing Studio",
    "locationIcon": "",
    "backdropImage": "/images/reallife/clothing-fitting-help.webp",
    "descriptionAr": "السؤال عن المقاس واللون، تجربة القميص في غرفة القياس، وبعدها قرار الشراء والدفع بالكارت. تدريب على الإنجليزي في محل هدوم.",
    "keyVocabulary": [
      {
        "en": "Size",
        "ar": "مقاس"
      },
      {
        "en": "Fitting room",
        "ar": "غرفة قياس"
      },
      {
        "en": "Try it on",
        "ar": "تجرّبه"
      },
      {
        "en": "Fits well",
        "ar": "مقاسه مظبوط"
      },
      {
        "en": "Pay by card",
        "ar": "الدفع بالكارت"
      }
    ],
    "rewardXp": 60,
    "turns": [
      {
        "id": "turn-1",
        "speaker": "Mona",
        "speakerRole": "Shop Assistant",
        "speakerAvatar": "/images/reallife/clothing-assistant-avatar.webp",
        "textEn": "Hello! Can I help you find anything?",
        "textAr": "أهلاً! أقدر أساعدك تلاقي حاجة؟",
        "grammarTipAr": "ركز على تركيب I am looking for وبعده الحاجة اللي بتدور عليها.",
        "expectedKeywordsForFreeText": [
          "i",
          "am",
          "looking",
          "for"
        ],
        "options": [
          {
            "textEn": "My flight leaves at six.",
            "textAr": "طيارتي هتقلع الساعة 6.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "موعد الرحلة مش طلب ملابس."
          },
          {
            "textEn": "I am looking for a blue shirt, please.",
            "textAr": "بدوّر على قميص أزرق، من فضلك.",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "صحيح. ركز على تركيب I am looking for وبعده الحاجة اللي بتدور عليها."
          },
          {
            "textEn": "I looking blue.",
            "textAr": "أنا ببحث أزرق.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ناقص فعل am: I am looking for... واللون لوحده مش كفاية، قول الحاجة اللي بتدور عليها."
          },
          {
            "textEn": "Could I have the restaurant menu?",
            "textAr": "ممكن منيو المطعم؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "إحنا في محل ملابس. وضّح قطعة اللبس اللي بتدوّر عليها."
          }
        ]
      },
      {
        "id": "turn-2",
        "speaker": "Mona",
        "speakerRole": "Shop Assistant",
        "speakerAvatar": "/images/reallife/clothing-assistant-avatar.webp",
        "textEn": "What size do you need?",
        "textAr": "محتاج مقاس إيه؟",
        "grammarTipAr": "Do you have this in... طريقة طبيعية للسؤال عن المقاس.",
        "expectedKeywordsForFreeText": [
          "do",
          "you",
          "have",
          "this"
        ],
        "options": [
          {
            "textEn": "I would like to pay in cash.",
            "textAr": "عايز أدفع كاش.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "السؤال عن المقاس، مش طريقة الدفع."
          },
          {
            "textEn": "The fitting room is beside the stairs.",
            "textAr": "غرفة القياس جنب السلم.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده وصف مكان، مش تحديد مقاسك."
          },
          {
            "textEn": "Do you have this in a medium?",
            "textAr": "عندكم من ده مقاس متوسط؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "صحيح. Do you have this in... طريقة طبيعية للسؤال عن المقاس."
          },
          {
            "textEn": "Give big me.",
            "textAr": "اديني كبير ليّا.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "Give big me مش إنجليزي طبيعي. حدّد الحاجة والمقاس: Do you have this in a medium?"
          }
        ]
      },
      {
        "id": "turn-3",
        "speaker": "Mona",
        "speakerRole": "Shop Assistant",
        "speakerAvatar": "/images/reallife/clothing-assistant-avatar.webp",
        "textEn": "Of course. Would you like to try it on?",
        "textAr": "طبعًا. تحب تجرّبه؟",
        "grammarTipAr": "Fitting rooms هي غرف قياس الملابس. Try it on معناها تجرّب تلبسه.",
        "expectedKeywordsForFreeText": [
          "yes,",
          "please",
          "where",
          "are"
        ],
        "options": [
          {
            "textEn": "Where clothes box?",
            "textAr": "فين صندوق الهدوم؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "clothes box مش اسم غرفة القياس. الغرفة اسمها fitting room، والسؤال: Where are the fitting rooms?"
          },
          {
            "textEn": "Could you weigh these apples?",
            "textAr": "ممكن توزن التفاح ده؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده طلب سوبر ماركت، مش تجربة قميص."
          },
          {
            "textEn": "My booking reference is on my ticket.",
            "textAr": "رقم حجزي على التذكرة.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "رقم حجز السفر مش مرتبط بتجربة الملابس."
          },
          {
            "textEn": "Yes, please. Where are the fitting rooms?",
            "textAr": "أيوه، من فضلك. فين غرف القياس؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "صحيح. Fitting rooms هي غرف قياس الملابس. Try it on معناها تجرّب تلبسه."
          }
        ]
      },
      {
        "id": "turn-4",
        "speaker": "Mona",
        "speakerRole": "Shop Assistant",
        "speakerAvatar": "/images/reallife/clothing-assistant-avatar.webp",
        "textEn": "It looks good on you. Would you like to take it?",
        "textAr": "شكله حلو عليك. تحب تاخده؟",
        "grammarTipAr": "لو الحاجة عجبتك، قول \"I'll take it\". ولو هتدفع بالكارت، اسأل \"Can I pay by card?\" و\"I'll\" اختصار \"I will\".",
        "expectedKeywordsForFreeText": [
          "take",
          "card",
          "fits"
        ],
        "options": [
          {
            "textEn": "It fits well, thank you. I will take it. Can I pay by card?",
            "textAr": "مقاسه مظبوط، شكرًا. هاخده. ممكن أدفع بالكارت؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "رد كامل: قلت إن المقاس مظبوط، وقرار الشراء واضح، وسألت عن الدفع بالكارت."
          },
          {
            "textEn": "It is too big. Do you have a small?",
            "textAr": "المقاس كبير عليّا. عندك مقاس صغير؟",
            "isOptimal": false,
            "score": 3,
            "feedbackAr": "ده رد على المقاس بس. لو عايز تشتريه، قول كمان: I will take it."
          },
          {
            "textEn": "I am looking for a blue shirt.",
            "textAr": "بدور على قميص أزرق.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "قلت الجملة دي في أول المحادثة. دلوقتي البائعة بتسأل لو هتاخده."
          },
          {
            "textEn": "The fitting room is beside the stairs.",
            "textAr": "غرفة القياس جنب السلالم.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده وصف مكان، مش رد على سؤالها لو هتاخد القميص."
          }
        ]
      }
    ],
    "topicPhoto": "/images/reallife/clothing-fitting-help.webp"
  },
      {
    "id": "sim-supermarket-shopping",
    "title": "Supermarket Shopping",
    "titleAr": "تسوق السوبر ماركت",
    "category": "daily",
    "categoryAr": "الحياة اليومية",
    "level": "A1",
    "locationName": "Neighbourhood Market",
    "locationIcon": "",
    "backdropImage": "/images/reallife/sim-supermarket-shopping.webp",
    "descriptionAr": "السؤال عن المنتجات والكميات والدفع.",
    "keyVocabulary": [
      {
        "en": "Aisle",
        "ar": "ممر بين الرفوف"
      },
      {
        "en": "Receipt",
        "ar": "إيصال"
      },
      {
        "en": "Checkout",
        "ar": "كاشير"
      }
    ],
    "rewardXp": 60,
    "turns": [
      {
        "id": "turn-1",
        "speaker": "Omar",
        "speakerRole": "Store Assistant",
        "speakerAvatar": "/models/city/person-preview.webp",
        "textEn": "Hi! Do you need a hand finding anything?",
        "textAr": "أهلاً! محتاج مساعدة تلاقي حاجة؟",
        "grammarTipAr": "Where can I find... سؤال مهذب عن مكان المنتج.",
        "expectedKeywordsForFreeText": [
          "yes,",
          "please",
          "where",
          "can"
        ],
        "options": [
          {
            "textEn": "Yes, please. Where can I find the milk?",
            "textAr": "أيوه، من فضلك. ألاقي اللبن فين؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "صحيح. Where can I find... سؤال مهذب عن مكان المنتج."
          },
          {
            "textEn": "Milk where give.",
            "textAr": "اللبن فين؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ترتيب الكلمات غلط: السؤال يبدأ بـ Where can I find...؟ و\"Milk where give\" مش إنجليزي طبيعي."
          },
          {
            "textEn": "Could I have a room with a view?",
            "textAr": "ممكن أوضة بإطلالة؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده سؤال فندق، مش طلب منتج في سوبر ماركت."
          },
          {
            "textEn": "I need a boarding pass.",
            "textAr": "محتاج بطاقة صعود الطيارة.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده طلب مطار. هنا وضّح المنتج اللي بتدوّر عليه."
          }
        ]
      },
      {
        "id": "turn-2",
        "speaker": "Omar",
        "speakerRole": "Store Assistant",
        "speakerAvatar": "/models/city/person-preview.webp",
        "textEn": "The milk is in aisle three, beside the cheese.",
        "textAr": "اللبن في الممر رقم 3، جنب الجبنة.",
        "grammarTipAr": "For one carton بتوضح إنك بتسأل عن سعر عبوة واحدة.",
        "expectedKeywordsForFreeText": [
          "thank",
          "you",
          "is",
          "this"
        ],
        "options": [
          {
            "textEn": "Could I try this shirt on?",
            "textAr": "ممكن أجرّب القميص ده؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده سؤال محل ملابس، مش سوبر ماركت."
          },
          {
            "textEn": "Thank you. Is this price for one carton?",
            "textAr": "شكرًا. السعر ده للعبوة الواحدة؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "صحيح. For one carton بتوضح إنك بتسأل عن سعر عبوة واحدة."
          },
          {
            "textEn": "This price all shop?",
            "textAr": "السعر ده على المحل كله؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "all shop معناها المحل كله. إنت عايز تسأل عن سعر عبوة واحدة: Is this price for one carton?"
          },
          {
            "textEn": "Is breakfast included in the room rate?",
            "textAr": "الفطار داخل في سعر الأوضة؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "ده سؤال فندق. إحنا بنتكلم عن سعر عبوة لبن."
          }
        ]
      },
      {
        "id": "turn-3",
        "speaker": "Omar",
        "speakerRole": "Store Assistant",
        "speakerAvatar": "/models/city/person-preview.webp",
        "textEn": "Yes. Are you paying by cash or card?",
        "textAr": "أيوه. هتدفع كاش ولا بالكارت؟",
        "grammarTipAr": "Receipt يعني إيصال. By card تعبير طبيعي لطريقة الدفع.",
        "expectedKeywordsForFreeText": [
          "by",
          "card,",
          "please",
          "could"
        ],
        "options": [
          {
            "textEn": "I would like a medium shirt.",
            "textAr": "عايز قميص مقاس متوسط.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "السؤال عن الدفع، مش اختيار ملابس."
          },
          {
            "textEn": "My room number is twelve.",
            "textAr": "رقم أوضتي 12.",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "رقم الأوضة مش طريقة دفع في سوبر ماركت."
          },
          {
            "textEn": "By card, please. Could I have a receipt?",
            "textAr": "بالكارت، من فضلك. ممكن الإيصال؟",
            "isOptimal": true,
            "score": 10,
            "feedbackAr": "صحيح. Receipt يعني إيصال. By card تعبير طبيعي لطريقة الدفع."
          },
          {
            "textEn": "I want money paper.",
            "textAr": "عايز فلوس ورق؟",
            "isOptimal": false,
            "score": 0,
            "feedbackAr": "money paper مش تعبير إنجليزي. لو عايز الإيصال قول: Could I have a receipt?"
          }
        ]
      }
    ]
  }
];
