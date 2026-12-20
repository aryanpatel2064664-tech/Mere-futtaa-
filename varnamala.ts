export type CharCategory = 'swar' | 'vyanjan' | 'matra' | 'barahkhadi' | 'sanyukt';

export interface HindiCharItem {
  id: string;
  char: string;
  name: string;
  translit: string;
  category: CharCategory;
  group: string;
  phoneticHint: string;
  exampleWord: string;
  exampleMeaning: string;
  spokenAliases: string[];
  confusables: string[];
  matraFormula?: string;
  baseConsonant?: string;
  speakText?: string;
}

export interface ConfusablePair {
  id: string;
  title: string;
  description: string;
  primary: string;
  secondary: string;
  tip: string;
}

export const SWAR_ITEMS: HindiCharItem[] = [
  {
    id: 'swar-a',
    char: 'अ',
    name: 'अ (छोटा अ)',
    translit: 'a',
    category: 'swar',
    group: 'ह्रस्व स्वर',
    phoneticHint: 'कंठ्य · मुँह थोड़ा खुला रखें',
    exampleWord: 'अनार',
    exampleMeaning: 'Pomegranate',
    spokenAliases: ['अ', 'a', 'uh', 'अ से अनार'],
    confusables: ['आ', 'ओ'],
  },
  {
    id: 'swar-aa',
    char: 'आ',
    name: 'आ (बड़ा आ)',
    translit: 'aa',
    category: 'swar',
    group: 'दीर्घ स्वर',
    phoneticHint: 'कंठ्य · मुँह पूरा खोलकर लंबा बोलें',
    exampleWord: 'आम',
    exampleMeaning: 'Mango',
    spokenAliases: ['आ', 'aa', 'आ से आम'],
    confusables: ['अ', 'ओ'],
  },
  {
    id: 'swar-i',
    char: 'इ',
    name: 'इ (छोटी इ)',
    translit: 'i',
    category: 'swar',
    group: 'ह्रस्व स्वर',
    phoneticHint: 'तालव्य · हल्का और छोटा बोलें',
    exampleWord: 'इमली',
    exampleMeaning: 'Tamarind',
    spokenAliases: ['इ', 'i', 'इ से इमली'],
    confusables: ['ई', 'ए'],
  },
  {
    id: 'swar-ii',
    char: 'ई',
    name: 'ई (बड़ी ई)',
    translit: 'ee',
    category: 'swar',
    group: 'दीर्घ स्वर',
    phoneticHint: 'तालव्य · होंठ फैलाकर लंबा बोलें',
    exampleWord: 'ईख',
    exampleMeaning: 'Sugarcane',
    spokenAliases: ['ई', 'ee', 'ii', 'ई से ईख'],
    confusables: ['इ', 'ए'],
  },
  {
    id: 'swar-u',
    char: 'उ',
    name: 'उ (छोटा उ)',
    translit: 'u',
    category: 'swar',
    group: 'ह्रस्व स्वर',
    phoneticHint: 'ओष्ठ्य · होंठ गोल कर छोटा बोलें',
    exampleWord: 'उल्लू',
    exampleMeaning: 'Owl',
    spokenAliases: ['उ', 'u', 'उ से उल्लू'],
    confusables: ['ऊ', 'ओ'],
  },
  {
    id: 'swar-uu',
    char: 'ऊ',
    name: 'ऊ (बड़ा ऊ)',
    translit: 'oo',
    category: 'swar',
    group: 'दीर्घ स्वर',
    phoneticHint: 'ओष्ठ्य · होंठ गोल कर लंबा बोलें',
    exampleWord: 'ऊन',
    exampleMeaning: 'Wool',
    spokenAliases: ['ऊ', 'oo', 'uu', 'ऊ से ऊन'],
    confusables: ['उ', 'ओ'],
  },
  {
    id: 'swar-ri',
    char: 'ऋ',
    name: 'ऋ (ऋषि)',
    translit: 'ri',
    category: 'swar',
    group: 'ह्रस्व स्वर',
    phoneticHint: 'मूर्धन्य · हल्की र ध्वनि के साथ इ बोलें',
    exampleWord: 'ऋषि',
    exampleMeaning: 'Sage',
    spokenAliases: ['ऋ', 'रि', 'री', 'ri', 'ऋ से ऋषि'],
    confusables: ['रि', 'इ'],
  },
  {
    id: 'swar-e',
    char: 'ए',
    name: 'ए (एड़ी)',
    translit: 'e',
    category: 'swar',
    group: 'संयुक्त स्वर',
    phoneticHint: 'कंठ-तालव्य · साफ़ और स्थिर ध्वनि',
    exampleWord: 'एड़ी',
    exampleMeaning: 'Heel',
    spokenAliases: ['ए', 'e', 'ए से एड़ी'],
    confusables: ['ऐ', 'इ'],
  },
  {
    id: 'swar-ai',
    char: 'ऐ',
    name: 'ऐ (ऐनक)',
    translit: 'ai',
    category: 'swar',
    group: 'संयुक्त स्वर',
    phoneticHint: 'कंठ-तालव्य · मुँह अधिक खोलें',
    exampleWord: 'ऐनक',
    exampleMeaning: 'Spectacles',
    spokenAliases: ['ऐ', 'ai', 'ऐ से ऐनक'],
    confusables: ['ए', 'आ'],
  },
  {
    id: 'swar-o',
    char: 'ओ',
    name: 'ओ (ओखली)',
    translit: 'o',
    category: 'swar',
    group: 'संयुक्त स्वर',
    phoneticHint: 'कंठ-ओष्ठ्य · होंठ गोल रखें',
    exampleWord: 'ओखली',
    exampleMeaning: 'Mortar',
    spokenAliases: ['ओ', 'o', 'ओ से ओखली'],
    confusables: ['औ', 'अ'],
  },
  {
    id: 'swar-au',
    char: 'औ',
    name: 'औ (औरत)',
    translit: 'au',
    category: 'swar',
    group: 'संयुक्त स्वर',
    phoneticHint: 'कंठ-ओष्ठ्य · अधिक खुला गोलाकार उच्चारण',
    exampleWord: 'औरत',
    exampleMeaning: 'Woman',
    spokenAliases: ['औ', 'au', 'औ से औरत'],
    confusables: ['ओ', 'आ'],
  },
  {
    id: 'swar-am',
    char: 'अं',
    name: 'अं (अनुस्वार)',
    translit: 'am',
    category: 'swar',
    group: 'अयोगवाह',
    phoneticHint: 'नासिक्य · अंत में हल्की नाक से ध्वनि',
    exampleWord: 'अंगूर',
    exampleMeaning: 'Grapes',
    spokenAliases: ['अं', 'अंग', 'am', 'an', 'अं से अंगूर'],
    confusables: ['अः', 'अ'],
  },
  {
    id: 'swar-ah',
    char: 'अः',
    name: 'अः (विसर्ग)',
    translit: 'ah',
    category: 'swar',
    group: 'अयोगवाह',
    phoneticHint: 'कंठ्य · अंत में हल्की ह जैसी श्वास छोड़ें',
    exampleWord: 'प्रातः',
    exampleMeaning: 'Morning',
    spokenAliases: ['अः', 'अह', 'ah', 'aha'],
    confusables: ['अं', 'ह'],
  },
];

