import type { LifeChallenge } from './lifeChallenges';
import type { SkillNode } from './skillTreeData';
import type { SupportedLangCode } from '../utils/appLanguage';
import { MAIN_QUESTS_JA } from './challengesJa';

const SHORT_NAME_JA: Record<string, string> = {
  'Виживання': 'サバイバル',
  'Кулінарія': '料理',
  'Еко': 'エコ',
  'Садівництво': '園芸',
  'Тварини': '動物',
  'Гори': '山・自然',
  'Подорожі': '旅行',
  'Водіння': '運転',
  'Вода': '水辺',
  'Спорт': 'スポーツ',
  'Єдиноборства': '武道',
  'Танці': 'ダンス',
  'Музика': '音楽',
  'Театр': '演劇',
  'Кіно': '映画',
  'Фото': '写真',
  'Мистецтво': 'アート',
  'Дизайн': 'デザイン',
  'Архітектура': '建築',
  'Рукоділля': 'クラフト',
  'Наука': '科学',
  'ІТ': 'IT',
  'Ігри': 'ゲーム',
  'Логіка': 'ロジック',
  'Мови': '語学',
  'Книги': '読書',
  'Письмо': '執筆',
  'Психологія': '心理学',
  'Бізнес': 'ビジネス',
  'Фінанси': '金融'
};

const SHORT_ORDER_JA = Object.values(SHORT_NAME_JA);

export interface QuestTranslation {
  category: string;
  title: string;
  description: string;
  estimatedTime: string;
}

export const SHORT_NAME_EN: Record<string, string> = {
  'Виживання': 'Survival',
  'Кулінарія': 'Cooking',
  'Еко': 'Eco',
  'Садівництво': 'Gardening',
  'Тварини': 'Animals',
  'Гори': 'Mountains',
  'Подорожі': 'Travel',
  'Водіння': 'Driving',
  'Вода': 'Water',
  'Спорт': 'Sports',
  'Єдиноборства': 'Martial Arts',
  'Танці': 'Dance',
  'Музика': 'Music',
  'Театр': 'Theater',
  'Кіно': 'Cinema',
  'Фото': 'Photo',
  'Мистецтво': 'Art',
  'Дизайн': 'Design',
  'Архітектура': 'Architecture',
  'Рукоділля': 'Crafts',
  'Наука': 'Science',
  'ІТ': 'IT',
  'Ігри': 'Games',
  'Логіка': 'Logic',
  'Мови': 'Languages',
  'Книги': 'Books',
  'Письмо': 'Writing',
  'Психологія': 'Psychology',
  'Бізнес': 'Business',
  'Лайфстайл': 'Lifestyle',
  'Старт': 'Start'
};

const TAG_EN: Record<string, string> = {
  '#без_грошей': '#free',
  '#на_один_вечір': '#one_evening',
  '#потрібна_компанія': '#with_friends',
  '#на_вулиці': '#outdoors',
  '#наодинці': '#solo',
  '#потрібен_бюджет': '#budget',
  '#перехід': '#bridge'
};

const BRIDGE_TEMPLATES_EN = [
  (a: string, b: string) => [`Bridge: ${a} → ${b} (Start)`, `Take a simple first step combining ${a.toLowerCase()} and ${b.toLowerCase()} in one action.`],
  (a: string, b: string) => [`Cross-Practice: ${a} + ${b}`, `Use your basic experience in «${a}» to explore «${b}».`],
  (a: string, b: string) => [`Dual Focus: ${a} ↔ ${b}`, `Spend 45 min blending elements from both areas in real life.`],
  (a: string, b: string) => [`Skill Synthesis: ${a} & ${b}`, `Design and complete a mini-task where ${a.toLowerCase()} enhances ${b.toLowerCase()}.`],
  (a: string, b: string) => [`Transition Challenge: ${a} → ${b}`, `Lock in your progress in «${a}» and transition smoothly into «${b}».`]
];

const SHORT_ORDER_EN = [
  'Survival', 'Cooking', 'Eco', 'Gardening', 'Animals',
  'Mountains', 'Travel', 'Driving', 'Water', 'Sports',
  'Martial Arts', 'Dance', 'Music', 'Theater', 'Cinema',
  'Photo', 'Art', 'Design', 'Architecture', 'Crafts',
  'Science', 'IT', 'Games', 'Logic', 'Languages',
  'Books', 'Writing', 'Psychology', 'Business', 'Lifestyle'
];

