/**
 * Configuration for Module 1: Guided Project Discovery.
 * Drives adaptive category-specific questions, "I'm not sure" help,
 * and vague-word clarifications.
 */

export const PROJECT_TYPES = [
  {
    id: 'ecommerce',
    label: 'Online Store / E-Commerce',
    description: 'Sell physical or digital products online.',
    example: 'e.g., Clothing brand shop, bakery store, handmade crafts',
  },
  {
    id: 'portfolio',
    label: 'Portfolio / Personal Website',
    description: 'Showcase your work, projects, or services.',
    example: 'e.g., Designer portfolio, photographer site, freelancer profile',
  },
  {
    id: 'booking',
    label: 'Booking / Appointment Platform',
    description: 'Let customers reserve times, classes, or services.',
    example: 'e.g., Salon bookings, clinic appointments, tutoring sessions',
  },
  {
    id: 'business',
    label: 'Business / Informational Website',
    description: 'Share information about your company and get enquiries.',
    example: 'e.g., Local clinic, consulting firm, restaurant website',
  },
  {
    id: 'dashboard',
    label: 'Internal Dashboard / Management Tool',
    description: 'Help a team track data, tasks, or operations.',
    example: 'e.g., Sales tracker, inventory tool, staff portal',
  },
  {
    id: 'app',
    label: 'Mobile or Web App',
    description: 'An interactive tool or service for everyday users.',
    example: 'e.g., Habit tracker, student study companion, community app',
  },
  {
    id: 'other',
    label: 'Something Else / Not Sure Yet',
    description: 'Tell us in your own words — no labels needed.',
    example: 'e.g., A custom idea you want to explore step by step',
  },
];

export const CORE_HELP = {
  purpose: {
    explanation:
      'Think of one simple sentence describing what you want people to do when they visit your website or app.',
    examples: [
      'Let customers browse and buy my handmade candles online.',
      'Show my photography work so new clients can contact me.',
      'Allow clients to book haircuts without calling on the phone.',
    ],
  },
  audience: {
    explanation:
      'Who is this mainly built for? Knowing your visitors helps shape the design and features.',
    examples: [
      'Young adults shopping on their phones',
      'Small business owners looking to hire a designer',
      'Local residents booking weekend appointments',
    ],
  },
  problemToSolve: {
    explanation:
      'What frustration or manual work are you hoping this project fixes?',
    examples: [
      'Customers currently message me on Instagram to order and it takes too long.',
      'People cannot easily see my past work or contact details in one place.',
      'Double bookings happen because we track appointments in a notebook.',
    ],
  },
  deadline: {
    explanation:
      'You do not need an exact date — even a rough timeframe helps a developer plan realistically.',
    examples: [
      'Within 4–6 weeks for a product launch',
      'Within 2–3 months, no rush',
      'Flexible — I want to discuss realistic timelines first',
    ],
  },
};

/**
 * Adaptive category-specific questions shown in Step 3 based on the selected projectType.
 */
