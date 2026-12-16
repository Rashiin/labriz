/* Everything a brand changes lives in this file.
   For a pitch, the address can override it: ?for=Brand name&c=ff5a1f&drink=cola&lang=en */
export const DEMO = true; // false removes the sample brands, the "Make it yours" panel and the sample notice

/* bg: brand colour behind the glass, drink: a key from DRINKS */
export const BRANDS = {
  naranj: { name: { en: 'Naranj Juice', fa: 'آب‌میوه نارنج' }, bg: '#8fdcff', drink: 'orange' },
  kiln: { name: { en: 'Kiln Coffee', fa: 'قهوه کوره' }, bg: '#ffb3d1', drink: 'coffee' },
  radio: { name: { en: 'Cherry Radio', fa: 'رادیو گیلاس' }, bg: '#d4f04a', drink: 'cherry' },
};
export const BRAND = 'naranj';

/* top and low: the drink from surface to bottom, on: text colour over it, fizz: how many bubbles, foam: colour of the surface */
export const DRINKS = {
  orange: { name: { en: 'Orange', fa: 'پرتقال' }, top: '#ff9a1a', low: '#ff6a00', on: '#2b1000', fizz: 0.5, foam: '#ffd08a' },
  coffee: { name: { en: 'Iced coffee', fa: 'قهوه سرد' }, top: '#8f4d24', low: '#3b1708', on: '#ffffff', fizz: 0.3, foam: '#f2d3ae' },
  cherry: { name: { en: 'Cherry soda', fa: 'سودای گیلاس' }, top: '#d80f3c', low: '#a00428', on: '#ffffff', fizz: 2, foam: '#ff9db0' },
  cola: { name: { en: 'Cola', fa: 'کولا' }, top: '#5b2412', low: '#220a05', on: '#ffffff', fizz: 2, foam: '#e3b98f' },
  matcha: { name: { en: 'Matcha', fa: 'ماچا' }, top: '#a9cf5a', low: '#78ab35', on: '#142600', fizz: 0.3, foam: '#e4f2bd' },
  berry: { name: { en: 'Berry', fa: 'شاتوت' }, top: '#7a35d8', low: '#4b1499', on: '#ffffff', fizz: 0.6, foam: '#cfa9ff' },
};

/* Best first. The player gets the first reward whose score they reach, out of 500. */
export const REWARDS = [
  { from: 420, off: 20, code: 'BRIM20' },
  { from: 280, off: 10, code: 'POUR10' },
  { from: 0, off: 5, code: 'SIP5' },
];

export const WORDS = {
  en: {
    other: 'فارسی', title: 'Pour to the line', how: 'Hold anywhere to pour. Let go at the line. One pour per glass.', prize: (n) => `Five glasses, up to ${n}% off.`, beat: (n) => `A friend scored ${n}. Beat it.`,
    sound: 'Sound', on: 'on', off: 'off', perfect: 'Perfect', close: 'So close', good: 'Not bad', short: 'Too little', over: 'Too much', spill: 'Spilled', pts: (n) => `${n} points`, glass: (n) => `Glass ${n} of 5`,
    end: ['Straight to the brim', 'A steady hand', 'Thirsty work'], of: 'out of 500', yours: (n) => `${n}% off your next order`, copy: 'Copy code', copied: 'Copied', again: 'Play again', dare: 'Challenge a friend', dareText: (b, n) => `I scored ${n} of 500 at ${b}. Beat me:`, link: 'Link copied',
    make: 'Make it yours', mName: 'Brand name', mColor: 'Brand colour', mDrink: 'Drink', mCopy: 'Copy link to this version', mDone: 'Play it', mTry: 'Or try a sample brand', close_: 'Close', note: 'Sample game. The brands and codes are not real.', aria: 'Pouring game. Hold the space bar to pour and let go at the line.',
  },
  fa: {
    other: 'English', title: 'تا خط بریز', how: 'هر جا رو نگه داری می‌ریزه. سر خط ول کن. هر لیوان فقط یک بار.', prize: (n) => `پنج لیوان، تا ${n}٪ تخفیف.`, beat: (n) => `دوستت ${n} گرفته. ازش ببر.`,
    sound: 'صدا', on: 'روشن', off: 'خاموش', perfect: 'بی‌نقص', close: 'نزدیک بود', good: 'بد نبود', short: 'کم بود', over: 'زیاد شد', spill: 'سر رفت', pts: (n) => `${n} امتیاز`, glass: (n) => `لیوان ${n} از ۵`,
    end: ['لبریزِ لبریز', 'دستت ثابته', 'تشنه‌ات شد؟'], of: 'از ۵۰۰', yours: (n) => `${n}٪ تخفیف خرید بعدی`, copy: 'کپی کد', copied: 'کپی شد', again: 'دوباره', dare: 'دوستت رو به چالش بکش', dareText: (b, n) => `توی بازی ${b} از ۵۰۰ امتیاز ${n} گرفتم. ازم ببر:`, link: 'لینک کپی شد',
    make: 'با برند خودت ببین', mName: 'اسم برند', mColor: 'رنگ برند', mDrink: 'نوشیدنی', mCopy: 'کپی لینک این نسخه', mDone: 'بازی کن', mTry: 'یا یه برند نمونه', close_: 'بستن', note: 'بازی نمونه‌ست. برندها و کدها واقعی نیستن.', aria: 'بازی ریختن نوشیدنی. کلید فاصله رو نگه دار و سر خط ول کن.',
  },
};