export const MAIN_QUESTS_EN: Record<number, QuestTranslation> = {
  "1": {
    "category": "Culinary & Gastronomy",
    "title": "Homemade Pasta from Scratch",
    "description": "Knead dough from flour and eggs, roll it out by hand, and serve with a signature sauce.",
    "estimatedTime": "2 h"
  },
  "2": {
    "category": "Culinary & Gastronomy",
    "title": "Blind Tasting of 5 Coffees",
    "description": "Brew 5 varieties, describe the tasting notes blind, and guess at least 3 correctly.",
    "estimatedTime": "1.5 h"
  },
  "3": {
    "category": "Culinary & Gastronomy",
    "title": "The Perfect French Omelette",
    "description": "Cook a tender, unbrowned omelette with a delicate, rolled custard-like texture.",
    "estimatedTime": "30 min"
  },
  "4": {
    "category": "Culinary & Gastronomy",
    "title": "Homemade Hummus & Fresh Pita",
    "description": "Blend creamy chickpea and tahini hummus and bake fluffy pita bread in a skillet.",
    "estimatedTime": "1.5 h"
  },
  "5": {
    "category": "Culinary & Gastronomy",
    "title": "Classic Medium-Rare Steak",
    "description": "Sear a beef steak to 54–57°C while basting with butter and fresh thyme.",
    "estimatedTime": "45 min"
  },
  "6": {
    "category": "Culinary & Gastronomy",
    "title": "Authentic Rib Borscht",
    "description": "Simmer rich borscht with roasted beets, served with warm garlic pampushky.",
    "estimatedTime": "3 h"
  },
  "7": {
    "category": "Culinary & Gastronomy",
    "title": "No-Churn Homemade Ice Cream",
    "description": "Make smooth, ice-crystal-free creamy or fruit ice cream using just 3 ingredients.",
    "estimatedTime": "4 h"
  },
  "8": {
    "category": "Culinary & Gastronomy",
    "title": "Japanese Onigiri with Three Fillings",
    "description": "Cook proper sushi rice and shape 6 triangular onigiri wrapped in crisp nori.",
    "estimatedTime": "1.5 h"
  },
  "9": {
    "category": "Culinary & Gastronomy",
    "title": "Sourdough Bread from Your Own Starter",
    "description": "Cultivate a live sourdough starter over 7 days and bake a crusty artisan loaf.",
    "estimatedTime": "7 days"
  },
  "10": {
    "category": "Culinary & Gastronomy",
    "title": "Authentic Ramen with 12-Hour Broth",
    "description": "Simmer a rich bone broth, marinate ajitama eggs, and assemble a complete bowl of ramen.",
    "estimatedTime": "14 h"
  },
  "11": {
    "category": "Culinary & Gastronomy",
    "title": "Homemade Fermented Kimchi",
    "description": "Ferment napa cabbage with gochugaru chili flakes and ginger, aging it for 5 days.",
    "estimatedTime": "5 days"
  },
  "12": {
    "category": "Culinary & Gastronomy",
    "title": "48-Hour Cold-Fermented Neapolitan Pizza",
    "description": "Cold-ferment dough for 2 days and bake a blistered pizza with a leopard-spotted crust.",
    "estimatedTime": "2 days"
  },
  "13": {
    "category": "Culinary & Gastronomy",
    "title": "Homemade SCOBY Kombucha",
    "description": "Complete primary and secondary fermentation with berries until naturally fizzy.",
    "estimatedTime": "10 days"
  },
  "14": {
    "category": "Culinary & Gastronomy",
    "title": "Laminated Yeast Croissants",
    "description": "Perform 3 butter lamination turns and bake flaky, golden-layered croissants.",
    "estimatedTime": "2 days"
  },
  "15": {
    "category": "Culinary & Gastronomy",
    "title": "Classic Tom Yum with Scratch-Made Paste",
    "description": "Pound lemongrass, galangal, and chili in a mortar and simmer authentic Thai soup.",
    "estimatedTime": "2 h"
  },
  "16": {
    "category": "Culinary & Gastronomy",
    "title": "Home Cheesemaking: Aged Hard Cheese",
    "description": "Craft a wheel of hard cheese from raw milk and age it for at least 30 days.",
    "estimatedTime": "30 days"
  },
  "17": {
    "category": "Culinary & Gastronomy",
    "title": "Whole Fish Breakdown & Sashimi Set",
    "description": "Fillet a whole fish, remove pin bones cleanly, and plate 3 varieties of sashimi.",
    "estimatedTime": "3 h"
  },
  "18": {
    "category": "Culinary & Gastronomy",
    "title": "Bean-to-Bar Craft Chocolate",
    "description": "Roast raw cacao beans, winnow, grind, and temper your own chocolate bar.",
    "estimatedTime": "3 days"
  },
  "19": {
    "category": "Culinary & Gastronomy",
    "title": "7-Day World Cuisine Challenge",
    "description": "Cook an authentic dinner from a different national cuisine every day for a week with no repeats.",
    "estimatedTime": "7 days"
  },
  "20": {
    "category": "Culinary & Gastronomy",
    "title": "BOSS: Five-Course Dinner Party for 6 Guests",
    "description": "Design a tasting menu, plan kitchen timing, and serve 5 signature courses with drink pairings.",
    "estimatedTime": "2 days"
  },
  "21": {
    "category": "Animals & Nature",
    "title": "First Horseback Trail Ride",
    "description": "Complete a safety briefing and ride a horse at a walk along a scenic forest trail.",
    "estimatedTime": "1.5 h"
  },
  "22": {
    "category": "Animals & Nature",
    "title": "Hand-Feed Squirrels or Birds in a Park",
    "description": "Patiently earn the trust of a wild animal until it eats right from your hand.",
    "estimatedTime": "1 h"
  },
  "23": {
    "category": "Animals & Nature",
    "title": "Visit an Eco-Farm or Open Wildlife Sanctuary",
    "description": "Experience the daily life of farm animals roaming in wide, open spaces.",
    "estimatedTime": "3 h"
  },
  "24": {
    "category": "Animals & Nature",
    "title": "Teach a Dog 5 Basic Commands",
    "description": "Train your own or a shelter dog using positive reinforcement techniques.",
    "estimatedTime": "2 h"
  },
  "25": {
    "category": "Animals & Nature",
    "title": "Visit an Apiary & See Inside a Beehive",
    "description": "Put on a beekeeper veil and taste fresh honey straight from the comb.",
    "estimatedTime": "2 h"
  },
  "26": {
    "category": "Animals & Nature",
    "title": "Spot Wild Dolphins or Whales at Sea",
    "description": "Head out by boat into open waters to see marine life in the wild (no dolphinariums).",
    "estimatedTime": "3 h"
  },
  "27": {
    "category": "Animals & Nature",
    "title": "Photograph a Wild Animal in Nature",
    "description": "Quietly capture a deer, fox, hare, or bird of prey in its natural habitat.",
    "estimatedTime": "3 h"
  },
  "28": {
    "category": "Animals & Nature",
    "title": "Foster a Shelter Pet for a Weekend",
    "description": "Give warmth, comfort, and care to a shelter cat or dog for a couple of days.",
    "estimatedTime": "2 days"
  },
  "29": {
    "category": "Animals & Nature",
    "title": "Master the Trot in Horseback Riding (5 Lessons)",
    "description": "Learn to hold your balance in the saddle and confidently guide your horse.",
    "estimatedTime": "1 month"
  },
  "30": {
    "category": "Animals & Nature",
    "title": "Husky Dog-Sledding Adventure",
    "description": "Glide along a snowy winter trail pulled by a team of sled dogs.",
    "estimatedTime": "2 h"
  },
  "31": {
    "category": "Animals & Nature",
    "title": "Volunteer at a Wildlife Rehabilitation Center",
    "description": "Help care for rescued wild birds or animals on their road to recovery.",
    "estimatedTime": "1 day"
  },
  "32": {
    "category": "Animals & Nature",
    "title": "Witness Bird Migration in a National Park",
    "description": "Head out to protected wetlands or lakes with binoculars during migration season.",
    "estimatedTime": "1 day"
  },
  "33": {
    "category": "Animals & Nature",
    "title": "Introductory Falconry Experience",
    "description": "Wear a leather gauntlet and hold a bird of prey under an instructor's guidance.",
    "estimatedTime": "2 h"
  },
  "34": {
    "category": "Animals & Nature",
    "title": "Find a Forever Home for a Stray Animal",
    "description": "Take great photos, post adoption listings, and place a stray into loving hands.",
    "estimatedTime": "2 weeks"
  },
  "35": {
    "category": "Animals & Nature",
    "title": "Swim with Stingrays or Sea Turtles in the Ocean",
    "description": "Encounter gentle marine giants gliding through their natural habitat.",
    "estimatedTime": "2 h"
  },
  "36": {
    "category": "Animals & Nature",
    "title": "Gallop a Horse Across an Open Field",
    "description": "Feel pure speed, freedom, and complete harmony with your horse.",
    "estimatedTime": "3 months"
  },
  "37": {
    "category": "Animals & Nature",
    "title": "3-Day Mountain Horseback Trek",
    "description": "Cross mountain passes on horseback with overnight camp stays under the stars.",
    "estimatedTime": "3 days"
  },
  "38": {
    "category": "Animals & Nature",
    "title": "Wildlife Safari in a National Park",
    "description": "Spot the iconic Big Five roaming freely in their natural savanna habitat.",
    "estimatedTime": "5 days"
  },
  "39": {
    "category": "Animals & Nature",
    "title": "Adopt a Shelter Pet & Raise a Loyal Friend",
    "description": "Provide a permanent loving home and lifelong care for a rescued companion.",
    "estimatedTime": "1 year"
  },
  "40": {
    "category": "Animals & Nature",
    "title": "BOSS: Wildlife Conservation Volunteer Expedition",
    "description": "Spend 2 weeks on an eco-project protecting sea turtles, forests, or endangered species.",
    "estimatedTime": "2 weeks"
  },
  "41": {
    "category": "Mountains & Extreme Sports",
    "title": "Summit Sunrise Hike",
    "description": "Start hiking in the dark with a headlamp and greet the sunrise at the peak with a hot thermos.",
    "estimatedTime": "4 h"
  },
  "42": {
    "category": "Mountains & Extreme Sports",
    "title": "First Routes at a Climbing Gym",
    "description": "Complete a safety orientation and climb at least 3 routes graded 5a–5b to the top.",
    "estimatedTime": "2 h"
  },
  "43": {
    "category": "Mountains & Extreme Sports",
    "title": "Zipline Over a Canyon or River",
    "description": "Conquer your fear of heights and soar across a gorge or river at high speed.",
    "estimatedTime": "1 h"
  },
  "44": {
    "category": "Mountains & Extreme Sports",
    "title": "20-km Day Hike",
    "description": "Trek 20 km across rugged terrain with at least 500 meters of elevation gain.",
    "estimatedTime": "6 h"
  },
  "45": {
    "category": "Mountains & Extreme Sports",
    "title": "Dawn Stand-Up Paddleboarding",
    "description": "Launch onto glassy water at 6 a.m. and paddle 3 km standing on a SUP board.",
    "estimatedTime": "2 h"
  },
  "46": {
    "category": "Mountains & Extreme Sports",
    "title": "First Ski or Snowboard Run",
    "description": "Learn basic turns and confidently carve your way down a blue slope.",
    "estimatedTime": "4 h"
  },
  "47": {
    "category": "Mountains & Extreme Sports",
    "title": "Night Forest Hike with a Headlamp",
    "description": "Walk 5 km along a familiar woodland trail after sunset, tuned into the sounds of the night.",
    "estimatedTime": "2 h"
  },
  "48": {
    "category": "Mountains & Extreme Sports",
    "title": "High-Ropes Adventure Course",
    "description": "Complete the hardest aerial obstacle course without stepping down from your harness.",
    "estimatedTime": "1.5 h"
  },
  "49": {
    "category": "Mountains & Extreme Sports",
    "title": "3-Day Self-Supported Mountain Trek",
    "description": "Hike 35+ km with a backpack, camp for two nights in a tent, and cook on a camp stove.",
    "estimatedTime": "3 days"
  },
  "50": {
    "category": "Mountains & Extreme Sports",
    "title": "Tandem Skydive",
    "description": "Leap from 3,000–4,000 meters and experience the rush of freefall.",
    "estimatedTime": "4 h"
  },
  "51": {
    "category": "Mountains & Extreme Sports",
    "title": "Class III Whitewater Rafting",
    "description": "Navigate roaring mountain river rapids as a team in a raft or catamaran.",
    "estimatedTime": "4 h"
  },
  "52": {
    "category": "Mountains & Extreme Sports",
    "title": "Climb a Rock Via Ferrata",
    "description": "Ascend a vertical cliff route using iron rungs and a safety lanyard system.",
    "estimatedTime": "5 h"
  },
  "53": {
    "category": "Mountains & Extreme Sports",
    "title": "Rope Jump from a Bridge or Cliff",
    "description": "Step into thin air from 40+ meters high secured on dynamic climbing ropes.",
    "estimatedTime": "2 h"
  },
  "54": {
    "category": "Mountains & Extreme Sports",
    "title": "Summit Your Country's Highest Peak",
    "description": "Complete the full round-trip ascent and descent in a single day at a strong pace.",
    "estimatedTime": "1 day"
  },
  "55": {
    "category": "Mountains & Extreme Sports",
    "title": "Winter Mountain Hike on Snowshoes",
    "description": "Traverse 12 km along a snow-covered ridge in sub-zero temperatures.",
    "estimatedTime": "1 day"
  },
  "56": {
    "category": "Mountains & Extreme Sports",
    "title": "Solo Paragliding Flight",
    "description": "Finish a basic course and execute a solo takeoff and landing under radio guidance.",
    "estimatedTime": "10 days"
  },
  "57": {
    "category": "Mountains & Extreme Sports",
    "title": "Open Water Diver Certification",
    "description": "Pass theory, pool skills, and 4 open-water dives down to 18 meters.",
    "estimatedTime": "5 days"
  },
  "58": {
    "category": "Mountains & Extreme Sports",
    "title": "Solo Skydive (AFF)",
    "description": "Complete AFF training, jump without an instructor attached, and deploy your own parachute.",
    "estimatedTime": "1 week"
  },
  "59": {
    "category": "Mountains & Extreme Sports",
    "title": "Wild Cave Caving Expedition",
    "description": "Explore an underground route with rope rappels and spend a night beneath the earth.",
    "estimatedTime": "2 days"
  },
  "60": {
    "category": "Mountains & Extreme Sports",
    "title": "BOSS: Summit a 4,000+ Meter Peak",
    "description": "Acclimatize, master crampons and rope-team travel, and reach a glaciated 4,000m+ summit.",
    "estimatedTime": "7 days"
  },
  "61": {
    "category": "Travel & Cultures",
    "title": "Be a Tourist in Your Own City",
    "description": "Visit 3 local museums or landmarks you've never been to despite living nearby.",
    "estimatedTime": "5 h"
  },
  "62": {
    "category": "Travel & Cultures",
    "title": "Try a Cuisine You've Never Eaten Before",
    "description": "Find an authentic restaurant (Georgian, Indian, Vietnamese, Mexican, etc.) and order boldly.",
    "estimatedTime": "1.5 h"
  },
  "63": {
    "category": "Travel & Cultures",
    "title": "Learn 50 Essential Phrases in a New Language",
    "description": "Learn how to greet people, order food, and say thank you in a new foreign language.",
    "estimatedTime": "3 days"
  },
  "64": {
    "category": "Travel & Cultures",
    "title": "Unplanned Day Trip to Another City",
    "description": "Buy a ticket to the nearest unfamiliar city and explore its streets purely by intuition.",
    "estimatedTime": "1 day"
  },
  "65": {
    "category": "Travel & Cultures",
    "title": "Attend a Traditional Tea Ceremony",
    "description": "Experience an authentic Chinese or Japanese tea ceremony led by a tea master.",
    "estimatedTime": "2 h"
  },
  "66": {
    "category": "Travel & Cultures",
    "title": "Have a 30-Min Conversation with Someone from Another Culture",
    "description": "Talk in person or online in a foreign language about life, customs, and traditions.",
    "estimatedTime": "1 h"
  },
  "67": {
    "category": "Travel & Cultures",
    "title": "Watch the Sunset by the Sea or a Great Lake",
    "description": "Make a dedicated trip to the coast and spend the evening unwinding by the water.",
    "estimatedTime": "3 h"
  },
  "68": {
    "category": "Travel & Cultures",
    "title": "Pack the Ultimate 3-Day One-Bag Backpack",
    "description": "Fit everything you need for a 3-day trip into a single daypack under 20 liters.",
    "estimatedTime": "1 h"
  },
  "69": {
    "category": "Travel & Cultures",
    "title": "3+ Day Solo Trip Abroad",
    "description": "Independently plan flights, lodging, and itinerary, and spend 3 days exploring solo.",
    "estimatedTime": "4 days"
  },
  "70": {
    "category": "Travel & Cultures",
    "title": "Spend a Night in a Capsule Hotel or Yurt",
    "description": "Experience sleeping in an unconventional, memorable style of accommodation.",
    "estimatedTime": "1 night"
  },
  "71": {
    "category": "Travel & Cultures",
    "title": "Walk 50+ km on a Historic Pilgrimage Route",
    "description": "Complete a stretch of a famous walking trail such as the Camino de Santiago.",
    "estimatedTime": "3 days"
  },
  "72": {
    "category": "Travel & Cultures",
    "title": "See the Northern Lights or a Vast Desert",
    "description": "Travel to an extraordinary climate zone and witness its wonder in person.",
    "estimatedTime": "5 days"
  },
  "73": {
    "category": "Travel & Cultures",
    "title": "Live Like a Local in a New City for a Week",
    "description": "Rent an apartment, shop at neighborhood markets, and work from local cafes.",
    "estimatedTime": "7 days"
  },
  "74": {
    "category": "Travel & Cultures",
    "title": "Experience a Major Cultural Festival",
    "description": "Immerse yourself in the energy of a grand local celebration or street carnival.",
    "estimatedTime": "2 days"
  },
  "75": {
    "category": "Travel & Cultures",
    "title": "Reach Conversational B1 Level in a New Language",
    "description": "Pass a B1 benchmark or converse freely while traveling without relying on a translator.",
    "estimatedTime": "6 months"
  },
  "76": {
    "category": "Travel & Cultures",
    "title": "Set Foot on 3 Different Continents",
    "description": "Discover Europe, Asia, Africa, or the Americas firsthand.",
    "estimatedTime": "1 year"
  },
  "77": {
    "category": "Travel & Cultures",
    "title": "Live Abroad for a Month as a Digital Nomad",
    "description": "Blend remote work and everyday life inside a new culture for 30 straight days.",
    "estimatedTime": "30 days"
  },
  "78": {
    "category": "Travel & Cultures",
    "title": "Complete a Week-Long Trek in Foreign Mountains",
    "description": "Pull off a multi-day trek in the Alps, Tatras, Dolomites, or Himalayas.",
    "estimatedTime": "7 days"
  },
  "79": {
    "category": "Travel & Cultures",
    "title": "Visit 15 Different Countries",
    "description": "Build a personal travel map spanning 15 countries along with a journal of memories.",
    "estimatedTime": "2 years"
  },
  "80": {
    "category": "Travel & Cultures",
    "title": "BOSS: Around-the-World Trip or 6 Months on the Road",
    "description": "Plan and embark on a grand multi-continent expedition following your own route.",
    "estimatedTime": "6 months"
  },
  "81": {
    "category": "Driving & Vehicles",
    "title": "First Timed Go-Karting Session",
    "description": "Drive 2 track sessions and shave at least 1.5 seconds off your best lap time.",
    "estimatedTime": "1.5 h"
  },
  "82": {
    "category": "Driving & Vehicles",
    "title": "25-km Night City Bike Ride",
    "description": "Map out a loop with bike lights and ride 25 km through the evening streets.",
    "estimatedTime": "2 h"
  },
  "83": {
    "category": "Driving & Vehicles",
    "title": "Timed Solo Car Tire Change",
    "description": "Jack up the car, remove the wheel, mount the spare tire, and torque the lug bolts.",
    "estimatedTime": "40 min"
  },
  "84": {
    "category": "Driving & Vehicles",
    "title": "Ride an Electric Unicycle or Longboard",
    "description": "Find your balance and cruise 2 km through a park without falling.",
    "estimatedTime": "2 h"
  },
  "85": {
    "category": "Driving & Vehicles",
    "title": "Paddle a Kayak for 5 km",
    "description": "Navigate a river route by kayak or canoe both upstream and downstream.",
    "estimatedTime": "2.5 h"
  },
  "86": {
    "category": "Driving & Vehicles",
    "title": "Master Tight Reverse Parking",
    "description": "Execute 5 clean parallel parks in a row using only your mirrors.",
    "estimatedTime": "1 h"
  },
  "87": {
    "category": "Driving & Vehicles",
    "title": "One-Day Train Adventure to a New City",
    "description": "Catch a morning train, explore a new city on foot, and ride back in the evening.",
    "estimatedTime": "1 day"
  },
  "88": {
    "category": "Driving & Vehicles",
    "title": "Learn Basic Bicycle Repair",
    "description": "Remove a wheel, patch an inner tube, lube the chain, and tune your brakes yourself.",
    "estimatedTime": "1.5 h"
  },
  "89": {
    "category": "Driving & Vehicles",
    "title": "Earn a Driver's License & Drive 100 km Solo",
    "description": "Pass your driving test and complete 100 km solo across highways and city streets.",
    "estimatedTime": "2 months"
  },
  "90": {
    "category": "Driving & Vehicles",
    "title": "Defensive & Skid-Control Driving Course",
    "description": "Practice skid recovery, emergency braking, and wet-surface slalom maneuvers.",
    "estimatedTime": "2 days"
  },
  "91": {
    "category": "Driving & Vehicles",
    "title": "Ride a 100-km Century on a Bicycle",
    "description": "Conquer the classic 100-km single-day ride while tracking GPS, heart rate, and hydration.",
    "estimatedTime": "6 h"
  },
  "92": {
    "category": "Driving & Vehicles",
    "title": "Motorcycle Range Control",
    "description": "Take 5 moto-school lessons and cleanly ride figure-eights and cone slaloms.",
    "estimatedTime": "2 weeks"
  },
  "93": {
    "category": "Driving & Vehicles",
    "title": "Track Day at a Racing Circuit",
    "description": "Drive 3 hot sessions on a closed circuit with an instructor and lap telemetry.",
    "estimatedTime": "4 h"
  },
  "94": {
    "category": "Driving & Vehicles",
    "title": "4x4 Off-Road Expedition",
    "description": "Tackle a rugged dirt trail featuring steep ruts, articulation challenges, and water crossings.",
    "estimatedTime": "1 day"
  },
  "95": {
    "category": "Driving & Vehicles",
    "title": "1,000-km Planned Road Trip",
    "description": "Map out stops and overnight stays and drive 1,000+ km behind the wheel.",
    "estimatedTime": "4 days"
  },
  "96": {
    "category": "Driving & Vehicles",
    "title": "Earn a Motorcycle License",
    "description": "Pass the riding exam, unlock your motorcycle endorsement, and take your first highway ride.",
    "estimatedTime": "1 month"
  },
  "97": {
    "category": "Driving & Vehicles",
    "title": "Small Craft / Motorboat License",
    "description": "Pass navigation and maritime rules exams to earn your recreational boater license.",
    "estimatedTime": "1 month"
  },
  "98": {
    "category": "Driving & Vehicles",
    "title": "Yacht Day Skipper License",
    "description": "Complete an IYT/RYA offshore course, master docking, and skipper a sailing yacht.",
    "estimatedTime": "2 weeks"
  },
  "99": {
    "category": "Driving & Vehicles",
    "title": "Cross the Country by Hitchhiking or Trains",
    "description": "Travel coast-to-coast or border-to-border, stopping in at least 5 different cities.",
    "estimatedTime": "7 days"
  },
  "100": {
    "category": "Driving & Vehicles",
    "title": "BOSS: Take the Controls of a Light Aircraft",
    "description": "Complete a pre-flight briefing and fly alongside a flight instructor, taking the yoke in midair.",
    "estimatedTime": "3 h"
  },
  "101": {
    "category": "Sports & Fitness",
    "title": "Run 5 km Nonstop",
    "description": "Complete a 5-km run at a steady, comfortable pace tracked via GPS.",
    "estimatedTime": "40 min"
  },
  "102": {
    "category": "Sports & Fitness",
    "title": "Hold a 3-Minute Plank",
    "description": "Maintain a solid forearm plank with zero lower-back sag for a full 180 seconds.",
    "estimatedTime": "15 min"
  },
  "103": {
    "category": "Sports & Fitness",
    "title": "100 Push-Ups in One Day",
    "description": "Complete a total of 100 strict push-ups across sets over the course of a single day.",
    "estimatedTime": "1 day"
  },
  "104": {
    "category": "Sports & Fitness",
    "title": "First Boxing or Muay Thai Workout",
    "description": "Practice your stance, jab-cross combo, and 3 heavy-bag rounds with a coach.",
    "estimatedTime": "1.5 h"
  },
  "105": {
    "category": "Sports & Fitness",
    "title": "7-Day Cold Shower Streak",
    "description": "Finish every shower with 60 seconds of cold water for 7 consecutive days.",
    "estimatedTime": "7 days"
  },
  "106": {
    "category": "Sports & Fitness",
    "title": "15,000 Steps in a Single Day",
    "description": "Log 15,000+ steps on foot while skipping elevators and short rides.",
    "estimatedTime": "1 day"
  },
  "107": {
    "category": "Sports & Fitness",
    "title": "First Yoga or Mobility Class",
    "description": "Complete a full 60-minute guided practice focused on flexibility and breathwork.",
    "estimatedTime": "1 h"
  },
  "108": {
    "category": "Sports & Fitness",
    "title": "500 Jump Rope Skips in One Session",
    "description": "Knock out 500 jump rope skips during a single workout with minimal breaks.",
    "estimatedTime": "30 min"
  },
  "109": {
    "category": "Sports & Fitness",
    "title": "Run a Sub-60-Minute 10K",
    "description": "Train up and run 10 km at an average pace faster than 6:00 min/km.",
    "estimatedTime": "1 month"
  },
  "110": {
    "category": "Sports & Fitness",
    "title": "10 Strict Pull-Ups",
    "description": "Perform 10 dead-hang pull-ups with zero kipping and full arm extension.",
    "estimatedTime": "1 month"
  },
  "111": {
    "category": "Sports & Fitness",
    "title": "Full Splits or a 60-Second Handstand",
    "description": "Hold a wall-assisted handstand for 60 seconds or achieve a full split.",
    "estimatedTime": "2 months"
  },
  "112": {
    "category": "Sports & Fitness",
    "title": "Swim 1 km Freestyle Nonstop",
    "description": "Complete 40 lengths of a 25-meter pool with smooth bilateral breathing.",
    "estimatedTime": "1 month"
  },
  "113": {
    "category": "Sports & Fitness",
    "title": "Controlled Boxing or Grappling Sparring",
    "description": "Go 3 controlled sparring rounds wearing full protective gear.",
    "estimatedTime": "2 months"
  },
  "114": {
    "category": "Sports & Fitness",
    "title": "Ice Plunge in Freezing Water",
    "description": "Submerge in water below 5°C for 30 seconds after a proper warm-up.",
    "estimatedTime": "1 h"
  },
  "115": {
    "category": "Sports & Fitness",
    "title": "Strict Bar Muscle-Up",
    "description": "Pull yourself cleanly over the bar in one fluid motion without excessive swing.",
    "estimatedTime": "2 months"
  },
  "116": {
    "category": "Sports & Fitness",
    "title": "Finish an Official Half Marathon (21.1 km)",
    "description": "Register for an organized race and cross the finish line to earn your medal.",
    "estimatedTime": "3 months"
  },
  "117": {
    "category": "Sports & Fitness",
    "title": "2-km Open-Water Swim",
    "description": "Swim 2 km across an open lake or sea accompanied by a safety tow buoy.",
    "estimatedTime": "2 months"
  },
  "118": {
    "category": "Sports & Fitness",
    "title": "Complete an Obstacle Course Race (Spartan / Tough Mudder)",
    "description": "Conquer a 10+ km course packed with 20+ strength and grit obstacles.",
    "estimatedTime": "1 day"
  },
  "119": {
    "category": "Sports & Fitness",
    "title": "Run a Full Marathon (42.2 km)",
    "description": "Follow a structured training block and finish the classic 42.2-km marathon distance.",
    "estimatedTime": "6 months"
  },
  "120": {
    "category": "Sports & Fitness",
    "title": "BOSS: Finish a Triathlon (Sprint or Ironman 70.3)",
    "description": "Swim, bike, and run back-to-back to cross an official triathlon finish line.",
    "estimatedTime": "6 months"
  },
  "121": {
    "category": "Martial Arts & Self-Defense",
    "title": "Master the Boxing Stance & 4 Core Punches",
    "description": "Drill the jab, cross, hook, and uppercut with clean form in front of a mirror.",
    "estimatedTime": "1 h"
  },
  "122": {
    "category": "Martial Arts & Self-Defense",
    "title": "First Brazilian Jiu-Jitsu Class",
    "description": "Learn fundamental ground control and how to escape from full mount.",
    "estimatedTime": "1.5 h"
  },
  "123": {
    "category": "Martial Arts & Self-Defense",
    "title": "Learn Safe Breakfalls (Ukemi)",
    "description": "Practice tucking and absorbing impact safely when falling forward or backward on mats.",
    "estimatedTime": "1 h"
  },
  "124": {
    "category": "Martial Arts & Self-Defense",
    "title": "5 Three-Minute Rounds of Shadowboxing",
    "description": "Drill footwork, head movement, and slips nonstop across 5 full rounds.",
    "estimatedTime": "30 min"
  },
  "125": {
    "category": "Martial Arts & Self-Defense",
    "title": "First Fencing Lesson (Épée or Foil)",
    "description": "Learn the lunge, parry, and score 3 clean practice touches.",
    "estimatedTime": "1.5 h"
  },
  "126": {
    "category": "Martial Arts & Self-Defense",
    "title": "Archery: Hit the Target from 15 Meters",
    "description": "Shoot 30 arrows at a range and land a tight grouping near the bullseye.",
    "estimatedTime": "1.5 h"
  },
  "127": {
    "category": "Martial Arts & Self-Defense",
    "title": "Learn Basic Wrist-Grab Escapes",
    "description": "Practice breaking free from wrist holds cleanly with a training partner.",
    "estimatedTime": "1 h"
  },
  "128": {
    "category": "Martial Arts & Self-Defense",
    "title": "Knife or Axe Throwing at a Range",
    "description": "Stick 5 consecutive throws into a wooden target from 3 meters away.",
    "estimatedTime": "1 h"
  },
  "129": {
    "category": "Martial Arts & Self-Defense",
    "title": "Complete 1 Month of Martial Arts (12 Classes)",
    "description": "Train consistently in boxing, MMA, karate, or BJJ for a full month.",
    "estimatedTime": "1 month"
  },
  "130": {
    "category": "Martial Arts & Self-Defense",
    "title": "Learn Your First Martial Arts Form (Kata / Tul)",
    "description": "Perform a sequence of 20+ crisp techniques with proper timing and breathing.",
    "estimatedTime": "3 weeks"
  },
  "131": {
    "category": "Martial Arts & Self-Defense",
    "title": "Roll 5 Straight Rounds in BJJ",
    "description": "Grapple continuously for 25 minutes of live rolling without dropping your pace.",
    "estimatedTime": "1 h"
  },
  "132": {
    "category": "Martial Arts & Self-Defense",
    "title": "Develop Powerful Low Kicks & High Kicks",
    "description": "Drill 100 clean, snapping kicks on Thai pads with a coach.",
    "estimatedTime": "1 month"
  },
  "133": {
    "category": "Martial Arts & Self-Defense",
    "title": "Complete a Practical Self-Defense Course (Krav Maga)",
    "description": "Rehearse realistic, high-stress defense scenarios under instructor supervision.",
    "estimatedTime": "2 weeks"
  },
  "134": {
    "category": "Martial Arts & Self-Defense",
    "title": "Live-Fire Target Practice at a Certified Range",
    "description": "Complete a firearm safety briefing and shoot a grouped target series.",
    "estimatedTime": "1.5 h"
  },
  "135": {
    "category": "Martial Arts & Self-Defense",
    "title": "Break a Wooden Board with a Strike or Kick",
    "description": "Condition your striking technique and cleanly snap a board in half.",
    "estimatedTime": "2 weeks"
  },
  "136": {
    "category": "Martial Arts & Self-Defense",
    "title": "Earn Your First Colored Belt",
    "description": "Pass both the technical and physical grading exam before a panel.",
    "estimatedTime": "6 months"
  },
  "137": {
    "category": "Martial Arts & Self-Defense",
    "title": "Compete in an Amateur Match",
    "description": "Step into the ring or onto the mat to face a live opponent in competition.",
    "estimatedTime": "3 months"
  },
  "138": {
    "category": "Martial Arts & Self-Defense",
    "title": "Survive a 10-Round Boxing Sparring Marathon",
    "description": "Go 10 full rounds in the ring rotating through fresh sparring partners.",
    "estimatedTime": "1 day"
  },
  "139": {
    "category": "Martial Arts & Self-Defense",
    "title": "Earn a BJJ Blue Belt or Combat Sports Candidate Master Rank",
    "description": "Commit to years of discipline, mat time, and technical mastery.",
    "estimatedTime": "1.5 years"
  },
  "140": {
    "category": "Martial Arts & Self-Defense",
    "title": "BOSS: Win an Official Martial Arts Tournament",
    "description": "Complete a full fight camp, make weight, and have your hand raised on the podium.",
    "estimatedTime": "6 months"
  },
  "141": {
    "category": "Dance & Movement",
    "title": "Learn a 30-Second Choreography & Film It",
    "description": "Break down a hip-hop or contemporary routine and nail it cleanly on camera.",
    "estimatedTime": "2 h"
  },
  "142": {
    "category": "Dance & Movement",
    "title": "Attend an Open Dance Studio Class",
    "description": "Try out a brand-new dance style such as salsa, bachata, hip-hop, or swing.",
    "estimatedTime": "1.5 h"
  },
  "143": {
    "category": "Dance & Movement",
    "title": "Master the Moonwalk",
    "description": "Practice weight transfer until you achieve a smooth, effortless glide.",
    "estimatedTime": "2 h"
  },
  "144": {
    "category": "Dance & Movement",
    "title": "10-Minute Freestyle Dance Improvisation",
    "description": "Play 3 different music genres and move freely without looking in a mirror.",
    "estimatedTime": "20 min"
  },
  "145": {
    "category": "Dance & Movement",
    "title": "Dance at an Open-Air Street Party",
    "description": "Ask someone to dance at an outdoor social dance gathering.",
    "estimatedTime": "2 h"
  },
  "146": {
    "category": "Dance & Movement",
    "title": "Learn the Basic Waltz Steps",
    "description": "Hold a smooth 3/4 rhythm with a partner across the floor.",
    "estimatedTime": "1.5 h"
  },
  "147": {
    "category": "Dance & Movement",
    "title": "Master Chest & Shoulder Isolations",
    "description": "Practice sharp, controlled body isolations cleanly on the beat.",
    "estimatedTime": "1 h"
  },
  "148": {
    "category": "Dance & Movement",
    "title": "Play Just Dance All-Out for 1 Hour",
    "description": "Clear 12 high-energy tracks with top scores.",
    "estimatedTime": "1 h"
  },
  "149": {
    "category": "Dance & Movement",
    "title": "Complete a 1-Month Dance Style Intensive",
    "description": "Attend 8+ classes in one style and perform a complete choreographed piece.",
    "estimatedTime": "1 month"
  },
  "150": {
    "category": "Dance & Movement",
    "title": "Dance 5 Songs Confidently at a Social Night",
    "description": "Lead or follow smoothly with different partners in salsa or bachata.",
    "estimatedTime": "1 evening"
  },
  "151": {
    "category": "Dance & Movement",
    "title": "Master basic breakdance footwork (6-step)",
    "description": "Execute the floor sequence cleanly in time with the beat.",
    "estimatedTime": "3 weeks"
  },
  "152": {
    "category": "Dance & Movement",
    "title": "Choreograph your own 1-minute dance routine",
    "description": "Create original moves to your favorite song and film the final take.",
    "estimatedTime": "1 week"
  },
  "153": {
    "category": "Dance & Movement",
    "title": "Learn an acrobatic move (cartwheel or freeze)",
    "description": "Perform the move confidently without a spotter.",
    "estimatedTime": "3 weeks"
  },
  "154": {
    "category": "Dance & Movement",
    "title": "Do a city dance flash mob with friends",
    "description": "Perform a short synchronized routine together in a square or park.",
    "estimatedTime": "1 day"
  },
  "155": {
    "category": "Dance & Movement",
    "title": "Dance Argentine tango at a milonga",
    "description": "Learn the fundamentals and attend a real tango social night.",
    "estimatedTime": "2 mo"
  },
  "156": {
    "category": "Dance & Movement",
    "title": "Compete in a 1-on-1 dance battle",
    "description": "Step into the cypher and freestyle to a live DJ track.",
    "estimatedTime": "1 day"
  },
  "157": {
    "category": "Dance & Movement",
    "title": "Perform a dance piece on stage",
    "description": "Rehearse a full routine in costume and perform before a live audience.",
    "estimatedTime": "2 mo"
  },
  "158": {
    "category": "Dance & Movement",
    "title": "Shoot a professional dance concept video",
    "description": "Bring together choreography, location, lighting, and editing.",
    "estimatedTime": "3 weeks"
  },
  "159": {
    "category": "Dance & Movement",
    "title": "Complete a dance camp with top choreographers",
    "description": "Dance through 15+ hours of workshops over 3 days.",
    "estimatedTime": "3 days"
  },
  "160": {
    "category": "Dance & Movement",
    "title": "BOSS: Create your own performance and showcase it at a festival",
    "description": "Unite dance, music, and visuals into a cohesive stage production.",
    "estimatedTime": "3 mo"
  },
  "161": {
    "category": "Music & Sound",
    "title": "Play a solid drum groove at 120 BPM",
    "description": "Record 60 seconds of steady rhythm to a 120 BPM metronome without slipping.",
    "estimatedTime": "2 h"
  },
  "162": {
    "category": "Music & Sound",
    "title": "Produce a beat in a DAW in one evening",
    "description": "Build a 1+ minute track (drums, bass, melody) in Ableton, FL Studio, or GarageBand.",
    "estimatedTime": "3 h"
  },
  "163": {
    "category": "Music & Sound",
    "title": "Play your first melody on ukulele or guitar",
    "description": "Learn 4 basic chords and play through a verse and chorus without stopping.",
    "estimatedTime": "2 h"
  },
  "164": {
    "category": "Music & Sound",
    "title": "Record a 5-minute solo podcast monologue",
    "description": "Plan your topic, capture clean vocals, and trim pauses in an audio editor.",
    "estimatedTime": "1.5 h"
  },
  "165": {
    "category": "Music & Sound",
    "title": "Attend a live classical symphony concert",
    "description": "Listen to a full orchestra at the concert hall without checking your phone once.",
    "estimatedTime": "2.5 h"
  },
  "166": {
    "category": "Music & Sound",
    "title": "Create a field recording of city soundscapes",
    "description": "Capture 10 unique audio textures (rain, metro, cafe) and blend them into an ambient track.",
    "estimatedTime": "2 h"
  },
  "167": {
    "category": "Music & Sound",
    "title": "Belt out a song at karaoke at full voice",
    "description": "Take the stage or sing in front of friends with zero hesitation.",
    "estimatedTime": "1 h"
  },
  "168": {
    "category": "Music & Sound",
    "title": "Master basic beatboxing (3 core sounds)",
    "description": "Combine kick (B), hi-hat (t), and snare (K) into a crisp, steady groove.",
    "estimatedTime": "1 h"
  },
  "169": {
    "category": "Music & Sound",
    "title": "Play a favorite song from start to finish in one take",
    "description": "Learn the full piece on guitar or piano and record a live cover.",
    "estimatedTime": "3 weeks"
  },
  "170": {
    "category": "Music & Sound",
    "title": "Play a flawless 30-minute DJ set",
    "description": "Mix 8–10 tracks live on a controller with smooth transitions.",
    "estimatedTime": "2 weeks"
  },
  "171": {
    "category": "Music & Sound",
    "title": "Take 5 vocal lessons with a coach",
    "description": "Develop breath control and support, then record before-and-after vocal demos.",
    "estimatedTime": "1 mo"
  },
  "172": {
    "category": "Music & Sound",
    "title": "Join a jam session with live musicians",
    "description": "Improvise in a studio alongside at least two other musicians.",
    "estimatedTime": "3 h"
  },
  "173": {
    "category": "Music & Sound",
    "title": "Write lyrics and melody for an original song",
    "description": "Craft a complete song with verses, a chorus, and a chord progression.",
    "estimatedTime": "1 week"
  },
  "174": {
    "category": "Music & Sound",
    "title": "Sound-design a short clip with DIY foley",
    "description": "Record everyday sound effects at home and re-dub an entire 30-second scene.",
    "estimatedTime": "4 h"
  },
  "175": {
    "category": "Music & Sound",
    "title": "Mix a 10+ track multitrack session",
    "description": "Apply EQ, compression, and panning to polish a full multitrack recording.",
    "estimatedTime": "6 h"
  },
  "176": {
    "category": "Music & Sound",
    "title": "Perform live at an open mic night",
    "description": "Step on stage in front of a crowd of strangers with your own performance.",
    "estimatedTime": "1 mo"
  },
  "177": {
    "category": "Music & Sound",
    "title": "Record a song in a professional studio",
    "description": "Run a session with a sound engineer and walk away with a studio master.",
    "estimatedTime": "2 days"
  },
  "178": {
    "category": "Music & Sound",
    "title": "Play a street busking set in the city",
    "description": "Perform 30 minutes of live music on a street corner or in a park for passersby.",
    "estimatedTime": "2 h"
  },
  "179": {
    "category": "Music & Sound",
    "title": "Create a 3-track EP",
    "description": "Write, produce, and package a cohesive 3-song concept release.",
    "estimatedTime": "2 mo"
  },
  "180": {
    "category": "Music & Sound",
    "title": "BOSS: Officially release a track on Spotify",
    "description": "Write, mix, master, and distribute your track across all major streaming platforms.",
    "estimatedTime": "2 mo"
  },
  "181": {
    "category": "Visual Arts & Craft",
    "title": "Street photo walk: 12 cohesive frames",
    "description": "Shoot a series of 12 atmospheric city photos in a unified color palette.",
    "estimatedTime": "2 h"
  },
  "182": {
    "category": "Visual Arts & Craft",
    "title": "Throw a mug on a pottery wheel",
    "description": "Shape your own cup at a studio, glaze it, and pick it up after firing.",
    "estimatedTime": "2.5 h"
  },
  "183": {
    "category": "Visual Arts & Craft",
    "title": "Sketchbook sprint: 10 quick studies",
    "description": "Draw 10 objects around you in 3 minutes each without using an eraser.",
    "estimatedTime": "1 h"
  },
  "184": {
    "category": "Visual Arts & Craft",
    "title": "Hand-pour a scented soy candle",
    "description": "Melt soy wax, blend essential oils, and pour a candle with a wooden wick.",
    "estimatedTime": "1.5 h"
  },
  "185": {
    "category": "Visual Arts & Craft",
    "title": "Calligraphy: pen a quote with ink and nib",
    "description": "Practice foundational ink strokes and design a hand-lettered postcard.",
    "estimatedTime": "2 h"
  },
  "186": {
    "category": "Visual Arts & Craft",
    "title": "Fold an intricate origami model",
    "description": "Fold a dragon or modular cube from a single sheet without scissors or glue.",
    "estimatedTime": "1 h"
  },
  "187": {
    "category": "Visual Arts & Craft",
    "title": "Film and edit a 1-minute atmospheric reel",
    "description": "Capture 15 dynamic shots and cut them tightly to the rhythm of music.",
    "estimatedTime": "2 h"
  },
  "188": {
    "category": "Visual Arts & Craft",
    "title": "Customize a T-shirt or tote bag",
    "description": "Hand-paint textiles with acrylics using your own original design.",
    "estimatedTime": "2.5 h"
  },
  "189": {
    "category": "Visual Arts & Craft",
    "title": "Paint an acrylic or oil piece on canvas",
    "description": "Create a finished artwork at least 40x50 cm and hang it in your home.",
    "estimatedTime": "1 week"
  },
  "190": {
    "category": "Visual Arts & Craft",
    "title": "Build a wooden shelf or side table by hand",
    "description": "Cut, sand, assemble, and oil-finish your own piece of furniture.",
    "estimatedTime": "2 days"
  },
  "191": {
    "category": "Visual Arts & Craft",
    "title": "Shoot a 36-exposure roll on a vintage film camera",
    "description": "Shoot a full roll on a mechanical camera, then get it developed and scanned.",
    "estimatedTime": "2 weeks"
  },
  "192": {
    "category": "Visual Arts & Craft",
    "title": "Hand-stitch a leather cardholder",
    "description": "Cut the leather patterns, punch stitching holes, and sew with a saddle stitch.",
    "estimatedTime": "4 h"
  },
  "193": {
    "category": "Visual Arts & Craft",
    "title": "Create a 3D scene in Blender from scratch",
    "description": "Model a room or object, set up lighting, and render a polished frame.",
    "estimatedTime": "1 week"
  },
  "194": {
    "category": "Visual Arts & Craft",
    "title": "Carve a linocut printmaking stamp",
    "description": "Carve an illustration into linoleum and pull a series of 5 hand-inked prints.",
    "estimatedTime": "4 h"
  },
  "195": {
    "category": "Visual Arts & Craft",
    "title": "Craft a sterling silver ring",
    "description": "Solder, polish, and texture your own silver ring in a jewelry workshop.",
    "estimatedTime": "4 h"
  },
  "196": {
    "category": "Visual Arts & Craft",
    "title": "Direct and edit a 3-minute short film",
    "description": "Write a script, shoot with proper lighting and sound, edit, and screen it for friends.",
    "estimatedTime": "3 weeks"
  },
  "197": {
    "category": "Visual Arts & Craft",
    "title": "Paint a mural or graffiti piece on a legal wall",
    "description": "Scale up your sketch with spray paint across a wall area of at least 4 sq meters.",
    "estimatedTime": "1 day"
  },
  "198": {
    "category": "Visual Arts & Craft",
    "title": "Design and self-publish your own zine",
    "description": "Lay out a 20-page original photo zine and print a small limited run.",
    "estimatedTime": "3 weeks"
  },
  "199": {
    "category": "Visual Arts & Craft",
    "title": "Forge a knife or horseshoe at a blacksmith shop",
    "description": "Heat steel in the forge, hammer it into shape on the anvil, and temper the blade.",
    "estimatedTime": "1 day"
  },
  "200": {
    "category": "Visual Arts & Craft",
    "title": "BOSS: Host a mini-exhibition of your own artwork",
    "description": "Prepare 10+ pieces, book a gallery space or cafe, and hold an opening night.",
    "estimatedTime": "1 mo"
  },
  "201": {
    "category": "Design & Architecture",
    "title": "Architecture walk: spot 5 distinct styles in the city",
    "description": "Identify Art Nouveau, Baroque, Constructivism, Brutalism, and Neo-Gothic buildings.",
    "estimatedTime": "2.5 h"
  },
  "202": {
    "category": "Design & Architecture",
    "title": "Create a moodboard for your dream room",
    "description": "Curate a cohesive color palette, materials, lighting fixtures, and furniture.",
    "estimatedTime": "1.5 h"
  },
  "203": {
    "category": "Design & Architecture",
    "title": "Redesign your favorite poster in Figma",
    "description": "Practice grids, typography, and visual hierarchy hands-on.",
    "estimatedTime": "2 h"
  },
  "204": {
    "category": "Design & Architecture",
    "title": "Draft a scaled floor plan of your apartment",
    "description": "Take real measurements with a tape measure and draw an accurate layout.",
    "estimatedTime": "2 h"
  },
  "205": {
    "category": "Design & Architecture",
    "title": "Design your own personal logo or monogram",
    "description": "Craft a minimalist personal mark in vector format.",
    "estimatedTime": "2 h"
  },
  "206": {
    "category": "Design & Architecture",
    "title": "Design the ultimate evening lighting scene at home",
    "description": "Layer warm accent lighting to transform your space's evening ambiance.",
    "estimatedTime": "1.5 h"
  },
  "207": {
    "category": "Design & Architecture",
    "title": "Build a scale architectural model from cardboard or blocks",
    "description": "Recreate an iconic building in miniature form.",
    "estimatedTime": "3 h"
  },
  "208": {
    "category": "Design & Architecture",
    "title": "Extract a 5-color harmonious palette from nature",
    "description": "Take a photo outdoors and sample a balanced design color palette from it.",
    "estimatedTime": "1 h"
  },
  "209": {
    "category": "Design & Architecture",
    "title": "Design a 5-screen mobile app UI",
    "description": "Build an interactive, clickable prototype in Figma.",
    "estimatedTime": "1 week"
  },
  "210": {
    "category": "Design & Architecture",
    "title": "Create a 3D visualization of your own room",
    "description": "Build an accurate 3D model and apply realistic textures and materials.",
    "estimatedTime": "2 weeks"
  },
  "211": {
    "category": "Design & Architecture",
    "title": "Upcycle an old piece of furniture",
    "description": "Strip old varnish, repaint, and swap in fresh hardware.",
    "estimatedTime": "2 days"
  },
  "212": {
    "category": "Design & Architecture",
    "title": "Create a custom font or 24-icon set",
    "description": "Design a consistent set of 24 icons sharing one unified visual style.",
    "estimatedTime": "1 week"
  },
  "213": {
    "category": "Design & Architecture",
    "title": "Visit an iconic architectural landmark in person",
    "description": "Study the structure, spatial flow, and natural light inside a masterpiece.",
    "estimatedTime": "3 h"
  },
  "214": {
    "category": "Design & Architecture",
    "title": "Create a brand identity for a fictional company",
    "description": "Design the logo, stationery, packaging, and brand guidelines.",
    "estimatedTime": "2 weeks"
  },
  "215": {
    "category": "Design & Architecture",
    "title": "Design and fabricate a functional desk organizer",
    "description": "Take an idea from blueprint to a finished, everyday object.",
    "estimatedTime": "3 days"
  },
  "216": {
    "category": "Design & Architecture",
    "title": "Publish a full case study on Behance or Dribbble",
    "description": "Craft a polished, portfolio-ready presentation of your design project.",
    "estimatedTime": "2 weeks"
  },
  "217": {
    "category": "Design & Architecture",
    "title": "Design and execute a room makeover",
    "description": "Bring your own interior concept to life from initial plan to final decor.",
    "estimatedTime": "1 mo"
  },
  "218": {
    "category": "Design & Architecture",
    "title": "Win a design competition or earn an award",
    "description": "Submit your best work to a local or international design contest.",
    "estimatedTime": "1 mo"
  },
  "219": {
    "category": "Design & Architecture",
    "title": "Build a complete design system for a product",
    "description": "Define design tokens, reusable components, interaction states, and docs.",
    "estimatedTime": "1 mo"
  },
  "220": {
    "category": "Design & Architecture",
    "title": "BOSS: Design your dream house (concept + 3D walkthrough)",
    "description": "Develop the floor plans, facades, landscaping, and an interactive 3D tour.",
    "estimatedTime": "2 mo"
  },
  "221": {
    "category": "Science & Technology",
    "title": "Solder your first electronic circuit",
    "description": "Assemble and solder a working LED flashlight or simple radio receiver.",
    "estimatedTime": "2 h"
  },
  "222": {
    "category": "Science & Technology",
    "title": "See Saturn's rings through a telescope",
    "description": "Visit an observatory or stargazing meetup and observe planets live.",
    "estimatedTime": "2.5 h"
  },
  "223": {
    "category": "Science & Technology",
    "title": "Design and 3D-print a custom part",
    "description": "Model a practical household item and print it in plastic.",
    "estimatedTime": "3 h"
  },
  "224": {
    "category": "Science & Technology",
    "title": "Build a Telegram bot in one evening",
    "description": "Code a working bot for your personal notes or daily reminders.",
    "estimatedTime": "3 h"
  },
  "225": {
    "category": "Science & Technology",
    "title": "Build or upgrade a PC yourself",
    "description": "Open the case, replace thermal paste, install components, and boot it up.",
    "estimatedTime": "2.5 h"
  },
  "226": {
    "category": "Science & Technology",
    "title": "Grow a salt or copper sulfate crystal",
    "description": "Run a home chemistry experiment to cultivate a large, well-formed crystal.",
    "estimatedTime": "5 days"
  },
  "227": {
    "category": "Science & Technology",
    "title": "Fly an FPV drone simulator",
    "description": "Log 5 hours in the sim and complete your first racing track cleanly.",
    "estimatedTime": "5 h"
  },
  "228": {
    "category": "Science & Technology",
    "title": "Automate a tedious routine with AI",
    "description": "Set up a personal workflow that saves at least 3 hours every week.",
    "estimatedTime": "2 h"
  },
  "229": {
    "category": "Science & Technology",
    "title": "Build a smart device with Arduino or ESP32",
    "description": "Create a connected weather station or automated plant-watering system with sensors.",
    "estimatedTime": "1 week"
  },
  "230": {
    "category": "Science & Technology",
    "title": "Launch your own web app into production",
    "description": "Build a useful web service and deploy it live on your own domain.",
    "estimatedTime": "2 weeks"
  },
  "231": {
    "category": "Science & Technology",
    "title": "Set up a home server (NAS / Home Lab)",
    "description": "Deploy your own private cloud for photos and files on a Raspberry Pi or spare PC.",
    "estimatedTime": "2 days"
  },
  "232": {
    "category": "Science & Technology",
    "title": "Fly a real FPV drone in an open field",
    "description": "Complete 3 confident battery packs in Acro mode without crashing.",
    "estimatedTime": "2 weeks"
  },
  "233": {
    "category": "Science & Technology",
    "title": "Capture deep-sky astrophotography",
    "description": "Take a sharp, detailed photo of the Orion Nebula or Andromeda Galaxy.",
    "estimatedTime": "1 night"
  },
  "234": {
    "category": "Science & Technology",
    "title": "Train a custom neural network on your own data",
    "description": "Curate a dataset and train an image or text classifier from scratch.",
    "estimatedTime": "1 week"
  },
  "235": {
    "category": "Science & Technology",
    "title": "Complete a cybersecurity CTF challenge",
    "description": "Capture at least 5 flags in a legal sandbox like Hack The Box or TryHackMe.",
    "estimatedTime": "4 h"
  },
  "236": {
    "category": "Science & Technology",
    "title": "Compete in a 48-hour hackathon",
    "description": "Form a team, build a working prototype over a weekend, and pitch it to the jury.",
    "estimatedTime": "2 days"
  },
  "237": {
    "category": "Science & Technology",
    "title": "Build and fly your own FPV drone from scratch",
    "description": "Solder the flight controller, motors, and camera, flash Betaflight, and take off.",
    "estimatedTime": "2 weeks"
  },
  "238": {
    "category": "Science & Technology",
    "title": "Publish an open-source project",
    "description": "Release a useful library on GitHub and earn your first 50+ stars.",
    "estimatedTime": "1 mo"
  },
  "239": {
    "category": "Science & Technology",
    "title": "Build a voice-controlled smart home",
    "description": "Unify lighting, climate, and security automations into one local system.",
    "estimatedTime": "2 weeks"
  },
  "240": {
    "category": "Science & Technology",
    "title": "BOSS: Build your own working robot or hardware gadget",
    "description": "Design the enclosure, electronics, and firmware, and demo a working prototype.",
    "estimatedTime": "1 mo"
  },
  "241": {
    "category": "Languages & Linguistics",
    "title": "24-hour full English immersion day",
    "description": "Switch your phone, inner monologue, and media strictly to English for 24 hours.",
    "estimatedTime": "1 day"
  },
  "242": {
    "category": "Languages & Linguistics",
    "title": "Learn a new writing system's alphabet",
    "description": "Learn to read Georgian script, Korean Hangul, or Japanese Katakana.",
    "estimatedTime": "3 days"
  },
  "243": {
    "category": "Languages & Linguistics",
    "title": "Watch a movie in its original language with subtitles",
    "description": "Write down 15 fresh, natural idioms directly from the dialogue.",
    "estimatedTime": "2.5 h"
  },
  "244": {
    "category": "Languages & Linguistics",
    "title": "Attend an in-person Speaking Club",
    "description": "Spend 1.5 hours having live conversations in a foreign language.",
    "estimatedTime": "1.5 h"
  },
  "245": {
    "category": "Languages & Linguistics",
    "title": "Learn the 100 most common words in a new language",
    "description": "Lock in core vocabulary using spaced-repetition flashcards.",
    "estimatedTime": "5 days"
  },
  "246": {
    "category": "Languages & Linguistics",
    "title": "Order food and hold a chat in a foreign language",
    "description": "Converse with a native speaker or server without switching back to your native tongue.",
    "estimatedTime": "30 min"
  },
  "247": {
    "category": "Languages & Linguistics",
    "title": "Master 5 tongue twisters for crisp diction",
    "description": "Recite all five rapidly and clearly without stumbling.",
    "estimatedTime": "1 h"
  },
  "248": {
    "category": "Languages & Linguistics",
    "title": "Learn basic sign language (20 signs)",
    "description": "Learn how to greet people, say thank you, and sign your name.",
    "estimatedTime": "2 h"
  },
  "249": {
    "category": "Languages & Linguistics",
    "title": "30-day language streak: 20 minutes daily",
    "description": "Practice every single day for a full month without breaking the chain.",
    "estimatedTime": "30 days"
  },
  "250": {
    "category": "Languages & Linguistics",
    "title": "Ace an interview or presentation in a foreign language",
    "description": "Introduce yourself confidently and answer follow-up questions smoothly.",
    "estimatedTime": "2 weeks"
  },
  "251": {
    "category": "Languages & Linguistics",
    "title": "Write 10 journal pages in a foreign language",
    "description": "Express your genuine thoughts in writing without using a translator.",
    "estimatedTime": "2 weeks"
  },
  "252": {
    "category": "Languages & Linguistics",
    "title": "Eliminate mixed slang: 21 days of pure, fluent speech",
    "description": "Speak cleanly and consciously enrich your everyday vocabulary with richer synonyms.",
    "estimatedTime": "21 days"
  },
  "253": {
    "category": "Languages & Linguistics",
    "title": "Play a board game entirely in a foreign language",
    "description": "Spend 2 hours explaining rules, negotiating, and bantering in your target language.",
    "estimatedTime": "2 h"
  },
  "254": {
    "category": "Languages & Linguistics",
    "title": "Complete 10 sessions with a native-speaking tutor",
    "description": "Refine your pronunciation and adopt natural, everyday intonation.",
    "estimatedTime": "1 mo"
  },
  "255": {
    "category": "Languages & Linguistics",
    "title": "Translate a favorite song while keeping the rhythm",
    "description": "Craft a singable, rhythmic translation that fits the original melody.",
    "estimatedTime": "3 h"
  },
  "256": {
    "category": "Languages & Linguistics",
    "title": "Pass an international language exam (IELTS / TOEFL / Goethe)",
    "description": "Earn an official certification at B2 level or higher.",
    "estimatedTime": "4 mo"
  },
  "257": {
    "category": "Languages & Linguistics",
    "title": "Learn a 3rd foreign language to conversational fluency",
    "description": "Hold comfortable everyday conversations in a third language.",
    "estimatedTime": "1 year"
  },
  "258": {
    "category": "Languages & Linguistics",
    "title": "Host a 1-hour workshop in a foreign language",
    "description": "Lead a session as a speaker for an international audience.",
    "estimatedTime": "1 mo"
  },
  "259": {
    "category": "Languages & Linguistics",
    "title": "Volunteer as an interpreter at a live event",
    "description": "Help international guests navigate a conference or festival.",
    "estimatedTime": "2 days"
  },
  "260": {
    "category": "Languages & Linguistics",
    "title": "BOSS: Reach C1 (Advanced) proficiency in a key language",
    "description": "Think, crack jokes, and negotiate effortlessly at a near-native level.",
    "estimatedTime": "1 year"
  },
  "261": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Go a full day with no cash and no transit — walk everywhere",
    "description": "Reach every planned stop across the city strictly on foot.",
    "estimatedTime": "1 day"
  },
  "262": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Eat breakfast at an unusual new spot at 7:30 AM",
    "description": "Start your morning in a fresh location overlooking the waking city.",
    "estimatedTime": "1 h"
  },
  "263": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Discover 5 hidden courtyards in your city",
    "description": "Step off the main avenues and uncover tucked-away, non-touristy gems.",
    "estimatedTime": "2.5 h"
  },
  "264": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Do a complete redesign of your desk setup",
    "description": "Hide tangled cables, upgrade lighting, and dial in ergonomics for deep focus.",
    "estimatedTime": "2 h"
  },
  "265": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Craft a signature non-alcoholic mocktail",
    "description": "Balance syrup, citrus, spices, and ice like a seasoned bartender.",
    "estimatedTime": "30 min"
  },
  "266": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Set up a sunset picnic",
    "description": "Pack a blanket, fresh fruit, and tea to enjoy the evening from a hill or park.",
    "estimatedTime": "2.5 h"
  },
  "267": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Try a completely different clothing style",
    "description": "Put together an outfit you've never dared to wear before and snap a photo.",
    "estimatedTime": "1.5 h"
  },
  "268": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Wake up at 5:00 AM to see the empty city",
    "description": "Stroll through downtown streets in peaceful silence while the city is still asleep.",
    "estimatedTime": "2 h"
  },
  "269": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Walk across your entire city from edge to edge",
    "description": "Draw a straight line on the map and hike a 25–30 km urban crossing.",
    "estimatedTime": "7 h"
  },
  "270": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Master latte art on an espresso machine",
    "description": "Steam silky microfoam and pour a clean heart or tulip into the cup.",
    "estimatedTime": "2 weeks"
  },
  "271": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Curate a seasonal capsule wardrobe",
    "description": "Keep only versatile, stylish pieces that mix and match effortlessly.",
    "estimatedTime": "1 week"
  },
  "272": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Visit 10 different coffee shops and rank them",
    "description": "Score the coffee, vibe, and soundtrack in your own personal city guide.",
    "estimatedTime": "2 weeks"
  },
  "273": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Spend a weekend in another neighborhood like a tourist",
    "description": "Book a hotel or apartment in an unfamiliar part of town for one night.",
    "estimatedTime": "1 day"
  },
  "274": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Learn a foundational partner dance (salsa or bachata)",
    "description": "Take 4 classes and dance confidently at an open social party.",
    "estimatedTime": "1 mo"
  },
  "275": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Grow a cozy windowsill mini-garden",
    "description": "Cultivate basil, mint, rosemary, or microgreens from seed.",
    "estimatedTime": "3 weeks"
  },
  "276": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Live a week by the \"Always Say Yes\" rule",
    "description": "Accept every safe opportunity and spontaneous invitation for 7 straight days.",
    "estimatedTime": "7 days"
  },
  "277": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Host a secret dinner on a rooftop or in the woods",
    "description": "Create an unforgettable atmosphere with candles, music, and a custom menu.",
    "estimatedTime": "1 evening"
  },
  "278": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Renovate a room completely by yourself",
    "description": "Paint the walls, upgrade lighting, and refresh the decor with your own two hands.",
    "estimatedTime": "1 week"
  },
  "279": {
    "category": "Urban Adventures & Lifestyle",
    "title": "Run a daily vlog for 30 days straight",
    "description": "Film and publish short daily life stories for 30 days without skipping.",
    "estimatedTime": "30 days"
  },
  "280": {
    "category": "Urban Adventures & Lifestyle",
    "title": "BOSS: Create and complete a 25-item Yearly Bucket List",
    "description": "Check off 25 vivid life experiences over 12 months with a photo journal.",
    "estimatedTime": "1 year"
  },
  "281": {
    "category": "Survival & Nature",
    "title": "Start a campfire with a ferro rod and no matches",
    "description": "Gather dry tinder and coax a steady flame using only sparks from a striker.",
    "estimatedTime": "1 h"
  },
  "282": {
    "category": "Survival & Nature",
    "title": "Cook dinner over an open fire in a cauldron",
    "description": "Simmer a hearty stew or roast vegetables over hot coals without a stove.",
    "estimatedTime": "2 h"
  },
  "283": {
    "category": "Survival & Nature",
    "title": "Identify 10 wild plants or trees",
    "description": "Find 10 species of trees or herbs in the forest and learn their properties.",
    "estimatedTime": "2 h"
  },
  "284": {
    "category": "Survival & Nature",
    "title": "Tie 6 essential outdoor knots blindfolded",
    "description": "Master the bowline, figure-eight, clove hitch, grapevine, square knot, and Prusik.",
    "estimatedTime": "1.5 h"
  },
  "285": {
    "category": "Survival & Nature",
    "title": "Sleep under the stars in a sleeping bag or hammock",
    "description": "Spend a night outdoors gazing at constellations with no roof overhead.",
    "estimatedTime": "1 night"
  },
  "286": {
    "category": "Survival & Nature",
    "title": "Navigate using only a compass and paper map",
    "description": "Complete a 5 km route without GPS and locate 3 checkpoints.",
    "estimatedTime": "3 h"
  },
  "287": {
    "category": "Survival & Nature",
    "title": "Go birdwatching in the wild",
    "description": "Spot and positively identify 10 different wild bird species.",
    "estimatedTime": "2.5 h"
  },
  "288": {
    "category": "Survival & Nature",
    "title": "Forage and dry your own herbal tea",
    "description": "Harvest mint, thyme, or fireweed from a clean area and brew a fresh pot.",
    "estimatedTime": "2 h"
  },
  "289": {
    "category": "Survival & Nature",
    "title": "Build a bushcraft shelter from branches and a tarp",
    "description": "Construct a sturdy lean-to or A-frame that blocks wind and rain.",
    "estimatedTime": "4 h"
  },
  "290": {
    "category": "Survival & Nature",
    "title": "Purify water in the field",
    "description": "Build a makeshift filter from charcoal, sand, and cloth, then boil the water safe.",
    "estimatedTime": "2 h"
  },
  "291": {
    "category": "Survival & Nature",
    "title": "Complete a wilderness first-aid course",
    "description": "Practice CPR, tourniquet application, and emergency trauma care.",
    "estimatedTime": "1 day"
  },
  "292": {
    "category": "Survival & Nature",
    "title": "Catch a fish and cook it by the water",
    "description": "Rig your own line, land a catch, and grill it over an open flame.",
    "estimatedTime": "5 h"
  },
  "293": {
    "category": "Survival & Nature",
    "title": "Go on an overnight kayak expedition to an island",
    "description": "Paddle 25 km downriver over 2 days and camp along a wild shore.",
    "estimatedTime": "2 days"
  },
  "294": {
    "category": "Survival & Nature",
    "title": "Forage a basket of wild mushrooms with a guide",
    "description": "Learn to distinguish edible mushrooms from toxic lookalikes and cook a feast.",
    "estimatedTime": "4 h"
  },
  "295": {
    "category": "Survival & Nature",
    "title": "Carve a wooden spoon with a knife (bushcraft)",
    "description": "Whittle a functional eating spoon from a branch using a carving knife.",
    "estimatedTime": "4 h"
  },
  "296": {
    "category": "Survival & Nature",
    "title": "Spend 24 hours alone in the forest (Solo Camp)",
    "description": "Go a full day off-grid without company, setting up and managing camp yourself.",
    "estimatedTime": "1 day"
  },
  "297": {
    "category": "Survival & Nature",
    "title": "Make fire by friction (bow drill method)",
    "description": "Craft a wooden spindle and hearth board to ignite an ember purely by friction.",
    "estimatedTime": "4 h"
  },
  "298": {
    "category": "Survival & Nature",
    "title": "Winter camp in a tent in freezing temperatures",
    "description": "Sleep comfortably on snow below -5°C without getting chilled.",
    "estimatedTime": "1 night"
  },
  "299": {
    "category": "Survival & Nature",
    "title": "Complete a week-long self-supported trek with no resupply",
    "description": "Hike 80+ km through wilderness carrying all your food in your pack.",
    "estimatedTime": "7 days"
  },
  "300": {
    "category": "Survival & Nature",
    "title": "BOSS: 48-hour minimal-gear survival challenge",
    "description": "Spend two days in the wild armed only with a knife, ferro rod, canteen, and tarp.",
    "estimatedTime": "2 days"
  },
  "301": {
    "category": "Social & Games",
    "title": "Board Game Night for 5+ Players",
    "description": "Gather a group and play a strategic board game together (Catan, Dune, Carcassonne).",
    "estimatedTime": "3 h"
  },
  "302": {
    "category": "Social & Games",
    "title": "Give 5 Genuine Compliments to Strangers",
    "description": "Approach 5 different people throughout the day and tell them something kind and sincere.",
    "estimatedTime": "1 day"
  },
  "303": {
    "category": "Social & Games",
    "title": "Play an Over-the-Board Chess Match in the Park",
    "description": "Find a real-life opponent offline and play 3 timed games.",
    "estimatedTime": "1.5 h"
  },
  "304": {
    "category": "Social & Games",
    "title": "Join a Team Pub Quiz or Trivia Night",
    "description": "Compete through 7 rounds of an intellectual trivia quiz alongside friends.",
    "estimatedTime": "2.5 h"
  },
  "305": {
    "category": "Social & Games",
    "title": "Beat an Escape Room Without Hints",
    "description": "Break out of an escape room in 60 minutes through pure teamwork.",
    "estimatedTime": "1 h"
  },
  "306": {
    "category": "Social & Games",
    "title": "Phone-Free Evening with Friends",
    "description": "Stack all phones in a pile for 4 hours and simply connect in person.",
    "estimatedTime": "4 h"
  },
  "307": {
    "category": "Social & Games",
    "title": "Meet 3 New People at an Event",
    "description": "Show up solo to a meetup or exhibition and spark 3 meaningful conversations.",
    "estimatedTime": "2 h"
  },
  "308": {
    "category": "Social & Games",
    "title": "Play Paintball or Laser Tag",
    "description": "Complete 4 tactical scenarios on an outdoor arena.",
    "estimatedTime": "2.5 h"
  },
  "309": {
    "category": "Social & Games",
    "title": "Run or Play a Full D&D Session",
    "description": "Build a character and play through a complete 4-hour tabletop adventure.",
    "estimatedTime": "4 h"
  },
  "310": {
    "category": "Social & Games",
    "title": "Host a Theme Party for 10+ Friends",
    "description": "Plan the dress code, playlist, and interactive games, and bring everyone together.",
    "estimatedTime": "1 evening"
  },
  "311": {
    "category": "Social & Games",
    "title": "Reach a 1200+ Chess Rating",
    "description": "Learn 2 openings, sharpen your tactics, and achieve a steady rapid rating.",
    "estimatedTime": "2 mo"
  },
  "312": {
    "category": "Social & Games",
    "title": "Play a Poker or Mafia Tournament",
    "description": "Play through a full club night reading bluffs and player behavior.",
    "estimatedTime": "4 h"
  },
  "313": {
    "category": "Social & Games",
    "title": "Join a Debate Club Session",
    "description": "Deliver a well-reasoned argument in a public debate.",
    "estimatedTime": "2 h"
  },
  "314": {
    "category": "Social & Games",
    "title": "Teach a Workshop on Your Skill",
    "description": "Teach a group of 5+ people something you genuinely excel at.",
    "estimatedTime": "3 h"
  },
  "315": {
    "category": "Social & Games",
    "title": "Join a Large-Scale Airsoft Game",
    "description": "Take part in a 6-hour team scenario using radio comms.",
    "estimatedTime": "6 h"
  },
  "316": {
    "category": "Social & Games",
    "title": "Build a Local Community of 30+ Members",
    "description": "Launch recurring meetups (running, books, board games, tech) and host 4 events.",
    "estimatedTime": "1 mo"
  },
  "317": {
    "category": "Social & Games",
    "title": "Place in a Local Tournament",
    "description": "Earn a podium finish in an offline competition (chess, poker, esports, tennis).",
    "estimatedTime": "1 day"
  },
  "318": {
    "category": "Social & Games",
    "title": "Organize a Weekend Trip for 8+ Friends",
    "description": "Handle the logistics, route, accommodation, and itinerary for the whole crew.",
    "estimatedTime": "2 days"
  },
  "319": {
    "category": "Social & Games",
    "title": "100-Day Networking Marathon",
    "description": "Meet one new interesting person for coffee every week for 3 months.",
    "estimatedTime": "3 mo"
  },
  "320": {
    "category": "Social & Games",
    "title": "BOSS: Design and Playtest Your Own Board Game",
    "description": "Invent the rules, print a prototype of cards or a board, and run 3 playtests.",
    "estimatedTime": "1 mo"
  },
  "321": {
    "category": "Volunteering & Impact",
    "title": "Donate Blood",
    "description": "Pass the medical screening at a blood center and complete a full donation.",
    "estimatedTime": "2 h"
  },
  "322": {
    "category": "Volunteering & Impact",
    "title": "Clean Up a Park or Riverbank",
    "description": "Collect at least 3 large bags of litter from a natural area.",
    "estimatedTime": "2 h"
  },
  "323": {
    "category": "Volunteering & Impact",
    "title": "Walk Dogs at an Animal Shelter",
    "description": "Spend half a day at a shelter walking and feeding the animals.",
    "estimatedTime": "3 h"
  },
  "324": {
    "category": "Volunteering & Impact",
    "title": "Plant a Tree with Your Own Hands",
    "description": "Pick a sapling, plant it in an approved spot, and water it.",
    "estimatedTime": "1.5 h"
  },
  "325": {
    "category": "Volunteering & Impact",
    "title": "Donate Items You No Longer Use",
    "description": "Declutter your closet and give clean clothes to a charity.",
    "estimatedTime": "2 h"
  },
  "326": {
    "category": "Volunteering & Impact",
    "title": "Pay It Forward with a Suspended Coffee",
    "description": "Leave a prepaid drink at a cafe for the next visitor or a service member.",
    "estimatedTime": "15 min"
  },
  "327": {
    "category": "Volunteering & Impact",
    "title": "Sort Recyclables for 14 Days Straight",
    "description": "Separate plastic, glass, paper, and batteries and drop them off at a recycling station.",
    "estimatedTime": "14 days"
  },
  "328": {
    "category": "Volunteering & Impact",
    "title": "Help an Elderly Neighbor with Groceries or Chores",
    "description": "Do a concrete good deed for a neighbor or acquaintance without expecting anything in return.",
    "estimatedTime": "1 h"
  },
  "329": {
    "category": "Volunteering & Impact",
    "title": "Become a Regular Blood Donor (3 Donations)",
    "description": "Donate blood 3 times over the year on schedule.",
    "estimatedTime": "6 mo"
  },
  "330": {
    "category": "Volunteering & Impact",
    "title": "Run a Charity Fundraiser Among Friends",
    "description": "Organize a transparent fundraiser for a meaningful cause and share the final report.",
    "estimatedTime": "1 week"
  },
  "331": {
    "category": "Volunteering & Impact",
    "title": "Teach a Free Lesson for Kids or Teens",
    "description": "Share a valuable skill (coding, a language, sports, or art).",
    "estimatedTime": "3 h"
  },
  "332": {
    "category": "Volunteering & Impact",
    "title": "Work a Full Shift at a Volunteer Hub",
    "description": "Spend a full day helping with packing, logistics, or weaving camouflage nets.",
    "estimatedTime": "6 h"
  },
  "333": {
    "category": "Volunteering & Impact",
    "title": "One Month Without Single-Use Plastic",
    "description": "Use your own reusable cup, bottle, and tote bag for 30 days straight.",
    "estimatedTime": "30 days"
  },
  "334": {
    "category": "Volunteering & Impact",
    "title": "Write an Open Beginner's Guide",
    "description": "Publish a detailed how-to guide in your field that can help hundreds of people.",
    "estimatedTime": "1 week"
  },
  "335": {
    "category": "Volunteering & Impact",
    "title": "Organize an Eco-Cleanup for 10+ People",
    "description": "Rally a team, supply gloves and bags, and clean up a local spot.",
    "estimatedTime": "4 h"
  },
  "336": {
    "category": "Volunteering & Impact",
    "title": "Mentor Someone for 3 Months",
    "description": "Help a mentee reach a real milestone in their studies or career.",
    "estimatedTime": "3 mo"
  },
  "337": {
    "category": "Volunteering & Impact",
    "title": "Launch Your Own Social Initiative",
    "description": "Tackle a real problem in your neighborhood or city in a systematic way.",
    "estimatedTime": "2 mo"
  },
  "338": {
    "category": "Volunteering & Impact",
    "title": "Plant an Alley of 20+ Trees with a Team",
    "description": "Get location approval, gather volunteers, and plant a mini-grove.",
    "estimatedTime": "1 day"
  },
  "339": {
    "category": "Volunteering & Impact",
    "title": "Host a Charity Auction or Benefit Concert",
    "description": "Organize an event where 100% of proceeds go directly to aid.",
    "estimatedTime": "3 weeks"
  },
  "340": {
    "category": "Volunteering & Impact",
    "title": "BOSS: Honorary Donor or 100 Hours of Volunteering",
    "description": "Log 100+ hours of real help for people, animals, or your country.",
    "estimatedTime": "1 year"
  },
  "341": {
    "category": "Finance & Entrepreneurship",
    "title": "Sell an Unused Item Online Within 24 Hours",
    "description": "Take crisp photos, write a clear listing, and close the sale within a day.",
    "estimatedTime": "1 day"
  },
  "342": {
    "category": "Finance & Entrepreneurship",
    "title": "Track 100% of Your Expenses for a Month",
    "description": "Log every single cent for 30 days and uncover 3 budget leaks.",
    "estimatedTime": "30 days"
  },
  "343": {
    "category": "Finance & Entrepreneurship",
    "title": "One Week Without Impulse Purchases",
    "description": "Buy only essential groceries and transit for 7 days straight.",
    "estimatedTime": "7 days"
  },
  "344": {
    "category": "Finance & Entrepreneurship",
    "title": "Calculate Your True Hourly Rate",
    "description": "Log all your income in Cashflow and determine what 1 hour of your time is worth.",
    "estimatedTime": "30 min"
  },
  "345": {
    "category": "Finance & Entrepreneurship",
    "title": "Negotiate a Discount or Better Terms",
    "description": "Politely and persuasively secure a better price or an added perk.",
    "estimatedTime": "30 min"
  },
  "346": {
    "category": "Finance & Entrepreneurship",
    "title": "Save Your First 10% of Income in Reserve",
    "description": "Set up a separate, untouchable emergency fund account.",
    "estimatedTime": "1 day"
  },
  "347": {
    "category": "Finance & Entrepreneurship",
    "title": "Earn Your First Money from a Micro-Service",
    "description": "Complete a one-off gig (design, copywriting, repair, or consulting).",
    "estimatedTime": "3 days"
  },
  "348": {
    "category": "Finance & Entrepreneurship",
    "title": "Create a Personal Annual Financial Plan",
    "description": "Map out monthly goals for income, investments, and major purchases.",
    "estimatedTime": "2 h"
  },
  "349": {
    "category": "Finance & Entrepreneurship",
    "title": "Build a 3-Month Emergency Fund",
    "description": "Save enough money to cover 3 months of comfortable living expenses.",
    "estimatedTime": "6 mo"
  },
  "350": {
    "category": "Finance & Entrepreneurship",
    "title": "Make Your First Asset Investment",
    "description": "Learn how bonds, ETFs, or stocks work and buy your first asset.",
    "estimatedTime": "1 week"
  },
  "351": {
    "category": "Finance & Entrepreneurship",
    "title": "Launch a Mini-Project with Your First 10 Customers",
    "description": "Test a business idea in the real world and get 10 paying customers.",
    "estimatedTime": "1 mo"
  },
  "352": {
    "category": "Finance & Entrepreneurship",
    "title": "Create a Second Income Stream",
    "description": "Build an additional revenue source independent of your day job.",
    "estimatedTime": "2 mo"
  },
  "353": {
    "category": "Finance & Entrepreneurship",
    "title": "Conduct 20 Customer Discovery Interviews",
    "description": "Talk to 20 potential customers about their pain points before launching a product.",
    "estimatedTime": "2 weeks"
  },
  "354": {
    "category": "Finance & Entrepreneurship",
    "title": "Earn a Raise or Raise Your Rates by 30%",
    "description": "Back up your value with concrete results and step up to a new income tier.",
    "estimatedTime": "2 mo"
  },
  "355": {
    "category": "Finance & Entrepreneurship",
    "title": "Build a Digital Product (Template / Course / Guide)",
    "description": "Package your expertise and make your first automated sales.",
    "estimatedTime": "3 weeks"
  },
  "356": {
    "category": "Finance & Entrepreneurship",
    "title": "Build a 12-Month Emergency Fund",
    "description": "Secure a full year of financial freedom and peace of mind.",
    "estimatedTime": "1 year"
  },
  "357": {
    "category": "Finance & Entrepreneurship",
    "title": "Hire a Team and Delegate Operations",
    "description": "Bring on your first specialists and build processes that run without micromanagement.",
    "estimatedTime": "3 mo"
  },
  "358": {
    "category": "Finance & Entrepreneurship",
    "title": "Build Passive Income Covering Your Essentials",
    "description": "Reach steady monthly payouts from assets or a business.",
    "estimatedTime": "2 years"
  },
  "359": {
    "category": "Finance & Entrepreneurship",
    "title": "Take Your Product to an International Market",
    "description": "Win your first paying customers from abroad.",
    "estimatedTime": "6 mo"
  },
  "360": {
    "category": "Finance & Entrepreneurship",
    "title": "BOSS: Build a Profitable Business from Scratch",
    "description": "Go from raw idea to a stable company generating consistent profit.",
    "estimatedTime": "1 year"
  },
  "361": {
    "category": "Psychology & Mindfulness",
    "title": "24-Hour Full Digital Detox",
    "description": "Turn off social media, messengers, and news for a full day.",
    "estimatedTime": "1 day"
  },
  "362": {
    "category": "Psychology & Mindfulness",
    "title": "Morning Pages for 7 Days Straight",
    "description": "Write out a stream of consciousness on paper for 10 minutes every morning.",
    "estimatedTime": "7 days"
  },
  "363": {
    "category": "Psychology & Mindfulness",
    "title": "15-Minute Meditation in Total Silence",
    "description": "Sit with a straight spine and observe nothing but your breath.",
    "estimatedTime": "15 min"
  },
  "364": {
    "category": "Psychology & Mindfulness",
    "title": "Write a Letter to Your Future Self in 5 Years",
    "description": "Seal your dreams, fears, and goals inside a Time Capsule.",
    "estimatedTime": "30 min"
  },
  "365": {
    "category": "Psychology & Mindfulness",
    "title": "Day of Total Honesty with Zero Complaints",
    "description": "Live an entire 24 hours without complaining, gossiping, or using sarcasm.",
    "estimatedTime": "1 day"
  },
  "366": {
    "category": "Psychology & Mindfulness",
    "title": "1-Hour Walk Without Headphones or Phone",
    "description": "Simply walk and observe the world around you without consuming any content.",
    "estimatedTime": "1 h"
  },
  "367": {
    "category": "Psychology & Mindfulness",
    "title": "Do One Thing That Scares You (Micro-Fear)",
    "description": "Take one uncomfortable action you have been putting off for months.",
    "estimatedTime": "1 h"
  },
  "368": {
    "category": "Psychology & Mindfulness",
    "title": "Map Out Your Top 10 Core Values",
    "description": "Define the guiding principles behind your life decisions.",
    "estimatedTime": "1 h"
  },
  "369": {
    "category": "Psychology & Mindfulness",
    "title": "30 Days of Unbroken Daily Meditation",
    "description": "Practice mindfulness for 10-20 minutes every single day for a full month.",
    "estimatedTime": "30 days"
  },
  "370": {
    "category": "Psychology & Mindfulness",
    "title": "Complete 5 Sessions with a Therapist or Coach",
    "description": "Work systematically through your patterns, fears, and inner blocks.",
    "estimatedTime": "1 mo"
  },
  "371": {
    "category": "Psychology & Mindfulness",
    "title": "One-Week Sleep Reset: Wake Up at 6:00 AM",
    "description": "Go to bed before 10:30 PM and wake up at 6:00 AM for 7 days straight.",
    "estimatedTime": "7 days"
  },
  "372": {
    "category": "Psychology & Mindfulness",
    "title": "Float Therapy in a Sensory Deprivation Tank",
    "description": "Spend 60 weightless minutes in complete darkness and silence.",
    "estimatedTime": "1.5 h"
  },
  "373": {
    "category": "Psychology & Mindfulness",
    "title": "Day of Complete Silence (Mauna)",
    "description": "Spend 24 hours without speaking a single word or texting anyone.",
    "estimatedTime": "1 day"
  },
  "374": {
    "category": "Psychology & Mindfulness",
    "title": "Master the Wim Hof Breathing Method",
    "description": "Complete 3 rounds of breathing with breath holds exceeding 2 minutes.",
    "estimatedTime": "1 week"
  },
  "375": {
    "category": "Psychology & Mindfulness",
    "title": "Conduct a Deep Annual Life Audit",
    "description": "Review all 12 months: your wins, lessons learned, and direction ahead.",
    "estimatedTime": "3 h"
  },
  "376": {
    "category": "Psychology & Mindfulness",
    "title": "3-Day Silent Retreat Without Gadgets",
    "description": "Head out of town for 3 days with no connectivity, books, or distractions.",
    "estimatedTime": "3 days"
  },
  "377": {
    "category": "Psychology & Mindfulness",
    "title": "30-Day Dopamine Detox",
    "description": "Cut out short-form videos (Reels/TikTok), added sugar, and mindless scrolling.",
    "estimatedTime": "30 days"
  },
  "378": {
    "category": "Psychology & Mindfulness",
    "title": "Memorize a 52-Card Deck (Mnemonics)",
    "description": "Learn the Memory Palace technique and recall the exact card order flawlessly.",
    "estimatedTime": "1 mo"
  },
  "379": {
    "category": "Psychology & Mindfulness",
    "title": "Complete a 100-Day Daily Habit Challenge",
    "description": "Stick to one keystone habit for 100 days without missing a single day.",
    "estimatedTime": "100 days"
  },
  "380": {
    "category": "Psychology & Mindfulness",
    "title": "BOSS: Complete a 10-Day Vipassana Meditation Course",
    "description": "Finish a classic 10-day silent retreat of deep mindfulness and self-discovery.",
    "estimatedTime": "10 days"
  },
  "381": {
    "category": "Cinema, Theater & Stage",
    "title": "See an Intimate Theater Play from the Front Row",
    "description": "Experience live acting just an arm's length away.",
    "estimatedTime": "2.5 h"
  },
  "382": {
    "category": "Cinema, Theater & Stage",
    "title": "Record a 2-Minute Monologue on Camera",
    "description": "Memorize a powerful piece and perform it with genuine emotion.",
    "estimatedTime": "1.5 h"
  },
  "383": {
    "category": "Cinema, Theater & Stage",
    "title": "Attend an Improv Acting Class",
    "description": "Perform unscripted improv scenes alongside a group of strangers.",
    "estimatedTime": "2 h"
  },
  "384": {
    "category": "Cinema, Theater & Stage",
    "title": "Analyze Your Favorite Film Like a Director",
    "description": "Rewatch a movie taking notes on its lighting, editing, and framing choices.",
    "estimatedTime": "3 h"
  },
  "385": {
    "category": "Cinema, Theater & Stage",
    "title": "Voice-Act an Animated Scene in 2 Voices",
    "description": "Record expressive character voiceovers using distinct tones and inflections.",
    "estimatedTime": "1.5 h"
  },
  "386": {
    "category": "Cinema, Theater & Stage",
    "title": "Visit an Underground Stand-Up Comedy Club",
    "description": "Watch comedians test new material in an intimate room.",
    "estimatedTime": "2 h"
  },
  "387": {
    "category": "Cinema, Theater & Stage",
    "title": "Catch a Morning Movie Screening Solo",
    "description": "Savor a film on the big screen with zero company and zero distractions.",
    "estimatedTime": "2.5 h"
  },
  "388": {
    "category": "Cinema, Theater & Stage",
    "title": "Write a 1-Minute Screenplay Scene",
    "description": "Format dialogue, action lines, and an unexpected twist in proper script format.",
    "estimatedTime": "2 h"
  },
  "389": {
    "category": "Cinema, Theater & Stage",
    "title": "Deliver a 5-Minute Speech to an Audience",
    "description": "Structure a talk and present it smoothly without glancing at notes.",
    "estimatedTime": "2 weeks"
  },
  "390": {
    "category": "Cinema, Theater & Stage",
    "title": "Complete a Public Speaking Course",
    "description": "Eliminate filler words and master vocal projection and stage presence.",
    "estimatedTime": "1 mo"
  },
  "391": {
    "category": "Cinema, Theater & Stage",
    "title": "Act in a Studio Stage Production",
    "description": "Go through full rehearsals and perform live in front of an audience.",
    "estimatedTime": "2 mo"
  },
  "392": {
    "category": "Cinema, Theater & Stage",
    "title": "Appear as an Extra or Bit Part in a Real Film",
    "description": "Experience a live film set, lighting rigs, and directing from the inside.",
    "estimatedTime": "1 day"
  },
  "393": {
    "category": "Cinema, Theater & Stage",
    "title": "Host a Film Club Night with Discussion",
    "description": "Pick a thought-provoking film, invite 6+ friends, and moderate the conversation.",
    "estimatedTime": "3.5 h"
  },
  "394": {
    "category": "Cinema, Theater & Stage",
    "title": "Edit a Mini-Documentary Portrait of a Friend",
    "description": "Record an interview, capture B-roll, and cut together a 5-minute story.",
    "estimatedTime": "1 week"
  },
  "395": {
    "category": "Cinema, Theater & Stage",
    "title": "Master a 3-Ball Juggling Cascade",
    "description": "Keep a continuous 3-ball cascade going for 30 seconds straight.",
    "estimatedTime": "1 week"
  },
  "396": {
    "category": "Cinema, Theater & Stage",
    "title": "Perform Stand-Up at an Open Mic",
    "description": "Write 3 minutes of original jokes and test them in front of a live crowd.",
    "estimatedTime": "2 weeks"
  },
  "397": {
    "category": "Cinema, Theater & Stage",
    "title": "Speak at a TEDx or Major Conference",
    "description": "Prepare and deliver an inspiring talk for 100+ attendees.",
    "estimatedTime": "2 mo"
  },
  "398": {
    "category": "Cinema, Theater & Stage",
    "title": "Direct Your Own Mini-Play or Performance",
    "description": "Bring together actors, lighting, and sound, and premiere your piece.",
    "estimatedTime": "2 mo"
  },
  "399": {
    "category": "Cinema, Theater & Stage",
    "title": "Submit Your Short Film to a Film Festival",
    "description": "Finish your film with full credits and submit it for festival selection.",
    "estimatedTime": "3 mo"
  },
  "400": {
    "category": "Cinema, Theater & Stage",
    "title": "BOSS: Play the Lead Role in a Stage Play or Film",
    "description": "Complete the full preparation cycle and command the audience from start to finish.",
    "estimatedTime": "3 mo"
  },
  "401": {
    "category": "Water Sports & Sea",
    "title": "Swim 500 m in a Pool Without Stopping",
    "description": "Complete 20 laps of a 25-meter pool at a steady pace.",
    "estimatedTime": "45 min"
  },
  "402": {
    "category": "Water Sports & Sea",
    "title": "Try Snorkeling with Mask and Snorkel",
    "description": "Explore coastal marine life underwater for 40 minutes.",
    "estimatedTime": "1.5 h"
  },
  "403": {
    "category": "Water Sports & Sea",
    "title": "Dive from a 3-Meter Platform",
    "description": "Overcome hesitation and make a clean vertical jump into the water.",
    "estimatedTime": "30 min"
  },
  "404": {
    "category": "Water Sports & Sea",
    "title": "Learn the Backstroke",
    "description": "Swim 200 m on your back with smooth, consistent leg kicks.",
    "estimatedTime": "1 h"
  },
  "405": {
    "category": "Water Sports & Sea",
    "title": "Pedal Boat Ride for 3 km",
    "description": "Cruise a scenic lake route with friends on a pedal boat.",
    "estimatedTime": "1.5 h"
  },
  "406": {
    "category": "Water Sports & Sea",
    "title": "Dive 3 Meters Deep on One Breath",
    "description": "Retrieve an object from the bottom of a pool calmly and smoothly.",
    "estimatedTime": "1 h"
  },
  "407": {
    "category": "Water Sports & Sea",
    "title": "Kayak 10 km in a Single Day",
    "description": "Complete a day-long river paddle with a picnic stop on the shore.",
    "estimatedTime": "4 h"
  },
  "408": {
    "category": "Water Sports & Sea",
    "title": "6:30 AM Sunrise Sea Swim",
    "description": "Watch the sun rise right from the water at an empty beach.",
    "estimatedTime": "1 h"
  },
  "409": {
    "category": "Water Sports & Sea",
    "title": "First Wakeboarding Session",
    "description": "Stand up on a wakeboard at a cable park and complete a full lap.",
    "estimatedTime": "2 h"
  },
  "410": {
    "category": "Water Sports & Sea",
    "title": "Catch Your First Wave Surfing",
    "description": "Pop up onto the board and ride a green wave standing up.",
    "estimatedTime": "3 days"
  },
  "411": {
    "category": "Water Sports & Sea",
    "title": "Learn Windsurfing Under Sail",
    "description": "Tack the board upwind on your own and sail back to your starting point.",
    "estimatedTime": "2 days"
  },
  "412": {
    "category": "Water Sports & Sea",
    "title": "Complete a Basic Freediving Course",
    "description": "Hold your breath for 2.5 minutes static and dive to 10 meters.",
    "estimatedTime": "3 days"
  },
  "413": {
    "category": "Water Sports & Sea",
    "title": "Swim 1,500 m Freestyle or Butterfly",
    "description": "Complete an Olympic swimming distance nonstop.",
    "estimatedTime": "1 mo"
  },
  "414": {
    "category": "Water Sports & Sea",
    "title": "Kitesurfing: First Kite Control on Water",
    "description": "Complete 6 hours with an instructor and perform a body drag.",
    "estimatedTime": "3 days"
  },
  "415": {
    "category": "Water Sports & Sea",
    "title": "Night Swim Under the Stars (Bioluminescence)",
    "description": "Go for a night swim in a safe cove under the open sky.",
    "estimatedTime": "1 h"
  },
  "416": {
    "category": "Water Sports & Sea",
    "title": "Dive to 30 m Depth (Advanced Diver)",
    "description": "Earn a Deep Dive specialty and explore a sunken shipwreck.",
    "estimatedTime": "1 week"
  },
  "417": {
    "category": "Water Sports & Sea",
    "title": "Freedive to 20 Meters on a Single Breath",
    "description": "Pass your AIDA 2 or Molchanovs Wave 1 certification.",
    "estimatedTime": "5 days"
  },
  "418": {
    "category": "Water Sports & Sea",
    "title": "Swim a Strait or 5 km Open Water",
    "description": "Finish an official open-water swim race (such as the Bosphorus).",
    "estimatedTime": "4 mo"
  },
  "419": {
    "category": "Water Sports & Sea",
    "title": "Join a Week-Long Sailing Regatta Crew",
    "description": "Spend 7 days at sea trimming sheets and standing watch.",
    "estimatedTime": "7 days"
  },
  "420": {
    "category": "Water Sports & Sea",
    "title": "BOSS: Cross a Sea on a Yacht (Offshore Passage)",
    "description": "Sail 200+ nautical miles offshore with night watches far from land.",
    "estimatedTime": "5 days"
  },
  "421": {
    "category": "Literature & Writing",
    "title": "Write a 1,000-Word Short Story in One Evening",
    "description": "Craft a complete story with a hook, climax, and satisfying ending.",
    "estimatedTime": "2.5 h"
  },
  "422": {
    "category": "Literature & Writing",
    "title": "Write a Rhyming Poem with Meter",
    "description": "Compose a heartfelt poem of 16+ lines and read it aloud.",
    "estimatedTime": "1 h"
  },
  "423": {
    "category": "Literature & Writing",
    "title": "Phone-Free Evening Reading in a Library",
    "description": "Spend 3 quiet hours in a reading room with a physical book.",
    "estimatedTime": "3 h"
  },
  "424": {
    "category": "Literature & Writing",
    "title": "Write and Mail a Handwritten Letter",
    "description": "Buy a stamp and envelope and send a real paper letter to a friend.",
    "estimatedTime": "1 h"
  },
  "425": {
    "category": "Literature & Writing",
    "title": "Write Reviews of 3 Impactful Books",
    "description": "Break down the key ideas that shifted the way you think.",
    "estimatedTime": "2 h"
  },
  "426": {
    "category": "Literature & Writing",
    "title": "Attend a Literary Evening or Book Launch",
    "description": "Listen to a live author talk and ask a thoughtful question.",
    "estimatedTime": "2 h"
  },
  "427": {
    "category": "Literature & Writing",
    "title": "Keep an Observation Journal for 14 Days",
    "description": "Jot down one vivid detail or overheard dialogue from the street every day.",
    "estimatedTime": "14 days"
  },
  "428": {
    "category": "Literature & Writing",
    "title": "Create a Collection of 10 Original Aphorisms",
    "description": "Distill 10 sharp life principles drawn from your own experience.",
    "estimatedTime": "1 h"
  },
  "429": {
    "category": "Literature & Writing",
    "title": "Write a 3,000+ Word Long-Form Essay",
    "description": "Research a topic deeply and publish a full article on your blog.",
    "estimatedTime": "1 week"
  },
  "430": {
    "category": "Literature & Writing",
    "title": "Complete a 30-Day Daily Writing Marathon",
    "description": "Write at least 500 words every single day without skipping once.",
    "estimatedTime": "30 days"
  },
  "431": {
    "category": "Literature & Writing",
    "title": "Read a Book in Its Original Language",
    "description": "Finish a work of fiction in English or another foreign language.",
    "estimatedTime": "1 mo"
  },
  "432": {
    "category": "Literature & Writing",
    "title": "Curate a Home Library of 30+ Books",
    "description": "Organize your favorite print editions on a dedicated bookshelf.",
    "estimatedTime": "3 mo"
  },
  "433": {
    "category": "Literature & Writing",
    "title": "Translate a Short Story with Literary Flair",
    "description": "Craft a polished literary translation from a foreign language into your own.",
    "estimatedTime": "1 week"
  },
  "434": {
    "category": "Literature & Writing",
    "title": "Publish an Op-Ed in an Online Publication",
    "description": "Pitch a piece to editors and see your byline in print.",
    "estimatedTime": "2 weeks"
  },
  "435": {
    "category": "Literature & Writing",
    "title": "Start a Book Club with 6+ Members",
    "description": "Host 3 lively in-person discussions on the books you read together.",
    "estimatedTime": "2 mo"
  },
  "436": {
    "category": "Literature & Writing",
    "title": "Write a 20,000-Word Novella",
    "description": "Create a full multi-chapter work of fiction.",
    "estimatedTime": "2 mo"
  },
  "437": {
    "category": "Literature & Writing",
    "title": "Complete NaNoWriMo: 50,000 Words in 30 Days",
    "description": "Draft an entire novel within a single calendar month.",
    "estimatedTime": "30 days"
  },
  "438": {
    "category": "Literature & Writing",
    "title": "Print a Physical Collection of Your Writings",
    "description": "Lay out the pages and print your own book to share with friends.",
    "estimatedTime": "2 mo"
  },
  "439": {
    "category": "Literature & Writing",
    "title": "Write Your Family Biography",
    "description": "Interview older relatives and preserve your family's story for generations.",
    "estimatedTime": "3 mo"
  },
  "440": {
    "category": "Literature & Writing",
    "title": "BOSS: Write and Publish Your Own Book",
    "description": "Go through editing, cover design, and an official book release.",
    "estimatedTime": "1 year"
  },
  "441": {
    "category": "Photography & Videography",
    "title": "Shoot a Natural Window-Light Portrait",
    "description": "Capture a rich, cinematic portrait with zero flash.",
    "estimatedTime": "1 h"
  },
  "442": {
    "category": "Photography & Videography",
    "title": "Create a 30-Second Sunset Time-Lapse",
    "description": "Shoot 30 minutes of moving clouds and stitch them into a smooth time-lapse.",
    "estimatedTime": "1 h"
  },
  "443": {
    "category": "Photography & Videography",
    "title": "Macro Shoot of 10 Unusual Textures",
    "description": "Capture water droplets, leaves, eyes, and fabrics in crisp close-up detail.",
    "estimatedTime": "1.5 h"
  },
  "444": {
    "category": "Photography & Videography",
    "title": "Edit 10 Photos in Lightroom with One Cohesive Preset",
    "description": "Master tone curves, white balance, and consistent color grading.",
    "estimatedTime": "2 h"
  },
  "445": {
    "category": "Photography & Videography",
    "title": "Shoot Night City Light Trails with Long Exposure",
    "description": "Capture glowing car headlight streaks using a tripod or steady surface.",
    "estimatedTime": "2 h"
  },
  "446": {
    "category": "Photography & Videography",
    "title": "Create an 8-Photo Black-and-White Series",
    "description": "Compose every frame around bold contrast between light and shadow.",
    "estimatedTime": "2 h"
  },
  "447": {
    "category": "Photography & Videography",
    "title": "Shoot a 60-Second One-Shot Video",
    "description": "Choreograph the camera movement from start to finish without a single cut.",
    "estimatedTime": "2 h"
  },
  "448": {
    "category": "Photography & Videography",
    "title": "Create a City Walk Hyperlapse",
    "description": "Walk 300 meters snapping a frame every 2 steps and stabilize the sequence.",
    "estimatedTime": "2 h"
  },
  "449": {
    "category": "Photography & Videography",
    "title": "Run a Full Portrait Photoshoot for a Friend",
    "description": "Scout locations, plan outfits and lighting, and deliver 25 edited photos.",
    "estimatedTime": "4 h"
  },
  "450": {
    "category": "Photography & Videography",
    "title": "Shoot a Home Product Commercial (B-Roll)",
    "description": "Film a dynamic tabletop product ad complete with lighting and sound design.",
    "estimatedTime": "5 h"
  },
  "451": {
    "category": "Photography & Videography",
    "title": "Master Manual Mode (M): ISO, Shutter Speed, Aperture",
    "description": "Shoot for an entire day exclusively in Manual mode without any auto settings.",
    "estimatedTime": "1 day"
  },
  "452": {
    "category": "Photography & Videography",
    "title": "Shoot Aerial Drone Footage at Sunset",
    "description": "Capture 5 smooth, cinematic flyovers across a scenic landscape.",
    "estimatedTime": "2 h"
  },
  "453": {
    "category": "Photography & Videography",
    "title": "Studio Shoot with Strobe Lighting",
    "description": "Set up a 2-point lighting rig in a photo studio.",
    "estimatedTime": "3 h"
  },
  "454": {
    "category": "Photography & Videography",
    "title": "Edit a 3-Minute Travel Film from a Trip",
    "description": "Apply color grading, seamless transitions, and dynamic pacing.",
    "estimatedTime": "1 week"
  },
  "455": {
    "category": "Photography & Videography",
    "title": "Create a 150+ Frame Stop-Motion Animation",
    "description": "Bring everyday tabletop objects to life frame by frame.",
    "estimatedTime": "4 h"
  },
  "456": {
    "category": "Photography & Videography",
    "title": "Earn Your First Paid Photography or Video Gig",
    "description": "Deliver a professional photo or video shoot for a real client.",
    "estimatedTime": "1 week"
  },
  "457": {
    "category": "Photography & Videography",
    "title": "Direct and Shoot a Music Video for a Local Artist",
    "description": "Take the project all the way from storyboard to final release.",
    "estimatedTime": "3 weeks"
  },
  "458": {
    "category": "Photography & Videography",
    "title": "Complete a '365 Days' Photo Project (1 Photo Daily)",
    "description": "Document an entire year of your life with one intentional shot every day.",
    "estimatedTime": "1 year"
  },
  "459": {
    "category": "Photography & Videography",
    "title": "Get Shortlisted in an International Photo Contest",
    "description": "Submit a cohesive photo series and pass the curatorial selection.",
    "estimatedTime": "2 months"
  },
  "460": {
    "category": "Photography & Videography",
    "title": "BOSS: Film a 15+ Minute Documentary",
    "description": "Tell a compelling human story with professional sound design and editing.",
    "estimatedTime": "2 months"
  },
  "461": {
    "category": "Astronomy & Space",
    "title": "Spot 5 Constellations in the Night Sky Without Apps",
    "description": "Identify Orion, Cassiopeia, Ursa Major, Cygnus, and Lyra by sight.",
    "estimatedTime": "1.5 h"
  },
  "462": {
    "category": "Astronomy & Space",
    "title": "See the ISS Flyover with the Naked Eye",
    "description": "Track the International Space Station's trajectory and watch it cross the sky.",
    "estimatedTime": "30 min"
  },
  "463": {
    "category": "Astronomy & Space",
    "title": "Spend a Night Watching a Meteor Shower",
    "description": "Head out of the city during the Perseids or Geminids and count 10+ shooting stars.",
    "estimatedTime": "3 h"
  },
  "464": {
    "category": "Astronomy & Space",
    "title": "Attend a Full-Dome Planetarium Show",
    "description": "Immerse yourself in the scale of the cosmos beneath a giant dome.",
    "estimatedTime": "1.5 h"
  },
  "465": {
    "category": "Astronomy & Space",
    "title": "Explore Lunar Craters Through Binoculars",
    "description": "Observe the Moon's terminator line in crisp relief during the first quarter.",
    "estimatedTime": "1 h"
  },
  "466": {
    "category": "Astronomy & Space",
    "title": "See the Milky Way in a Dark-Sky Zone",
    "description": "Travel 50+ km away from city light pollution on a moonless night.",
    "estimatedTime": "4 h"
  },
  "467": {
    "category": "Astronomy & Space",
    "title": "Photograph the Moon with Detailed Lunar Maria",
    "description": "Capture a sharp shot of the Moon using a camera or telescope eyepiece.",
    "estimatedTime": "1 h"
  },
  "468": {
    "category": "Astronomy & Space",
    "title": "Create a Star Map of Your Exact Birth Night",
    "description": "Calculate the positions of the planets and constellations at the moment you were born.",
    "estimatedTime": "1 h"
  },
  "469": {
    "category": "Astronomy & Space",
    "title": "Spend a Telescope Night with an Astronomy Club",
    "description": "See Jupiter and its moons, Saturn's rings, and the Orion Nebula firsthand.",
    "estimatedTime": "4 h"
  },
  "470": {
    "category": "Astronomy & Space",
    "title": "Capture Star Trails",
    "description": "Shoot a sequence of 100+ frames and stack the sky's rotation around Polaris.",
    "estimatedTime": "3 h"
  },
  "471": {
    "category": "Astronomy & Space",
    "title": "Observe a Solar or Lunar Eclipse",
    "description": "Watch and document the phases of an eclipse using a safe solar filter.",
    "estimatedTime": "3 h"
  },
  "472": {
    "category": "Astronomy & Space",
    "title": "Launch a Solid-Fuel Model Rocket",
    "description": "Assemble a model rocket with a recovery parachute and perform a safe field launch.",
    "estimatedTime": "1 day"
  },
  "473": {
    "category": "Astronomy & Space",
    "title": "Receive a Live Signal from a NOAA Weather Satellite",
    "description": "Set up an SDR receiver and decode a real image of Earth directly from orbit.",
    "estimatedTime": "4 h"
  },
  "474": {
    "category": "Astronomy & Space",
    "title": "Observe 20 Messier Catalog Objects",
    "description": "Locate 20 galaxies, nebulae, and star clusters using a telescope or binoculars.",
    "estimatedTime": "2 months"
  },
  "475": {
    "category": "Astronomy & Space",
    "title": "Visit a Space Museum or Rocket Center",
    "description": "See real spacecraft and spacesuits up close in person.",
    "estimatedTime": "3 h"
  },
  "476": {
    "category": "Astronomy & Space",
    "title": "Capture a Deep-Sky Astrophotograph of the Andromeda Galaxy",
    "description": "Perform tracking, calibration, and stacking for 2+ hours of total exposure.",
    "estimatedTime": "1 night"
  },
  "477": {
    "category": "Astronomy & Space",
    "title": "Visit an International High-Altitude Observatory",
    "description": "Witness professional mountain-top telescopes in action.",
    "estimatedTime": "1 day"
  },
  "478": {
    "category": "Astronomy & Space",
    "title": "Watch a Live Orbital Rocket Launch",
    "description": "Travel to a spaceport viewing area to feel the roar of liftoff in person.",
    "estimatedTime": "3 days"
  },
  "479": {
    "category": "Astronomy & Space",
    "title": "Join a Citizen Science Asteroid Hunt",
    "description": "Analyze real sky survey images as part of an international research program.",
    "estimatedTime": "1 month"
  },
  "480": {
    "category": "Astronomy & Space",
    "title": "BOSS: Experience a Zero-G Flight or Build Your Own Observatory",
    "description": "Fly a parabolic zero-gravity arc or assemble your own dedicated astrograph setup.",
    "estimatedTime": "6 months"
  },
  "481": {
    "category": "Gardening & Ecology",
    "title": "Grow Microgreens from Seed to Harvest",
    "description": "Harvest your first crisp tray of pea shoots or radish greens in 7 days.",
    "estimatedTime": "7 days"
  },
  "482": {
    "category": "Gardening & Ecology",
    "title": "Repot and Revive a Struggling Houseplant",
    "description": "Choose the right soil mix, drainage, and pot to restore healthy growth.",
    "estimatedTime": "1 h"
  },
  "483": {
    "category": "Gardening & Ecology",
    "title": "Build a Glass Jar Terrarium",
    "description": "Craft a self-contained mini ecosystem with moss and succulents by hand.",
    "estimatedTime": "2 h"
  },
  "484": {
    "category": "Gardening & Ecology",
    "title": "Sprout an Avocado or Lemon from a Pit",
    "description": "Germinate the seed and nurture it until its first true leaves unfold.",
    "estimatedTime": "1 month"
  },
  "485": {
    "category": "Gardening & Ecology",
    "title": "Build a Birdhouse Feeder and Hang It in a Park",
    "description": "Craft a wooden bird feeder and keep it stocked regularly with seeds.",
    "estimatedTime": "2 h"
  },
  "486": {
    "category": "Gardening & Ecology",
    "title": "Audit Household Cleaners for Eco-Friendly Swaps",
    "description": "Replace at least 3 everyday chemical products with biodegradable alternatives.",
    "estimatedTime": "1 h"
  },
  "487": {
    "category": "Gardening & Ecology",
    "title": "Craft a Kokedama (Japanese Moss Ball)",
    "description": "Wrap a plant's root system into a sculpted, living sphere of moss.",
    "estimatedTime": "1.5 h"
  },
  "488": {
    "category": "Gardening & Ecology",
    "title": "Plant Pollinator-Friendly Flowers on a Balcony or Bed",
    "description": "Create a vibrant, blooming haven for bees and butterflies.",
    "estimatedTime": "1 h"
  },
  "489": {
    "category": "Gardening & Ecology",
    "title": "Grow a Harvest of Cherry Tomatoes on Your Balcony",
    "description": "Nurture seedlings all the way to your first sun-ripened bite.",
    "estimatedTime": "3 months"
  },
  "490": {
    "category": "Gardening & Ecology",
    "title": "Learn Basic Bonsai Pruning and Care",
    "description": "Shape the canopy of a miniature tree following traditional principles.",
    "estimatedTime": "1 month"
  },
  "491": {
    "category": "Gardening & Ecology",
    "title": "Set Up a Home Composter or Worm Farm",
    "description": "Turn everyday kitchen scraps into rich, living fertilizer.",
    "estimatedTime": "2 weeks"
  },
  "492": {
    "category": "Gardening & Ecology",
    "title": "Graft a Fruit Tree Scion",
    "description": "Successfully graft a cutting of a different variety onto a garden tree.",
    "estimatedTime": "2 h"
  },
  "493": {
    "category": "Gardening & Ecology",
    "title": "Complete a Full Season of Your Own Garden Plot",
    "description": "Sow, tend, and harvest 5 different crops from start to finish.",
    "estimatedTime": "4 months"
  },
  "494": {
    "category": "Gardening & Ecology",
    "title": "Collect a Herbarium of 25 Local Plants",
    "description": "Press, dry, label with Latin and local names, and bind them into an album.",
    "estimatedTime": "1 month"
  },
  "495": {
    "category": "Gardening & Ecology",
    "title": "Set Up a Portable Solar Panel for Charging Gadgets",
    "description": "Harness clean solar energy at home or out on the trail.",
    "estimatedTime": "1 day"
  },
  "496": {
    "category": "Gardening & Ecology",
    "title": "Design and Plant Your Own Garden or Flowerbed",
    "description": "Build a multi-year landscape composition completely from scratch.",
    "estimatedTime": "2 months"
  },
  "497": {
    "category": "Gardening & Ecology",
    "title": "Live Zero Waste for 3 Months",
    "description": "Cut household trash by 80% through reusable, mindful swaps.",
    "estimatedTime": "3 months"
  },
  "498": {
    "category": "Gardening & Ecology",
    "title": "Build a Greenhouse with Your Own Hands",
    "description": "Construct the frame, install the covering, and grow early-season vegetables.",
    "estimatedTime": "2 weeks"
  },
  "499": {
    "category": "Gardening & Ecology",
    "title": "Grow a Rare Exotic Plant to Bloom",
    "description": "Bring an orchid, coffee plant, or citrus tree to full flower at home.",
    "estimatedTime": "1 year"
  },
  "500": {
    "category": "Gardening & Ecology",
    "title": "BOSS: Create a Self-Sustaining Eco-Homestead",
    "description": "Combine a garden, composting, rainwater harvesting, and permaculture design.",
    "estimatedTime": "1 year"
  },
  "501": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Brew the Perfect V60 Pour-Over by Recipe",
    "description": "Use a scale, timer, and 93°C water to unlock crisp, clean flavor.",
    "estimatedTime": "30 min"
  },
  "502": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Steep Homemade Cold Brew for 12 Hours",
    "description": "Infuse coarse-ground coffee in cold water overnight and serve over ice.",
    "estimatedTime": "12 h"
  },
  "503": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Whisk Japanese Matcha with a Bamboo Chasen",
    "description": "Create a smooth, clump-free microfoam at 80°C.",
    "estimatedTime": "20 min"
  },
  "504": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Brew Spiced Coffee in a Cezve (Ibrik)",
    "description": "Raise a rich crema infused with cardamom and cinnamon without letting it boil.",
    "estimatedTime": "30 min"
  },
  "505": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Craft 3 Signature Non-Alcoholic Cocktails (Mocktails)",
    "description": "Master the balance of sour, sweet, and bitter in a cocktail shaker.",
    "estimatedTime": "1.5 h"
  },
  "506": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Taste 4 Chinese Teas Gongfu-Style",
    "description": "Compare pu-erh, oolong, green, and black tea side by side using a gaiwan.",
    "estimatedTime": "2 h"
  },
  "507": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Make Your Own Spiced Coffee Syrup from Scratch",
    "description": "Simmer homemade lavender, caramel, or ginger syrup at home.",
    "estimatedTime": "45 min"
  },
  "508": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Layer an Espresso Tonic or Bumble Coffee",
    "description": "Pour clean, striking layers of ice, tonic or orange juice, and fresh espresso.",
    "estimatedTime": "15 min"
  },
  "509": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Attend a Professional Cupping at a Roastery",
    "description": "Evaluate 6+ specialty coffee lots following the official SCA protocol.",
    "estimatedTime": "2 h"
  },
  "510": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Dial In the Ideal Espresso Shot (1:2 in 28s)",
    "description": "Achieve a repeatable extraction topped with dense, golden crema.",
    "estimatedTime": "2 h"
  },
  "511": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Complete a Foundational Barista or Mixology Course",
    "description": "Learn milk steaming, shaking techniques, and polished drink presentation.",
    "estimatedTime": "3 days"
  },
  "512": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Ferment Homemade Ginger Ale or Probiotic Lemonade",
    "description": "Brew a naturally carbonated craft beverage using your own recipe.",
    "estimatedTime": "4 days"
  },
  "513": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Build a Dedicated Home Coffee or Tea Bar",
    "description": "Curate your glassware, precision scale, gooseneck kettle, and specialty beans.",
    "estimatedTime": "1 week"
  },
  "514": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Host a Gongfu Tea Ceremony for 4 Friends",
    "description": "Brew multiple infusions yourself and share the story behind each tea.",
    "estimatedTime": "2 h"
  },
  "515": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Identify 3 Coffee Origins in a Blind Tasting",
    "description": "Distinguish Ethiopia, Colombia, and Brazil purely by flavor profile.",
    "estimatedTime": "1 month"
  },
  "516": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Roast Green Coffee Beans Yourself",
    "description": "Run a sample roast on a roaster and brew a cup from your own beans.",
    "estimatedTime": "1 day"
  },
  "517": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Work a Guest Barista Shift at a Coffee Shop",
    "description": "Prepare and serve 30+ drinks for real cafe guests.",
    "estimatedTime": "4 h"
  },
  "518": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Design a Seasonal Menu of 5 Original Drinks",
    "description": "Develop recipes, costings, and host a tasting session for friends.",
    "estimatedTime": "1 week"
  },
  "519": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "Earn an SCA Barista or Brewing Foundation Certificate",
    "description": "Pass an internationally recognized coffee craft assessment.",
    "estimatedTime": "1 week"
  },
  "520": {
    "category": "Coffee, Tea & Bar Culture",
    "title": "BOSS: Launch Your Own Pop-Up Coffee or Tea Bar",
    "description": "Serve your signature drinks to 50+ guests at a local market or event.",
    "estimatedTime": "2 days"
  },
  "521": {
    "category": "Health, Biohacking & Sleep",
    "title": "Get a Comprehensive Baseline Blood Panel",
    "description": "Check key biomarkers and vitamin D levels to establish your health baseline.",
    "estimatedTime": "1 h"
  },
  "522": {
    "category": "Health, Biohacking & Sleep",
    "title": "7 Days of Optimal Hydration (2+ Liters of Water)",
    "description": "Track your daily water intake for a full week with zero sugary drinks.",
    "estimatedTime": "7 days"
  },
  "523": {
    "category": "Health, Biohacking & Sleep",
    "title": "Go a Week with Zero Caffeine After 2:00 PM",
    "description": "Notice how cutting afternoon caffeine transforms your sleep depth and morning energy.",
    "estimatedTime": "7 days"
  },
  "524": {
    "category": "Health, Biohacking & Sleep",
    "title": "Get 30 Minutes of Morning Sunlight After Waking",
    "description": "Step outside within the first hour of waking for 5 consecutive days.",
    "estimatedTime": "5 days"
  },
  "525": {
    "category": "Health, Biohacking & Sleep",
    "title": "Complete a Full Dental Check-Up & Cleaning",
    "description": "Get professional hygiene care and confirm your teeth are in top shape.",
    "estimatedTime": "1.5 h"
  },
  "526": {
    "category": "Health, Biohacking & Sleep",
    "title": "7 Days Free of Added Sugar and Ultra-Processed Food",
    "description": "Swap sweets for whole fruits, nuts, and clean, unprocessed meals.",
    "estimatedTime": "7 days"
  },
  "527": {
    "category": "Health, Biohacking & Sleep",
    "title": "Master 4-7-8 Breathing Before Bed",
    "description": "Practice this calming breathwork cycle for 7 evenings in a row.",
    "estimatedTime": "7 days"
  },
  "528": {
    "category": "Health, Biohacking & Sleep",
    "title": "Device-Free Contrast Spa: Sauna + Cold Plunge",
    "description": "Complete 3 rounds of heat and cold exposure for deep recovery.",
    "estimatedTime": "2 h"
  },
  "529": {
    "category": "Health, Biohacking & Sleep",
    "title": "Sleep 7.5–8 Hours on a Fixed Schedule for 30 Days",
    "description": "Go to bed and wake up at the exact same time every day for a month.",
    "estimatedTime": "30 days"
  },
  "530": {
    "category": "Health, Biohacking & Sleep",
    "title": "Complete a 5-Session Massage or Kinesiotherapy Course",
    "description": "Release chronic tension in your back, shoulders, and neck.",
    "estimatedTime": "1 month"
  },
  "531": {
    "category": "Health, Biohacking & Sleep",
    "title": "Track HRV and Sleep Stages for 30 Days",
    "description": "Analyze your data to discover which daily habits maximize your recovery.",
    "estimatedTime": "30 days"
  },
  "532": {
    "category": "Health, Biohacking & Sleep",
    "title": "Complete a 30-Day Alcohol-Free Reset (Sober Month)",
    "description": "Experience a full month with crystal-clear focus and restorative sleep.",
    "estimatedTime": "30 days"
  },
  "533": {
    "category": "Health, Biohacking & Sleep",
    "title": "Design a Balanced Weekly Meal Plan",
    "description": "Calculate protein, fiber, and micronutrients so every day hits your targets.",
    "estimatedTime": "1 week"
  },
  "534": {
    "category": "Health, Biohacking & Sleep",
    "title": "Take a Lab VO2 Max Stress Test",
    "description": "Discover your exact heart rate training zones and cardiovascular endurance.",
    "estimatedTime": "2 h"
  },
  "535": {
    "category": "Health, Biohacking & Sleep",
    "title": "Fix Your Posture: 30 Days of Back Mobility",
    "description": "Commit to a 15-minute daily spine and posture routine for a month.",
    "estimatedTime": "30 days"
  },
  "536": {
    "category": "Health, Biohacking & Sleep",
    "title": "Complete a 90-Day Body Transformation",
    "description": "Document before-and-after photos and measurements after structured training and nutrition.",
    "estimatedTime": "3 months"
  },
  "537": {
    "category": "Health, Biohacking & Sleep",
    "title": "Complete a 24-Hour Water-Only Fast",
    "description": "Undertake a safe, well-prepared 24-hour reset on water alone.",
    "estimatedTime": "1 day"
  },
  "538": {
    "category": "Health, Biohacking & Sleep",
    "title": "Lower Your Biological Age Through Lab Biomarkers",
    "description": "Improve your lipid profile, resting heart rate, and stamina over six months.",
    "estimatedTime": "6 months"
  },
  "539": {
    "category": "Health, Biohacking & Sleep",
    "title": "Go 100 Days Without Sugar or Fast Food",
    "description": "Rebuild your eating habits into a lasting part of your identity.",
    "estimatedTime": "100 days"
  },
  "540": {
    "category": "Health, Biohacking & Sleep",
    "title": "BOSS: Run a Full Year of Peak Energy & Health",
    "description": "Integrate sleep, training, regular check-ups, and mental balance for 12 straight months.",
    "estimatedTime": "1 year"
  },
  "541": {
    "category": "History, Museums & Artifacts",
    "title": "Uncover the History of Your Street or Building",
    "description": "Find 100-year-old archival photos and compare them with the view today.",
    "estimatedTime": "2 h"
  },
  "542": {
    "category": "History, Museums & Artifacts",
    "title": "Explore a History Museum with an Audio Guide",
    "description": "Spend 3 unhurried hours immersed in a single historical era.",
    "estimatedTime": "3 h"
  },
  "543": {
    "category": "History, Museums & Artifacts",
    "title": "Walk the Walls of an Authentic Medieval Castle",
    "description": "Explore fortress ramparts and learn the stories of past sieges.",
    "estimatedTime": "3 h"
  },
  "544": {
    "category": "History, Museums & Artifacts",
    "title": "Build a 4-Generation Family Tree",
    "description": "Interview relatives to gather the names, dates, and life stories of your ancestors.",
    "estimatedTime": "4 h"
  },
  "545": {
    "category": "History, Museums & Artifacts",
    "title": "Hunt for a Hidden Artifact at a Flea Market",
    "description": "Find an intriguing vintage item with a story for a modest price.",
    "estimatedTime": "2 h"
  },
  "546": {
    "category": "History, Museums & Artifacts",
    "title": "Read Historical Letters or Diaries from Another Era",
    "description": "Hear the candid, living voices of ordinary people from centuries past.",
    "estimatedTime": "2 h"
  },
  "547": {
    "category": "History, Museums & Artifacts",
    "title": "Discover 3 Historical Landmarks in Your Neighborhood",
    "description": "Research who they commemorate and the events behind them.",
    "estimatedTime": "1.5 h"
  },
  "548": {
    "category": "History, Museums & Artifacts",
    "title": "Visit an Open-Air Ethnographic Museum (Skansen)",
    "description": "Step inside authentic historic cottages, windmills, and rural workshops.",
    "estimatedTime": "3 h"
  },
  "549": {
    "category": "History, Museums & Artifacts",
    "title": "Research in a State or Online Historical Archive",
    "description": "Find a documented record mentioning your ancestors or hometown.",
    "estimatedTime": "1 week"
  },
  "550": {
    "category": "History, Museums & Artifacts",
    "title": "Attend a Historical Reenactment or Heritage Festival",
    "description": "Experience knightly tournaments, traditional crafts, and period cuisine live.",
    "estimatedTime": "1 day"
  },
  "551": {
    "category": "History, Museums & Artifacts",
    "title": "Walk Among Ancient Ruins (Greece, Italy, or Crimea)",
    "description": "Touch stones shaped by human hands over 2,000 years ago.",
    "estimatedTime": "1 day"
  },
  "552": {
    "category": "History, Museums & Artifacts",
    "title": "Restore an Old Family Photograph",
    "description": "Scan a damaged heirloom print, repair it digitally, and frame the result.",
    "estimatedTime": "3 h"
  },
  "553": {
    "category": "History, Museums & Artifacts",
    "title": "Lead an Original Walking Tour for Friends",
    "description": "Research 5 fascinating stops and guide a 2-hour neighborhood tour.",
    "estimatedTime": "3 h"
  },
  "554": {
    "category": "History, Museums & Artifacts",
    "title": "Try Legal Metal Detecting in the Field",
    "description": "Go on a supervised treasure-hunting outing on a permitted beach or field.",
    "estimatedTime": "4 h"
  },
  "555": {
    "category": "History, Museums & Artifacts",
    "title": "Curate a Themed Collection (Coins, Stamps, or Vinyl)",
    "description": "Catalog 20+ notable pieces with detailed historical notes.",
    "estimatedTime": "2 months"
  },
  "556": {
    "category": "History, Museums & Artifacts",
    "title": "Volunteer on a Real Archaeological Dig",
    "description": "Join an active field expedition for 5+ days of excavation.",
    "estimatedTime": "5 days"
  },
  "557": {
    "category": "History, Museums & Artifacts",
    "title": "Trace Your Genealogy Back to the 1800s",
    "description": "Uncover parish registers and birth records to map out a deep family tree.",
    "estimatedTime": "3 months"
  },
  "558": {
    "category": "History, Museums & Artifacts",
    "title": "Stand Before One of the 7 Wonders of the World",
    "description": "Visit the Colosseum, Petra, Machu Picchu, or the Pyramids in person.",
    "estimatedTime": "5 days"
  },
  "559": {
    "category": "History, Museums & Artifacts",
    "title": "Recreate an Authentic 18th- or 19th-Century Recipe",
    "description": "Track down an archival cookbook recipe and prepare it true to the era.",
    "estimatedTime": "1 day"
  },
  "560": {
    "category": "History, Museums & Artifacts",
    "title": "BOSS: Create a Family Mini-Museum or Heritage Archive",
    "description": "Preserve photos, letters, heirlooms, and video interviews in a digital and printed book.",
    "estimatedTime": "6 months"
  },
  "561": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Repair a Broken Household Appliance Yourself",
    "description": "Open it up, diagnose the fault, and bring it back to working order.",
    "estimatedTime": "1.5 h"
  },
  "562": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Assemble Complex Furniture with Zero Spare Parts",
    "description": "Build a wardrobe or desk strictly to spec and level it cleanly.",
    "estimatedTime": "2.5 h"
  },
  "563": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Sharpen Every Kitchen Knife on a Whetstone",
    "description": "Hone each blade to razor sharpness capable of slicing cleanly through paper.",
    "estimatedTime": "1 h"
  },
  "564": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Replace an Electrical Outlet or Light Switch Safely",
    "description": "Cut power at the breaker, wire the terminals neatly, and verify with a tester.",
    "estimatedTime": "45 min"
  },
  "565": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Craft a Wooden Laptop or Phone Stand",
    "description": "Cut, sand smooth, and finish the wood with protective lacquer or oil.",
    "estimatedTime": "3 h"
  },
  "566": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Learn the Basics of a Sewing Machine",
    "description": "Hem a pair of trousers or sew a custom sleeve with straight, even seams.",
    "estimatedTime": "2 h"
  },
  "567": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Assemble a Complete Home Toolkit",
    "description": "Equip yourself with a cordless drill, screwdrivers, level, pliers, and multimeter.",
    "estimatedTime": "1 day"
  },
  "568": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Mount a Shelf or Painting Perfectly Level",
    "description": "Drill into concrete or brick, seat wall anchors, and mount securely.",
    "estimatedTime": "1 h"
  },
  "569": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Build a Solid-Wood Loft-Style Table",
    "description": "Join and oil a hardwood tabletop and mount sturdy steel legs.",
    "estimatedTime": "2 days"
  },
  "570": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Learn Basic Metal Welding (MIG/MMA)",
    "description": "Lay a clean weld bead and fabricate a simple steel frame.",
    "estimatedTime": "1 day"
  },
  "571": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Perform Routine Car Maintenance Yourself",
    "description": "Replace the engine air/cabin filter, spark plugs, or engine oil yourself.",
    "estimatedTime": "3 h"
  },
  "572": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Build a Custom DIY Desk or Floor Lamp",
    "description": "Combine wood, concrete, or pipework with clean wiring and an Edison bulb.",
    "estimatedTime": "4 h"
  },
  "573": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Turn a Wooden Bowl on a Lathe",
    "description": "Master woodturning gouges in a woodworking studio.",
    "estimatedTime": "4 h"
  },
  "574": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Disassemble or Repair a Mechanical Watch",
    "description": "Explore the intricate anatomy of gears, escapements, and mainsprings.",
    "estimatedTime": "3 h"
  },
  "575": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Sew Your Own Cordura Backpack or Messenger Bag",
    "description": "Draft a pattern, stitch heavy-duty zippers, and reinforce webbing straps.",
    "estimatedTime": "2 days"
  },
  "576": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Restore a Vintage Bicycle to Like-New Condition",
    "description": "Strip it down completely, repaint the frame, and rebuild the hubs and bearings.",
    "estimatedTime": "1 week"
  },
  "577": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Build Your Own E-Bike or Electric Skateboard",
    "description": "Install a hub motor, controller, and battery pack from scratch.",
    "estimatedTime": "2 weeks"
  },
  "578": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Build a Backyard Gazebo or Pergola by Hand",
    "description": "Set foundation footings, raise the timber frame, and finish the roof.",
    "estimatedTime": "1 week"
  },
  "579": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "Restore a Vintage Motorcycle or Moped in a Garage",
    "description": "Rebuild the engine and bring a classic machine back to the road.",
    "estimatedTime": "2 months"
  },
  "580": {
    "category": "Mechanics, DIY & Craftsmanship",
    "title": "BOSS: Build Your Dream Home Workshop",
    "description": "Outfit a workbench, task lighting, tool storage, and complete 5 maker projects.",
    "estimatedTime": "3 months"
  },
  "581": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Complete Your First VR Headset Session (Beat Saber / Half-Life)",
    "description": "Step into virtual reality for a full 60-minute immersive session.",
    "estimatedTime": "1 h"
  },
  "582": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Finish a Story-Driven Indie Gem in One Weekend",
    "description": "Play a masterpiece like Journey, Inside, Firewatch, or Stray from start to credits.",
    "estimatedTime": "5 h"
  },
  "583": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Host a Co-Op Gaming Night with a Friend (It Takes Two / Portal 2)",
    "description": "Beat 3 chapters together on couch co-op or over voice chat.",
    "estimatedTime": "3 h"
  },
  "584": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Play Retro Classics on an Emulator",
    "description": "Clear the opening world of Super Mario, Sonic, or Contra.",
    "estimatedTime": "1.5 h"
  },
  "585": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Capture a Cinematic Shot in In-Game Photo Mode",
    "description": "Compose dramatic lighting and framing inside a virtual landscape.",
    "estimatedTime": "1 h"
  },
  "586": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Reach 250+ Characters/Min Touch Typing Speed",
    "description": "Pass a speed test smoothly without glancing down at the keyboard.",
    "estimatedTime": "2 weeks"
  },
  "587": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Build a 3D Avatar or Virtual Hangout Room",
    "description": "Create your own custom digital space in VRChat or Spatial.",
    "estimatedTime": "2 h"
  },
  "588": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Complete a Sim-Racing Session with Wheel and Pedals",
    "description": "Drive 10 clean laps without spinning out or leaving the track.",
    "estimatedTime": "1.5 h"
  },
  "589": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Conquer a Soulsborne Game or Elden Ring",
    "description": "Defeat the major bosses and forge ironclad patience under pressure.",
    "estimatedTime": "40 h"
  },
  "590": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Build a Simple Game in Unity, Godot, or JS",
    "description": "Create a playable platformer or arcade game and have a friend test it.",
    "estimatedTime": "2 weeks"
  },
  "591": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Climb to a High Competitive Rank",
    "description": "Train aim and macro strategy systematically to break into the top 15% of players.",
    "estimatedTime": "2 months"
  },
  "592": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Host Your First Live Stream on Twitch or YouTube",
    "description": "Configure OBS, dial in your mic, and run a 2-hour live broadcast.",
    "estimatedTime": "3 h"
  },
  "593": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Complete a 48-Hour Game Jam",
    "description": "Design, build, and publish a playable game build on itch.io in just 2 days.",
    "estimatedTime": "2 days"
  },
  "594": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Create a Custom Mod or Map for Your Favorite Game",
    "description": "Publish your creation on the Steam Workshop for players worldwide.",
    "estimatedTime": "1 week"
  },
  "595": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Master a Speedrun of Your Favorite Level",
    "description": "Optimize your route and shave 30% off your personal best time.",
    "estimatedTime": "3 h"
  },
  "596": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Compete in a Local Esports LAN Tournament",
    "description": "Team up and play live on-site at a gaming arena or PC bang.",
    "estimatedTime": "1 day"
  },
  "597": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Complete a Challenging Game with Zero Deaths (No-Death Run)",
    "description": "Maintain laser-sharp focus from the opening scene to the final boss.",
    "estimatedTime": "2 weeks"
  },
  "598": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Ship Your Own Indie Game on Steam or the App Store",
    "description": "See your game through full development, playtesting, and public launch.",
    "estimatedTime": "6 months"
  },
  "599": {
    "category": "Esports, VR & Digital Worlds",
    "title": "Reach the Top 1% Leaderboard in Your Chosen Game",
    "description": "Prove your mastery at the highest competitive tier.",
    "estimatedTime": "6 months"
  },
  "600": {
    "category": "Esports, VR & Digital Worlds",
    "title": "BOSS: Organize an Online Tournament for 32+ Players",
    "description": "Build the bracket, manage the prize pool, run live commentary, and crown a champion.",
    "estimatedTime": "2 weeks"
  }
};

