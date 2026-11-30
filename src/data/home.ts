export type EventItem = {
  id: string
  title: string
  location: string
  time: string
  entry: string
  tags: string[]
  description: string
  featured?: boolean
  status: 'upcoming' | 'past'
  attendees?: number
}

export type CastingCall = {
  id: string
  role: string
  project: string
  demographics: string
  location: string
  date: string
  closes: string
  aboutRole: string
  aboutProject: string
  shootDates: string
}

export type Creator = {
  id: string
  name: string
  role: string
  avatarUrl?: string | null
}

export type ChatRoom = {
  id: string
  name: string
  people: number
}

export type Internship = {
  id: string
  title: string
  location: string
  closes: string
  category: 'writing' | 'production' | 'marketing' | 'other'
  compensation: string
  employmentType: string
  mapUrl?: string
  whatYouWillDo: string
  whatYouBring: string
  whoYouWorkWith: string
  duration: string
}

export type CommunityPost = {
  id: string
}

export const upcomingEvents: EventItem[] = [
  {
    id: 'e1',
    title: 'Coimbatore Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: ['Writers', 'Actors', 'Directors'],
    description:
      'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
    featured: true,
    status: 'upcoming',
  },
  {
    id: 'e2',
    title: 'Coimbatore Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: ['Writers', 'Actors', 'Directors'],
    description:
      'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
    status: 'upcoming',
  },
  {
    id: 'e3',
    title: 'Madurai Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: ['Writers', 'Actors', 'Directors'],
    description:
      'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
    status: 'upcoming',
  },
  {
    id: 'e4',
    title: 'Chennai Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: ['Writers', 'Actors', 'Directors'],
    description:
      'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
    status: 'upcoming',
  },
]

export const pastEvents: EventItem[] = [
  {
    id: 'p1',
    title: 'Trichy Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: ['Writers', 'Actors', 'Directors'],
    description:
      'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
    status: 'past',
    attendees: 25,
  },
  {
    id: 'p2',
    title: 'Coimbatore Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: ['Writers', 'Actors', 'Directors'],
    description:
      'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
    status: 'past',
    attendees: 29,
  },
  {
    id: 'p3',
    title: 'Madurai Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: ['Writers', 'Actors', 'Directors'],
    description:
      'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
    status: 'past',
    attendees: 38,
  },
  {
    id: 'p4',
    title: 'Chennai Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: ['Writers', 'Actors', 'Directors'],
    description:
      'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
    status: 'past',
    attendees: 50,
  },
]

/** Home preview list (upcoming only). */
export const events = upcomingEvents

export const eventTestimonial = {
  quote: 'Best place to find people who take short films seriously.',
  attribution: '— Divya, Director',
} as const

const kadhalKanavuDetails = {
  role: 'Lead Actress',
  project: 'Kadhal kanavu',
  demographics: 'F, 20-28',
  location: 'Coimbatore',
  date: 'Oct 21',
  closes: 'Closes Aug 16',
  aboutRole:
    'Character name, one paragraph description - who they are, what the role involves.',
  aboutProject: 'Description about project.',
  shootDates: 'TBD',
} as const

export const castingCalls: CastingCall[] = [
  { id: 'c1', ...kadhalKanavuDetails },
  { id: 'c2', ...kadhalKanavuDetails },
  { id: 'c3', ...kadhalKanavuDetails },
  { id: 'c4', ...kadhalKanavuDetails },
  { id: 'c5', ...kadhalKanavuDetails },
  { id: 'c6', ...kadhalKanavuDetails },
  { id: 'c7', ...kadhalKanavuDetails },
  { id: 'c8', ...kadhalKanavuDetails },
]

export function getCastingCallById(id: string) {
  return castingCalls.find((call) => call.id === id)
}

export const castingHowItWorks = [
  { id: 'step-1', label: 'Select An Audition', icon: 'user' as const },
  { id: 'step-2', label: 'Upload Your Details', icon: 'upload' as const },
  { id: 'step-3', label: 'You Hear Back', icon: 'phone' as const },
] as const

export const creators: Creator[] = [
  { id: 'cr1', name: 'Priyanka', role: 'Writer' },
  { id: 'cr2', name: 'Arjun', role: 'Actor' },
  { id: 'cr3', name: 'Divya', role: 'Director' },
  { id: 'cr4', name: 'Manoj', role: 'Writer' },
]

export const chatRooms: ChatRoom[] = [
  { id: 'r1', name: '#General', people: 4 },
  { id: 'r2', name: '#Find a cast', people: 1 },
  { id: 'r3', name: '#Find a writer', people: 2 },
  { id: 'r4', name: '#this-weeks-prompt-discussion', people: 0 },
]

export const communityStats = [
  { value: '500+', label: 'CREATORS' },
  { value: '12', label: 'CITIES' },
  { value: '40', label: 'SCRIPTS', note: 'submitted this month' },
] as const

export const weeklyPrompt = {
  text: 'The last bus home',
  responsesLabel: '14 people have posted answers in chat (#this-weeks-prompt-discussion)',
} as const

export const communityHeroTagline =
  "Wherever Tamil Nadu's writers and actors are, Kadhai Club is already there." as const

