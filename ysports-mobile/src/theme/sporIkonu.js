/**
 * Spor dalı → MaterialCommunityIcons adı. Emoji her telefonda farklı çizildiği
 * için branş kartlarında bu ikonlar kullanılır. Karşılığı olmayan dal kategori ikonunu alır.
 */
const DAL = {
  'Futbol': 'soccer', 'Basketbol': 'basketball', 'Voleybol': 'volleyball', 'Tenis': 'tennis',
  'Boks': 'boxing-glove', 'Güreş': 'kabaddi', 'Yüzme': 'swim', 'Bisiklet': 'bike', 'Halter': 'weight-lifter',
  'Cimnastik': 'gymnastics', 'Su Topu': 'water-polo', 'Badminton': 'badminton', 'Masa Tenisi': 'table-tennis',
  'Judo': 'karate', 'Taekwondo': 'karate', 'Karate': 'karate', 'Okçuluk': 'bullseye-arrow', 'Eskrim': 'fencing',
  'Bowling': 'bowling', 'Golf': 'golf', 'Binicilik': 'horse-human', 'Kayak': 'ski', 'Snowboard': 'snowboard',
  'Kızak': 'snowflake', 'Buz Pateni (Sürat)': 'skate', 'Buz Pateni (Artistik)': 'skate', 'Buz Hokeyi': 'hockey-puck',
  'Kürek': 'rowing', 'Sörf': 'surfing', 'Dalış': 'diving-scuba', 'Yelken': 'sail-boat', 'Atletizm': 'run-fast',
  'Hentbol': 'handball', 'Hokey': 'hockey-sticks', 'Kriket': 'cricket', 'Frizbi': 'disc', 'Ragbi': 'rugby',
  'Curling': 'curling', 'Biatlon': 'ski-cross-country', 'Vücut Geliştirme': 'arm-flex', 'Serbest Güreş': 'kabaddi',
  'Grekoromen Güreş': 'kabaddi', 'Kickboks': 'boxing-glove', 'MMA': 'boxing-glove', 'Tırmanma': 'carabiner',
  'Dağ Bisikleti': 'bike-fast', 'Kano': 'kayaking', 'Olta Balıkçılığı': 'fish', 'Açık Su Yüzme': 'swim',
  'Ritmik Jimnastik': 'gymnastics', 'Trampolin': 'gymnastics', 'Yürüyüş': 'walk', 'Kros': 'run',
  'Atıcılık': 'target', 'Köy Oyunları': 'bow-arrow', 'Kılıç Oyunları': 'sword-cross', 'Gösteri Sporları': 'drama-masks',
  'E-Spor': 'controller', 'Satranç': 'chess-knight', 'Briç': 'cards-playing', 'Bilardo': 'billiards',
  'Dart': 'bullseye', 'Powerlifting': 'weight-lifter', 'Parkur': 'run-fast', 'Triatlon': 'swim',
  'Dans Sporları': 'human-female-dance', 'Halk Oyunları': 'account-group', 'Hava Sporları': 'parachute',
  'Kaykay': 'skateboard', 'Modern Pentatlon': 'medal', 'Muay Thai': 'boxing-glove', 'Oryantiring': 'compass-outline',
  'Otomobil Sporları': 'racing-helmet', 'Wushu KungFu': 'karate', 'Geleneksel Güreşler': 'kabaddi',
  'Geleneksel Atlı Sporlar': 'horse-variant',
};
const KATEGORI = { 'Takım': 'account-group', 'Dövüş': 'boxing-glove', 'Su': 'waves', 'Kış': 'snowflake' };

export const sporIkonu = (ad, kat) => DAL[ad] || KATEGORI[kat] || 'trophy';
export const SPOR_IKONLARI = DAL;
