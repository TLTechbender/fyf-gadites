import type { SiteContent } from "./schema";

const img = (file: string, alt: string, width: number, height: number) => ({
  url: `/assets/${file}`,
  path: "",
  alt,
  width,
  height,
});

/**
 * Default content for an edition. Copy mirrors the structure of the
 * reference site; every image points at a bundled placeholder.
 */
export const seedContent: SiteContent = {
  seo: {
    title: "FYF 4.0 — Fresh, Young & Fervent | Official Registration",
    description:
      "Your campus journey starts here. Register for FYF 4.0 with The FYF Trybe, Obafemi Awolowo University. Find your people, grow with purpose, and make campus count.",
    ogTitle: "FYF 4.0 — Fresh, Young & Fervent | Official Registration",
    ogDescription:
      "Your campus journey starts here. Register for FYF 4.0 with The FYF Trybe, Obafemi Awolowo University.",
    ogImage: img("og-image.jpg", "FYF 4.0 share preview", 1200, 630),
    favicon: {
      url: "/favicon.svg",
      path: "",
      alt: "",
      width: 64,
      height: 64,
    },
    twitterCard: "summary_large_image",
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
    eyebrow: "THE FYF TRYBE · OBAFEMI AWOLOWO UNIVERSITY",
    headingLines: ["FRESH,", "YOUNG &", "FERVENT"],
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
  ticker: ["FIND YOUR PEOPLE", "GROW WITH PURPOSE", "MAKE CAMPUS COUNT", "FRESH, YOUNG & FERVENT"],
  about: {
    eyebrow: "THIS IS YOUR STARTING POINT",
    headingLines: ["More Than an Event.", "A Community."],
    paragraph:
      "University is a whole new chapter. You don’t have to figure it out alone. FYF 4.0 helps you build meaningful friendships, grow academically and personally, and make purposeful decisions.",
    features: [
      {
        number: "01",
        title: "Meaningful Connections",
        description: "Meet people who encourage growth, friendship, and positive values.",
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
    flyers: [
      {
        image: img(
          "find-your-people.jpg",
          "FYF campaign flyer about finding meaningful friendships on campus",
          1024,
          1280,
        ),
        caption: "Find your people.",
        href: "/assets/find-your-people.jpg",
      },
      {
        image: img(
          "work-with-direction.jpg",
          "FYF student roadmap flyer: work with direction",
          1024,
          1280,
        ),
        caption: "Dream big. Move with purpose.",
        href: "/assets/work-with-direction.jpg",
      },
      {
        image: img(
          "faith-and-grades.jpg",
          "FYF campaign flyer about balancing faith and academics",
          1024,
          1280,
        ),
        caption: "Grow in every part of life.",
        href: "/assets/faith-and-grades.jpg",
      },
      {
        image: img(
          "fyf-campus.jpg",
          "FYF campaign flyer: the friends around you matter, choosing friendships that support your values",
          1024,
          1280,
        ),
        caption: "Choose your circle well.",
        href: "/assets/fyf-campus.jpg",
      },
      {
        image: img(
          "fyf-growth.jpg",
          "FYF university readiness campaign flyer: do not go into university blind",
          1024,
          1280,
        ),
        caption: "Go in with direction.",
        href: "/assets/fyf-growth.jpg",
      },
    ],
  },
  registration: {
    eyebrow: "THE NEXT CHAPTER IS YOURS",
    headingLines: ["YOUR FYF 4.0", "JOURNEY", "STARTS"],
    headingAccent: "HERE!",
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
    privacyText: "Your details are kept private and used for registration and programme updates.",
    doodleLine1: "let’s grow",
    doodleLine2: "together.",
    form: {
      tag: "FYF 4.0",
      title: "Let’s make it official.",
      subtitle: "A few details. A new beginning.",
      legend: "Your registration details",
      labels: {
        fullName: "Full Name",
        nickname: "Nickname",
        gender: "Gender",
        whatsapp: "WhatsApp Number",
        department: "Department",
        faculty: "Faculty",
        currentLevel: "Current Level",
        hostelAddress: "Hostel Address",
        expectations: "What do you expect at FYF 4.0?",
        referralSource: "How did you hear about FYF 4.0?",
        toldFriend: "Have you told a friend about this event?",
        consent: "I agree to the use of my information for registration and event-related communication.",
      },
      placeholders: {
        fullName: "Enter your full name",
        nickname: "What should we call you?",
        gender: "Select gender",
        whatsapp: "+2348012345678",
        department: "Enter your department.",
        faculty: "Enter your faculty.",
        currentLevel: "Select your current level",
        hostelAddress: "Enter your hostel name, block and room number.",
        expectations: "Tell us what you’re looking forward to…",
        referralSource: "Select an option",
      },
      hints: {
        whatsapp: "Include your country code, e.g. +2348012345678.",
        hostelAddress:
          "E.g. Awolowo Hall, Block B, Room 12. Living off campus? Enter your residential address or accommodation name.",
      },
      options: {
        gender: ["Male", "Female"],
        currentLevel: ["100 Level", "200 Level", "300 Level", "400 Level", "500 Level", "600 Level", "Other"],
        referralSource: ["WhatsApp", "Instagram", "Word of Mouth", "Friend", "Facebook", "Other"],
        toldFriend: ["Yes", "No"],
      },
      privacyNote:
        "Your information will be used to manage FYF 4.0 registrations and programme updates. Please provide accurate details.",
      consentLabel:
        "I agree to the use of my information for registration and event-related communication.",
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
    line1: "The FYF Trybe · Obafemi Awolowo University",
    line2: "Fresh, Young & Fervent.",
    backToTopLabel: "Back to top ↑",
  },
};