export const EXTRA_SWAR_ITEMS: HindiCharItem[] = [
  {
    id: 'swar-o-aagat',
    char: 'ऑ',
    name: 'ऑ (आगत स्वर)',
    translit: 'aw',
    category: 'swar',
    group: 'आगत स्वर',
    phoneticHint: 'आ और ओ के बीच की खुली ध्वनि',
    exampleWord: 'डॉक्टर',
    exampleMeaning: 'Doctor',
    spokenAliases: ['ऑ', 'ओ', 'aw'],
    confusables: ['आ', 'ओ'],
  },
];

export const VYANJAN_ITEMS: HindiCharItem[] = [
  // क-वर्ग
  { id: 'vy-ka', char: 'क', name: 'क', translit: 'ka', category: 'vyanjan', group: 'क-वर्ग (कंठ्य)', phoneticHint: 'अल्पप्राण · बिना अधिक हवा के बोलें', exampleWord: 'कमल', exampleMeaning: 'Lotus', spokenAliases: ['क', 'का', 'ka', 'क से कबूतर'], confusables: ['ख', 'ग'] },
  { id: 'vy-kha', char: 'ख', name: 'ख', translit: 'kha', category: 'vyanjan', group: 'क-वर्ग (कंठ्य)', phoneticHint: 'महाप्राण · थोड़ी अधिक हवा छोड़ें', exampleWord: 'खरगोश', exampleMeaning: 'Rabbit', spokenAliases: ['ख', 'kha', 'ख से खरगोश'], confusables: ['क', 'घ'] },
  { id: 'vy-ga', char: 'ग', name: 'ग', translit: 'ga', category: 'vyanjan', group: 'क-वर्ग (कंठ्य)', phoneticHint: 'सघोष अल्पप्राण · गले में कंपन के साथ', exampleWord: 'गमला', exampleMeaning: 'Flowerpot', spokenAliases: ['ग', 'ga', 'ग से गमला'], confusables: ['घ', 'क'] },
  { id: 'vy-gha', char: 'घ', name: 'घ', translit: 'gha', category: 'vyanjan', group: 'क-वर्ग (कंठ्य)', phoneticHint: 'सघोष महाप्राण · कंपन और अधिक हवा', exampleWord: 'घर', exampleMeaning: 'House', spokenAliases: ['घ', 'gha', 'घ से घर'], confusables: ['ग', 'ख'] },
  { id: 'vy-nga', char: 'ङ', name: 'ङ (अंग)', translit: 'nga', category: 'vyanjan', group: 'क-वर्ग (कंठ्य)', phoneticHint: 'नासिक्य · कंठ और नाक से ध्वनि', exampleWord: 'गंगा', exampleMeaning: 'Ganga', spokenAliases: ['ङ', 'अंग', 'ड़', 'nga'], confusables: ['ण', 'न'] },

  // च-वर्ग
  { id: 'vy-cha', char: 'च', name: 'च', translit: 'cha', category: 'vyanjan', group: 'च-वर्ग (तालव्य)', phoneticHint: 'तालव्य अल्पप्राण · जीभ तालु से छुएँ', exampleWord: 'चम्मच', exampleMeaning: 'Spoon', spokenAliases: ['च', 'cha', 'च से चम्मच'], confusables: ['छ', 'ज'] },
  { id: 'vy-chha', char: 'छ', name: 'छ', translit: 'chha', category: 'vyanjan', group: 'च-वर्ग (तालव्य)', phoneticHint: 'तालव्य महाप्राण · हवा के झोंके के साथ', exampleWord: 'छतरी', exampleMeaning: 'Umbrella', spokenAliases: ['छ', 'chha', 'छ से छतरी'], confusables: ['च', 'झ'] },
  { id: 'vy-ja', char: 'ज', name: 'ज', translit: 'ja', category: 'vyanjan', group: 'च-वर्ग (तालव्य)', phoneticHint: 'तालव्य सघोष अल्पप्राण', exampleWord: 'जहाज', exampleMeaning: 'Ship', spokenAliases: ['ज', 'ja', 'ज से जहाज'], confusables: ['झ', 'च'] },
  { id: 'vy-jha', char: 'झ', name: 'झ', translit: 'jha', category: 'vyanjan', group: 'च-वर्ग (तालव्य)', phoneticHint: 'तालव्य सघोष महाप्राण', exampleWord: 'झंडा', exampleMeaning: 'Flag', spokenAliases: ['झ', 'jha', 'झ से झंडा'], confusables: ['ज', 'छ'] },
  { id: 'vy-nya', char: 'ञ', name: 'ञ (इय)', translit: 'nya', category: 'vyanjan', group: 'च-वर्ग (तालव्य)', phoneticHint: 'तालव्य नासिक्य', exampleWord: 'चंचल', exampleMeaning: 'Playful', spokenAliases: ['ञ', 'nya'], confusables: ['ण', 'न'] },

  // ट-वर्ग
  { id: 'vy-tta', char: 'ट', name: 'ट', translit: 'ṭa', category: 'vyanjan', group: 'ट-वर्ग (मूर्धन्य)', phoneticHint: 'जीभ की नोक ऊपर मोड़कर बोलें', exampleWord: 'टमाटर', exampleMeaning: 'Tomato', spokenAliases: ['ट', 'ta', 'ट से टमाटर'], confusables: ['ठ', 'त'] },
  { id: 'vy-ttha', char: 'ठ', name: 'ठ', translit: 'ṭha', category: 'vyanjan', group: 'ट-वर्ग (मूर्धन्य)', phoneticHint: 'जीभ मोड़कर अधिक हवा के साथ', exampleWord: 'ठेला', exampleMeaning: 'Cart', spokenAliases: ['ठ', 'tha', 'ठ से ठेला'], confusables: ['ट', 'थ'] },
  { id: 'vy-dda', char: 'ड', name: 'ड', translit: 'ḍa', category: 'vyanjan', group: 'ट-वर्ग (मूर्धन्य)', phoneticHint: 'मूर्धन्य सघोष अल्पप्राण', exampleWord: 'डमरू', exampleMeaning: 'Drum', spokenAliases: ['ड', 'da', 'ड से डमरू'], confusables: ['ढ', 'द'] },
  { id: 'vy-ddha', char: 'ढ', name: 'ढ', translit: 'ḍha', category: 'vyanjan', group: 'ट-वर्ग (मूर्धन्य)', phoneticHint: 'मूर्धन्य सघोष महाप्राण', exampleWord: 'ढक्कन', exampleMeaning: 'Lid', spokenAliases: ['ढ', 'dha', 'ढ से ढक्कन'], confusables: ['ड', 'ध'] },
  { id: 'vy-nna', char: 'ण', name: 'ण', translit: 'ṇa', category: 'vyanjan', group: 'ट-वर्ग (मूर्धन्य)', phoneticHint: 'जीभ मोड़कर नाक से बोलें', exampleWord: 'बाण', exampleMeaning: 'Arrow', spokenAliases: ['ण', 'अण', 'na'], confusables: ['न', 'ङ'] },

  // त-वर्ग
  { id: 'vy-ta', char: 'त', name: 'त', translit: 'ta', category: 'vyanjan', group: 'त-वर्ग (दंत्य)', phoneticHint: 'जीभ को ऊपरी दाँतों से छुएँ', exampleWord: 'तरबूज', exampleMeaning: 'Watermelon', spokenAliases: ['त', 'त से तरबूज'], confusables: ['थ', 'ट'] },
  { id: 'vy-tha', char: 'थ', name: 'थ', translit: 'tha', category: 'vyanjan', group: 'त-वर्ग (दंत्य)', phoneticHint: 'दाँतों पर जीभ रखकर हवा छोड़ें', exampleWord: 'थर्मस', exampleMeaning: 'Thermos', spokenAliases: ['थ', 'थ से थर्मस'], confusables: ['त', 'ठ'] },
  { id: 'vy-da', char: 'द', name: 'द', translit: 'da', category: 'vyanjan', group: 'त-वर्ग (दंत्य)', phoneticHint: 'दंत्य सघोष अल्पप्राण', exampleWord: 'दवात', exampleMeaning: 'Inkpot', spokenAliases: ['द', 'द से दवात'], confusables: ['ध', 'ड'] },
  { id: 'vy-dha', char: 'ध', name: 'ध', translit: 'dha', category: 'vyanjan', group: 'त-वर्ग (दंत्य)', phoneticHint: 'दंत्य सघोष महाप्राण', exampleWord: 'धनुष', exampleMeaning: 'Bow', spokenAliases: ['ध', 'ध से धनुष'], confusables: ['द', 'ढ'] },
  { id: 'vy-na', char: 'न', name: 'न', translit: 'na', category: 'vyanjan', group: 'त-वर्ग (दंत्य)', phoneticHint: 'दंत्य नासिक्य', exampleWord: 'नल', exampleMeaning: 'Tap', spokenAliases: ['न', 'न से नल'], confusables: ['ण', 'म'] },

  // प-वर्ग
  { id: 'vy-pa', char: 'प', name: 'प', translit: 'pa', category: 'vyanjan', group: 'प-वर्ग (ओष्ठ्य)', phoneticHint: 'दोनों होंठ मिलाकर हल्का छोड़ें', exampleWord: 'पतंग', exampleMeaning: 'Kite', spokenAliases: ['प', 'pa', 'प से पतंग'], confusables: ['फ', 'ब'] },
  { id: 'vy-pha', char: 'फ', name: 'फ', translit: 'pha', category: 'vyanjan', group: 'प-वर्ग (ओष्ठ्य)', phoneticHint: 'दोनों होंठ से हवा के साथ छोड़ें', exampleWord: 'फल', exampleMeaning: 'Fruit', spokenAliases: ['फ', 'pha', 'फ से फल'], confusables: ['प', 'भ'] },
  { id: 'vy-ba', char: 'ब', name: 'ब', translit: 'ba', category: 'vyanjan', group: 'प-वर्ग (ओष्ठ्य)', phoneticHint: 'ओष्ठ्य सघोष अल्पप्राण', exampleWord: 'बतख', exampleMeaning: 'Duck', spokenAliases: ['ब', 'ba', 'ब से बतख'], confusables: ['भ', 'व'] },
  { id: 'vy-bha', char: 'भ', name: 'भ', translit: 'bha', category: 'vyanjan', group: 'प-वर्ग (ओष्ठ्य)', phoneticHint: 'ओष्ठ्य सघोष महाप्राण', exampleWord: 'भालू', exampleMeaning: 'Bear', spokenAliases: ['भ', 'bha', 'भ से भालू'], confusables: ['ब', 'म'] },
  { id: 'vy-ma', char: 'म', name: 'म', translit: 'ma', category: 'vyanjan', group: 'प-वर्ग (ओष्ठ्य)', phoneticHint: 'ओष्ठ्य नासिक्य', exampleWord: 'मछली', exampleMeaning: 'Fish', spokenAliases: ['म', 'ma', 'म से मछली'], confusables: ['न', 'भ'] },

  // अंतःस्थ
  { id: 'vy-ya', char: 'य', name: 'य', translit: 'ya', category: 'vyanjan', group: 'अंतःस्थ', phoneticHint: 'तालव्य अर्धस्वर', exampleWord: 'यज्ञ', exampleMeaning: 'Sacrifice', spokenAliases: ['य', 'ya', 'य से यज्ञ'], confusables: ['व', 'र'] },
  { id: 'vy-ra', char: 'र', name: 'र', translit: 'ra', category: 'vyanjan', group: 'अंतःस्थ', phoneticHint: 'जीभ को हल्का कंपित करें', exampleWord: 'रथ', exampleMeaning: 'Chariot', spokenAliases: ['र', 'ra', 'र से रथ'], confusables: ['ल', 'ड़'] },
  { id: 'vy-la', char: 'ल', name: 'ल', translit: 'la', category: 'vyanjan', group: 'अंतःस्थ', phoneticHint: 'जीभ के किनारों से हवा निकलें', exampleWord: 'लट्टू', exampleMeaning: 'Spinning top', spokenAliases: ['ल', 'la', 'ल से लट्टू'], confusables: ['र', 'व'] },
  { id: 'vy-va', char: 'व', name: 'व', translit: 'va', category: 'vyanjan', group: 'अंतःस्थ', phoneticHint: 'ऊपरी दाँत निचले होंठ से छुएँ', exampleWord: 'वन', exampleMeaning: 'Forest', spokenAliases: ['व', 'va', 'wa', 'व से वन'], confusables: ['ब', 'य'] },

  // ऊष्म
  { id: 'vy-sha', char: 'श', name: 'श (तालब्य)', translit: 'sha', category: 'vyanjan', group: 'ऊष्म व्यंजन', phoneticHint: 'जीभ का मध्य भाग तालु के पास', exampleWord: 'शलगम', exampleMeaning: 'Turnip', spokenAliases: ['श', 'sha', 'श से शलगम'], confusables: ['ष', 'स'] },
  { id: 'vy-ssha', char: 'ष', name: 'ष (मूर्धन्य)', translit: 'ṣha', category: 'vyanjan', group: 'ऊष्म व्यंजन', phoneticHint: 'जीभ ऊपर मोड़कर श्वास छोड़ें', exampleWord: 'षट्कोण', exampleMeaning: 'Hexagon', spokenAliases: ['ष', 'षट्कोण'], confusables: ['श', 'स'] },
  { id: 'vy-sa', char: 'स', name: 'स (दंत्य)', translit: 'sa', category: 'vyanjan', group: 'ऊष्म व्यंजन', phoneticHint: 'दाँतों के पास से साफ़ सीटी जैसी ध्वनि', exampleWord: 'सेब', exampleMeaning: 'Apple', spokenAliases: ['स', 'sa', 'स से सेब'], confusables: ['श', 'ष'] },
  { id: 'vy-ha', char: 'ह', name: 'ह', translit: 'ha', category: 'vyanjan', group: 'ऊष्म व्यंजन', phoneticHint: 'कंठ से गहरी श्वास के साथ', exampleWord: 'हाथी', exampleMeaning: 'Elephant', spokenAliases: ['ह', 'ha', 'ह से हाथी'], confusables: ['अः', 'ख'] },

  // मानक संयुक्त (क से ज्ञ व श्र तक पूर्ण)
  { id: 'vy-ksha', char: 'क्ष', name: 'क्ष', translit: 'ksha', category: 'vyanjan', group: 'संयुक्त व्यंजन', phoneticHint: 'क् + ष मिलाकर बोलें', exampleWord: 'क्षत्रिय', exampleMeaning: 'Warrior', spokenAliases: ['क्ष', 'ksha', 'क्षा'], confusables: ['छ', 'ख'] },
  { id: 'vy-tra', char: 'त्र', name: 'त्र', translit: 'tra', category: 'vyanjan', group: 'संयुक्त व्यंजन', phoneticHint: 'त् + र मिलाकर बोलें', exampleWord: 'त्रिशूल', exampleMeaning: 'Trident', spokenAliases: ['त्र', 'tra', 'त्रा'], confusables: ['त', 'र'] },
  { id: 'vy-gya', char: 'ज्ञ', name: 'ज्ञ', translit: 'gya', category: 'vyanjan', group: 'संयुक्त व्यंजन', phoneticHint: 'ज् + ञ (हिन्दी में ग्य जैसा)', exampleWord: 'ज्ञानी', exampleMeaning: 'Wise person', spokenAliases: ['ज्ञ', 'ग्य', 'gya'], confusables: ['ग', 'य'] },
];

