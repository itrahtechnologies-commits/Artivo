export type Lang = 'sw' | 'en';

export const TRANSLATIONS = {
  sw: {
    brandSubtitle: 'Digital Marketplace for the Elite',
    email: 'contact@artivo.com',
    nav: {
      about: 'Kuhusu',
      aboutIntro: 'Utangulizi wa Mradi',
      aboutObjectives: 'Malengo Matano',
      aboutFilm: 'Muhtasari wa Mfumo',
      features: 'Vipengele',
      marketplace: 'Soko la Sanaa',
      users: 'Watumiaji',
      security: 'Mpango & Usalama',
      contacts: 'Mawasiliano',
    },
    hero: {
      titleLine1: 'ARTIVO &',
      titleLine2: 'Soko la Sanaa',
      description:
        'ARTIVO ni mfumo wa kidijitali unaolenga kuunganisha wasanii na wateja wanaotafuta kazi za sanaa halisi na za kidijitali moja kwa moja duniani kote.',
      cta: 'Jifunze zaidi',
      backAlt: 'Vifaa vya uchoraji, rangi na brashi kwenye meza ya msanii wa ARTIVO',
      frontAlt: 'Wasanii wakiandaa kazi za sanaa kwa ajili ya soko la kidijitali la ARTIVO',
    },
    about: {
      heading: 'Kuhusu ARTIVO',
      lead: 'Wasanii na wanunuzi sasa wanaunganishwa moja kwa moja bila madalali wala ushuru mkubwa!',
      body: 'Wasanii wengi barani Afrika hukosa jukwaa rasmi la kuuza kazi zao kwa urahisi. ARTIVO hutatua hili kwa mfumo wa bei kwa sarafu za mahali husika (TZS, KES na USD), chati ya moja kwa moja kati ya msanii na mteja, na ufuatiliaji rahisi wa oda kuanzia mwanzo hadi mwisho.',
      imgAlt: 'Msanii akiandaa kazi ya sanaa kwa ajili ya jukwaa la ARTIVO',
      playLabel: 'Tazama muhtasari wa mfumo wa ARTIVO',
      seeMore: 'Tazama zaidi',
    },
    footer: {
      tagline: 'Jukwaa la kidijitali linalowaunganisha wasanii na wanunuzi moja kwa moja Afrika Mashariki na duniani kote.',
      linksTitle: 'Viungo Muhimu',
      contactTitle: 'Mawasiliano',
      currencies: 'Sarafu: TZS · KES · USD',
      copyright: '© 2026 ARTIVO. Haki zote zimehifadhiwa.',
    },
    cards: {
      prevLabel: 'Kipengele kilichopita',
      nextLabel: 'Kipengele kinachofuata',
      tzs: {
        name: 'Sarafu · TZS / KES / USD',
        role: 'Mfumo wa Bei kwa Sarafu Mbalimbali',
        city: 'Soko la Afrika Mashariki',
        summary:
          'ARTIVO hubadilisha bei ya msingi ya dola (USD) kwenda Shilingi ya Tanzania (TZS) au Shilingi ya Kenya (KES) kulingana na eneo la mtumiaji.',
      },
      oda: {
        name: 'Oda & Ufuatiliaji',
        role: 'Uwekaji wa Oda na Mawasiliano',
        city: 'Mwanzo hadi Mwisho',
        summary:
          'Weka oda moja kwa moja kutoka kwenye ukurasa wa kazi, fuatilia hali ya oda yako kwa wakati halisi kwa namba maalum, na wasiliana moja kwa moja na msanii.',
      },
    },
    modals: {
      close: 'Funga dirisha',
      videoTitle: 'Ndani ya Mfumo wa ARTIVO',
      videoChapters: [
        {
          title: '01. Soko la Sanaa',
          caption: 'Kazi za hivi karibuni, utafutaji wa kina na vichujio vya bei.',
        },
        {
          title: '02. Oda & Chati',
          caption: 'Mazungumzo ya moja kwa moja kati ya msanii na mteja na ufuatiliaji wa oda.',
        },
        {
          title: '03. Sarafu (TZS / KES / USD)',
          caption: 'Mfumo wa bei unaozingatia sarafu ya eneo la mtumiaji.',
        },
      ],
      marketplaceTitle: 'Soko la Sanaa (ARTIVO)',
      artworks: [
        {
          id: 'serengeti-dawn',
          title: 'Alfajiri ya Serengeti (Oil on Canvas)',
          artist: 'Amina Hassan · Dar es Salaam · Halisi',
          usdPrice: 180,
          description:
            'Mchoro halisi wa rangi za mafuta unaoonyesha mandhari ya asubuhi Afrika Mashariki, tayari kuagizwa moja kwa moja kutoka kwa msanii.',
        },
        {
          id: 'swahili-digital',
          title: 'Urithi wa Pwani (Digital Illustration)',
          artist: 'Brian Ochieng · Nairobi · Kidijitali',
          usdPrice: 95,
          description:
            'Kazi ya sanaa ya kidijitali ya ubora wa juu inayoweza kuchapishwa au kutumika kwenye miradi ya ubunifu na mapambo ya kisasa.',
        },
        {
          id: 'kilimanjaro-gold',
          title: 'Mwangaza wa Kilimanjaro (Mixed Media)',
          artist: 'Neema Mushi · Arusha · Halisi',
          usdPrice: 240,
          description:
            'Sanaa ya kipekee inayochanganya wino wa dhahabu na akriliki, ikiwa na namba maalum ya ufuatiliaji wa oda.',
        },
      ],
      orderHeading: 'Weka oda ya kazi iliyochaguliwa',
      orderNamePlaceholder: 'Jina la mteja',
      orderEmailPlaceholder: 'Barua pepe',
      orderSubmit: 'Weka Oda Sasa',
      orderSuccessTitle: 'Oda yako imepokelewa (#ART-2026-084)',
      orderSuccessDesc: 'Asante {name}. Tumetuma namba ya ufuatiliaji kwenda {email}.',
      errName: 'Tafadhali weka jina lako kamili.',
      errEmail: 'Tafadhali weka barua pepe sahihi.',
      errMsg: 'Tafadhali andika ujumbe wako.',
      usersTitle: 'Watumiaji Lengwa wa ARTIVO',
      usersList: [
        {
          name: 'Msimamizi (Admin)',
          role: 'Usimamizi Mkuu',
          summary:
            'Kusimamia watumiaji wote, kuidhinisha kazi za sanaa kabla hazijaingia sokoni, kufuatilia oda zote, na kudhibiti mfumo mzima.',
        },
        {
          name: 'Msanii (Artist)',
          role: 'Muuzaji wa Kazi za Sanaa',
          summary:
            'Kujisajili, kupakia kazi za sanaa (picha na video), kusimamia wasifu wake, kuona oda mpya, na kuzungumza moja kwa moja na wateja.',
        },
        {
          name: 'Mteja (Customer)',
          role: 'Mnunuzi wa Sanaa',
          summary:
            'Kutafuta kazi za sanaa kwa search na filter, kuweka oda kwa sarafu ya mahali husika, kufuatilia hali ya oda, na kuwasiliana na msanii.',
        },
      ],
      roadmapTitle: 'Mpango wa Utekelezaji & Usalama',
      phases: [
        { phase: 'Awamu ya 1 · Wiki 1–2', title: 'Uchambuzi wa mahitaji, muundo wa hifadhidata, na UI/UX design' },
        { phase: 'Awamu ya 2 · Wiki 3–4', title: 'Uundaji wa mfumo wa usajili, kuingia mfumoni, na akaunti za msingi' },
        { phase: 'Awamu ya 3 · Wiki 5–6', title: 'Uundaji wa mfumo wa kupakia kazi, utafutaji, na usimamizi wa oda' },
        { phase: 'Awamu ya 4 · Wiki 7', title: 'Uundaji wa chati ya moja kwa moja, ufuatiliaji wa oda, na sera za mfumo' },
        { phase: 'Awamu ya 5 · Wiki 8–9', title: 'Majaribio (testing), uimarishaji wa usalama, na uzinduzi rasmi' },
      ],
      securityHeading: 'Mapendekezo ya Usalama',
      securityItems: [
        'Matumizi ya Prepared Statements kuzuia mashambulizi ya SQL Injection.',
        'Output Escaping kulinda taarifa zote zinazoonyeshwa dhidi ya XSS.',
        'Uthibitishaji wa faili (File Upload Validation) kwa aina na ukubwa sahihi.',
        'Uhifadhi salama wa nywila kwa njia ya hashing (password_hash).',
        'Matumizi ya HTTPS katika mazingira ya uzalishaji kulinda taarifa za watumiaji.',
      ],
      objectivesTitle: 'Malengo Matano ya ARTIVO',
      objectives: [
        { title: '1. Kuunda soko la kidijitali', detail: 'Kuwezesha wasanii kupakia na kuonyesha kazi zao kwa urahisi.' },
        { title: '2. Kurahisisha ununuzi', detail: 'Kutoa mfumo wa search, filter (category, bei) na uwekaji wa oda.' },
        { title: '3. Kuboresha mawasiliano', detail: 'Kutoa chati ya moja kwa moja kati ya msanii na mteja.' },
        { title: '4. Ufuatiliaji wa oda', detail: 'Kuwezesha wateja kufuatilia hali ya bidhaa zao kwa wakati halisi.' },
        { title: '5. Usimamizi thabiti', detail: 'Kutoa usimamizi bora kwa admin, msanii, na mteja pamoja na sera za mfumo.' },
      ],
      contactsTitle: 'Wasiliana na ARTIVO',
      contactRegionLabel: 'Eneo la Soko',
      contactRegionVal: 'Tanzania, Kenya & Kimataifa',
      contactEmailLabel: 'Barua Pepe',
      contactVersionLabel: 'Toleo & Tarehe',
      contactVersionVal: 'Toleo 1.0 · Agosti 2026',
      contactSuccessTitle: 'Asante, {name}',
      contactSuccessDesc: 'Timu ya ARTIVO itawasiliana nawe kupitia {email} hivi karibuni.',
      contactNamePlaceholder: 'Jina lako',
      contactEmailPlaceholder: 'Barua pepe yako',
      contactMsgPlaceholder: 'Tuambie kama wewe ni msanii, mnunuzi, au mdau wa jukwaa la ARTIVO...',
      contactSubmit: 'Tuma Ujumbe',
      moduleKicker: 'Kipengele cha ARTIVO',
      socialCopy: {
        instagramTitle: 'Instagram · @artivo.official',
        instagramDesc: 'Picha za kazi za sanaa za hivi karibuni kutoka kwa wasanii wa Afrika Mashariki na duniani kote.',
        pinterestTitle: 'Pinterest · ARTIVO Galari',
        pinterestDesc: 'Mikusanyiko ya kazi za sanaa halisi na za kidijitali zinazopatikana moja kwa moja kwenye jukwaa la ARTIVO.',
        youtubeTitle: 'YouTube · ARTIVO Elite Talents',
        youtubeDesc: 'Video fupi za wasanii wakielezea mchakato wa kuandaa kazi za sanaa na jinsi ya kutumia soko la ARTIVO.',
        watchBtn: 'Tazama Muhtasari',
        marketBtn: 'Fungua Soko la Sanaa',
      },
    },
  },
  en: {
    brandSubtitle: 'Digital Marketplace for the Elite',
    email: 'contact@artivo.com',
    nav: {
      about: 'About',
      aboutIntro: 'Project Overview',
      aboutObjectives: 'Five Objectives',
      aboutFilm: 'Platform Preview',
      features: 'Features',
      marketplace: 'Marketplace',
      users: 'Target Users',
      security: 'Plan & Security',
      contacts: 'Contacts',
    },
    hero: {
      titleLine1: 'ARTIVO &',
      titleLine2: 'Art Marketplace',
      description:
        'ARTIVO is a digital platform designed to connect artists directly with buyers seeking authentic physical and digital artworks across East Africa and worldwide.',
      cta: 'Learn more',
      backAlt: 'Artist brushes, pigment jars, and studio supplies on an ARTIVO creator desk',
      frontAlt: 'Artists preparing original works for the ARTIVO digital marketplace',
    },
    about: {
      heading: 'About ARTIVO',
      lead: 'Artists and art collectors can now connect directly without middlemen or heavy commission fees!',
      body: 'Many artists across Africa lack an official platform to showcase and sell their work effortlessly. ARTIVO solves this with localized multi-currency pricing (TZS, KES, and USD), direct artist-to-customer chat, and transparent end-to-end order tracking.',
      imgAlt: 'Creator working on artwork in the studio for ARTIVO',
      playLabel: 'Watch ARTIVO platform overview',
      seeMore: 'See more',
    },
    footer: {
      tagline: 'A digital art marketplace connecting creators and collectors directly across East Africa and worldwide.',
      linksTitle: 'Quick Links',
      contactTitle: 'Contact',
      currencies: 'Currencies: TZS · KES · USD',
      copyright: '© 2026 ARTIVO. All rights reserved.',
    },
    cards: {
      prevLabel: 'Previous feature',
      nextLabel: 'Next feature',
      tzs: {
        name: 'TZS · KES · USD',
        role: 'Localized Multi-Currency Pricing',
        city: 'East Africa & Global',
        summary:
          'ARTIVO automatically converts base USD artwork prices into Tanzanian Shillings (TZS) or Kenyan Shillings (KES) tailored to each buyer’s region.',
      },
      oda: {
        name: 'Orders & Tracking',
        role: 'Direct Ordering & Live Chat',
        city: 'End-to-End Flow',
        summary:
          'Place orders directly from any artwork listing, track real-time fulfillment status with a unique order ID, and message the artist directly.',
      },
    },
    modals: {
      close: 'Close modal',
      videoTitle: 'Inside the ARTIVO Platform',
      videoChapters: [
        {
          title: '01. Art Marketplace',
          caption: 'Latest Creations feed, keyword search by title or artist, and category/price filters.',
        },
        {
          title: '02. Orders & Chat',
          caption: 'Real-time artist-to-buyer messaging paired with transparent order tracking.',
        },
        {
          title: '03. Currency (TZS / KES / USD)',
          caption: 'Automatic localized pricing supporting Tanzania, Kenya, and global buyers.',
        },
      ],
      marketplaceTitle: 'ARTIVO Marketplace',
      artworks: [
        {
          id: 'serengeti-dawn',
          title: 'Serengeti Dawn (Oil on Canvas)',
          artist: 'Amina Hassan · Dar es Salaam · Physical',
          usdPrice: 180,
          description:
            'Original oil painting capturing East African morning light, available for direct commission and insured delivery.',
        },
        {
          id: 'swahili-digital',
          title: 'Coastal Heritage (Digital Illustration)',
          artist: 'Brian Ochieng · Nairobi · Digital',
          usdPrice: 95,
          description:
            'High-resolution digital artwork ready for fine art prints, editorial covers, and modern interior spaces.',
        },
        {
          id: 'kilimanjaro-gold',
          title: 'Kilimanjaro Light (Mixed Media)',
          artist: 'Neema Mushi · Arusha · Physical',
          usdPrice: 240,
          description:
            'Distinctive mixed-media piece combining gold ink and acrylic, complete with live order tracking.',
        },
      ],
      orderHeading: 'Place an order for the selected artwork',
      orderNamePlaceholder: 'Customer name',
      orderEmailPlaceholder: 'Email address',
      orderSubmit: 'Place Order',
      orderSuccessTitle: 'Order received (#ART-2026-084)',
      orderSuccessDesc: 'Thank you, {name}. We sent your order tracking code to {email}.',
      errName: 'Please enter your full name.',
      errEmail: 'Please enter a valid email address.',
      errMsg: 'Please enter a message.',
      usersTitle: 'ARTIVO Target Users',
      usersList: [
        {
          name: 'Administrator (Admin)',
          role: 'Platform Governance',
          summary:
            'Manages all user accounts, approves new artwork listings, oversees all marketplace orders, and maintains platform quality.',
        },
        {
          name: 'Artist',
          role: 'Creator & Seller',
          summary:
            'Registers an account, uploads photo and video previews of artworks, manages their portfolio profile, fulfills orders, and chats with buyers.',
        },
        {
          name: 'Customer',
          role: 'Art Collector & Buyer',
          summary:
            'Browses artworks with search and price filters, places orders in TZS, KES, or USD, tracks delivery progress, and communicates directly with artists.',
        },
      ],
      roadmapTitle: 'Implementation Plan & Security',
      phases: [
        { phase: 'Phase 1 · Weeks 1–2', title: 'Requirements analysis, database schema design, and UI/UX architecture' },
        { phase: 'Phase 2 · Weeks 3–4', title: 'User registration, authentication sessions, and core account views' },
        { phase: 'Phase 3 · Weeks 5–6', title: 'Artwork uploads, search/filtering, and order management workflows' },
        { phase: 'Phase 4 · Week 7', title: 'Direct messaging chat, real-time order tracking, and platform policies' },
        { phase: 'Phase 5 · Weeks 8–9', title: 'End-to-end testing, security hardening, and public launch' },
      ],
      securityHeading: 'Security Standards',
      securityItems: [
        'Prepared Statements to prevent SQL Injection across all database queries.',
        'Output Escaping on all dynamic titles and descriptions to stop XSS attacks.',
        'Strict file upload validation for allowed formats and maximum file sizes.',
        'Secure password hashing rather than plain-text credential storage.',
        'HTTPS encryption in production to protect user sessions and order data.',
      ],
      objectivesTitle: 'Five Core Objectives of ARTIVO',
      objectives: [
        { title: '1. Build a Digital Marketplace', detail: 'Enable artists to upload and showcase original works effortlessly.' },
        { title: '2. Simplify Purchasing', detail: 'Provide fast search, category/price filters, and streamlined ordering.' },
        { title: '3. Improve Communication', detail: 'Offer direct real-time chat between artists and buyers.' },
        { title: '4. Order Tracking', detail: 'Let customers track fulfillment status step by step.' },
        { title: '5. Strong Governance', detail: 'Deliver dedicated workflows for admins, artists, and customers.' },
      ],
      contactsTitle: 'Contact ARTIVO',
      contactRegionLabel: 'Market Reach',
      contactRegionVal: 'Tanzania, Kenya & Global',
      contactEmailLabel: 'Email',
      contactVersionLabel: 'Release',
      contactVersionVal: 'Version 1.0 · August 2026',
      contactSuccessTitle: 'Thank you, {name}',
      contactSuccessDesc: 'Our ARTIVO team will respond to {email} shortly.',
      contactNamePlaceholder: 'Your name',
      contactEmailPlaceholder: 'Your email',
      contactMsgPlaceholder: 'Let us know if you are an artist, collector, or project partner...',
      contactSubmit: 'Send Message',
      moduleKicker: 'ARTIVO Feature',
      socialCopy: {
        instagramTitle: 'Instagram · @artivo.official',
        instagramDesc: 'Daily highlights of newly uploaded paintings, digital illustrations, and East African studio stories.',
        pinterestTitle: 'Pinterest · ARTIVO Curated',
        pinterestDesc: 'Curated collections of physical and digital artworks available directly on the ARTIVO marketplace.',
        youtubeTitle: 'YouTube · ARTIVO Elite Talents',
        youtubeDesc: 'Short artist spotlights showing studio techniques and how to sell or collect work on ARTIVO.',
        watchBtn: 'Watch Preview',
        marketBtn: 'Open Marketplace',
      },
    },
  },
} as const;
