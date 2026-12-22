export const myProjects = [
  {
    id: 1,
    title: "Lumonix Lab",
    category: "Marketing site",
    featured: false,
    description:
      "Visitors can explore products through **interactive sections** that animate as they scroll.",
    subDescription: [
      [
        "layout",
        "Built the company’s **landing page** in React and connected it to a Node.js backend.",
      ],
      ["mobile", "Adjusted the layout and animations for **phones and desktops**."],
    ],
    liveUrl: null,
    href: null,
    logo: "",
    image: "/assets/projects/Lumonixlab.png",
    tags: [
      {
        id: 1,
        name: "React",
        path: "/assets/logos/react.svg",
      },
      {
        id: 2,
        name: "Node.js",
        path: "/assets/logos/icons8-nodejs-50.svg",
      },
      {
        id: 3,
        name: "MongoDB",
        path: "/assets/logos/icons8-mongo-db-32.png",
      },
      {
        id: 4,
        name: "Git",
        path: "/assets/logos/git.svg",
      },
    ],
  },
  {
    id: 2,
    title: "RepoAI",
    category: "Developer tools",
    featured: false,
    description:
      "Developers can **automate GitHub tasks** by describing what they want in plain English.",
    subDescription: [
      ["code", "Connected a **React interface** to a Python backend built with Flask."],
      [
        "branch",
        "Used **language processing APIs** to turn written requests into GitHub workflows.",
      ],
      ["present", "Presented **RepoAI** with my team at Mae Fah Luang University."],
    ],
    liveUrl: null,
    href: "https://github.com/Meo-6531503185/Repo-AI",
    logo: "",
    image: "/assets/projects/repoai.png",
    tags: [
      {
        id: 1,
        name: "Python",
        path: "/assets/logos/python.png",
      },
      {
        id: 2,
        name: "Flask",
        path: "/assets/logos/python.png",
      },
      {
        id: 3,
        name: "React",
        path: "/assets/logos/react.svg",
      },
      {
        id: 4,
        name: "Firebase",
        path: "/assets/logos/icons8-firebase.svg",
      },
    ],
  },
  {
    id: 3,
    title: "Reportify",
    category: "Incident reporting",
    featured: false,
    description:
      "People can **report incidents on a map** and follow each report as its status changes.",
    subDescription: [
      ["pin", "Used **Google Maps** to link each report to its location."],
      ["pulse", "Added **live status updates** with Firebase."],
      ["chart", "Built dashboards for **tracking incident trends** and set access by user role."],
    ],
    liveUrl: null,
    href: "https://github.com/moepyaePK/reportify",
    logo: "",
    image: "/assets/projects/Reportify.jpg",
    tags: [
      {
        id: 1,
        name: "React",
        path: "/assets/logos/react.svg",
      },
      {
        id: 2,
        name: "Node.js",
        path: "/assets/logos/icons8-nodejs-50.svg",
      },
      {
        id: 3,
        name: "Firebase",
        path: "/assets/logos/icons8-firebase.svg",
      },
      {
        id: 4,
        name: "Google API",
        path: "",
      },
    ],
  },
  {
    id: 4,
    title: "Ultimate Tic Tac Toe",
    category: "Multiplayer game",
    featured: false,
    description: "Two players take turns across **nine connected boards** in a live match.",
    subDescription: [
      ["grid", "Built a **Spring Boot server** that checks each move against the game rules."],
      ["pulse", "Kept **both players in sync** by updating the game after each turn."],
      ["box", "Deployed the Java game with **Docker**."],
    ],
    liveUrl: null,
    href: "https://github.com/maefahluang-uni/99-project-ultimatetictactoe_group2",
    logo: "",
    image: "/assets/projects/ulttictactoe.png",
    tags: [
      {
        id: 1,
        name: "Java",
        path: "/assets/logos/java.png",
      },
      {
        id: 2,
        name: "Spring Boot",
        path: "/assets/logos/springboot.png",
      },
      {
        id: 3,
        name: "Docker",
        path: "/assets/logos/icons8-docker.svg",
      },
      {
        id: 4,
        name: "Firebase",
        path: "/assets/logos/icons8-firebase.svg",
      },
    ],
  },
  {
    id: 5,
    title: "Heroi Sushi Bar",
    category: "Mobile ordering",
    featured: false,
    description:
      "Customers can **order and pay** for sushi, then track their food as the kitchen prepares it.",
    subDescription: [
      ["mobile", "Built one Flutter app for **iOS and Android**."],
      ["payment", "Added **in-app payments** and live order tracking."],
      ["layout", "Built a **staff dashboard** to update the menu and manage orders."],
    ],
    liveUrl: null,
    href: "https://github.com/siss-hmue/sushires_project",
    logo: "",
    image: "/assets/projects/heroisushibar.png",
    tags: [
      {
        id: 1,
        name: "Flutter",
        path: "/assets/logos/icons8-flutter-logo.svg",
      },
      {
        id: 2,
        name: "Dart",
        path: "/assets/logos/javascript.svg",
      },
      {
        id: 3,
        name: "Firebase",
        path: "/assets/logos/icons8-firebase.svg",
      },
    ],
  },
  {
    id: 6,
    title: "Diff Commerce",
    category: "E-commerce",
    featured: true,
    description:
      "Shoppers can buy from **multiple sellers in one checkout**. Each seller manages their own orders.",
    subDescription: [
      ["box", "Added **stock reservations** to hold items while shoppers pay."],
      ["payment", "Verified **Stripe webhooks** to match payments to orders."],
      [
        "layout",
        "Built **separate dashboards** for sellers to manage orders and admins to review applications.",
      ],
      ["code", "Shared **TypeScript types** between the Next.js store and the NestJS API."],
    ],
    liveUrl: null,
    href: "https://github.com/DiffDeveloper/multi-vendor-e-commerce",
    logo: "",
    image: "/assets/projects/ecommerce.png",
    tags: [
      {
        id: 1,
        name: "TypeScript",
        path: "/assets/logos/icons8-typescript.svg",
      },
      {
        id: 2,
        name: "Next.js",
        path: "/assets/logos/icons8-nextjs.svg",
      },
      {
        id: 3,
        name: "NestJS",
        path: "/assets/logos/icons8-nestjs.svg",
      },
      {
        id: 4,
        name: "Prisma",
        path: "/assets/logos/icons8-prisma-orm-50.svg",
      },
      {
        id: 5,
        name: "PostgreSQL",
        path: "/assets/logos/postgre.png",
      },
      {
        id: 6,
        name: "Stripe",
        path: "/assets/logos/stripe.svg",
      },
      {
        id: 7,
        name: "TurboRepo",
        path: "/assets/logos/turbo repo.png",
      },
    ],
  },
  {
    id: 7,
    title: "Diff Expense Tracker",
    category: "Personal finance",
    featured: true,
    description:
      "People can **track spending by category**, set a monthly budget and get tips on where to save.",
    subDescription: [
      [
        "chart",
        "Built a **monthly dashboard** with daily spending, income targets and savings goals.",
      ],
      ["lock", "Added a **month-end lock** so closed budgets can’t be edited by mistake."],
      ["spark", "Added **personalized saving tips** using OpenAI, with simple rules as a backup."],
      ["shield", "Used **sign-in sessions** to keep each person’s dashboard private."],
    ],
    liveUrl: "https://expense-tracker-six-azure.vercel.app",
    href: "https://github.com/DiffDeveloper/Expense-Tracker",
    logo: "",
    image: "/assets/projects/expense-tracker.png",
    tags: [
      {
        id: 1,
        name: "Nuxt 3",
        path: "/assets/logos/icons8-nuxt-js.svg",
      },
      {
        id: 2,
        name: "TypeScript",
        path: "/assets/logos/icons8-typescript.svg",
      },
      {
        id: 3,
        name: "Drizzle ORM",
        path: "/assets/logos/drizzle.svg",
      },
      {
        id: 4,
        name: "PostgreSQL",
        path: "/assets/logos/postgre.png",
      },
      {
        id: 5,
        name: "Tailwind CSS",
        path: "/assets/logos/tailwindcss.svg",
      },
      {
        id: 6,
        name: "OpenAI API",
        path: "",
      },
    ],
  },
];