export const EXTRA_VYANJAN_ITEMS: HindiCharItem[] = [
  { id: 'vy-shra', char: 'श्र', name: 'श्र', translit: 'shra', category: 'vyanjan', group: 'संयुक्त व्यंजन', phoneticHint: 'श् + र मिलाकर बोलें', exampleWord: 'श्रमिक', exampleMeaning: 'Worker', spokenAliases: ['श्र', 'shra'], confusables: ['श', 'स'] },
  // उत्क्षिप्त (द्विगुण) व्यंजन
  { id: 'vy-rra', char: 'ड़', name: 'ड़ (उत्क्षिप्त)', translit: 'ṛa', category: 'vyanjan', group: 'उत्क्षिप्त व्यंजन', phoneticHint: 'जीभ को झटके से ऊपर से नीचे लाएँ', exampleWord: 'सड़क', exampleMeaning: 'Road', spokenAliases: ['ड़', 'ड', 'rra'], confusables: ['ड', 'र'] },
  { id: 'vy-rrha', char: 'ढ़', name: 'ढ़ (उत्क्षिप्त)', translit: 'ṛha', category: 'vyanjan', group: 'उत्क्षिप्त व्यंजन', phoneticHint: 'झटके और अधिक हवा के साथ', exampleWord: 'पढ़ाई', exampleMeaning: 'Study', spokenAliases: ['ढ़', 'ढ', 'rrha'], confusables: ['ढ', 'ड़'] },
  // नुक़्ता (आगत) व्यंजन
  { id: 'vy-qa', char: 'क़', name: 'क़ (नुक़्ता)', translit: 'qa', category: 'vyanjan', group: 'आगत नुक़्ता व्यंजन', phoneticHint: 'गले के निचले हिस्से से बोलें', exampleWord: 'क़लम', exampleMeaning: 'Pen', spokenAliases: ['क़', 'क', 'qa'], confusables: ['क', 'ख'] },
  { id: 'vy-khha', char: 'ख़', name: 'ख़ (नुक़्ता)', translit: 'kha', category: 'vyanjan', group: 'आगत नुक़्ता व्यंजन', phoneticHint: 'गले में हल्की खराश के साथ', exampleWord: 'ख़ुश', exampleMeaning: 'Happy', spokenAliases: ['ख़', 'ख', 'kha'], confusables: ['ख', 'क'] },
  { id: 'vy-ghha', char: 'ग़', name: 'ग़ (नुक़्ता)', translit: 'gha', category: 'vyanjan', group: 'आगत नुक़्ता व्यंजन', phoneticHint: 'गले के अंदर कंपन के साथ', exampleWord: 'ग़ुब्बारा', exampleMeaning: 'Balloon', spokenAliases: ['ग़', 'ग', 'gha'], confusables: ['ग', 'घ'] },
  { id: 'vy-za', char: 'ज़', name: 'ज़ (नुक़्ता)', translit: 'za', category: 'vyanjan', group: 'आगत नुक़्ता व्यंजन', phoneticHint: 'दाँतों के पास से हल्की झनझनाहट', exampleWord: 'ज़मीन', exampleMeaning: 'Earth', spokenAliases: ['ज़', 'ज', 'za'], confusables: ['ज', 'झ'] },
  { id: 'vy-fa', char: 'फ़', name: 'फ़ (नुक़्ता)', translit: 'fa', category: 'vyanjan', group: 'आगत नुक़्ता व्यंजन', phoneticHint: 'ऊपरी दाँत निचले होंठ पर रखकर हवा छोड़ें', exampleWord: 'फ़ूल', exampleMeaning: 'Flower', spokenAliases: ['फ़', 'फ', 'fa'], confusables: ['फ', 'प'] },
];