function translateTags(tags: string[]): string[] {
  return tags.map((t) => TAG_EN[t] ?? t);
}

export function localizeChallenge(c: LifeChallenge, lang: SupportedLangCode): LifeChallenge {
  if (lang === 'uk') return c;
  if (c.id >= 1 && c.id <= 600) {
    const tr = MAIN_QUESTS_EN[c.id];
    if (!tr) return c;
    return {
      ...c,
      category: lang === 'ja' ? (SHORT_NAME_JA[c.category] ?? tr.category) : tr.category,
      title: lang === 'ja' ? (MAIN_QUESTS_JA[c.id]?.title ?? tr.title) : tr.title,
      description: lang === 'ja' ? (MAIN_QUESTS_JA[c.id]?.description ?? tr.description) : tr.description,
      estimatedTime: tr.estimatedTime,
      tags: translateTags(c.tags)
    };
  }
  if (c.id >= 601 && c.id <= 1200) {
    const idx = c.id - 601;
    const bIdx = Math.floor(idx / 20);
    const i = idx % 20;
    if (lang === 'ja') {
      const aJa = SHORT_ORDER_JA[bIdx] ?? 'スキルA';
      const bJa = SHORT_ORDER_JA[(bIdx + 1) % SHORT_ORDER_JA.length] ?? 'スキルB';
      return {
        ...c,
        category: `ブリッジ: ${aJa} ↔ ${bJa}`,
        title: `クロスオーバー: ${aJa} × ${bJa} #${i + 1}`,
        description: `「${aJa}」と「${bJa}」の要素を実践で組み合わせ、新しい体験とスキルを統合しよう。`,
        tags: translateTags(c.tags),
        estimatedTime: i < 8 ? '1時間' : i < 15 ? '2時間' : '1日'
      };
    }
    const a = SHORT_ORDER_EN[bIdx] ?? 'Skill A';
    const b = SHORT_ORDER_EN[(bIdx + 1) % SHORT_ORDER_EN.length] ?? 'Skill B';
    const [bTitle, bDesc] = BRIDGE_TEMPLATES_EN[i % BRIDGE_TEMPLATES_EN.length](a, b);
    return {
      ...c,
      category: `Bridge: ${a} ↔ ${b}`,
      title: `${bTitle} #${i + 1}`,
      description: bDesc,
      tags: translateTags(c.tags),
      estimatedTime: i < 8 ? '1 h' : i < 15 ? '2 h' : '1 day'
    };
  }
  return c;
}