export const myEmail = "mkthanswe@gmail.com";
export const myGithub = "https://github.com/DiffDeveloper";

export const nowItems = [
  {
    label: "Now",
    text: "Java Developer @ Sunline Technology, Bangkok",
    live: true,
  },
  {
    label: "Building",
    text: "Multi-vendor e-commerce & AI finance side projects",
  },
  {
    label: "Learning",
    text: "AWS, Kubernetes & cloud-native deployment",
  },
  {
    label: "Open to",
    text: "Collaboration & freelance projects — let's talk",
  },
];

export const mySocials = [
  {
    name: "WhatsApp",
    href: "",
    icon: "/assets/socials/whatsApp.svg",
  },
  {
    name: "Linkedin",
    href: "https://www.linkedin.com/in/min-khant-than-swe-29b877323/",
    icon: "/assets/socials/linkedIn.svg",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/minkhant_ts/",
    icon: "/assets/socials/instagram.svg",
  },
];

export const experiences = [
  {
    title: "Java Developer",
    job: "Sunline Technology · Bangkok, on-site",
    date: "June 2026 - Present",
    contents: [
      ["code", "I build and maintain **Spring Boot APIs** for Sunline’s core banking software."],
      ["pulse", "I monitor **batch jobs** and track down the cause of production issues."],
      ["shield", "Before a release, I **test changes** with QA and business analysts."],
      ["rise", "I returned to Sunline in a **permanent role** after my internship."],
    ],
  },
  {
    title: "Java Developer Intern",
    job: "Sunline Technology · Bangkok, on-site",
    date: "January 2026 - April 2026",
    contents: [
      [
        "code",
        "Supported **core banking services** built with Spring Boot during system and user testing.",
      ],
      ["search", "Traced bugs through **application logs** and checked batch jobs for errors."],
      ["doc", "Wrote **API documentation** and test notes, and tracked issues in Jira and Mone."],
    ],
  },
  {
    title: "Full-stack Developer Intern",
    job: "Lumonix Lab AI · Remote",
    date: "June 2025 - August 2025",
    contents: [
      ["layers", "Built features for **AI web apps** with React and Node.js."],
      [
        "code",
        "Connected the interface to **backend APIs** and tested how the features worked together.",
      ],
      ["pulse", "Fixed **performance and layout issues** before releases."],
    ],
  },
  {
    title: "Backend Developer",
    job: "Freelance · Chiang Rai, Thailand",
    date: "February 2024 - December 2024",
    contents: [
      ["check", "Worked directly with clients to plan, build and launch **web apps**."],
      ["server", "Built **Django services** in Python and managed data in PostgreSQL."],
      ["layout", "Created **user interfaces** with Flutter, React and Bootstrap."],
    ],
  },
  {
    title: "Web Application Developer",
    job: "Freelance · Academic projects · Chiang Rai, Thailand",
    date: "January 2024 - May 2024",
    contents: [
      [
        "grid",
        "Deployed **Ultimate Tic Tac Toe**, a multiplayer Java game, with Spring Boot and Docker.",
      ],
      [
        "pin",
        "Built **Reportify** so users could pin incidents on Google Maps and track updates in real time.",
      ],
      ["branch", "Refined both apps based on **feedback from senior reviewers**."],
    ],
  },
];
export const reviews = [
  {
    name: "Jack",
    username: "@jack",
    body: "I've never seen anything like this before. It's amazing. I love it.",
    img: "https://robohash.org/jack",
  },
  {
    name: "Jill",
    username: "@jill",
    body: "I don't know what to say. I'm speechless. This is amazing.",
    img: "https://robohash.org/jill",
  },
  {
    name: "John",
    username: "@john",
    body: "I'm at a loss for words. This is amazing. I love it.",
    img: "https://robohash.org/john",
  },
  {
    name: "Alice",
    username: "@alice",
    body: "This is hands down the best thing I've experienced. Highly recommend!",
    img: "https://robohash.org/alice",
  },
  {
    name: "Bob",
    username: "@bob",
    body: "Incredible work! The attention to detail is phenomenal.",
    img: "https://robohash.org/bob",
  },
  {
    name: "Charlie",
    username: "@charlie",
    body: "This exceeded all my expectations. Absolutely stunning!",
    img: "https://robohash.org/charlie",
  },
  {
    name: "Dave",
    username: "@dave",
    body: "Simply breathtaking. The best decision I've made in a while.",
    img: "https://robohash.org/dave",
  },
  {
    name: "Eve",
    username: "@eve",
    body: "So glad I found this. It has changed the game for me.",
    img: "https://robohash.org/eve",
  },
];
