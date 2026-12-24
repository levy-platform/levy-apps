// One entry per app. The address of its page is #<slug>.
// `server` is the app's own Supabase project: its users sign in there, and its
// versions are read from there. The key is the public one, which is also inside
// the app; what it may read is decided in that project.
// `hidden` keeps the app off the first page; its own address still works.
// `film` is a recording of the app (.mp4, with a still in .jpg), `route` and `day`
// are two of its screens. Invented data only.
const COURIER = {
  about: 'יום העבודה של המוביל: תעודות, מסלול, הודעות ללקוחות וסגירת יום.',
  icon: 'img/courier.png',
  film: 'img/courier',
  route: 'img/courier-route.jpg',
  day: 'img/courier-day.jpg',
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
