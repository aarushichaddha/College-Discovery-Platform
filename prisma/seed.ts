import "dotenv/config";
import { PrismaClient, CollegeType } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting seed...\n");

  // ─── Clean existing data ──────────────────────────────────────────────────
  await prisma.vote.deleteMany();
  await prisma.answer.deleteMany();
  await prisma.question.deleteMany();
  await prisma.review.deleteMany();
  await prisma.savedCollege.deleteMany();
  await prisma.savedComparison.deleteMany();
  await prisma.predictorData.deleteMany();
  await prisma.placement.deleteMany();
  await prisma.course.deleteMany();
  await prisma.college.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  console.log("✅ Cleared existing data");

  // ─── Create Users ─────────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash("Password1", 12);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        name: "Rahul Sharma",
        email: "rahul@example.com",
        password: hashedPassword,
        role: "USER",
      },
    }),
    prisma.user.create({
      data: {
        name: "Priya Patel",
        email: "priya@example.com",
        password: hashedPassword,
        role: "ALUMNI",
      },
    }),
    prisma.user.create({
      data: {
        name: "Admin User",
        email: "admin@example.com",
        password: hashedPassword,
        role: "ADMIN",
      },
    }),
  ]);

  console.log(`✅ Created ${users.length} users`);

  // ─── Create Colleges ──────────────────────────────────────────────────────
  const collegeData = [
    {
      name: "Indian Institute of Technology Bombay",
      slug: "iit-bombay",
      city: "Mumbai",
      state: "Maharashtra",
      type: CollegeType.IIT,
      established: 1958,
      description: "IIT Bombay is one of the premier engineering institutions in India, known for its cutting-edge research, world-class faculty, and vibrant campus life. Located in the suburban area of Powai, Mumbai, the institute offers undergraduate, postgraduate, and doctoral programs across engineering, science, design, and management.",
      website: "https://www.iitb.ac.in",
      avgRating: 4.8,
      reviewCount: 2,
    },
    {
      name: "Indian Institute of Technology Delhi",
      slug: "iit-delhi",
      city: "New Delhi",
      state: "Delhi",
      type: CollegeType.IIT,
      established: 1961,
      description: "IIT Delhi is a leading research university located in the heart of the capital. Known for its strong engineering programs and alumni network, it has been consistently ranked among the top technical universities in India.",
      website: "https://home.iitd.ac.in",
      avgRating: 4.7,
      reviewCount: 2,
    },
    {
      name: "Indian Institute of Technology Madras",
      slug: "iit-madras",
      city: "Chennai",
      state: "Tamil Nadu",
      type: CollegeType.IIT,
      established: 1959,
      description: "IIT Madras is India's top-ranked engineering institution, set inside a lush green campus that is also a national park. The institute leads in research output and has fostered a strong startup ecosystem.",
      website: "https://www.iitm.ac.in",
      avgRating: 4.9,
      reviewCount: 2,
    },
    {
      name: "National Institute of Technology Trichy",
      slug: "nit-trichy",
      city: "Tiruchirappalli",
      state: "Tamil Nadu",
      type: CollegeType.NIT,
      established: 1964,
      description: "NIT Trichy is one of the most prestigious NITs in India, offering excellent engineering programs with strong placement records. The campus is spread over 800 acres with modern facilities.",
      website: "https://www.nitt.edu",
      avgRating: 4.4,
      reviewCount: 2,
    },
    {
      name: "National Institute of Technology Warangal",
      slug: "nit-warangal",
      city: "Warangal",
      state: "Telangana",
      type: CollegeType.NIT,
      established: 1959,
      description: "NIT Warangal is one of the original RECs and among the top NITs, known for its excellent faculty, research output, and consistent placement track record across major companies.",
      website: "https://www.nitw.ac.in",
      avgRating: 4.3,
      reviewCount: 2,
    },
    {
      name: "National Institute of Technology Surathkal",
      slug: "nit-surathkal",
      city: "Mangalore",
      state: "Karnataka",
      type: CollegeType.NIT,
      established: 1960,
      description: "NIT Surathkal is located on the scenic Konkan coast near Mangalore. Renowned for its strong engineering programs, active student life, and excellent campus infrastructure right by the beach.",
      website: "https://www.nitk.ac.in",
      avgRating: 4.5,
      reviewCount: 2,
    },
    {
      name: "BITS Pilani",
      slug: "bits-pilani",
      city: "Pilani",
      state: "Rajasthan",
      type: CollegeType.DEEMED,
      established: 1964,
      description: "Birla Institute of Technology and Science (BITS) Pilani is a prestigious deemed university known for its unique Practice School system and flexible academic structure. It admits students through BITSAT.",
      website: "https://www.bits-pilani.ac.in",
      avgRating: 4.6,
      reviewCount: 2,
    },
    {
      name: "IIIT Hyderabad",
      slug: "iiit-hyderabad",
      city: "Hyderabad",
      state: "Telangana",
      type: CollegeType.IIIT,
      established: 1998,
      description: "IIIT Hyderabad is a research-focused institute known for its strong computer science programs, AI research labs, and excellent startup culture. It is considered one of the best for CS in India.",
      website: "https://www.iiit.ac.in",
      avgRating: 4.5,
      reviewCount: 2,
    },
    {
      name: "Vellore Institute of Technology",
      slug: "vit-vellore",
      city: "Vellore",
      state: "Tamil Nadu",
      type: CollegeType.PRIVATE,
      established: 1984,
      description: "VIT Vellore is one of India's largest private engineering universities with a massive campus, diverse student body, and strong industry partnerships. It admits students through VITEEE.",
      website: "https://vit.ac.in",
      avgRating: 4.0,
      reviewCount: 2,
    },
    {
      name: "Delhi Technological University",
      slug: "dtu-delhi",
      city: "New Delhi",
      state: "Delhi",
      type: CollegeType.GOVERNMENT,
      established: 1941,
      description: "Formerly Delhi College of Engineering, DTU is one of the oldest and most reputed government engineering universities in North India. Known for strong alumni network and placements in core sectors.",
      website: "http://dtu.ac.in",
      avgRating: 4.2,
      reviewCount: 2,
    },
    {
      name: "Indian Institute of Technology Kanpur",
      slug: "iit-kanpur",
      city: "Kanpur",
      state: "Uttar Pradesh",
      type: CollegeType.IIT,
      established: 1959,
      description: "IIT Kanpur is known for pioneering the use of computers in education in India and its strong research tradition. The campus fosters deep academic rigor and entrepreneurial spirit.",
      website: "https://www.iitk.ac.in",
      avgRating: 4.7,
      reviewCount: 2,
    },
    {
      name: "Indian Institute of Technology Kharagpur",
      slug: "iit-kharagpur",
      city: "Kharagpur",
      state: "West Bengal",
      type: CollegeType.IIT,
      established: 1951,
      description: "IIT Kharagpur is the oldest IIT and has the largest campus of any IIT. Known for its comprehensive academic offerings and the annual festival Kshitij, one of Asia's largest techno-management fests.",
      website: "http://www.iitkgp.ac.in",
      avgRating: 4.6,
      reviewCount: 2,
    },
  ];

  const colleges = await Promise.all(
    collegeData.map((data) => prisma.college.create({ data }))
  );

  console.log(`✅ Created ${colleges.length} colleges`);

  // ─── Create Courses ───────────────────────────────────────────────────────
  const courseTemplates = [
    { name: "B.Tech Computer Science and Engineering", degree: "B.Tech", duration: 4, examsAccepted: ["JEE Advanced", "JEE Main"] },
    { name: "B.Tech Electrical Engineering", degree: "B.Tech", duration: 4, examsAccepted: ["JEE Advanced", "JEE Main"] },
    { name: "B.Tech Mechanical Engineering", degree: "B.Tech", duration: 4, examsAccepted: ["JEE Advanced", "JEE Main"] },
    { name: "B.Tech Civil Engineering", degree: "B.Tech", duration: 4, examsAccepted: ["JEE Advanced", "JEE Main"] },
    { name: "M.Tech Computer Science", degree: "M.Tech", duration: 2, examsAccepted: ["GATE"] },
  ];

  const feesMap: Record<string, number[]> = {
    IIT: [225000, 200000, 200000, 200000, 20000],
    NIT: [175000, 150000, 150000, 150000, 15000],
    IIIT: [250000, 220000, 220000, 200000, 25000],
    DEEMED: [400000, 380000, 350000, 350000, 100000],
    PRIVATE: [300000, 280000, 270000, 260000, 200000],
    GOVERNMENT: [150000, 140000, 130000, 130000, 12000],
  };

  const courseRecords = [];
  for (const college of colleges) {
    const fees = feesMap[college.type] || feesMap["PRIVATE"];
    for (let i = 0; i < courseTemplates.length; i++) {
      const template = courseTemplates[i];
      // Override exams for specific college types
      let exams = template.examsAccepted;
      if (college.type === "DEEMED") exams = ["BITSAT"];
      if (college.type === "PRIVATE") exams = ["VITEEE", "JEE Main"];
      if (college.type === "NIT" || college.type === "IIIT") exams = ["JEE Main"];

      courseRecords.push({
        collegeId: college.id,
        name: template.name,
        degree: template.degree,
        duration: template.duration,
        fees: fees[i],
        examsAccepted: exams.join(","),
      });
    }
  }

  await prisma.course.createMany({ data: courseRecords });
  console.log(`✅ Created ${courseRecords.length} courses`);

  // ─── Create Placements ────────────────────────────────────────────────────
  const placementYears = [2023, 2024, 2025];
  const placementRecords = [];

  for (const college of colleges) {
    const baseAvg =
      college.type === "IIT" ? 22 : college.type === "NIT" ? 12 : college.type === "IIIT" ? 18 : college.type === "DEEMED" ? 16 : 8;

    for (const year of placementYears) {
      const variation = (year - 2023) * 1.5;
      placementRecords.push({
        collegeId: college.id,
        year,
        avgPackage: baseAvg + variation + Math.random() * 2,
        medianPackage: baseAvg - 2 + variation + Math.random(),
        highestPackage: baseAvg * 3 + variation * 5 + Math.random() * 10,
        lowestPackage: 3 + Math.random() * 2,
        placementRate: Math.min(98, 80 + Math.random() * 18),
        totalStudents: 200 + Math.floor(Math.random() * 300),
        totalPlaced: 180 + Math.floor(Math.random() * 250),
      });
    }
  }

  await prisma.placement.createMany({ data: placementRecords });
  console.log(`✅ Created ${placementRecords.length} placement records`);

  // ─── Create Predictor Data (JEE Main & JEE Advanced cutoffs) ──────────────
  const categories = ["General", "OBC-NCL", "SC", "ST", "EWS"];
  const predictorRecords = [];

  const allCourses = await prisma.course.findMany({
    where: { degree: "B.Tech" },
    include: { college: { select: { type: true } } },
  });

  for (const course of allCourses) {
    for (const category of categories) {
      // Base rank depends on college type and course
      let baseClosing =
        course.college.type === "IIT" ? 5000 :
        course.college.type === "NIT" ? 25000 :
        course.college.type === "IIIT" ? 8000 :
        course.college.type === "DEEMED" ? 15000 : 50000;

      // CS courses have lower (better) cutoffs
      if (course.name.includes("Computer Science")) baseClosing *= 0.5;
      if (course.name.includes("Electrical")) baseClosing *= 0.8;

      const categoryMultiplier =
        category === "General" ? 1 :
        category === "OBC-NCL" ? 1.5 :
        category === "EWS" ? 1.3 :
        category === "SC" ? 2.5 :
        category === "ST" ? 3.5 : 1;

      const closingRank = Math.floor(baseClosing * categoryMultiplier + Math.random() * 1000);
      const openingRank = Math.floor(closingRank * 0.3 + Math.random() * 500);

      const exam = course.college.type === "IIT" ? "JEE Advanced" : "JEE Main";

      predictorRecords.push({
        courseId: course.id,
        examName: exam,
        year: 2025,
        category,
        gender: "Gender-Neutral",
        openingRank,
        closingRank,
      });

      // Female-only for IITs and NITs
      if (course.college.type === "IIT" || course.college.type === "NIT") {
        predictorRecords.push({
          courseId: course.id,
          examName: exam,
          year: 2025,
          category,
          gender: "Female-Only",
          openingRank: openingRank + Math.floor(Math.random() * 2000),
          closingRank: closingRank + Math.floor(closingRank * 0.3),
        });
      }
    }
  }

  await prisma.predictorData.createMany({ data: predictorRecords });
  console.log(`✅ Created ${predictorRecords.length} predictor data entries`);

  // ─── Create Reviews ───────────────────────────────────────────────────────
  const reviewTemplates = [
    { rating: 5, title: "Outstanding institution", content: "World-class faculty, excellent research facilities, and an amazing campus. The peer group is incredibly talented and motivating. Placements are top-notch with global companies recruiting regularly." },
    { rating: 4, title: "Great experience overall", content: "Very good academic curriculum and supportive faculty. The campus life is vibrant with numerous clubs and societies. Infrastructure could be improved in some areas but overall a highly recommended institution." },
    { rating: 4.5, title: "Excellent academics and placements", content: "The academic rigor is challenging but rewarding. Labs are well equipped and professors are leaders in their fields. The alumni network is strong and helpful for career guidance and placement preparation." },
    { rating: 3.5, title: "Good but has scope for improvement", content: "Decent academic experience with some very good professors. Campus facilities are adequate but need modernization. Placement cell is active and brings good companies. Food quality in hostels could be much better." },
  ];

  const reviewRecords = [];
  for (const college of colleges) {
    for (let i = 0; i < 2; i++) {
      const template = reviewTemplates[i % reviewTemplates.length];
      reviewRecords.push({
        userId: users[i].id,
        collegeId: college.id,
        rating: template.rating,
        title: template.title,
        content: template.content,
      });
    }
  }

  await prisma.review.createMany({ data: reviewRecords });
  console.log(`✅ Created ${reviewRecords.length} reviews`);

  // ─── Create Questions & Answers ───────────────────────────────────────────
  for (const college of colleges.slice(0, 6)) {
    const question = await prisma.question.create({
      data: {
        userId: users[0].id,
        collegeId: college.id,
        title: `How is the placement scenario in ${college.name} for CS branch?`,
        body: `I am considering ${college.name} for B.Tech CSE. Can anyone share their experience about the placement process, top recruiters, and average packages for the Computer Science department?`,
        answerCount: 1,
      },
    });

    await prisma.answer.create({
      data: {
        userId: users[1].id,
        questionId: question.id,
        body: `I graduated from ${college.name} CSE branch. The placements are excellent with companies like Google, Microsoft, Amazon, Goldman Sachs, and many startups visiting campus. The average package has been growing year over year. The placement cell is very active and provides extensive preparation support including mock interviews and resume reviews.`,
        voteScore: 3,
      },
    });
  }

  console.log("✅ Created questions and answers");

  // ─── Summary ──────────────────────────────────────────────────────────────
  const counts = {
    users: await prisma.user.count(),
    colleges: await prisma.college.count(),
    courses: await prisma.course.count(),
    placements: await prisma.placement.count(),
    predictorData: await prisma.predictorData.count(),
    reviews: await prisma.review.count(),
    questions: await prisma.question.count(),
    answers: await prisma.answer.count(),
  };

  console.log("\n📊 Seed Summary:");
  console.table(counts);
  console.log("\n✨ Seed complete!");
  console.log("\n🔑 Test credentials:");
  console.log("   Email: rahul@example.com | Password: Password1 (USER)");
  console.log("   Email: priya@example.com | Password: Password1 (ALUMNI)");
  console.log("   Email: admin@example.com | Password: Password1 (ADMIN)");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
