// One entry per app. The address of its page is #<slug>.
// `server` is the app's own Supabase project: its users sign in there, and its
// versions are read from there. The key is the public one, which is also inside
// the app; what it may read is decided in that project.
// `hidden` keeps the app off the first page; its own address still works.
// `phones` is what the app runs on. What a version can be installed on is written
// next to that version, from what was published for it.
// `film` shows the app and how it is used; `day` is one of its screens.
// `news` has a film for each version, about what is new in it.
// A film is an .mp4 with a still in .jpg, from tool/film.sh in the courier repo:
// the iPhone simulator, invented data only.
// `history` is what was built before the versions had numbers, by the day it was
// built. It has no files: an old build may not fit the server of today. The films
// show the app of today doing what was new then.
const COURIER = {
  about: 'יום העבודה של המוביל: תעודות, מסלול, הודעות ללקוחות וסגירת יום.',
  icon: 'img/courier.png',
  film: 'films/courier/app',
  day: 'films/courier/day.jpg',
  news: { '1.0.0': 'films/courier/1.0.0', '1.0.1': 'films/courier/1.0.1', '1.0.2': 'films/courier/1.0.2' },
  phones: 'לאייפון ולאנדרואיד',
  history: [
    { date: '2026-12-23', phones: ['אנדרואיד'], notes: [
      'עיצוב חדש ליומן, לתשלומים הפתוחים ולסיכום היום',
      'עבודה גם בלי אינטרנט, והשינויים נשלחים כשהחיבור חוזר',
      'הפסקה במסלול, וסידור העצירות לפי אזורים',
      'תעודה של כמה עמודים, ומיקום ידני על המפה כשהכתובת לא נמצאה',
      'תשלום בהעברה בנקאית',
    ] },
    { date: '2026-12-14', phones: ['אנדרואיד'], notes: [
      'הודעת ערב בנוסח חדש, עם הכתובת לאישור הלקוח',
      'סידור המסלול לפי המיקום הנוכחי',
      'שינוי שלא נשמר נשלח שוב לבד',
    ] },
    { date: '2026-12-05', phones: ['אנדרואיד'], notes: [
      'מצב כהה שקל לקרוא בו',
      'תעודה שכבר נמצאת ביום לא נוספת פעמיים',
      'דמי ההובלה נרשמים בסיום האספקה',
      'מחסן העמסה שני',
    ] },
    { date: '2026-12-04', phones: ['אנדרואיד'], notes: [
      'מצלמים תעודה, והפרטים נקראים ממנה לבד',
      'שאלון קצר בסיום כל עצירה',
      'הודעות WhatsApp מוכנות ללקוחות',
      'סגירת יום עם קובצי אקסל',
      'שעות ההגעה מתעדכנות לפי הפקקים',
    ] },
    { date: '2026-11-30', phones: ['אנדרואיד'], notes: [
      'הגרסה הראשונה: יומן עם העצירות של כל יום',
      'מסלול עם שעת הגעה לכל עצירה',
      'כניסה עם אימייל וסיסמה',
    ] },
  ].map((entry) => ({ ...entry, film: `films/courier/${entry.date}` })),
};
const APPS = [
  {
    ...COURIER,
    slug: 'courier',
    name: 'אדם הובלות',
    server: { url: 'https://rngahttximgcylahtpuy.supabase.co', key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJuZ2FodHR4aW1nY3lsYWh0cHV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwNDEwNTgsImV4cCI6MjExMTYxNzA1OH0.SrGWiZunj3hCcLgsY8h4OS3cp2Y3J0hU-Jk4SrhWDFs' },
  },
  {
    ...COURIER,
    slug: 'courier-test',
    name: 'הובלות טסט',
    hidden: true,
    server: { url: 'https://ogtbmuycbarvccubecqg.supabase.co', key: 'sb_publishable_Ibf1qx1jaEZXyVUTp7RFjw_9_F8O7TQ' },
  },
];
