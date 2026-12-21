import type {
  AppNotification,
  AttendanceRecord,
  AuditLogEntry,
  Booking,
  Category,
  ChatMessage,
  Complaint,
  ContractorProfile,
  ContractorProject,
  Conversation,
  CustomerProfile,
  HiringRequest,
  JobApplication,
  JobPosting,
  LocationInfo,
  PaymentRecord,
  Review,
  VerificationRequest,
  WorkerProfile,
} from '@/types';

export const KERALA_LOCATIONS: LocationInfo[] = [
  { id: 'loc-1', state: 'Kerala', district: 'Palakkad', city: 'Pattambi', locality: 'Pattambi Town', pincode: '679303', approxLat: 10.8056, approxLng: 76.1917 },
  { id: 'loc-2', state: 'Kerala', district: 'Palakkad', city: 'Koppam', locality: 'Koppam Junction', pincode: '679307', approxLat: 10.8618, approxLng: 76.1837 },
  { id: 'loc-3', state: 'Kerala', district: 'Palakkad', city: 'Shoranur', locality: 'Shoranur', pincode: '679121', approxLat: 10.7615, approxLng: 76.2709 },
  { id: 'loc-4', state: 'Kerala', district: 'Palakkad', city: 'Palakkad', locality: 'Civil Station', pincode: '678001', approxLat: 10.7867, approxLng: 76.6548 },
  { id: 'loc-5', state: 'Kerala', district: 'Malappuram', city: 'Perinthalmanna', locality: 'Perinthalmanna', pincode: '679322', approxLat: 10.9768, approxLng: 76.2254 },
  { id: 'loc-6', state: 'Kerala', district: 'Malappuram', city: 'Tirur', locality: 'Tirur Town', pincode: '676101', approxLat: 10.9166, approxLng: 75.9225 },
  { id: 'loc-7', state: 'Kerala', district: 'Malappuram', city: 'Malappuram', locality: 'Down Hill', pincode: '676519', approxLat: 11.051, approxLng: 76.0711 },
  { id: 'loc-8', state: 'Kerala', district: 'Kozhikode', city: 'Kozhikode', locality: 'Mavoor Road', pincode: '673004', approxLat: 11.2588, approxLng: 75.7804 },
  { id: 'loc-9', state: 'Kerala', district: 'Thrissur', city: 'Thrissur', locality: 'Swaraj Round', pincode: '680001', approxLat: 10.5276, approxLng: 76.2144 },
  { id: 'loc-10', state: 'Kerala', district: 'Ernakulam', city: 'Kochi', locality: 'Edappally', pincode: '682024', approxLat: 10.0261, approxLng: 76.3125 },
];

export const CATEGORIES: Category[] = [
  { id: 'cat-1', slug: 'mason', name: 'Mason', iconName: 'BrickWall', description: 'Bricklaying, plastering, concrete & stone work', sortOrder: 1 },
  { id: 'cat-2', slug: 'electrician', name: 'Electrician', iconName: 'Zap', description: 'Home wiring, MCB panels, inverter & appliance setup', sortOrder: 2 },
  { id: 'cat-3', slug: 'plumber', name: 'Plumber', iconName: 'Wrench', description: 'Pipe fitting, water tanks, bathroom & leak repair', sortOrder: 3 },
  { id: 'cat-4', slug: 'carpenter', name: 'Carpenter', iconName: 'Hammer', description: 'Doors, windows, modular woodwork & furniture repair', sortOrder: 4 },
  { id: 'cat-5', slug: 'painter', name: 'Painter', iconName: 'PaintRoller', description: 'Interior/exterior painting, putty & waterproofing', sortOrder: 5 },
  { id: 'cat-6', slug: 'welder', name: 'Welder', iconName: 'Flame', description: 'Gate fabrication, grills, truss & steel welding', sortOrder: 6 },
  { id: 'cat-7', slug: 'construction-helper', name: 'Construction Helper', iconName: 'HardHat', description: 'Site assistance, concrete mixing & material handling', sortOrder: 7 },
  { id: 'cat-8', slug: 'tile-worker', name: 'Tile Worker', iconName: 'LayoutGrid', description: 'Floor tiling, granite, marble & bathroom wall tiles', sortOrder: 8 },
  { id: 'cat-9', slug: 'cleaner', name: 'Cleaner', iconName: 'Sparkles', description: 'Deep house cleaning, office & post-construction cleanup', sortOrder: 9 },
  { id: 'cat-10', slug: 'driver', name: 'Driver', iconName: 'Truck', description: 'Pickup van, goods carrier, commercial & personal driving', sortOrder: 10 },
  { id: 'cat-11', slug: 'gardener', name: 'Gardener', iconName: 'Trees', description: 'Lawn care, coconut/tree maintenance & landscaping', sortOrder: 11 },
  { id: 'cat-12', slug: 'loading-worker', name: 'Loading Worker', iconName: 'Package', description: 'Warehouse loading, shifting & transport assistance', sortOrder: 12 },
  { id: 'cat-13', slug: 'agricultural-worker', name: 'Agricultural Worker', iconName: 'Wheat', description: 'Farm work, rubber tapping, harvest & irrigation', sortOrder: 13 },
  { id: 'cat-14', slug: 'factory-worker', name: 'Factory Worker', iconName: 'Factory', description: 'Packaging, assembly line & machine operation', sortOrder: 14 },
  { id: 'cat-15', slug: 'restaurant-worker', name: 'Restaurant Worker', iconName: 'Utensils', description: 'Kitchen helper, steward, dishwashing & catering', sortOrder: 15 },
];