export const CATEGORY_QUESTIONS = {
  ecommerce: [
    {
      key: 'products',
      label: 'What kind of products will you sell, and roughly how many?',
      placeholder: 'e.g., Around 30–50 women’s clothing items with sizes S to XL',
      helpText:
        'Knowing whether you sell 10 items or 500 items helps decide how product browsing and search should be organised.',
      examples: ['20–30 handmade items', '100+ clothing items with sizes and colours', 'Digital downloads (ebooks/templates)'],
    },
    {
      key: 'payments',
      label: 'How would you like customers to pay?',
      placeholder: 'e.g., Credit/debit cards, UPI, or Cash on Delivery',
      helpText:
        'Online payments require connecting a secure payment service. Telling us early saves surprises later.',
      examples: ['Cards & UPI online', 'Cash on Delivery only', 'PayPal / Stripe'],
    },
    {
      key: 'delivery',
      label: 'How will orders reach your customers?',
      placeholder: 'e.g., Local courier shipping within the country',
      helpText:
        'Shipping rules affect the checkout screen (address fields, delivery fee calculation, pickup options).',
      examples: ['Nationwide courier delivery', 'Local delivery or store pickup', 'Instant digital download'],
    },
    {
      key: 'productManagement',
      label: 'Who will add or update products and prices later?',
      placeholder: 'e.g., I want to easily add new products myself',
      helpText:
        'If you want to update products yourself, the developer should include a simple management screen for you.',
      examples: ['I want an easy dashboard to update products myself', 'The developer can update them occasionally'],
    },
  ],
  portfolio: [
    {
      key: 'workSamples',
      label: 'What kind of work do you want to showcase?',
      placeholder: 'e.g., Branding projects, logos, social media designs, and short project stories',
      helpText:
        'Different types of work look best with different layouts (photo grids, case studies, video previews).',
      examples: ['Image gallery of graphic designs', 'Detailed case studies with before/after images', 'Links to live websites or videos'],
    },
    {
      key: 'sections',
      label: 'Which pages or sections do you imagine having?',
      placeholder: 'e.g., Home, Portfolio Gallery, About Me, and Contact',
      helpText:
        'Listing your main pages keeps the site clean and focused.',
      examples: ['Home, Work, About, Contact', 'Single scrollable page with work + contact form', 'Work gallery, Services, Testimonials, Contact'],
    },
    {
      key: 'contactMethod',
      label: 'How should potential clients reach you?',
      placeholder: 'e.g., A simple contact form plus my email and Instagram link',
      helpText:
        'This makes sure visitors always have an easy way to hire or message you.',
      examples: ['Built-in contact form', 'Direct email & WhatsApp button', 'Link to book an intro call'],
    },
    {
      key: 'selfUpdates',
      label: 'Do you want to add new projects to your portfolio yourself?',
      placeholder: 'e.g., Yes, I would like to upload new projects every month',
      helpText:
        'If you plan to update your portfolio regularly, a simple content editor makes that effortless.',
      examples: ['Yes, I want to add new projects myself', 'No, it will stay mostly the same once built'],
    },
  ],
  booking: [
    {
      key: 'services',
      label: 'What services or slots can people book?',
      placeholder: 'e.g., Haircuts (30 mins), Hair colouring (90 mins), Styling',
      helpText:
        'Different services often take different amounts of time and have different prices.',
      examples: ['List of salon services with durations', '1-on-1 45-minute consultations', 'Group classes with limited seats'],
    },
    {
      key: 'availability',
      label: 'How should available times work?',
      placeholder: 'e.g., Tuesday–Sunday 10am–7pm, per staff member',
      helpText:
        'Clear availability rules stop double bookings and show customers only open times.',
      examples: ['Fixed business hours with 30-min slots', 'Different schedules for each staff member', 'Manual approval for each request'],
    },
    {
      key: 'cancellations',
      label: 'Should customers be able to reschedule or cancel bookings?',
      placeholder: 'e.g., Yes, up to 24 hours before their appointment',
      helpText:
        'Self-service cancellations reduce phone calls while protecting you from last-minute no-shows.',
      examples: ['Free cancel/reschedule up to 24h before', 'Customers contact us to cancel', 'No cancellations after booking'],
    },
    {
      key: 'notificationsAndPayments',
      label: 'Do you need booking reminders or upfront payments?',
      placeholder: 'e.g., Email or WhatsApp reminders; customers pay at the salon',
      helpText:
        'Reminders cut down missed appointments, and upfront deposits reduce no-shows.',
      examples: ['Email confirmation & reminder, pay in person', 'Online payment required to confirm booking', 'SMS / WhatsApp reminders'],
    },
  ],
  business: [
    {
      key: 'pages',
      label: 'What main information should visitors find on your website?',
      placeholder: 'e.g., Services we offer, pricing overview, location, and contact form',
      helpText:
        'Knowing the key pages helps structure the site so visitors find answers quickly.',
      examples: ['Home, Services, About Us, Contact', 'Menu, Location/Hours, Reservations link', 'Company overview, Team, Case studies, Enquiry form'],
    },
    {
      key: 'goalAction',
      label: 'What is the #1 action you want a visitor to take?',
      placeholder: 'e.g., Fill out a quote request form or call our office',
      helpText:
        'Every great business website guides visitors toward one clear next step.',
      examples: ['Submit a contact / enquiry form', 'Call or WhatsApp our team', 'Download a brochure or request a quote'],
    },
    {
      key: 'contentReady',
      label: 'Do you already have text, photos, and a logo ready?',
      placeholder: 'e.g., We have a logo, still writing page text',
      helpText:
        'Knowing who prepares the text and images prevents delays during the build.',
      examples: ['Yes, everything is ready', 'We have a logo, need help organising text', 'Still preparing photos and content'],
    },
  ],
  dashboard: [
    {
      key: 'dataTracked',
      label: 'What information or numbers should the dashboard display?',
      placeholder: 'e.g., Daily orders, stock levels, and monthly revenue summary',
      helpText:
        'Listing the key metrics ensures the developer designs the right screens and data views.',
      examples: ['Sales and order summaries', 'Employee tasks and project status', 'Customer records and support tickets'],
    },
    {
      key: 'userRoles',
      label: 'Who will log in, and do different people need different access?',
      placeholder: 'e.g., Managers see everything; staff can only update their own tasks',
      helpText:
        'Permissions protect sensitive numbers so each team member sees only what they need.',
      examples: ['Everyone on the team sees the same view', 'Admin + regular staff roles', 'Multiple departments with separate views'],
    },
    {
      key: 'existingTools',
      label: 'Does this need to connect to any existing spreadsheets or tools?',
      placeholder: 'e.g., Import from Excel/CSV or connect to our current store',
      helpText:
        'Connecting to existing tools avoids manual copy-pasting.',
      examples: ['Standalone tool (no connections needed)', 'Upload/export CSV or Excel files', 'Connect to an existing website or database'],
    },
  ],
  app: [
    {
      key: 'platform',
      label: 'Where should people use this app?',
      placeholder: 'e.g., In a mobile browser, iOS app, Android app, or desktop web',
      helpText:
        'Building a web app that works on phones is faster and less expensive than separate iPhone and Android apps.',
      examples: ['Web app (works on phone & laptop browsers)', 'Android & iOS mobile app', 'Desktop web application'],
    },
    {
      key: 'coreAction',
      label: 'What is the main thing a user does inside the app every day?',
      placeholder: 'e.g., Add daily study goals and check them off',
      helpText:
        'Focusing on the core action keeps your first version clear and easy to use.',
      examples: ['Create and track personal tasks', 'Browse and save helpful resources', 'Connect or share updates with a group'],
    },
    {
      key: 'accounts',
      label: 'Do users need personal accounts to save their progress?',
      placeholder: 'e.g., Yes, so they can log in from any device',
      helpText:
        'User accounts add sign-up/login screens and data storage, which affects project scope.',
      examples: ['Yes, email/Google sign-in', 'No accounts needed — open access', 'Not sure yet'],
    },
  ],
  other: [
    {
      key: 'coreAction',
      label: 'What are the 2–3 main things a visitor should be able to do?',
      placeholder: 'e.g., Read guides, ask questions, and sign up for updates',
      helpText:
        'Even rough bullet points help clarify what the project needs to do.',
      examples: ['Browse information and contact us', 'Submit a form or request', 'Create an account and track progress'],
    },
    {
      key: 'platform',
      label: 'Should this be a website, a mobile app, or are you open to advice?',
      placeholder: 'e.g., A website that works well on phones',
      helpText:
        'If you are unsure, a mobile-friendly website is often the easiest place to start.',
      examples: ['Mobile-friendly website', 'Mobile app', 'Open to developer recommendation'],
    },
  ],
};