export interface MatraSpec {
  id: string;
  symbol: string;
  display: string;
  name: string;
  translit: string;
  vowel: string;
  exampleChar: string;
  exampleWord: string;
  exampleMeaning: string;
  phoneticHint: string;
}

export const MATRA_SPECS: MatraSpec[] = [
  { id: 'matra-aa', symbol: 'ा', display: 'ा', name: 'आ की मात्रा', translit: 'aa', vowel: 'आ', exampleChar: 'का', exampleWord: 'कान', exampleMeaning: 'Ear', phoneticHint: 'अक्षर के बाद लंबा आ बोलें' },
  { id: 'matra-i', symbol: 'ि', display: 'ि', name: 'छोटी इ की मात्रा', translit: 'i', vowel: 'इ', exampleChar: 'कि', exampleWord: 'किताब', exampleMeaning: 'Book', phoneticHint: 'छोटी इ की झटपट ध्वनि' },
  { id: 'matra-ii', symbol: 'ी', display: 'ी', name: 'बड़ी ई की मात्रा', translit: 'ee', vowel: 'ई', exampleChar: 'की', exampleWord: 'कील', exampleMeaning: 'Nail', phoneticHint: 'लंबी खींचकर ई ध्वनि' },
  { id: 'matra-u', symbol: 'ु', display: 'ु', name: 'छोटे उ की मात्रा', translit: 'u', vowel: 'उ', exampleChar: 'कु', exampleWord: 'कुत्ता', exampleMeaning: 'Dog', phoneticHint: 'होंठ गोल कर छोटा उ' },
  { id: 'matra-uu', symbol: 'ू', display: 'ू', name: 'बड़े ऊ की मात्रा', translit: 'oo', vowel: 'ऊ', exampleChar: 'कू', exampleWord: 'कूप', exampleMeaning: 'Well', phoneticHint: 'होंठ गोल कर लंबा ऊ' },
  { id: 'matra-ri', symbol: 'ृ', display: 'ृ', name: 'ऋ की मात्रा', translit: 'ri', vowel: 'ऋ', exampleChar: 'कृ', exampleWord: 'कृषक', exampleMeaning: 'Farmer', phoneticHint: 'हल्की रि ध्वनि' },
  { id: 'matra-e', symbol: 'े', display: 'े', name: 'ए की मात्रा', translit: 'e', vowel: 'ए', exampleChar: 'के', exampleWord: 'केला', exampleMeaning: 'Banana', phoneticHint: 'स्थिर ए ध्वनि' },
  { id: 'matra-ai', symbol: 'ै', display: 'ै', name: 'ऐ की मात्रा', translit: 'ai', vowel: 'ऐ', exampleChar: 'कै', exampleWord: 'कैमरा', exampleMeaning: 'Camera', phoneticHint: 'थोड़ा खुला ऐ उच्चारण' },
  { id: 'matra-o', symbol: 'ो', display: 'ो', name: 'ओ की मात्रा', translit: 'o', vowel: 'ओ', exampleChar: 'को', exampleWord: 'कोयल', exampleMeaning: 'Cuckoo', phoneticHint: 'गोलाकार ओ ध्वनि' },
  { id: 'matra-au', symbol: 'ौ', display: 'ौ', name: 'औ की मात्रा', translit: 'au', vowel: 'औ', exampleChar: 'कौ', exampleWord: 'कौआ', exampleMeaning: 'Crow', phoneticHint: 'गहरा गोलाकार औ उच्चारण' },
  { id: 'matra-am', symbol: 'ं', display: 'ं', name: 'अनुस्वार (अं)', translit: 'am', vowel: 'अं', exampleChar: 'कं', exampleWord: 'कंगन', exampleMeaning: 'Bangle', phoneticHint: 'अंत में नासिक्य ध्वनि' },
  { id: 'matra-ah', symbol: 'ः', display: 'ः', name: 'विसर्ग (अः)', translit: 'ah', vowel: 'अः', exampleChar: 'कः', exampleWord: 'नमः', exampleMeaning: 'Salutation', phoneticHint: 'अंत में हल्की ह श्वास' },
];