export const internships: Internship[] = [
  {
    id: 'i1',
    title: 'Writing intern',
    location: 'Chennai',
    closes: 'Closes Aug 16',
    category: 'writing',
    compensation: 'Paid',
    employmentType: 'Full time',
    mapUrl: 'https://maps.google.com/?q=Chennai',
    whatYouWillDo: 'Write linear scripts, short 2 minute scripts.',
    whatYouBring: 'Good command in Tamil and English.',
    whoYouWorkWith: 'Content team, digital marketing and social media team.',
    duration: '3 - 6 Months',
  },
  {
    id: 'i2',
    title: 'Marketing intern',
    location: 'Chennai',
    closes: 'Closes Aug 16',
    category: 'marketing',
    compensation: 'Paid',
    employmentType: 'Full time',
    mapUrl: 'https://maps.google.com/?q=Chennai',
    whatYouWillDo: 'Support campaigns, social posts, and creator outreach.',
    whatYouBring: 'Strong written communication and social media instincts.',
    whoYouWorkWith: 'Marketing and community team.',
    duration: '3 - 6 Months',
  },
  {
    id: 'i3',
    title: 'Production intern',
    location: 'Chennai',
    closes: 'Closes Aug 16',
    category: 'production',
    compensation: 'Paid',
    employmentType: 'Full time',
    mapUrl: 'https://maps.google.com/?q=Chennai',
    whatYouWillDo: 'Assist on-set logistics, scheduling, and shoot prep.',
    whatYouBring: 'Reliability, organization, and willingness to learn on set.',
    whoYouWorkWith: 'Production crew and directors.',
    duration: '3 - 6 Months',
  },
  {
    id: 'i4',
    title: 'Videographer intern',
    location: 'Chennai',
    closes: 'Closes Aug 16',
    category: 'production',
    compensation: 'Paid',
    employmentType: 'Full time',
    mapUrl: 'https://maps.google.com/?q=Chennai',
    whatYouWillDo: 'Shoot and assist with short-form video for Kadhai projects.',
    whatYouBring: 'Basic camera skills and an eye for framing.',
    whoYouWorkWith: 'Production and content team.',
    duration: '3 - 6 Months',
  },
  {
    id: 'i5',
    title: 'Production intern',
    location: 'Chennai',
    closes: 'Closes Aug 16',
    category: 'production',
    compensation: 'Paid',
    employmentType: 'Full time',
    mapUrl: 'https://maps.google.com/?q=Chennai',
    whatYouWillDo: 'Support call sheets, talent coordination, and shoot days.',
    whatYouBring: 'Calm under pressure and clear communication.',
    whoYouWorkWith: 'Paired with a working director on the team.',
    duration: '3 - 6 Months',
  },
  {
    id: 'i6',
    title: 'Videographer intern',
    location: 'Chennai',
    closes: 'Closes Aug 16',
    category: 'production',
    compensation: 'Paid',
    employmentType: 'Full time',
    mapUrl: 'https://maps.google.com/?q=Chennai',
    whatYouWillDo: 'Capture B-roll, interviews, and behind-the-scenes footage.',
    whatYouBring: 'Portfolio of personal or student video work.',
    whoYouWorkWith: 'Production and editing team.',
    duration: '3 - 6 Months',
  },
]

export function getInternshipById(id: string) {
  return internships.find((internship) => internship.id === id)
}

export const internshipRoleOptions = [
  ...new Set(internships.map((internship) => internship.title)),
]

export const internshipFilters = [
  { id: 'all', label: 'All' },
  { id: 'writing', label: 'Writing' },
  { id: 'production', label: 'Production' },
] as const

export const internshipExpectations = [
  { label: 'Duration', value: '3 To 6 Months' },
  { label: 'Location', value: 'Remote/Chennai' },
  { label: 'Mentorship', value: 'Paired With A Working Writer/Director On The Team' },
  { label: 'Compensation', value: 'Paid' },
] as const

export const communityPosts: CommunityPost[] = [
  { id: 'p1' },
  { id: 'p2' },
  { id: 'p3' },
  { id: 'p4' },
]

export const navLinks = [
  { label: 'Events', href: '/events', match: '/events' },
  { label: 'Learn', href: '/learn', match: '/learn' },
  { label: 'Community', href: '/community', match: '/community', icon: 'community' as const },
  { label: 'Profile', href: '/profile', match: '/profile', icon: 'profile' as const },
]

export const footerColumns = [
  {
    title: 'Company',
    links: [
      { label: 'Community', href: '/community' },
      { label: 'Contact us', href: '/submit-work' },
    ],
  },
  {
    title: 'Opportunities',
    links: [
      { label: 'Submit script', href: '/submit-work?tab=script' },
      { label: 'Submit project/film', href: '/submit-work?tab=project' },
      { label: 'Casting calls', href: '/submit-work?tab=casting' },
      { label: 'Internships', href: '/submit-work?tab=internship' },
    ],
  },
  {
    title: 'Communities',
    links: [
      { label: 'Creator profiles', href: '/profile' },
      { label: 'Chatroom', href: '/chatroom' },
      { label: 'Events', href: '/events' },
    ],
  },
]
