import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@kadhaiclub.com').toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin@123'
  const passwordHash = await bcrypt.hash(adminPassword, 10)

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,
      accountType: 'DEV_ADMIN',
      name: 'Kadhai Admin',
    },
    create: {
      email: adminEmail,
      passwordHash,
      name: 'Kadhai Admin',
      phone: '+91 0000000000',
      role: 'OTHER',
      location: 'Chennai',
      bio: 'Platform administrator',
      accountType: 'DEV_ADMIN',
    },
  })

  const secondAdminEmail = (process.env.ADMIN2_EMAIL ?? 'admin2@kadhaiclub.com').toLowerCase()
  const secondAdminPassword = process.env.ADMIN2_PASSWORD ?? 'Admin@456'
  const secondAdminPasswordHash = await bcrypt.hash(secondAdminPassword, 10)

  await prisma.user.upsert({
    where: { email: secondAdminEmail },
    update: {
      passwordHash: secondAdminPasswordHash,
      accountType: 'ADMIN',
      name: 'Kadhai Content Admin',
    },
    create: {
      email: secondAdminEmail,
      passwordHash: secondAdminPasswordHash,
      name: 'Kadhai Content Admin',
      phone: '+91 0000000001',
      role: 'OTHER',
      location: 'Chennai',
      bio: 'Kadhai Club content administrator',
      accountType: 'ADMIN',
    },
  })

  const rooms = [
    { name: '#General', description: 'General chat', sortOrder: 1, retentionDays: 30 },
    { name: '#Find a cast', description: 'Find actors & cast', sortOrder: 2, retentionDays: 30 },
    { name: '#Find a writer', description: 'Find writers', sortOrder: 3, retentionDays: 30 },
    {
      name: '#this-weeks-prompt-discussion',
      description: 'Weekly prompt discussion',
      sortOrder: 4,
      retentionDays: 14,
    },
  ]

  for (const room of rooms) {
    await prisma.chatRoom.upsert({
      where: { name: room.name },
      update: {
        description: room.description,
        sortOrder: room.sortOrder,
        retentionDays: room.retentionDays,
      },
      create: room,
    })
  }

  const castingCount = await prisma.castingCall.count()
  if (castingCount === 0) {
    await prisma.castingCall.create({
      data: {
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
      },
    })
  }

  const eventCount = await prisma.event.count()
  if (eventCount === 0) {
    await prisma.event.create({
      data: {
        title: 'Coimbatore Talent Hunt',
        location: 'Campus roadshow stop',
        time: '16:00 - 19:00',
        entry: 'Walk-in | Free',
        tags: JSON.stringify(['Writers', 'Actors', 'Directors']),
        description:
          'Open mic + portfolio reviews for aspiring writers and actors. Bring a sample of your work - required.',
        status: 'UPCOMING',
        featured: true,
      },
    })
    await prisma.event.create({
      data: {
        title: 'Trichy Talent Hunt',
        location: 'Campus roadshow stop',
        time: '16:00 - 19:00',
        entry: 'Walk-in | Free',
        tags: JSON.stringify(['Writers', 'Actors']),
        description: 'Past talent hunt event.',
        status: 'PAST',
        attendees: 25,
      },
    })
  }

  const internshipCount = await prisma.internship.count()
  if (internshipCount === 0) {
    await prisma.internship.create({
      data: {
        title: 'Writing intern',
        location: 'Chennai',
        closes: 'Closes Aug 16',
        category: 'WRITING',
        compensation: 'Paid',
        employmentType: 'Full time',
        mapUrl: 'https://maps.google.com/?q=Chennai',
        whatYouWillDo: 'Write linear scripts, short 2 minute scripts.',
        whatYouBring: 'Good command in Tamil and English.',
        whoYouWorkWith: 'Content team, digital marketing and social media team.',
        duration: '3 - 6 Months',
      },
    })
  }

  await prisma.siteSetting.upsert({
    where: { key: 'chat_guidelines' },
    update: {},
    create: {
      key: 'chat_guidelines',
      value: JSON.stringify([
        'Be respectful. No harassment, hate speech, or spam.',
        "Keep it real. Don't impersonate someone else or misrepresent your work.",
        'This is a community space, not a dating app. Keep it about the craft.',
        'Report anything that crosses a line - we review every report.',
        'Break these and you lose access to chat.',
      ]),
    },
  })

  await prisma.siteSetting.upsert({
    where: { key: 'weekly_prompt' },
    update: {},
    create: {
      key: 'weekly_prompt',
      value: JSON.stringify({
        text: 'The last bus home',
        responsesLabel:
          '14 people have posted answers in chat (#this-weeks-prompt-discussion)',
      }),
    },
  })

  await prisma.siteSetting.upsert({
    where: { key: 'community_stats' },
    update: {},
    create: {
      key: 'community_stats',
      value: JSON.stringify([
        { value: '500+', label: 'CREATORS' },
        { value: '12', label: 'CITIES' },
        { value: '40', label: 'SCRIPTS', note: 'submitted this month' },
      ]),
    },
  })

  await prisma.siteSeo.upsert({
    where: { id: 'site' },
    update: {},
    create: {
      id: 'site',
      siteName: 'Kadhai Club',
      defaultTitle: 'Kadhai Club — Tamil Nadu creators platform',
      defaultDescription:
        "Tamil Nadu's platform for writers, actors, and filmmakers — casting, events, internships, and community.",
      defaultKeywords: 'Kadhai Club, Tamil cinema, casting calls, short films, Coimbatore',
    },
  })

  const heroes = [
    {
      pageKey: 'home',
      title: 'KADHAI CLUB',
      subtitle: "Tamil Nadu's home for writers, actors, and filmmakers.",
    },
    {
      pageKey: 'casting-calls',
      title: 'Your face could be on screen next. Ready to be the next big thing??',
      subtitle: null,
      ctaLabel: 'See Open Roles ↓',
      ctaHref: '#open-roles',
    },
    {
      pageKey: 'events',
      title: "Wherever Tamil Nadu's writers and actors are, Kadhai Club is already there.",
      subtitle: null,
    },
    {
      pageKey: 'community',
      title: "Wherever Tamil Nadu's writers and actors are, Kadhai Club is already there.",
      subtitle: null,
    },
    {
      pageKey: 'learn',
      title: 'Coming Soon',
      subtitle: 'Workshops and craft lessons are on the way.',
    },
  ] as const

  for (const hero of heroes) {
    await prisma.heroBanner.upsert({
      where: { pageKey: hero.pageKey },
      update: {},
      create: { ...hero, isActive: true },
    })
  }

  // Remove hero keys that are not real public banner pages
  await prisma.heroBanner.deleteMany({
    where: {
      pageKey: { notIn: ['home', 'casting-calls', 'events', 'community', 'learn'] },
    },
  })

  const pageSeos = [
    {
      pageKey: 'home',
      metaTitle: 'Kadhai Club — Home',
      metaDescription: 'Join Tamil Nadu creators for casting, events, internships, and community.',
    },
    {
      pageKey: 'casting-calls',
      metaTitle: 'Casting Calls | Kadhai Club',
      metaDescription: 'Browse open casting roles across Tamil Nadu and apply online.',
    },
    {
      pageKey: 'events',
      metaTitle: 'Events | Kadhai Club',
      metaDescription: 'Talent hunts, campus roadshows, and creator events near you.',
    },
    {
      pageKey: 'community',
      metaTitle: 'Community | Kadhai Club',
      metaDescription: 'Chat rooms, weekly prompts, and creators across Tamil Nadu.',
    },
    {
      pageKey: 'learn',
      metaTitle: 'Learn | Kadhai Club',
      metaDescription: 'Craft lessons and workshops — coming soon.',
    },
    {
      pageKey: 'internships',
      metaTitle: 'Internships | Kadhai Club',
      metaDescription: 'Film and writing internships with Kadhai Club partners.',
    },
    {
      pageKey: 'submit-work',
      metaTitle: 'Submit Work | Kadhai Club',
      metaDescription: 'Submit scripts and projects to Kadhai Club.',
    },
  ] as const

  for (const seo of pageSeos) {
    await prisma.pageSeo.upsert({
      where: { pageKey: seo.pageKey },
      update: {},
      create: seo,
    })
  }

  const contentBlocks = [
    {
      pageKey: 'home',
      blockKey: 'tagline',
      title: 'Stories start here',
      body: 'Casting, events, internships, and a community built for Tamil cinema talent.',
    },
    {
      pageKey: 'learn',
      blockKey: 'coming_soon',
      title: 'Coming Soon',
      body: 'Workshops and craft lessons are on the way.',
    },
  ] as const

  for (const block of contentBlocks) {
    await prisma.pageContent.upsert({
      where: {
        pageKey_blockKey: { pageKey: block.pageKey, blockKey: block.blockKey },
      },
      update: {},
      create: block,
    })
  }

  const creatorCount = await prisma.featuredCreator.count()
  if (creatorCount === 0) {
    const members = await prisma.user.findMany({
      where: { accountType: 'USER', isBanned: false },
      orderBy: { createdAt: 'asc' },
      take: 4,
      select: { id: true },
    })
    for (const [i, member] of members.entries()) {
      await prisma.featuredCreator.create({
        data: { userId: member.id, sortOrder: i, isActive: true },
      })
    }
  }

  console.log('Seed complete')
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`)
  console.log(`Second admin login: ${secondAdminEmail} / ${secondAdminPassword}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