export const EXTRA_MATRA_ITEMS: HindiCharItem[] = [
  { id: 'matra-chandrabindu', char: 'ँ', name: 'चंद्रबिंदु', translit: 'an', category: 'matra', group: 'नासिक्य चिह्न', phoneticHint: 'नाक और मुँह दोनों से स्वर बोलें', exampleWord: 'चाँद', exampleMeaning: 'Moon', spokenAliases: ['चाँद', 'कँ', 'ँ'], confusables: ['ं'], matraFormula: 'क + ँ = कँ', speakText: 'चाँद' },
  { id: 'matra-ardhachandra', char: 'ॉ', name: 'अर्धचंद्र (ऑ)', translit: 'aw', category: 'matra', group: 'आगत मात्रा', phoneticHint: 'अंग्रेज़ी से आए शब्दों में आ-ओ जैसी ध्वनि', exampleWord: 'डॉक्टर', exampleMeaning: 'Doctor', spokenAliases: ['डॉक्टर', 'कॉ', 'ॉ'], confusables: ['ा', 'ो'], matraFormula: 'क + ॉ = कॉ', speakText: 'कॉ' },
  { id: 'matra-halant', char: '्', name: 'हलंत', translit: 'hal', category: 'matra', group: 'लेखन चिह्न', phoneticHint: 'अक्षर को आधा (बिना अ स्वर के) करता है', exampleWord: 'विद्या', exampleMeaning: 'Education', spokenAliases: ['क्', 'हलंत'], confusables: [], matraFormula: 'क + ् = क्', speakText: 'क्' },
  { id: 'matra-nukta', char: '़', name: 'नुक़्ता', translit: 'nukta', category: 'matra', group: 'आगत चिह्न', phoneticHint: 'अक्षर के नीचे बिंदी लगाकर ध्वनि बदलता है', exampleWord: 'क़लम', exampleMeaning: 'Pen', spokenAliases: ['क़', 'ज़', 'फ़'], confusables: [], matraFormula: 'ज + ़ = ज़', speakText: 'ज़' },
  { id: 'matra-reph', char: 'र्क', name: 'रेफ़ (ऊपरी र)', translit: 'rk', category: 'matra', group: 'र के रूप', phoneticHint: 'अक्षर से पहले आधा र पढ़ा जाता है', exampleWord: 'सूर्य', exampleMeaning: 'Sun', spokenAliases: ['सूर्य', 'कर्म', 'र्क'], confusables: ['क्र'], matraFormula: 'र् + क = र्क', speakText: 'सूर्य' },
  { id: 'matra-paden', char: 'क्र', name: 'पदेन (निचला र)', translit: 'kr', category: 'matra', group: 'र के रूप', phoneticHint: 'अक्षर के तुरंत बाद पूरा र पढ़ा जाता है', exampleWord: 'प्रकाश', exampleMeaning: 'Light', spokenAliases: ['क्र', 'प्र', 'क्रम'], confusables: ['र्क'], matraFormula: 'क् + र = क्र', speakText: 'क्रम' },
];