export function localizeSkillNode(node: SkillNode, lang: SupportedLangCode): SkillNode {
  if (lang === 'uk') return node;
  if (node.id === 'hub') {
    if (lang === 'ja') {
      return {
        ...node,
        category: 'スタート',
        title: '旅の始まり',
        description: '30の人生分野から好きなものを選び、リアルRPGの旅を始めよう。',
        tags: translateTags(node.tags)
      };
    }
    return {
      ...node,
      category: 'Start',
      title: 'Start of Journey',
      description: 'Choose any of the 30 life directions and begin your real-life RPG journey.',
      tags: translateTags(node.tags)
    };
  }
  const mainMatch = node.id.match(/^b(\d+)_n(\d+)$/);
  if (mainMatch) {
    const bIdx = Number(mainMatch[1]);
    const i = Number(mainMatch[2]);
    const questId = bIdx * 20 + i + 1;
    const tr = MAIN_QUESTS_EN[questId];
    if (tr) {
      if (lang === 'ja') {
        const ja = MAIN_QUESTS_JA[questId];
        return {
          ...node,
          category: SHORT_NAME_JA[node.category] ?? SHORT_NAME_EN[node.category] ?? node.category,
          title: ja?.title ?? tr.title,
          description: ja?.description ?? tr.description,
          tags: translateTags(node.tags),
          verificationSteps: [
            '必要なものを準備し、チャレンジの条件を実践する',
            '近道せず誠実にやり遂げ、結果を記録する',
            '短い感想または写真メモを保存する'
          ]
        };
      }
      return {
        ...node,
        category: SHORT_NAME_EN[node.category] ?? node.category,
        title: tr.title,
        description: tr.description,
        tags: translateTags(node.tags),
        verificationSteps: [
          'Prepare everything needed and complete the core requirement of the challenge',
          'Complete the challenge honestly without shortcuts and record your result',
          'Save a short reflection or photo proof of your experience'
        ]
      };
    }
  }
  const bridgeMatch = node.id.match(/^br_(\d+)_(\d+)$/);
  if (bridgeMatch) {
    const bIdx = Number(bridgeMatch[1]);
    const i = Number(bridgeMatch[2]);
    if (lang === 'ja') {
      const aJa = SHORT_ORDER_JA[bIdx] ?? 'スキルA';
      const bJa = SHORT_ORDER_JA[(bIdx + 1) % SHORT_ORDER_JA.length] ?? 'スキルB';
      return {
        ...node,
        category: aJa,
        title: `クロスオーバー: ${aJa} × ${bJa} #${i + 1}`,
        description: `「${aJa}」と「${bJa}」の要素を実践で組み合わせ、次のブランチへ進もう。`,
        tags: translateTags(node.tags),
        verificationSteps: [
          `「${aJa}」と「${bJa}」の要素を組み合わせる`,
          'トランジションチャレンジを実践で完了する',
          '結果を記録して次のブランチを選ぶ'
        ]
      };
    }
    const a = SHORT_ORDER_EN[bIdx] ?? 'Skill A';
    const b = SHORT_ORDER_EN[(bIdx + 1) % SHORT_ORDER_EN.length] ?? 'Skill B';
    const [bTitle, bDesc] = BRIDGE_TEMPLATES_EN[i % BRIDGE_TEMPLATES_EN.length](a, b);
    return {
      ...node,
      category: a,
      title: `${bTitle} #${i + 1}`,
      description: bDesc,
      tags: translateTags(node.tags),
      verificationSteps: [
        `Combine an element from «${a}» and «${b}»`,
        'Complete the transition challenge in practice',
        'Record the result and pick your next branch'
      ]
    };
  }
  return {
    ...node,
    category: SHORT_NAME_EN[node.category] ?? node.category,
    tags: translateTags(node.tags)
  };
}