/**
 * Design / style descriptors — includes vague words that automatically
 * trigger plain-English clarification prompts!
 */
export const STYLE_OPTIONS = [
  { label: 'Modern', isVague: true },
  { label: 'Simple', isVague: true },
  { label: 'Attractive', isVague: true },
  { label: 'Professional', isVague: true },
  { label: 'User-friendly', isVague: true },
  { label: 'Warm & welcoming', isVague: false },
  { label: 'Playful & colourful', isVague: false },
  { label: 'Bold & editorial', isVague: false },
];

export const VAGUE_WORD_CLARIFIERS = {
  Modern: {
    question: 'What does "Modern" mean to you?',
    helper: 'People picture very different things when they say "modern". Pick what feels closest:',
    choices: [
      'Minimal and clean with lots of white space',
      'Colourful, vibrant, and energetic',
      'Sleek and corporate with structured layouts',
      'Creative, bold, and visually expressive',
    ],
  },
  Simple: {
    question: 'What does "Simple" mean to you?',
    helper: 'Does "simple" refer to the visual look, the number of features, or both?',
    choices: [
      'Clean visual design with no clutter',
      'Only a few essential features so it is easy to finish quickly',
      'Easy for first-time visitors to use without instructions',
      'Both a calm visual layout and focused features',
    ],
  },
  Attractive: {
    question: 'What makes a design look "Attractive" to you?',
    helper: 'Sharing what catches your eye helps a designer match your taste.',
    choices: [
      'High-quality photos and big visuals',
      'Soft colours, neat cards, and clean typography',
      'Eye-catching brand colours and standout graphics',
      'Elegant and premium-feeling styling',
    ],
  },
  Professional: {
    question: 'What does "Professional" mean for your audience?',
    helper: 'Different industries feel professional in different ways:',
    choices: [
      'Trustworthy and corporate (calm blues/neutrals, clear structure)',
      'Polished creative studio look (clean showcase, refined typography)',
      'Friendly expert look (approachable wording, real testimonials)',
      'Clean modern SaaS feel (well-organised, crisp buttons)',
    ],
  },
  'User-friendly': {
    question: 'What matters most for making it "User-friendly"?',
    helper: 'Pick what will help your visitors the most:',
    choices: [
      'Very easy to use on mobile phones',
      'Clear navigation with as few clicks as possible',
      'Large, readable text suitable for non-technical users',
      'Fast checkout / form submission without unnecessary steps',
    ],
  },
};