export const MATRA_ITEMS: HindiCharItem[] = MATRA_SPECS.map((m) => ({
  id: m.id,
  char: m.display,
  name: m.name,
  translit: m.translit,
  category: 'matra',
  group: `स्वर: ${m.vowel}`,
  phoneticHint: m.phoneticHint,
  exampleWord: m.exampleWord,
  exampleMeaning: m.exampleMeaning,
  spokenAliases: [m.exampleChar, m.vowel, m.symbol],
  confusables: [],
  matraFormula: `क + ${m.symbol} = ${m.exampleChar}`,
  speakText: m.exampleChar,
}));

export const SANYUKT_ITEMS: HindiCharItem[] = [
  { id: 'sy-ksha', char: 'क्ष', name: 'क्ष (क् + ष)', translit: 'ksha', category: 'sanyukt', group: 'मुख्य संयुक्त अक्षर', phoneticHint: 'क् और ष को बिना रुके जोड़कर बोलें', exampleWord: 'क्षमा', exampleMeaning: 'Forgiveness', spokenAliases: ['क्ष', 'ksha', 'क्षा'], confusables: ['छ', 'ख'], matraFormula: 'क् + ष = क्ष' },
  { id: 'sy-tra', char: 'त्र', name: 'त्र (त् + र)', translit: 'tra', category: 'sanyukt', group: 'मुख्य संयुक्त अक्षर', phoneticHint: 'त् के तुरंत बाद र बोलें', exampleWord: 'त्रिशूल', exampleMeaning: 'Trident', spokenAliases: ['त्र', 'tra', 'त्रा'], confusables: ['त', 'र'], matraFormula: 'त् + र = त्र' },
  { id: 'sy-gya', char: 'ज्ञ', name: 'ज्ञ (ज् + ञ)', translit: 'gya', category: 'sanyukt', group: 'मुख्य संयुक्त अक्षर', phoneticHint: 'बोलचाल में ग्य की तरह उच्चारण', exampleWord: 'ज्ञान', exampleMeaning: 'Knowledge', spokenAliases: ['ज्ञ', 'ग्य', 'gya'], confusables: ['ग', 'य'], matraFormula: 'ज् + ञ = ज्ञ' },
  { id: 'sy-shra', char: 'श्र', name: 'श्र (श् + र)', translit: 'shra', category: 'sanyukt', group: 'मुख्य संयुक्त अक्षर', phoneticHint: 'श् और र मिलाकर बोलें', exampleWord: 'श्रमिक', exampleMeaning: 'Worker', spokenAliases: ['श्र', 'shra'], confusables: ['श', 'स'], matraFormula: 'श् + र = श्र' },
  { id: 'sy-pra', char: 'प्र', name: 'प्र (प् + र)', translit: 'pra', category: 'sanyukt', group: 'प्रचलित संयुक्ताक्षर', phoneticHint: 'प् के तुरंत बाद हल्का र', exampleWord: 'प्रकाश', exampleMeaning: 'Light', spokenAliases: ['प्र', 'pra'], confusables: ['प', 'र'], matraFormula: 'प् + र = प्र' },
  { id: 'sy-kra', char: 'क्र', name: 'क्र (क् + र)', translit: 'kra', category: 'sanyukt', group: 'प्रचलित संयुक्ताक्षर', phoneticHint: 'क् के तुरंत बाद हल्का र', exampleWord: 'क्रम', exampleMeaning: 'Order', spokenAliases: ['क्र', 'kra'], confusables: ['क', 'र'], matraFormula: 'क् + र = क्र' },
  { id: 'sy-dya', char: 'द्य', name: 'द्य (द् + य)', translit: 'dya', category: 'sanyukt', group: 'प्रचलित संयुक्ताक्षर', phoneticHint: 'द् और य की संयुक्त ध्वनि', exampleWord: 'विद्या', exampleMeaning: 'Education', spokenAliases: ['द्य', 'dya'], confusables: ['द', 'ध'], matraFormula: 'द् + य = द्य' },
  { id: 'sy-dva', char: 'द्व', name: 'द्व (द् + व)', translit: 'dva', category: 'sanyukt', group: 'प्रचलित संयुक्ताक्षर', phoneticHint: 'द् के साथ व मिलाकर बोलें', exampleWord: 'द्वार', exampleMeaning: 'Gate', spokenAliases: ['द्व', 'dva'], confusables: ['द', 'व'], matraFormula: 'द् + व = द्व' },
  { id: 'sy-kta', char: 'क्त', name: 'क्त (क् + त)', translit: 'kta', category: 'sanyukt', group: 'प्रचलित संयुक्ताक्षर', phoneticHint: 'क् के तुरंत बाद त बोलें', exampleWord: 'भक्त', exampleMeaning: 'Devotee', spokenAliases: ['क्त', 'kta'], confusables: ['क', 'त'], matraFormula: 'क् + त = क्त' },
  { id: 'sy-sta', char: 'स्त', name: 'स्त (स् + त)', translit: 'sta', category: 'sanyukt', group: 'प्रचलित संयुक्ताक्षर', phoneticHint: 'स् के बाद तुरंत त', exampleWord: 'बस्ता', exampleMeaning: 'School bag', spokenAliases: ['स्त', 'sta'], confusables: ['स', 'त'], matraFormula: 'स् + त = स्त' },
  { id: 'sy-nna', char: 'न्न', name: 'न्न (न् + न)', translit: 'nna', category: 'sanyukt', group: 'द्वित्व व्यंजन', phoneticHint: 'न को थोड़ा ज़ोर देकर बोलें', exampleWord: 'अन्न', exampleMeaning: 'Grain', spokenAliases: ['न्न', 'nna'], confusables: ['न'], matraFormula: 'न् + न = न्न' },
  { id: 'sy-tta', char: 'ट्ट', name: 'ट्ट (ट् + ट)', translit: 'tta', category: 'sanyukt', group: 'द्वित्व व्यंजन', phoneticHint: 'जीभ ऊपर मोड़कर दोहरा ट', exampleWord: 'मिट्टी', exampleMeaning: 'Soil', spokenAliases: ['ट्ट', 'tta'], confusables: ['ट'], matraFormula: 'ट् + ट = ट्ट' },
  { id: 'sy-tra2', char: 'ट्र', name: 'ट्र (ट् + र)', translit: 'tra', category: 'sanyukt', group: 'र युक्त संयुक्त', phoneticHint: 'मूर्धन्य ट के तुरंत बाद र', exampleWord: 'ट्रेन', exampleMeaning: 'Train', spokenAliases: ['ट्र', 'tra'], confusables: ['त्र'], matraFormula: 'ट् + र = ट्र' },
  { id: 'sy-dra', char: 'द्र', name: 'द्र (द् + र)', translit: 'dra', category: 'sanyukt', group: 'र युक्त संयुक्त', phoneticHint: 'दंत्य द के तुरंत बाद र', exampleWord: 'रुद्र', exampleMeaning: 'Rudra', spokenAliases: ['द्र', 'dra'], confusables: ['त्र'], matraFormula: 'द् + र = द्र' },
];