const CATEGORY_PHOTOS: Record<string, string> = {
  mason: '/images/worker-mason.jpg',
  'tile-worker': '/images/worker-mason.jpg',
  'construction-helper': '/images/worker-mason.jpg',
  electrician: '/images/worker-electrician.jpg',
  plumber: '/images/worker-electrician.jpg',
  welder: '/images/worker-electrician.jpg',
  carpenter: '/images/worker-carpenter.jpg',
  'agricultural-worker': '/images/worker-carpenter.jpg',
  gardener: '/images/worker-carpenter.jpg',
  painter: '/images/worker-painter.jpg',
  cleaner: '/images/worker-painter.jpg',
  driver: '/images/worker-mason.jpg',
  'loading-worker': '/images/worker-carpenter.jpg',
  'factory-worker': '/images/worker-electrician.jpg',
  'restaurant-worker': '/images/worker-painter.jpg',
};

const WORKER_SPEC_SEED: Array<{
  name: string;
  cat: string;
  headline: string;
  exp: number;
  wage: number;
  rating: number;
  reviews: number;
  jobs: number;
  langs: string[];
  prefLang: 'en' | 'ml' | 'hi' | 'bn' | 'or' | 'ta';
  locIdx: number;
  avail: 'available' | 'busy' | 'unavailable';
  idVer: boolean;
  skillVer: boolean;
  tools: boolean;
  isTeam?: boolean;
  teamSize?: number;
}> = [
  { name: 'Rajesh Kumar', cat: 'mason', headline: 'Professional Mason', exp: 6, wage: 900, rating: 4.8, reviews: 36, jobs: 48, langs: ['Hindi', 'Malayalam'], prefLang: 'hi', locIdx: 0, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Suresh Nair', cat: 'electrician', headline: 'Licensed Residential Electrician', exp: 8, wage: 950, rating: 4.9, reviews: 42, jobs: 65, langs: ['Malayalam', 'English', 'Hindi'], prefLang: 'ml', locIdx: 0, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Bikash Das', cat: 'carpenter', headline: 'Experienced Woodworker & Joiner', exp: 5, wage: 880, rating: 4.7, reviews: 24, jobs: 31, langs: ['Bengali', 'Hindi', 'Malayalam'], prefLang: 'bn', locIdx: 1, avail: 'available', idVer: true, skillVer: false, tools: true },
  { name: 'Arun Krishnan', cat: 'painter', headline: 'Interior & Waterproofing Painter', exp: 7, wage: 850, rating: 4.8, reviews: 29, jobs: 40, langs: ['Malayalam', 'Tamil'], prefLang: 'ml', locIdx: 2, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Manoj Swain', cat: 'plumber', headline: 'Sanitary & Pipe Fitting Plumber', exp: 6, wage: 900, rating: 4.6, reviews: 19, jobs: 28, langs: ['Odia', 'Hindi', 'Malayalam'], prefLang: 'or', locIdx: 4, avail: 'available', idVer: true, skillVer: false, tools: true },
  { name: 'Murugan Selvam', cat: 'tile-worker', headline: 'Granite & Floor Tile Specialist', exp: 9, wage: 1050, rating: 4.9, reviews: 51, jobs: 73, langs: ['Tamil', 'Malayalam'], prefLang: 'ta', locIdx: 3, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Salim P.', cat: 'welder', headline: 'Gate, Truss & Grill Welder', exp: 10, wage: 1100, rating: 4.8, reviews: 33, jobs: 44, langs: ['Malayalam', 'Hindi'], prefLang: 'ml', locIdx: 5, avail: 'busy', idVer: true, skillVer: true, tools: true },
  { name: 'Deepak Mandal', cat: 'construction-helper', headline: 'Reliable Construction Site Helper', exp: 3, wage: 700, rating: 4.5, reviews: 14, jobs: 22, langs: ['Bengali', 'Hindi'], prefLang: 'bn', locIdx: 0, avail: 'available', idVer: true, skillVer: false, tools: false },
  { name: 'Prakash Yadav', cat: 'mason', headline: 'Plastering & Brick Masonry Team', exp: 11, wage: 950, rating: 4.8, reviews: 44, jobs: 58, langs: ['Hindi', 'Malayalam'], prefLang: 'hi', locIdx: 4, avail: 'available', idVer: true, skillVer: true, tools: true, isTeam: true, teamSize: 4 },
  { name: 'Faisal Rahman', cat: 'electrician', headline: 'Inverter, Solar & House Wiring Tech', exp: 6, wage: 920, rating: 4.7, reviews: 21, jobs: 30, langs: ['Malayalam', 'English'], prefLang: 'ml', locIdx: 6, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Ramesh Behera', cat: 'loading-worker', headline: 'Warehouse & Shifting Loader', exp: 4, wage: 750, rating: 4.6, reviews: 16, jobs: 25, langs: ['Odia', 'Hindi', 'Malayalam'], prefLang: 'or', locIdx: 7, avail: 'available', idVer: false, skillVer: false, tools: false, isTeam: true, teamSize: 3 },
  { name: 'Karthik Rajan', cat: 'carpenter', headline: 'Modular Kitchen & Door Carpenter', exp: 8, wage: 1000, rating: 4.9, reviews: 38, jobs: 52, langs: ['Tamil', 'Malayalam', 'English'], prefLang: 'ta', locIdx: 8, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Harishankar V.', cat: 'driver', headline: 'Goods Pickup & Commercial Driver', exp: 9, wage: 950, rating: 4.8, reviews: 27, jobs: 41, langs: ['Malayalam', 'Hindi', 'Tamil'], prefLang: 'ml', locIdx: 9, avail: 'available', idVer: true, skillVer: true, tools: false },
  { name: 'Noorul Islam', cat: 'painter', headline: 'Wall Putty & Texture Painter', exp: 5, wage: 820, rating: 4.7, reviews: 18, jobs: 26, langs: ['Bengali', 'Hindi', 'Malayalam'], prefLang: 'bn', locIdx: 1, avail: 'available', idVer: true, skillVer: false, tools: true },
  { name: 'Sunita Devi', cat: 'cleaner', headline: 'Home & Office Deep Cleaning Specialist', exp: 4, wage: 680, rating: 4.9, reviews: 31, jobs: 47, langs: ['Hindi', 'Malayalam'], prefLang: 'hi', locIdx: 9, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Biju Thomas', cat: 'plumber', headline: 'Motor Pump & Plumbing Technician', exp: 12, wage: 1000, rating: 4.9, reviews: 62, jobs: 84, langs: ['Malayalam', 'English'], prefLang: 'ml', locIdx: 8, avail: 'busy', idVer: true, skillVer: true, tools: true },
  { name: 'Subash Nayak', cat: 'construction-helper', headline: 'Concrete & Scaffolding Helper', exp: 4, wage: 720, rating: 4.5, reviews: 11, jobs: 19, langs: ['Odia', 'Hindi'], prefLang: 'or', locIdx: 2, avail: 'available', idVer: true, skillVer: false, tools: false },
  { name: 'Anwar Ali', cat: 'tile-worker', headline: 'Bathroom & Courtyard Tile Setter', exp: 6, wage: 950, rating: 4.7, reviews: 22, jobs: 33, langs: ['Malayalam', 'Hindi'], prefLang: 'ml', locIdx: 5, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Senthil Kumar', cat: 'agricultural-worker', headline: 'Coconut & Farm Maintenance Worker', exp: 7, wage: 800, rating: 4.8, reviews: 20, jobs: 35, langs: ['Tamil', 'Malayalam'], prefLang: 'ta', locIdx: 3, avail: 'available', idVer: true, skillVer: false, tools: true },
  { name: 'Rafiq Mondal', cat: 'mason', headline: 'Compound Wall & Interlock Mason', exp: 5, wage: 880, rating: 4.6, reviews: 15, jobs: 23, langs: ['Bengali', 'Hindi', 'Malayalam'], prefLang: 'bn', locIdx: 6, avail: 'available', idVer: true, skillVer: false, tools: true },
  { name: 'Gopalakrishnan M.', cat: 'gardener', headline: 'Garden & Lawn Care Specialist', exp: 6, wage: 750, rating: 4.8, reviews: 17, jobs: 29, langs: ['Malayalam', 'Tamil'], prefLang: 'ml', locIdx: 7, avail: 'available', idVer: true, skillVer: false, tools: true },
  { name: 'Vikram Singh', cat: 'factory-worker', headline: 'Packaging & Machine Line Operator', exp: 4, wage: 760, rating: 4.5, reviews: 12, jobs: 18, langs: ['Hindi', 'English'], prefLang: 'hi', locIdx: 3, avail: 'available', idVer: true, skillVer: false, tools: false },
  { name: 'Lakshmi Priya', cat: 'restaurant-worker', headline: 'Catering & Kitchen Prep Assistant', exp: 5, wage: 720, rating: 4.8, reviews: 25, jobs: 39, langs: ['Tamil', 'Malayalam'], prefLang: 'ta', locIdx: 9, avail: 'available', idVer: true, skillVer: false, tools: false },
  { name: 'Dillip Sahoo', cat: 'welder', headline: 'Arc & Fabrication Welder', exp: 7, wage: 980, rating: 4.7, reviews: 19, jobs: 27, langs: ['Odia', 'Hindi', 'Malayalam'], prefLang: 'or', locIdx: 8, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Jithesh K.', cat: 'carpenter', headline: 'Roofing & Shuttering Carpenter', exp: 9, wage: 960, rating: 4.8, reviews: 34, jobs: 46, langs: ['Malayalam', 'Hindi'], prefLang: 'ml', locIdx: 0, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Kamrul Hasan', cat: 'painter', headline: 'Exterior Emulsion & Primer Painter', exp: 4, wage: 800, rating: 4.6, reviews: 13, jobs: 20, langs: ['Bengali', 'Hindi'], prefLang: 'bn', locIdx: 4, avail: 'unavailable', idVer: false, skillVer: false, tools: true },
  { name: 'Mahesh Babu', cat: 'electrician', headline: '3-Phase & Borewell Motor Electrician', exp: 8, wage: 980, rating: 4.8, reviews: 28, jobs: 38, langs: ['Malayalam', 'Tamil', 'Hindi'], prefLang: 'ml', locIdx: 2, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Santosh Majhi', cat: 'construction-helper', headline: 'Foundation & Earthwork Helper', exp: 3, wage: 680, rating: 4.4, reviews: 9, jobs: 14, langs: ['Odia', 'Hindi'], prefLang: 'or', locIdx: 1, avail: 'available', idVer: true, skillVer: false, tools: false },
  { name: 'Nirmala Devi', cat: 'cleaner', headline: 'Post-Renovation & Kitchen Cleaner', exp: 5, wage: 700, rating: 4.9, reviews: 26, jobs: 37, langs: ['Hindi', 'Malayalam'], prefLang: 'hi', locIdx: 7, avail: 'available', idVer: true, skillVer: true, tools: true },
  { name: 'Shafiullah K.', cat: 'plumber', headline: 'Waterproofing & Bathroom Plumbing', exp: 7, wage: 920, rating: 4.7, reviews: 23, jobs: 34, langs: ['Malayalam', 'Hindi', 'English'], prefLang: 'ml', locIdx: 6, avail: 'available', idVer: true, skillVer: true, tools: true },
];

export const DEMO_WORKERS: WorkerProfile[] = WORKER_SPEC_SEED.map((w, idx) => {
  const loc = KERALA_LOCATIONS[w.locIdx];
  const catObj = CATEGORIES.find((c) => c.slug === w.cat)!;
  return {
    id: `worker-${idx + 1}`,
    userId: `demo-worker-user-${idx + 1}`,
    fullName: w.name,
    avatarUrl: CATEGORY_PHOTOS[w.cat] || '/images/worker-mason.jpg',
    headline: w.headline,
    bio: `${w.headline} with ${w.exp} years of hands-on experience around ${loc.city} and nearby ${loc.district} localities. Focused on punctual work, clear communication, and reliable finishing.`,
    primaryCategorySlug: w.cat,
    skills: [
      {
        id: `ws-${idx + 1}-1`,
        skillName: catObj.name,
        categorySlug: w.cat,
        experienceYears: w.exp,
        skillLevel: w.exp >= 8 ? 'expert' : w.exp >= 5 ? 'experienced' : 'intermediate',
        expectedHourlyWage: Math.round(w.wage / 8),
        expectedDailyWage: w.wage,
        negotiable: true,
        ownTools: w.tools,
        isPrimary: true,
      },
    ],
    experienceYears: w.exp,
    expectedDailyWage: w.wage,
    expectedHourlyWage: Math.round(w.wage / 8),
    negotiable: true,
    ownTools: w.tools,
    languages: w.langs,
    preferredLanguage: w.prefLang,
    availabilityStatus: w.avail,
    availableDays: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
    preferredHours: '08:00 - 17:00',
    employmentTypes: ['daily', 'contract', 'weekly'],
    accommodationRequired: idx % 5 === 0,
    foodRequired: false,
    transportRequired: idx % 4 === 0,
    isTeam: Boolean(w.isTeam),
    teamSize: w.teamSize ?? 1,
    currentState: loc.state,
    currentDistrict: loc.district,
    currentCity: loc.city,
    currentLocality: loc.locality,
    pincode: loc.pincode,
    approxLat: loc.approxLat + ((idx % 5) - 2) * 0.008,
    approxLng: loc.approxLng + (((idx + 2) % 5) - 2) * 0.008,
    willingDistanceKm: 25,
    willingToRelocate: idx % 3 === 0,
    serviceAreas: [loc.city, loc.district],
    mobileVerified: true,
    identityVerified: w.idVer,
    skillVerified: w.skillVer,
    averageRating: w.rating,
    totalReviews: w.reviews,
    completedJobsCount: w.jobs,
    profileViewsCount: 120 + idx * 17,
    portfolio: [
      {
        id: `port-${idx + 1}-1`,
        title: `${catObj.name} Work Sample — ${loc.city}`,
        description: `Completed residential ${catObj.name.toLowerCase()} assignment in ${loc.district}.`,
        imageUrl: CATEGORY_PHOTOS[w.cat] || '/images/worker-mason.jpg',
      },
    ],
    isPublished: true,
    isFeatured: idx < 4,
    isDemoData: true,
    lastActiveAt: new Date(Date.now() - idx * 3600 * 1000).toISOString(),
  };
});

export const DEMO_CUSTOMERS: CustomerProfile[] = Array.from({ length: 15 }, (_, i) => {
  const loc = KERALA_LOCATIONS[i % KERALA_LOCATIONS.length];
  const names = [
    'Anand Menon', 'Razia Begum', 'Thomas Kurian', 'Meera Pillai', 'Sharafudheen K.',
    'Latha Venugopal', 'Nikhil Joseph', 'Fathima Beevi', 'Sreekumar Nair', 'Priya Mathew',
    'Abdul Latheef', 'Kavitha Menon', 'Jaison Paul', 'Shabnam P.', 'Vineeth Chandran',
  ];
  return {
    id: `customer-${i + 1}`,
    userId: `demo-customer-user-${i + 1}`,
    displayName: names[i],
    customerType: i % 4 === 0 ? 'business' : 'homeowner',
    currentDistrict: loc.district,
    currentCity: loc.city,
    currentLocality: loc.locality,
    mobileVerified: true,
    averageRating: 4.8,
    totalReviews: 4 + (i % 6),
    isDemoData: true,
  };
});

export const DEMO_CONTRACTORS: ContractorProfile[] = [
  { id: 'contractor-1', userId: 'demo-contractor-user-1', companyName: 'Malabar Builders & Associates', businessType: 'construction', description: 'Residential and commercial building contractors across Palakkad and Malappuram.', currentDistrict: 'Palakkad', currentCity: 'Pattambi', currentLocality: 'Pattambi Town', businessVerified: true, averageRating: 4.8, totalReviews: 19, isDemoData: true },
  { id: 'contractor-2', userId: 'demo-contractor-user-2', companyName: 'GreenLeaf Civil Works', businessType: 'infrastructure', description: 'Compound walls, drainage, and civil maintenance projects.', currentDistrict: 'Malappuram', currentCity: 'Perinthalmanna', currentLocality: 'Perinthalmanna', businessVerified: true, averageRating: 4.7, totalReviews: 14, isDemoData: true },
  { id: 'contractor-3', userId: 'demo-contractor-user-3', companyName: 'Kochi Interior Craft', businessType: 'interior', description: 'Turnkey interior woodwork, electrical, and painting teams.', currentDistrict: 'Ernakulam', currentCity: 'Kochi', currentLocality: 'Edappally', businessVerified: true, averageRating: 4.9, totalReviews: 27, isDemoData: true },
  { id: 'contractor-4', userId: 'demo-contractor-user-4', companyName: 'Thrissur MEP Engineers', businessType: 'electrical', description: 'Electrical & plumbing contracting for apartments and commercial spaces.', currentDistrict: 'Thrissur', currentCity: 'Thrissur', currentLocality: 'Swaraj Round', businessVerified: true, averageRating: 4.6, totalReviews: 11, isDemoData: true },
  { id: 'contractor-5', userId: 'demo-contractor-user-5', companyName: 'Kozhikode Coastal Projects', businessType: 'construction', description: 'Residential villa projects and renovations in Malabar.', currentDistrict: 'Kozhikode', currentCity: 'Kozhikode', currentLocality: 'Mavoor Road', businessVerified: false, averageRating: 4.5, totalReviews: 8, isDemoData: true },
];

const JOB_TITLES: Array<{ title: string; cat: string; wage: number; comp: 'daily' | 'hourly' | 'monthly' | 'fixed'; needed: number; duration: string }> = [
  { title: 'Compound Wall Brick Masonry (120 ft)', cat: 'mason', wage: 950, comp: 'daily', needed: 3, duration: '7 days' },
  { title: '2BHK House Complete Rewiring & MCB Setup', cat: 'electrician', wage: 950, comp: 'daily', needed: 2, duration: '5 days' },
  { title: 'Bathroom Pipe Leakage & Tank Fitting', cat: 'plumber', wage: 900, comp: 'daily', needed: 1, duration: '2 days' },
  { title: 'Teak Main Door & Kitchen Cabinet Joinery', cat: 'carpenter', wage: 1000, comp: 'daily', needed: 2, duration: '6 days' },
  { title: 'Exterior Waterproofing & 2-Coat Painting', cat: 'painter', wage: 850, comp: 'daily', needed: 3, duration: '4 days' },
  { title: 'Residential Building Construction — Masons', cat: 'mason', wage: 950, comp: 'daily', needed: 5, duration: '45 days' },
  { title: 'Construction Site Helpers for Slab Casting', cat: 'construction-helper', wage: 720, comp: 'daily', needed: 10, duration: '15 days' },
  { title: '1200 sq ft Vitrified Floor Tiling', cat: 'tile-worker', wage: 1050, comp: 'daily', needed: 2, duration: '8 days' },
  { title: 'Steel Terrace Roof Truss Fabrication', cat: 'welder', wage: 1100, comp: 'daily', needed: 2, duration: '5 days' },
  { title: 'Post-Construction Deep Home Cleaning', cat: 'cleaner', wage: 700, comp: 'daily', needed: 3, duration: '2 days' },
  { title: 'Pickup Van Driver for Building Materials', cat: 'driver', wage: 950, comp: 'daily', needed: 1, duration: '30 days' },
  { title: 'Coconut Farm Cleaning & Pruning', cat: 'agricultural-worker', wage: 800, comp: 'daily', needed: 4, duration: '5 days' },
  { title: 'Furniture Godown Loading & Unloading', cat: 'loading-worker', wage: 780, comp: 'daily', needed: 4, duration: '3 days' },
  { title: 'Villa Garden Landscaping & Lawn Setup', cat: 'gardener', wage: 750, comp: 'daily', needed: 2, duration: '4 days' },
  { title: 'Spice Packaging Unit Helpers', cat: 'factory-worker', wage: 18500, comp: 'monthly', needed: 6, duration: 'Permanent' },
  { title: 'Wedding Catering Kitchen Assistants', cat: 'restaurant-worker', wage: 750, comp: 'daily', needed: 5, duration: '2 days' },
  { title: 'Inverter & 3kW Solar Wiring Installation', cat: 'electrician', wage: 1000, comp: 'daily', needed: 2, duration: '3 days' },
  { title: 'Granite Kitchen Countertop & Sink Plumbing', cat: 'plumber', wage: 950, comp: 'daily', needed: 1, duration: '2 days' },
  { title: 'Interior Putty & Enamel Wood Painting', cat: 'painter', wage: 850, comp: 'daily', needed: 2, duration: '5 days' },
  { title: 'Shuttering & Slab Formwork Carpenters', cat: 'carpenter', wage: 980, comp: 'daily', needed: 3, duration: '10 days' },
  { title: 'Boundary Gate Repair & Grill Welding', cat: 'welder', wage: 1000, comp: 'daily', needed: 1, duration: '2 days' },
  { title: 'Interlock Paving & Courtyard Masonry', cat: 'mason', wage: 920, comp: 'daily', needed: 3, duration: '6 days' },
  { title: 'Shop Renovation Tile & Granite Laying', cat: 'tile-worker', wage: 1050, comp: 'daily', needed: 2, duration: '4 days' },
  { title: 'Residential Complex Plumbing Maintenance', cat: 'plumber', wage: 22000, comp: 'monthly', needed: 1, duration: 'Monthly' },
  { title: 'Site Material Shifting & Cleanup Helpers', cat: 'construction-helper', wage: 700, comp: 'daily', needed: 4, duration: '7 days' },
];

export const DEMO_JOBS: JobPosting[] = JOB_TITLES.map((j, idx) => {
  const loc = KERALA_LOCATIONS[idx % KERALA_LOCATIONS.length];
  const isContractor = idx % 3 === 0;
  const employer = isContractor
    ? DEMO_CONTRACTORS[idx % DEMO_CONTRACTORS.length]
    : DEMO_CUSTOMERS[idx % DEMO_CUSTOMERS.length];
  const start = new Date(Date.now() + ((idx % 6) + 1) * 86400000);
  return {
    id: `job-${idx + 1}`,
    employerId: employer.userId,
    employerName: 'companyName' in employer ? employer.companyName : employer.displayName,
    employerType: isContractor ? 'contractor' : 'customer',
    projectId: isContractor ? 'proj-1' : undefined,
    title: j.title,
    categorySlug: j.cat,
    requiredSkills: [CATEGORIES.find((c) => c.slug === j.cat)?.name ?? j.cat],
    description: `Looking for reliable ${j.cat.replace('-', ' ')} professionals in ${loc.city}, ${loc.district}. Clear work scope, timely payment, and respectful site conditions assured.`,
    workersNeeded: j.needed,
    workersHired: idx % 4 === 0 ? 1 : 0,
    minExperienceYears: idx % 3 === 0 ? 2 : 1,
    state: loc.state,
    district: loc.district,
    city: loc.city,
    locality: loc.locality,
    pincode: loc.pincode,
    approxLat: loc.approxLat,
    approxLng: loc.approxLng,
    startDate: start.toISOString().slice(0, 10),
    durationText: j.duration,
    workingHours: '08:30 - 17:00',
    breakDetails: '1 hour lunch + tea break',
    urgency: idx < 4 ? 'immediate' : idx < 12 ? 'within_week' : 'normal',
    compensationType: j.comp,
    wageAmount: j.wage,
    negotiable: true,
    paymentSchedule: j.comp === 'monthly' ? 'monthly' : 'daily',
    foodProvided: idx % 2 === 0,
    accommodationProvided: idx % 5 === 0,
    transportProvided: idx % 4 === 0,
    toolsProvided: idx % 3 === 0,
    safetyEquipmentProvided: isContractor,
    status: 'published',
    createdAt: new Date(Date.now() - idx * 7200 * 1000).toISOString(),
    isDemoData: true,
  };
});

export const DEMO_APPLICATIONS: JobApplication[] = [
  {
    id: 'app-1',
    jobId: 'job-1',
    workerId: 'worker-1',
    workerUserId: 'demo-worker-user-1',
    workerName: 'Rajesh Kumar',
    workerHeadline: 'Professional Mason',
    workerAvatar: '/images/worker-mason.jpg',
    workerRating: 4.8,
    expectedWage: 950,
    introduction: 'I have 6 years of brick & compound wall masonry experience near Pattambi.',
    status: 'shortlisted',
    createdAt: new Date(Date.now() - 18000000).toISOString(),
  },
  {
    id: 'app-2',
    jobId: 'job-2',
    workerId: 'worker-2',
    workerUserId: 'demo-worker-user-2',
    workerName: 'Suresh Nair',
    workerHeadline: 'Licensed Residential Electrician',
    workerAvatar: '/images/worker-electrician.jpg',
    workerRating: 4.9,
    expectedWage: 950,
    introduction: 'Available from tomorrow with full testing equipment and safety gear.',
    status: 'applied',
    createdAt: new Date(Date.now() - 12000000).toISOString(),
  },
];

export const DEMO_HIRING_REQUESTS: HiringRequest[] = [
  {
    id: 'hr-1',
    customerId: 'demo-customer-user-1',
    customerName: 'Anand Menon',
    workerId: 'worker-1',
    workerUserId: 'demo-worker-user-1',
    workerName: 'Rajesh Kumar',
    title: 'Garden Compound Wall Repair & Plastering',
    description: 'Need 2 days of brick repair and cement plastering on boundary wall.',
    approxLocation: 'Pattambi Town, Palakkad',
    offeredWage: 920,
    wageUnit: 'daily',
    workingHours: '08:30 - 17:00',
    startDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    durationText: '2 days',
    workersCount: 1,
    foodProvided: true,
    accommodationProvided: false,
    transportProvided: false,
    status: 'pending',
    negotiationHistory: [],
    createdAt: new Date(Date.now() - 5400000).toISOString(),
  },
];

export const DEMO_BOOKINGS: Booking[] = [
  {
    id: 'book-1',
    bookingCode: 'WS-4821A9',
    customerId: 'demo-customer-user-1',
    customerName: 'Anand Menon',
    workerId: 'worker-1',
    workerUserId: 'demo-worker-user-1',
    workerName: 'Rajesh Kumar',
    workerProfession: 'Professional Mason',
    title: 'Courtyard Interlock & Drain Masonry',
    approxLocation: 'Pattambi Town, Palakkad',
    status: 'confirmed',
    agreedWage: 900,
    wageUnit: 'daily',
    startDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
    workingHours: '08:30 - 17:00',
    agreedSnapshot: {
      title: 'Courtyard Interlock & Drain Masonry',
      approxLocation: 'Pattambi Town, Palakkad',
      agreedWage: 900,
      wageUnit: 'daily',
      workingHours: '08:30 - 17:00',
      startDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 4 * 86400000).toISOString().slice(0, 10),
      foodProvided: true,
      accommodationProvided: false,
      transportProvided: false,
      agreedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    callAllowed: true,
    whatsappAllowed: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'book-2',
    bookingCode: 'WS-7193C2',
    customerId: 'demo-customer-user-2',
    customerName: 'Razia Begum',
    workerId: 'worker-2',
    workerUserId: 'demo-worker-user-2',
    workerName: 'Suresh Nair',
    workerProfession: 'Licensed Residential Electrician',
    title: 'Kitchen Inverter & Earthing Upgrade',
    approxLocation: 'Koppam, Palakkad',
    status: 'completed',
    agreedWage: 950,
    wageUnit: 'daily',
    startDate: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
    endDate: new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10),
    workingHours: '09:00 - 17:00',
    agreedSnapshot: {
      title: 'Kitchen Inverter & Earthing Upgrade',
      approxLocation: 'Koppam, Palakkad',
      agreedWage: 950,
      wageUnit: 'daily',
      workingHours: '09:00 - 17:00',
      startDate: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
      endDate: new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10),
      foodProvided: false,
      accommodationProvided: false,
      transportProvided: false,
      agreedAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    },
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
];

export const DEMO_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-1',
    bookingId: 'book-1',
    bookingCode: 'WS-4821A9',
    payerId: 'demo-customer-user-1',
    payerName: 'Anand Menon',
    payeeId: 'demo-worker-user-1',
    payeeName: 'Rajesh Kumar',
    agreedAmount: 2700,
    amountPaid: 0,
    paymentMethod: 'upi',
    status: 'pending',
    payerAcknowledged: false,
    payeeAcknowledged: false,
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'pay-2',
    bookingId: 'book-2',
    bookingCode: 'WS-7193C2',
    payerId: 'demo-customer-user-2',
    payerName: 'Razia Begum',
    payeeId: 'demo-worker-user-2',
    payeeName: 'Suresh Nair',
    agreedAmount: 1900,
    amountPaid: 1900,
    paymentMethod: 'upi',
    referenceNote: 'UPI Ref #438192',
    status: 'payment_confirmed',
    payerAcknowledged: true,
    payeeAcknowledged: true,
    paymentDate: new Date(Date.now() - 4 * 86400000).toISOString().slice(0, 10),
    updatedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
];

export const DEMO_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    bookingId: 'book-2',
    reviewerId: 'demo-customer-user-2',
    reviewerName: 'Razia Begum',
    revieweeId: 'demo-worker-user-2',
    revieweeName: 'Suresh Nair',
    reviewerRole: 'customer',
    overallRating: 5.0,
    criteriaScores: { workQuality: 5, punctuality: 5, communication: 5, professionalism: 5 },
    comment: 'Clean MCB work, explained safety switches clearly, arrived on time.',
    isFlagged: false,
    moderationStatus: 'published',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'rev-2',
    bookingId: 'book-2',
    reviewerId: 'demo-worker-user-2',
    reviewerName: 'Suresh Nair',
    revieweeId: 'demo-customer-user-2',
    revieweeName: 'Razia Begum',
    reviewerRole: 'worker',
    overallRating: 4.9,
    criteriaScores: { paymentReliability: 5, communication: 5, workConditions: 5, respect: 5 },
    comment: 'Clear instructions and instant UPI payment right after finishing.',
    isFlagged: false,
    moderationStatus: 'published',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
];

export const DEMO_PROJECTS: ContractorProject[] = [
  {
    id: 'proj-1',
    contractorId: 'demo-contractor-user-1',
    title: 'Residential Building Construction — Pattambi',
    description: 'Two-storey residential apartment project near Pattambi Town.',
    district: 'Palakkad',
    city: 'Pattambi',
    locality: 'Pattambi Town',
    status: 'active',
    startDate: new Date().toISOString().slice(0, 10),
    requirements: [
      { categorySlug: 'mason', roleLabel: 'Masons', required: 5, confirmed: 3 },
      { categorySlug: 'construction-helper', roleLabel: 'Helpers', required: 10, confirmed: 6 },
      { categorySlug: 'electrician', roleLabel: 'Electricians', required: 2, confirmed: 2 },
      { categorySlug: 'carpenter', roleLabel: 'Carpenters', required: 3, confirmed: 1 },
    ],
  },
];

export const DEMO_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att-1',
    bookingId: 'book-1',
    projectId: 'proj-1',
    contractorId: 'demo-contractor-user-1',
    workerUserId: 'demo-worker-user-1',
    workerName: 'Rajesh Kumar',
    workDate: new Date().toISOString().slice(0, 10),
    status: 'present',
    hoursWorked: 8,
    workerAcknowledged: true,
    notes: 'Brickwork level 1 completed',
  },
];

export const DEMO_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    bookingId: 'book-1',
    contextTitle: 'Courtyard Interlock & Drain Masonry',
    participants: [
      { userId: 'demo-customer-user-1', name: 'Anand Menon', role: 'customer' },
      { userId: 'demo-worker-user-1', name: 'Rajesh Kumar', avatarUrl: '/images/worker-mason.jpg', role: 'worker' },
    ],
    unreadCount: 1,
    lastMessageText: 'Yes, I can come at 8:30 AM tomorrow with my tools.',
    lastMessageAt: new Date(Date.now() - 1800000).toISOString(),
  },
];

