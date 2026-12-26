import manifest from './works.json';

// Keep the export intact. For machine-generated names, display the series
// and the position instead of a camera code or an opaque upload identifier.
const sequence = new Map();
// Category covers are navigation art, not separate works. Series covers
// remain in the original export order and are also used by the index.
const categoryCover = item => !item.series && /^cover$/i.test(item.title.trim());
export const works = manifest.filter(item=>!categoryCover(item)).map(item=>{
  const key = [item.category,item.series].join('/');
  const n = (sequence.get(key)||0)+1;
  sequence.set(key,n);
  const source = item.title?.trim()||'';
  const seriesCover = /^cover_/i.test(source);
  const name = source.replace(/^cover_/i,'');
  const generated = !name || /[a-f0-9]{24}|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}/i.test(name)
    || /^(?:IMG_?|DSC_?|R|P|_DSC)?[0-9]{4,}(?:[-_ ]?\(\d+\))?$/i.test(name);
  const title = generated ? (item.series||item.category)+' · '+String(n).padStart(2,'0') : name;
  return {...item,title,seriesCover};
});
export const previews = Object.fromEntries(manifest.filter(categoryCover).map(item=>[item.category,item.file]));
for (const work of works) previews[work.category] ??= work.file;
export const clickSound = ''; // Set to '/sounds/click-soft.mp3' when available.
export const asset = file => window.embeddedGallery?.[file] ?? './gallery/' + file;

export const samples = [
  {
    "file": "black1.jpg",
    "title": "Intersection",
    "width": 256,
    "height": 168,
    "url": "https://unsplash.com/photos/grayscale-photography-of-people-and-cars-on-road-90CTYAUzLJQ"
  },
  {
    "file": "black3.jpg",
    "title": "Passing",
    "width": 192,
    "height": 256,
    "url": "https://unsplash.com/photos/a-black-and-white-photo-of-a-woman-walking-down-a-street-3MpzyBVnyyc"
  },
  {
    "file": "black5.jpg",
    "title": "Crossing",
    "width": 256,
    "height": 134,
    "url": "https://unsplash.com/photos/a-black-and-white-photo-of-a-man-crossing-the-street-hXF5Jgr94uY"
  },
  {
    "file": "arch1.png",
    "title": "Structure",
    "width": 256,
    "height": 134,
    "url": "https://unsplash.com/photos/architectural-photography-of-building-__R3uigkO78"
  },
  {
    "file": "arch4.png",
    "title": "Concrete",
    "width": 256,
    "height": 134,
    "url": "https://unsplash.com/photos/architectural-photo-of-gray-concrete-building-xrhKjr-OIvc"
  },
  {
    "file": "arch7.png",
    "title": "Elevation",
    "width": 256,
    "height": 205,
    "url": "https://unsplash.com/photos/concrete-building-against-a-clear-blue-sky-U5dtQmCEIkU"
  },
  {
    "file": "tag0.jpg",
    "title": "Outside",
    "width": 256,
    "height": 192,
    "url": "https://unsplash.com/es/fotos/fotografia-arquitectonica-arte-de-graffiti-en-la-pared-9uHIMWenMYE"
  },
  {
    "file": "tag1.jpg",
    "title": "Colour",
    "width": 256,
    "height": 171,
    "url": "https://unsplash.com/photos/colorful-graffiti-art-covers-a-concrete-wall-Srqt_LwEewU"
  },
  {
    "file": "tag4.jpg",
    "title": "Court",
    "width": 256,
    "height": 171,
    "url": "https://unsplash.com/photos/graffiti-covered-walls-surround-an-outdoor-basketball-court-Qqtr7CphgYY"
  },
  {
    "file": "tag6.jpg",
    "title": "Ladders",
    "width": 192,
    "height": 256,
    "url": "https://unsplash.com/photos/graffiti-art-covers-a-large-concrete-wall-with-ladders-present-9K7rOniCR4k"
  },
  {
    "file": "city4.jpg",
    "title": "Platform",
    "width": 256,
    "height": 172,
    "url": "https://unsplash.com/ko/%EC%82%AC%EC%A7%84/%EC%A7%80%ED%95%98%EC%B2%A0-%ED%94%8C%EB%9E%AB%ED%8F%BC%EC%97%90-%EC%84%9C-%EC%9E%88%EB%8A%94-%ED%95%9C-%EB%AC%B4%EB%A6%AC%EC%9D%98-%EC%82%AC%EB%9E%8C%EB%93%A4-gt813xpxCtI"
  },
  {
    "file": "city8.jpg",
    "title": "Transit",
    "width": 256,
    "height": 256,
    "url": "https://unsplash.com/photos/a-train-station-with-people-waiting-qBokrpm9uJU"
  },
  {
    "file": "night2.jpg",
    "title": "Midnight",
    "width": 171,
    "height": 256,
    "url": "https://unsplash.com/photos/a-person-walking-down-a-street-at-night-DJ0GCN4Hzvo"
  },
  {
    "file": "night3.jpg",
    "title": "Neon",
    "width": 256,
    "height": 171,
    "url": "https://unsplash.com/photos/a-busy-city-street-filled-with-lots-of-neon-signs-wj8_hFKte5o"
  },
  {
    "file": "night7.jpg",
    "title": "Afterhours",
    "width": 205,
    "height": 256,
    "url": "https://unsplash.com/s/photos/hong-kong-neon"
  },
  {
    "file": "sea5.jpg",
    "title": "Wave",
    "width": 256,
    "height": 166,
    "url": "https://unsplash.com/photos/a-wave-in-the-ocean-HaCUf7WopsU"
  },
  {
    "file": "sea6.jpg",
    "title": "Foam",
    "width": 256,
    "height": 171,
    "url": "https://unsplash.com/photos/aerial-view-of-ocean-waves-C-opW0i5McE"
  },
  {
    "file": "nature1.png",
    "title": "Mist",
    "width": 256,
    "height": 171,
    "url": "https://unsplash.com/de/fotos/gruner-berg-in-nebel-gehullt-91CnP0KYAyA"
  },
  {
    "file": "nature7.png",
    "title": "Valley",
    "width": 171,
    "height": 256,
    "url": "https://unsplash.com/es/fotos/una-vista-de-un-exuberante-valle-verde-en-las-montanas-VrMm-VM-iiU"
  },
  {
    "file": "nature8.png",
    "title": "Green",
    "width": 256,
    "height": 134,
    "url": "https://unsplash.com/photos/green-mountains-under-white-sky-during-daytime-4BX6zKP6QdA"
  }
];

export function drawWorks(category, limit) {
  const pool = category ? works.filter(w => w.category === category) : works.length ? works : samples;
  const shuffled = pool.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0,limit).map(w => ({...w, id:w.file, img:asset(w.file),large:w.full ? asset(w.full) : undefined}));
}
