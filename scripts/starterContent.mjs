const img = (file, alt, width, height) => ({
  url: `/assets/${file}`,
  path: "",
  alt,
  width,
  height,
});

const item = (text, color, decorate = false) => ({
  text,
  ranges: color ? [{ start: 0, end: text.length, color, decorate }] : [],
});

/** Clean starter edition content matching src/shared/content/siteContentSchema.ts. */
export const starterContent = {
  seo: {
    title: "FYF 4.0 — Fresh, Young & Fervent | Official Registration",
    description:
      "Your campus journey starts here. Register for FYF 4.0 with The FYF Trybe, University of Ibadan. Find your people, grow with purpose, and make campus count.",
    ogTitle: "FYF 4.0 — Fresh, Young & Fervent | Official Registration",
    ogDescription:
      "Your campus journey starts here. Register for FYF 4.0 with The FYF Trybe, University of Ibadan.",
    ogImage: img("og-image.jpg", "FYF 4.0 share preview", 1200, 630),
    favicon: { url: "/favicon.svg", path: "", alt: "", width: 64, height: 64 },
  },
  nav: {
    brandMain: "FYF",
    brandEdition: "4.0",
    brandCaption: "FRESH, YOUNG & FERVENT",
    links: [
      { label: "Home", href: "#home" },
      { label: "About FYF", href: "#about" },
      { label: "Register", href: "#register" },
    ],
    ctaLabel: "Register Now",
    menuLabel: "Open menu",
  },
  hero: {
    eyebrow: "THE FYF TRYBE · UNIVERSITY OF IBADAN",
    heading: {
      text: "FRESH,\nYOUNG &\nFERVENT",
      ranges: [
        { start: 0, end: 5, color: "#fffef9" },
        { start: 7, end: 14, color: "#087fc6" },
        { start: 15, end: 22, color: "#08a99f", decorate: true },
      ],
    },
    edition: "4.0",
    subtitle: "Your Campus Journey Starts Here!",
    paragraph:
      "Step into a new season of growth, meaningful connections, purpose, and unforgettable campus experiences. Get ready to navigate university life with the right people, the right mindset, and the right guidance.",
    primaryCta: "REGISTER NOW",
    secondaryCta: "Discover FYF 4.0",
    footnoteLine1: "A fresh start. A purpose-filled journey.",
    footnoteLine2: "A community to call your own.",
    stickerLines: ["YOUR PEOPLE.", "YOUR PURPOSE.", "YOUR NEXT CHAPTER."],
    artCaption: "GOOD PEOPLE. GREAT BEGINNINGS.",
    image: img(
      "fyf-main.jpg",
      "Fresh, Young and Fervent 4.0 official flyer: holistic guidance and support for fresh students on campus",
      720,
      892,
    ),
  },
  ticker: [
    item("FIND YOUR PEOPLE"),
    item("GROW WITH PURPOSE"),
    item("MAKE CAMPUS COUNT"),
    item("FRESH, YOUNG & FERVENT"),
  ],
  about: {
    eyebrow: "THIS IS YOUR STARTING POINT",
    headingLines: ["More Than an Event.", "A Community."],
    paragraph:
      "University is a whole new chapter. You don’t have to figure it out alone. FYF 4.0 helps you build meaningful friendships, grow academically and personally, and make purposeful decisions.",
    features: [
      {
        number: "01",
        title: "Meaningful Connections",
        description:
          "Meet people who encourage growth, friendship, and positive values.",
        icon: "users",
      },
      {
        number: "02",
        title: "Purposeful Growth",
        description:
          "Develop the mindset and direction needed to make the most of your university experience.",
        icon: "compass",
      },
      {
        number: "03",
        title: "Campus Readiness",
        description:
          "Prepare to navigate academics, relationships, opportunities, and campus life intentionally.",
        icon: "graduation-cap",
      },
    ],
  },
  gallery: {
    eyebrow: "A LITTLE OF THE FYF ENERGY",
    headingLines: ["A fresh chapter.", "A whole lot to discover."],
    paragraphLine1: "Big questions. Real growth. Your people.",
    paragraphLine2: "Get a feel for what FYF is all about.",
    note: "Explore the flyers · Tap to view the full artwork",
    posters: [
      {
        image: img(
          "find-your-people.jpg",
          "FYF campaign flyer about finding meaningful friendships on campus",
          1024,
          1280,
        ),
        caption: "Find your people.",
      },
      {
        image: img(
          "work-with-direction.jpg",
          "FYF student roadmap flyer: work with direction",
          1024,
          1280,
        ),
        caption: "Dream big. Move with purpose.",
      },
      {
        image: img(
          "faith-and-grades.jpg",
          "FYF campaign flyer about balancing faith and academics",
          1024,
          1280,
        ),
        caption: "Grow in every part of life.",
      },
      {
        image: img(
          "fyf-campus.jpg",
          "FYF campaign flyer: the friends around you matter, choosing friendships that support your values",
          1024,
          1280,
        ),
        caption: "Choose your circle well.",
      },
      {
        image: img(
          "fyf-growth.jpg",
          "FYF university readiness campaign flyer: do not go into university blind",
          1024,
          1280,
        ),
        caption: "Go in with direction.",
      },
    ],
  },
  registration: {
    eyebrow: "THE NEXT CHAPTER IS YOURS",
    heading: {
      text: "YOUR FYF 4.0\nJOURNEY\nSTARTS HERE!",
      ranges: [{ start: 28, end: 33, color: "#087fc6", decorate: true }],
    },
    paragraph:
      "Complete the form below to register for FYF 4.0. Ensure your details are correct before submitting.",
    steps: [
      {
        number: "01",
        title: "Tell us a little about you",
        text: "Fill in your registration details.",
      },
      {
        number: "02",
        title: "Make it official",
        text: "Submit your completed registration.",
      },
      {
        number: "03",
        title: "Meet your community",
        text: "Join the FYF 4.0 WhatsApp group.",
      },
    ],
    privacyText:
      "Your details are kept private and used for registration and programme updates.",
    doodleLine1: "let’s grow",
    doodleLine2: "together.",
    form: {
      tag: "FYF 4.0",
      title: "Let’s make it official.",
      subtitle: "A few details. A new beginning.",
      legend: "Your registration details",
      fields: [
        {
          id: "full_name",
          type: "text",
          label: "Full Name",
          placeholder: "Enter your full name",
          hint: "",
          options: [],
          required: true,
          width: "full",
        },
        {
          id: "nickname",
          type: "text",
          label: "Nickname",
          placeholder: "What should we call you?",
          hint: "",
          options: [],
          required: true,
          width: "half",
        },
        {
          id: "gender",
          type: "select",
          label: "Gender",
          placeholder: "Select gender",
          hint: "",
          options: ["Male", "Female"],
          required: true,
          width: "half",
        },
        {
          id: "whatsapp",
          type: "tel",
          label: "WhatsApp Number",
          placeholder: "+2348012345678",
          hint: "Include your country code, e.g. +2348012345678.",
          options: [],
          required: true,
          width: "full",
        },
        {
          id: "department",
          type: "text",
          label: "Department",
          placeholder: "Enter your department.",
          hint: "",
          options: [],
          required: true,
          width: "half",
        },
        {
          id: "faculty",
          type: "text",
          label: "Faculty",
          placeholder: "Enter your faculty.",
          hint: "",
          options: [],
          required: true,
          width: "half",
        },
        {
          id: "current_level",
          type: "select",
          label: "Current Level",
          placeholder: "Select your current level",
          hint: "",
          options: [
            "100 Level",
            "200 Level",
            "300 Level",
            "400 Level",
            "500 Level",
            "600 Level",
            "Other",
          ],
          required: true,
          width: "full",
        },
        {
          id: "hostel_address",
          type: "text",
          label: "Hostel Address",
          placeholder: "Enter your hostel name, block and room number.",
          hint: "E.g. Lord Tedder Hall, Block B, Room 12. Living off campus? Enter your residential address or accommodation name.",
          options: [],
          required: true,
          width: "full",
        },
        {
          id: "expectations",
          type: "textarea",
          label: "What do you expect at FYF 4.0?",
          placeholder: "Tell us what you’re looking forward to…",
          hint: "",
          options: [],
          required: true,
          width: "full",
        },
        {
          id: "referral_source",
          type: "select",
          label: "How did you hear about FYF 4.0?",
          placeholder: "Select an option",
          hint: "",
          options: [
            "WhatsApp",
            "Instagram",
            "Word of Mouth",
            "Friend",
            "Facebook",
            "Other",
          ],
          required: true,
          width: "full",
        },
        {
          id: "told_friend",
          type: "radio",
          label: "Have you told a friend about this event?",
          placeholder: "",
          hint: "",
          options: ["Yes", "No"],
          required: true,
          width: "full",
        },
      ],
      consentLabel:
        "I agree to the use of my information for registration and event-related communication.",
      privacyNote:
        "Your information will be used to manage FYF 4.0 registrations and programme updates. Please provide accurate details.",
      submitLabel: "COMPLETE REGISTRATION",
      bottomText: "Once registered, you’ll be taken to our WhatsApp community.",
    },
    whatsappUrl: "https://chat.whatsapp.com/",
  },
  closing: {
    eyebrow: "FRESH STARTS. MEANINGFUL CONNECTIONS.",
    headingLine1: "Your journey is better",
    headingLine2: "with the right",
    emphasis: "Trybe.",
    ctaLabel: "FIND YOUR COMMUNITY",
  },
  footer: {
    brandMain: "FYF",
    brandEdition: "4.0",
    line1: "The FYF Trybe · University of Ibadan",
    line2: "Fresh, Young & Fervent.",
    backToTopLabel: "Back to top ↑",
  },
};
