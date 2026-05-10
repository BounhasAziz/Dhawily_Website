export const NEON_COLORS: Record<string, { hex: string; name: string }> = {
  red:    { hex: '#FF1A1A', name: 'Red' },
  orange: { hex: '#FF6B00', name: 'Orange' },
  pink:   { hex: '#FF2D78', name: 'Pink' },
  purple: { hex: '#9B00FF', name: 'Purple' },
  cyan:   { hex: '#00E5FF', name: 'Blue' },
  white:  { hex: '#FFFFFF', name: 'White' },
  green:  { hex: '#00FF88', name: 'Green' },
  gold:   { hex: '#FFFF00', name: 'Yellow' },
};

export interface FontOption {
  id: string; name: string; googleFamily: string; style: string;
  avgCharWidthFactor: number; spaceWidthFactor: number; heightFactor: number; strokeFactor: number;
}

export const FONT_OPTIONS: FontOption[] = [
  { id: 'chunky-retro', name: 'Chunky Retro', googleFamily: 'Chunky Retro', style: 'Retro Bold',
    avgCharWidthFactor: 0.70, spaceWidthFactor: 0.30, heightFactor: 1.25, strokeFactor: 2.5 },
  { id: 'pacifico', name: 'Pacifico', googleFamily: 'Pacifico', style: 'Handwritten',
    avgCharWidthFactor: 0.54, spaceWidthFactor: 0.30, heightFactor: 1.30, strokeFactor: 2.8 },
  { id: 'poppins', name: 'Poppins', googleFamily: 'Poppins:wght@700', style: 'Bold Clean',
    avgCharWidthFactor: 0.62, spaceWidthFactor: 0.26, heightFactor: 1.25, strokeFactor: 2.3 },
  { id: 'montserrat', name: 'Montserrat', googleFamily: 'Montserrat:wght@700', style: 'Bold Modern',
    avgCharWidthFactor: 0.65, spaceWidthFactor: 0.28, heightFactor: 1.20, strokeFactor: 2.4 },
  { id: 'orbitron', name: 'Orbitron', googleFamily: 'Orbitron:wght@700', style: 'Futuristic',
    avgCharWidthFactor: 0.74, spaceWidthFactor: 0.30, heightFactor: 1.20, strokeFactor: 2.2 },
  { id: 'satisfy', name: 'Satisfy', googleFamily: 'Satisfy', style: 'Script',
    avgCharWidthFactor: 0.50, spaceWidthFactor: 0.28, heightFactor: 1.35, strokeFactor: 3.0 },
  { id: 'raleway', name: 'Raleway', googleFamily: 'Raleway:wght@600', style: 'Elegant',
    avgCharWidthFactor: 0.58, spaceWidthFactor: 0.26, heightFactor: 1.20, strokeFactor: 2.2 },
];

export interface NeonProduct {
  id: string; name: string; category: string; widthCm: number; heightCm: number;
  neonLengthM: number; paths: number; color: string; colorHex: string;
  price: number; popular?: boolean; description: string;
}

export const PRODUCTS: NeonProduct[] = [
  { id:'open-24', name:'OPEN 24/7', category:'business', widthCm:60, heightCm:20, neonLengthM:2.8, paths:2, color:'cyan', colorHex:'#00E5FF', price:185, popular:true, description:'Classic storefront sign.' },
  { id:'good-vibes', name:'Good Vibes Only', category:'decor', widthCm:80, heightCm:25, neonLengthM:3.5, paths:1, color:'pink', colorHex:'#FF2D78', price:220, popular:true, description:'Trendy decor for cafés and homes.' },
  { id:'love-heart', name:'♡ LOVE ♡', category:'decor', widthCm:50, heightCm:30, neonLengthM:2.2, paths:3, color:'pink', colorHex:'#FF2D78', price:160, description:'Romantic combination for events.' },
  { id:'wifi-bar', name:'WiFi & Coffee', category:'cafe', widthCm:70, heightCm:35, neonLengthM:4.1, paths:4, color:'gold', colorHex:'#FFFF00', price:290, popular:true, description:'Perfect for coffee shops.' },
  { id:'lets-party', name:"Let's Party", category:'events', widthCm:75, heightCm:22, neonLengthM:3.2, paths:1, color:'purple', colorHex:'#9B00FF', price:210, description:'Make your event unforgettable.' },
  { id:'dream-big', name:'Dream Big', category:'motivational', widthCm:65, heightCm:20, neonLengthM:2.6, paths:1, color:'green', colorHex:'#00FF88', price:175, description:'Inspirational office decor.' },
  { id:'neon-bar', name:'THE BAR', category:'business', widthCm:55, heightCm:18, neonLengthM:2.0, paths:1, color:'orange', colorHex:'#FF6B00', price:150, description:'Minimalist bar signage.' },
  { id:'gym-beast', name:'NO PAIN NO GAIN', category:'gym', widthCm:100, heightCm:22, neonLengthM:4.8, paths:2, color:'red', colorHex:'#FF1A1A', price:315, description:'Motivational gym wall sign.' },
];

export const CATEGORIES = [
  { id:'all', label:'All' }, { id:'business', label:'Business' }, { id:'decor', label:'Home Decor' },
  { id:'cafe', label:'Café' }, { id:'events', label:'Events' }, { id:'motivational', label:'Motivational' }, { id:'gym', label:'Gym' },
];

export const TEAM = [
  { name:'Dhia Ben Salem', role:'Founder & Lead Designer', bio:'Passionate about neon art, founded Dhawily to bring custom signs to Tunisia.', avatar:'👨‍🎨' },
  { name:'Yasmine Trabelsi', role:'Fabrication Expert', bio:'8 years bending neon flex with millimeter precision.', avatar:'👩‍🔧' },
  { name:'Karim Mansour', role:'Electrical Engineer', bio:'Ensures every sign is perfectly powered and safe.', avatar:'👨‍💻' },
];

export const TESTIMONIALS = [
  { name:'Sarra B.', business:'Café Jasmin, Tunis', text:'The sign transformed our café. Customers love it!', color:'#FF2D78', rating:5 },
  { name:'Mohamed K.', business:'FitZone Gym, Sfax', text:'Professional work, fast delivery, great price.', color:'#00E5FF', rating:5 },
  { name:'Leila R.', business:'Bloom Salon, Sousse', text:'They made my logo glow! Excellent quality.', color:'#9B00FF', rating:5 },
];
