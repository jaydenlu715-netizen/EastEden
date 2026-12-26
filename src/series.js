import {works, samples} from './archive';

export const categories = ['Photography','Graffiti','Graphic Design','LofiVideos','Painting','Prose & Sketches'];
const paths = ['photography','graffiti','graphic-design','lofi-videos','painting','prose-sketches'];
export const categoryLink = name => '#work/' + paths[categories.indexOf(name)];

// Temporary art direction for the six empty sections. Images reference the existing sample library.
const studies = [
  [
    ['Crossings','Street',1], ['High Water','Seascape',16], ['In Transit','Travel',11],
    ['Concrete','Architecture',5], ['After Hours','Night',12], ['Passing By','Street',2],
    ['Low Clouds','Landscape',18], ['Backstreets','Urban',8], ['Still Air','Nature',17],
    ['Departure','Travel',10], ['Rain Glass','Night',14], ['Foam','Seascape',15],
    ['Open Road','Street',0], ['Elevations','Architecture',3], ['Heat Haze','Nature',19],
    ['Footbridge','Urban',4], ['Neon Signs','Night',13], ['Retreat','Landscape',18],
    ['Last Stop','Travel',11], ['Off Court','Urban',8], ['Midday','Street',2],
    ['Shallows','Seascape',16], ['Valley','Nature',17], ['Nightfall','Night',12]
  ], [
    ['Letterforms','Type',7], ['Underpass','Walls',6], ['Overpaint','Texture',4],
    ['Courtside','Pieces',8], ['Lain Stencil','Stencil',9], ['Night Tags','Tags',14],
    ['Trackside','Rail',10], ['Colour Runs','Paint',13], ['Facades','Walls',3],
    ['Markers','Tags',9], ['Back Alley','Walls',7], ['Post No Bills','Paste-ups',6],
    ['High Line','Rail',11], ['Pigment','Paint',8], ['Slabs','Texture',5],
    ['Drop Caps','Letters',9], ['Cutouts','Stencil',1], ['Rooftops','Pieces',3],
    ['Overlap','Layers',7], ['Chain Link','Rail',10], ['Light Leak','Tags',13],
    ['Skyline','Walls',4], ['Wheatpaste','Paper',6], ['Night Shift','Street',12]
  ], [
    ['Margins','Editorial',1], ['Grid System','Layout',3], ['Overprint','Print',7],
    ['Issuance','Posters',11], ['Signal','Identity',13], ['Wayfinding','Signs',10],
    ['Volume One','Books',5], ['Halftone','Posters',0], ['Riso Tests','Print',16],
    ['Colophon','Books',4], ['Edition 02','Print',9], ['Duotone','Posters',1],
    ['Modular','Type',5], ['Chroma','Identity',13], ['Offset','Print',8],
    ['Margins II','Editorial',2], ['Fold','Paper',3], ['Live Set','Flyers',14],
    ['Negative','Photo',0], ['Six Panels','Layout',11], ['Baseline','Type',10],
    ['Monogram','Marks',6], ['Soft Cover','Books',17], ['Index 36','Archive',16]
  ], [
    ['Low Light','DV',12], ['Channel 36','Video',7], ['Off Air','Tape',17],
    ['Walk Home','Diary',1], ['Last Train','DV',11], ['Slow Tide','Loop',15],
    ['Days Away','Diary',18], ['Playback','Tape',14], ['Blue Hour','Video',5],
    ['Field Trip','Tape',18], ['Parked','DV',0], ['White Noise','Loop',16],
    ['Hiss','Tape',13], ['Room 09','Diary',5], ['Timecode','Video',10],
    ['Pan Left','Loop',1], ['Minidisc','DV',12], ['Wet Asphalt','Diary',14],
    ['Drift','Tape',19], ['Dropout','Loop',7], ['Underwater','Video',15],
    ['Ferry','DV',16], ['Playback II','Tape',11], ['Home Video','Diary',17]
  ], [
    ['In Green','Oil',19], ['Outer Wall','Acrylic',6], ['Wash','Ink',16],
    ['Still City','Oil',0], ['Tidal','Acrylic',15], ['Blue Forms','Study',5],
    ['Nocturne','Oil',14], ['Shadows','Ink',2], ['Open Field','Gouache',18],
    ['Still Life','Oil',11], ['Layer 01','Study',4], ['Low Tide','Gouache',16],
    ['Lines','Ink',3], ['Stain','Acrylic',7], ['Dusk','Oil',12],
    ['Overcast','Study',17], ['Reflection','Gouache',15], ['In Red','Oil',13],
    ['Monochrome','Ink',1], ['Blocks','Acrylic',5], ['Horizon','Oil',19],
    ['Rain Study','Ink',14], ['Dawn','Study',18], ['Afterglow','Acrylic',8]
  ], [
    ['Footnotes','Prose',1], ['Park Bench','Pencil',18], ['Intervals','Ink',3],
    ['Night Bus','Diary',13], ['Field Notes','Sketches',17], ['The Pier','Prose',16],
    ['Quick Lines','Pencil',2], ['Postcards','Letters',11], ['Daybreak','Diary',5],
    ['Station 02','Prose',10], ['Westbound','Diary',11], ['In Passing','Pencil',1],
    ['Drafts','Notes',6], ['Five Lines','Poems',16], ['Saturday','Diary',8],
    ['Nocturnes','Letters',12], ['Ridgeline','Sketches',19], ['Concrete','Ink',4],
    ['Aside','Prose',17], ['Inside Out','Pencil',0], ['Blue Notes','Diary',5],
    ['Tides','Poems',15], ['Break','Notes',9], ['Last Page','Prose',14]
  ]
];

export const catalogue = categories.map((category,c) => {
  const groups = new Map();
  works.filter(item => item.category === category).forEach(item => {
    const name = item.series || 'Selected Works';
    if (!groups.has(name)) groups.set(name,{name,type:item.medium,photos:[]});
    groups.get(name).photos.push(item);
  });
  const list = groups.size ? [...groups.values()].map(s=>({
    ...s, type:s.type || String(s.photos.length).padStart(2,'0')+(s.photos.length===1?' work':' works')
  })) : studies[c].map(([name,type,cover],i) => {
    // A repeatable sequence keeps each cover and its contact sheet in sync.
    const step = [7,13,9,3,17,11][(i+c)%6];
    const sequences = [[0,1,2],[3,4,5],[6,7,8,9],[10,11],
      [12,13,14],[15,16],[17,18,19]];
    const lead = sequences.find(group=>group.includes(cover));
    const rest = samples.map((_,n)=>(cover+n*step)%samples.length);
    const ids = [...new Set([cover,...lead,...rest])];
    const photos = ids.slice(0,16+(i+c)%5).map(id=>samples[id]);
    return {name,type,photos,demo:true};
  });
  return list.map(s=>({...s,cover:(s.photos.find(p=>p.seriesCover)||s.photos[0]).file,link:categoryLink(category)+'/'+encodeURIComponent(s.name.replaceAll(' ','-'))}));
});

export function readRoute() {
  const base = location.hash.split('/').slice(0,2).join('/');
  const index = categories.findIndex(name=>categoryLink(name)===base);
  if(index<0) return null;
  const list = catalogue[index];
  const [path,number] = location.hash.split('/photo/');
  const series = list.find(s=>s.link===path);
  const photo = series && series.photos[Number(number)-1] ? Number(number)-1 : -1;
  return {category:categories[index],list,series,photo};
}