export const BARAHKHADI_CONSONANTS: Array<{ char: string; translit: string }> = [
  { char: 'क', translit: 'k' },
  { char: 'ख', translit: 'kh' },
  { char: 'ग', translit: 'g' },
  { char: 'घ', translit: 'gh' },
  { char: 'च', translit: 'ch' },
  { char: 'छ', translit: 'chh' },
  { char: 'ज', translit: 'j' },
  { char: 'झ', translit: 'jh' },
  { char: 'ट', translit: 'ṭ' },
  { char: 'ठ', translit: 'ṭh' },
  { char: 'ड', translit: 'ḍ' },
  { char: 'ढ', translit: 'ḍh' },
  { char: 'ण', translit: 'ṇ' },
  { char: 'त', translit: 't' },
  { char: 'थ', translit: 'th' },
  { char: 'द', translit: 'd' },
  { char: 'ध', translit: 'dh' },
  { char: 'न', translit: 'n' },
  { char: 'प', translit: 'p' },
  { char: 'फ', translit: 'ph' },
  { char: 'ब', translit: 'b' },
  { char: 'भ', translit: 'bh' },
  { char: 'म', translit: 'm' },
  { char: 'य', translit: 'y' },
  { char: 'र', translit: 'r' },
  { char: 'ल', translit: 'l' },
  { char: 'व', translit: 'v' },
  { char: 'श', translit: 'sh' },
  { char: 'ष', translit: 'ṣh' },
  { char: 'स', translit: 's' },
  { char: 'ह', translit: 'h' },
  { char: 'क्ष', translit: 'ksh' },
  { char: 'त्र', translit: 'tr' },
  { char: 'ज्ञ', translit: 'gy' },
  { char: 'श्र', translit: 'shr' },
  { char: 'ड़', translit: 'ṛ' },
  { char: 'ढ़', translit: 'ṛh' },
  { char: 'ज़', translit: 'z' },
  { char: 'फ़', translit: 'f' },
];

const BARAHKHADI_MATRAS: Array<{
  suffix: string;
  label: string;
  vowelSuffix: string;
  hint: string;
}> = [
  { suffix: '', label: 'मूल (अ)', vowelSuffix: 'a', hint: 'अंत में हल्की अ ध्वनि' },
  { suffix: 'ा', label: 'आ की मात्रा', vowelSuffix: 'aa', hint: 'लंबी आ ध्वनि' },
  { suffix: 'ि', label: 'छोटी इ', vowelSuffix: 'i', hint: 'छोटी झटपट इ ध्वनि' },
  { suffix: 'ी', label: 'बड़ी ई', vowelSuffix: 'ee', hint: 'लंबी खींचकर ई ध्वनि' },
  { suffix: 'ु', label: 'छोटा उ', vowelSuffix: 'u', hint: 'छोटी गोल उ ध्वनि' },
  { suffix: 'ू', label: 'बड़ा ऊ', vowelSuffix: 'oo', hint: 'लंबी गोल ऊ ध्वनि' },
  { suffix: 'ृ', label: 'ऋ की मात्रा', vowelSuffix: 'ri', hint: 'हल्की रि ध्वनि' },
  { suffix: 'े', label: 'ए की मात्रा', vowelSuffix: 'e', hint: 'साफ़ ए ध्वनि' },
  { suffix: 'ै', label: 'ऐ की मात्रा', vowelSuffix: 'ai', hint: 'थोड़ी खुली ऐ ध्वनि' },
  { suffix: 'ो', label: 'ओ की मात्रा', vowelSuffix: 'o', hint: 'गोल ओ ध्वनि' },
  { suffix: 'ौ', label: 'औ की मात्रा', vowelSuffix: 'au', hint: 'गहरी गोल औ ध्वनि' },
  { suffix: 'ं', label: 'अनुस्वार (अं)', vowelSuffix: 'am', hint: 'नासिक्य ध्वनि' },
  { suffix: 'ः', label: 'विसर्ग (अः)', vowelSuffix: 'ah', hint: 'अंत में हल्की ह श्वास' },
];