export const DEMO_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    conversationId: 'conv-1',
    senderId: 'demo-customer-user-1',
    senderName: 'Anand Menon',
    messageType: 'text',
    body: 'Can you come tomorrow?',
    quickTemplateKey: 'comeTomorrow',
    isRead: true,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 'msg-2',
    conversationId: 'conv-1',
    senderId: 'demo-worker-user-1',
    senderName: 'Rajesh Kumar',
    messageType: 'text',
    body: 'Yes, I can come at 8:30 AM tomorrow with my tools.',
    isRead: false,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    userId: 'demo-worker-user-1',
    type: 'hiring_request',
    title: 'New Hiring Request',
    body: 'Anand Menon sent a request for Garden Compound Wall Repair (₹920/day).',
    actionUrl: '/worker/requests',
    isRead: false,
    createdAt: new Date(Date.now() - 5400000).toISOString(),
  },
  {
    id: 'notif-2',
    userId: 'demo-worker-user-1',
    type: 'matching_job',
    title: 'Matching Job Nearby',
    body: 'Compound Wall Brick Masonry (120 ft) posted in Pattambi Town (₹950/day).',
    actionUrl: '/jobs/job-1',
    isRead: false,
    createdAt: new Date(Date.now() - 10800000).toISOString(),
  },
  {
    id: 'notif-3',
    userId: 'demo-customer-user-1',
    type: 'booking_confirmed',
    title: 'Booking Confirmed',
    body: 'Rajesh Kumar confirmed booking WS-4821A9 in Pattambi Town.',
    actionUrl: '/customer/bookings',
    isRead: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const DEMO_VERIFICATION_REQUESTS: VerificationRequest[] = [
  {
    id: 'ver-1',
    userId: 'demo-worker-user-8',
    userName: 'Deepak Mandal',
    verificationType: 'skill',
    documentType: 'skill_certificate',
    status: 'pending',
    consentRecorded: true,
    submittedAt: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: 'ver-2',
    userId: 'demo-contractor-user-5',
    userName: 'Kozhikode Coastal Projects',
    verificationType: 'business',
    documentType: 'business_license',
    status: 'pending',
    consentRecorded: true,
    submittedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const DEMO_COMPLAINTS: Complaint[] = [
  {
    id: 'comp-1',
    reporterId: 'demo-worker-user-4',
    reporterName: 'Arun Krishnan',
    targetName: 'Sample Unverified Poster',
    category: 'payment_dispute',
    description: 'Overtime hours payment delay reported for review.',
    status: 'open',
    createdAt: new Date(Date.now() - 72000000).toISOString(),
  },
];

export const DEMO_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'audit-1',
    adminName: 'System Security Policy',
    action: 'VERIFICATION_REVIEW_READY',
    targetTable: 'workset_verification_requests',
    details: 'Audit trail initialized. Admin actions require backend role verification.',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
];