export function buildBarahkhadi(consonant: string): HindiCharItem[] {
  const entry = BARAHKHADI_CONSONANTS.find((c) => c.char === consonant) ?? {
    char: consonant,
    translit: consonant,
  };
  return BARAHKHADI_MATRAS.map((m, idx) => {
    const combo = `${consonant}${m.suffix}`;
    const confusables: string[] = [];
    if (m.suffix === 'ि') confusables.push(`${consonant}ी`);
    if (m.suffix === 'ी') confusables.push(`${consonant}ि`);
    if (m.suffix === 'ु') confusables.push(`${consonant}ू`);
    if (m.suffix === 'ू') confusables.push(`${consonant}ु`);
    if (m.suffix === 'े') confusables.push(`${consonant}ै`);
    if (m.suffix === 'ै') confusables.push(`${consonant}े`);
    if (m.suffix === 'ो') confusables.push(`${consonant}ौ`);
    if (m.suffix === 'ौ') confusables.push(`${consonant}ो`);
    if (m.suffix === '') confusables.push(`${consonant}ा`);
    if (m.suffix === 'ा') confusables.push(consonant);

    return {
      id: `bk-${consonant}-${idx}`,
      char: combo,
      name: `${combo} (${m.label})`,
      translit: `${entry.translit}${m.vowelSuffix}`,
      category: 'barahkhadi',
      group: `${consonant} की बारहखड़ी`,
      phoneticHint: m.hint,
      exampleWord: combo,
      exampleMeaning: m.suffix ? `${consonant} + ${m.suffix}` : `${consonant} (मूल ध्वनि)`,
      spokenAliases: [combo, `${entry.translit}${m.vowelSuffix}`],
      confusables,
      matraFormula: m.suffix ? `${consonant} + ${m.suffix} = ${combo}` : `${consonant} (अ स्वर सहित)`,
    };
  });
}

export const CONFUSABLE_PAIRS: ConfusablePair[] = [
  {
    id: 'pair-ka-kha',
    title: 'क बनाम ख',
    description: 'अल्पप्राण और महाप्राण का अंतर',
    primary: 'क',
    secondary: 'ख',
    tip: 'हथेली मुँह के सामने रखें: क पर कम हवा और ख पर ज़्यादा हवा महसूस होगी।',
  },
  {
    id: 'pair-ki-kii',
    title: 'कि बनाम की',
    description: 'छोटी इ और बड़ी ई की मात्रा',
    primary: 'कि',
    secondary: 'की',
    tip: 'कि को छोटा व झटपट बोलें, की को दोगुने समय तक खींचकर बोलें।',
  },
  {
    id: 'pair-tta-ta',
    title: 'ट बनाम त',
    description: 'मूर्धन्य और दंत्य ध्वनि',
    primary: 'ट',
    secondary: 'त',
    tip: 'ट में जीभ की नोक ऊपर मोड़ें, त में जीभ दाँतों से छुएँ।',
  },
  {
    id: 'pair-ga-gha',
    title: 'ग बनाम घ',
    description: 'सघोष अल्पप्राण व महाप्राण',
    primary: 'ग',
    secondary: 'घ',
    tip: 'दोनों में गले में कंपन है, पर घ में साँस का ज़ोर अधिक होता है।',
  },
  {
    id: 'pair-cha-chha',
    title: 'च बनाम छ',
    description: 'तालव्य व्यंजन जोड़ी',
    primary: 'च',
    secondary: 'छ',
    tip: 'छ बोलते समय दाँतों के बीच से हल्की हवा तेज़ी से बाहर आती है।',
  },
  {
    id: 'pair-sha-sa',
    title: 'श बनाम स',
    description: 'ऊष्म ध्वनियों का स्पष्ट अंतर',
    primary: 'श',
    secondary: 'स',
    tip: 'श में होंठ थोड़े आगे और जीभ पीछे रहती है, स में जीभ दाँतों के पास होती है।',
  },
  {
    id: 'pair-u-uu',
    title: 'उ बनाम ऊ',
    description: 'ह्रस्व और दीर्घ स्वर अंतर',
    primary: 'उ',
    secondary: 'ऊ',
    tip: 'उ छोटा और फुर्तीला बोलें; ऊ को होंठ गोल रखकर लंबा खींचें।',
  },
  {
    id: 'pair-pa-pha',
    title: 'प बनाम फ',
    description: 'ओष्ठ्य व्यंजन जोड़ी',
    primary: 'प',
    secondary: 'फ',
    tip: 'प बिना हवा के फूटता है; फ में दोनों होंठ से तेज़ हवा निकलती है।',
  },
];

export const ALL_BASE_ITEMS: HindiCharItem[] = [
  ...SWAR_ITEMS,
  ...EXTRA_SWAR_ITEMS,
  ...VYANJAN_ITEMS,
  ...EXTRA_VYANJAN_ITEMS,
  ...MATRA_ITEMS,
  ...EXTRA_MATRA_ITEMS,
  ...SANYUKT_ITEMS,
];

export function findCharItemByGlyph(glyph: string): HindiCharItem | undefined {
  const clean = glyph.trim();
  const baseMatch = ALL_BASE_ITEMS.find((item) => item.char === clean);
  if (baseMatch) return baseMatch;
  // Check if it is a Barahkhadi syllable
  for (const c of BARAHKHADI_CONSONANTS) {
    if (clean.startsWith(c.char)) {
      const series = buildBarahkhadi(c.char);
      const match = series.find((item) => item.char === clean);
      if (match) return match;
    }
  }
  return undefined;
}
