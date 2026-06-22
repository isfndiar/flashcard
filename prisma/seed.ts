import 'dotenv/config'
import { PrismaClient } from '../src/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
})

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // Seed categories with upsert
  const categories = [
    { name: 'Food & Drink', slug: 'food-drink', icon: '🍔' },
    { name: 'Animals', slug: 'animals', icon: '🐾' },
    { name: 'Daily Life', slug: 'daily-life', icon: '🏠' },
    { name: 'Business', slug: 'business', icon: '💼' },
    { name: 'Travel', slug: 'travel', icon: '✈️' },
    { name: 'Technology', slug: 'technology', icon: '💻' },
    { name: 'Education', slug: 'education', icon: '📚' },
    { name: 'Health & Fitness', slug: 'health-fitness', icon: '💪' },
    { name: 'Sports', slug: 'sports', icon: '⚽' },
    { name: 'Nature', slug: 'nature', icon: '🌿' },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, icon: category.icon },
      create: category,
    })
  }

  console.log('Seeded 10 categories')

  // Seed flashcards for each category (delete and recreate for idempotency)
  await prisma.flashcard.deleteMany()
  console.log('Cleared existing flashcards')

  const flashcardsByCategory: Record<string, Array<{ english: string; indonesian: string; example: string }>> = {
    'food-drink': [
      { english: 'Appetizer', indonesian: 'Hidangan pembuka', example: 'We ordered an appetizer before the main course.' },
      { english: 'Beverage', indonesian: 'Minuman', example: 'Would you like a hot or cold beverage?' },
      { english: 'Cuisine', indonesian: 'Masakan', example: 'Indonesian cuisine is known for its rich spices.' },
      { english: 'Dessert', indonesian: 'Hidangan penutup', example: 'She ordered chocolate cake for dessert.' },
      { english: 'Entree', indonesian: 'Hidangan utama', example: 'The entree was grilled salmon with vegetables.' },
      { english: 'Garnish', indonesian: 'Hiasan makanan', example: 'The chef added a garnish of parsley to the plate.' },
      { english: 'Ingredient', indonesian: 'Bahan makanan', example: 'What are the ingredients in this recipe?' },
      { english: 'Nutritious', indonesian: 'Bergizi', example: 'Avocado is a very nutritious food.' },
      { english: 'Palatable', indonesian: 'Enak dimakan', example: 'The soup was surprisingly palatable.' },
      { english: 'Portion', indonesian: 'Porsi', example: 'The restaurant serves generous portions.' },
      { english: 'Seasoning', indonesian: 'Bumbu', example: 'Add more seasoning to make it tastier.' },
      { english: 'Sustenance', indonesian: 'Makanan', example: 'Food is basic sustenance for survival.' },
      { english: 'Utensil', indonesian: 'Peralatan makan', example: 'Please put the utensils in the drawer.' },
      { english: 'Wholesome', indonesian: 'Sehat dan bergizi', example: 'She prepares wholesome meals for her family.' },
      { english: 'Culinary', indonesian: 'Kuliner', example: 'Paris is famous for its culinary scene.' },
    ],
    animals: [
      { english: 'Amphibian', indonesian: 'Amfibi', example: 'Frogs are amphibians that live both in water and on land.' },
      { english: 'Camouflage', indonesian: 'Kamuflase', example: 'The chameleon uses camouflage to hide from predators.' },
      { english: 'Carnivore', indonesian: 'Karnivora', example: 'Lions are carnivores that hunt in groups.' },
      { english: 'Domesticated', indonesian: 'Dijinakkan', example: 'Dogs have been domesticated for thousands of years.' },
      { english: 'Endangered', indonesian: 'Terancam punah', example: 'The Sumatran tiger is an endangered species.' },
      { english: 'Habitat', indonesian: 'Habitat', example: 'The rainforest is the natural habitat of orangutans.' },
      { english: 'Herbivore', indonesian: 'Herbivora', example: 'Elephants are herbivores that eat plants.' },
      { english: 'Hibernate', indonesian: 'Hibernasi', example: 'Bears hibernate during the cold winter months.' },
      { english: 'Migrate', indonesian: 'Migrasi', example: 'Birds migrate south in the winter.' },
      { english: 'Nocturnal', indonesian: 'Nokturnal', example: 'Owls are nocturnal animals that hunt at night.' },
      { english: 'Omnivore', indonesian: 'Omnivora', example: 'Humans are omnivores that eat both plants and meat.' },
      { english: 'Predator', indonesian: 'Pemangsa', example: 'The shark is a top predator in the ocean.' },
      { english: 'Prey', indonesian: 'Mangsa', example: 'The rabbit tried to escape from its prey.' },
      { english: 'Species', indonesian: 'Spesies', example: 'There are over 300 species of parrots in the world.' },
      { english: 'Vertebrate', indonesian: 'Vertebrata', example: 'Mammals are vertebrates with backbones.' },
    ],
    'daily-life': [
      { english: 'Accomplish', indonesian: 'Mencapai', example: 'She accomplished all her goals this year.' },
      { english: 'Appointment', indonesian: 'Janji temu', example: 'I have a dentist appointment at 3 PM.' },
      { english: 'Chore', indonesian: 'Pekerjaan rumah tangga', example: 'Doing the dishes is my least favorite chore.' },
      { english: 'Commute', indonesian: 'Perjalanan kerja', example: 'My commute takes about 45 minutes each way.' },
      { english: 'Errand', indonesian: 'Urusan', example: 'I need to run some errands after work.' },
      { english: 'Grocery', indonesian: 'Bahan makanan', example: 'Let\'s go to the grocery store to buy milk.' },
      { english: 'Household', indonesian: 'Rumah tangga', example: 'We need to manage our household budget carefully.' },
      { english: 'Leisure', indonesian: 'Waktu luang', example: 'Reading is my favorite leisure activity.' },
      { english: 'Maintenance', indonesian: 'Perawatan', example: 'The car needs regular maintenance to run smoothly.' },
      { english: 'Neighborhood', indonesian: 'Lingkungan', example: 'Our neighborhood has a community garden.' },
      { english: 'Obligation', indonesian: 'Kewajiban', example: 'I have many obligations to fulfill this week.' },
      { english: 'Punctual', indonesian: 'Tepat waktu', example: 'Being punctual shows respect for others\' time.' },
      { english: 'Routine', indonesian: 'Rutinitas', example: 'My morning routine includes exercise and breakfast.' },
      { english: 'Schedule', indonesian: 'Jadwal', example: 'Let me check my schedule for next week.' },
      { english: 'Utilities', indonesian: 'Utilitas', example: 'We need to pay the utilities bill by Friday.' },
    ],
    business: [
      { english: 'Acquisition', indonesian: 'Akuisisi', example: 'The company announced a major acquisition last month.' },
      { english: 'Asset', indonesian: 'Aset', example: 'Real estate is a valuable long-term asset.' },
      { english: 'Bankruptcy', indonesian: 'Kebangkrutan', example: 'The company filed for bankruptcy due to debts.' },
      { english: 'Collaborate', indonesian: 'Berkolaborasi', example: 'We need to collaborate with our partners on this project.' },
      { english: 'Competitive', indonesian: 'Kompetitif', example: 'The market is highly competitive right now.' },
      { english: 'Compliance', indonesian: 'Kepatuhan', example: 'Compliance with regulations is mandatory.' },
      { english: 'Dividend', indonesian: 'Dividen', example: 'Shareholders received a generous dividend this quarter.' },
      { english: 'Entrepreneur', indonesian: 'Pengusaha', example: 'She is a successful entrepreneur who started three companies.' },
      { english: 'Equity', indonesian: 'Ekuitas', example: 'The firm raised equity funding from investors.' },
      { english: 'Expenditure', indonesian: 'Pengeluaran', example: 'We need to reduce our expenditure this quarter.' },
      { english: 'Innovation', indonesian: 'Inovasi', example: 'Innovation drives business growth in competitive markets.' },
      { english: 'Liability', indonesian: 'Kewajiban', example: 'The company has significant liabilities on its balance sheet.' },
      { english: 'Negotiate', indonesian: 'Bernegosiasi', example: 'We need to negotiate better terms with suppliers.' },
      { english: 'Revenue', indonesian: 'Pendapatan', example: 'The company\'s revenue grew by 20% this year.' },
      { english: 'Stakeholder', indonesian: 'Pemangku kepentingan', example: 'All stakeholders were invited to the annual meeting.' },
      { english: 'Strategy', indonesian: 'Strategi', example: 'We developed a new marketing strategy for the product launch.' },
    ],
    travel: [
      { english: 'Accommodation', indonesian: 'Akomodasi', example: 'We booked accommodation near the beach.' },
      { english: 'Boarding pass', indonesian: 'Kartu naik pesawat', example: 'Please show your boarding pass at the gate.' },
      { english: 'Customs', indonesian: 'Bea cukai', example: 'You must declare goods at customs when entering the country.' },
      { english: 'Destination', indonesian: 'Tujuan', example: 'Bali is a popular tourist destination.' },
      { english: 'Embark', indonesian: 'Berangkat', example: 'We will embark on our journey at dawn.' },
      { english: 'Excursion', indonesian: 'Wisata', example: 'The hotel offers a boat excursion to nearby islands.' },
      { english: 'Itinerary', indonesian: 'Rencana perjalanan', example: 'Let me check our itinerary for tomorrow.' },
      { english: 'Layover', indonesian: 'Transit', example: 'We have a 4-hour layover in Singapore.' },
      { english: 'Local', indonesian: 'Lokal', example: 'Ask a local for the best restaurant recommendations.' },
      { english: 'Passport', indonesian: 'Paspor', example: 'Make sure your passport is valid before traveling.' },
      { english: 'Reservation', indonesian: 'Reservasi', example: 'I made a reservation at the hotel for two nights.' },
      { english: 'Scenic', indonesian: 'Indah', example: 'The scenic route takes longer but the views are amazing.' },
      { english: 'Souvenir', indonesian: 'Suvenir', example: 'I bought souvenirs for my friends back home.' },
      { english: 'Tourist', indonesian: 'Turis', example: 'The museum attracts many tourists every year.' },
      { english: 'Visa', indonesian: 'Visa', example: 'You need a visa to enter some countries.' },
    ],
    technology: [
      { english: 'Algorithm', indonesian: 'Algoritma', example: 'The search engine uses a complex algorithm to rank results.' },
      { english: 'Bandwidth', indonesian: 'Lebar pita', example: 'Streaming requires a lot of bandwidth.' },
      { english: 'Cloud computing', indonesian: 'Komputasi awan', example: 'Many companies use cloud computing for data storage.' },
      { english: 'Cybersecurity', indonesian: 'Keamanan siber', example: 'Cybersecurity is crucial for protecting sensitive data.' },
      { english: 'Database', indonesian: 'Basis data', example: 'The application stores user information in a database.' },
      { english: 'Encryption', indonesian: 'Enkripsi', example: 'Encryption protects data from unauthorized access.' },
      { english: 'Firmware', indonesian: 'Perangkat tegar', example: 'Update the firmware to fix the security vulnerability.' },
      { english: 'Hardware', indonesian: 'Perangkat keras', example: 'The new hardware is faster and more efficient.' },
      { english: 'Interface', indonesian: 'Antarmuka', example: 'The user interface should be intuitive and easy to navigate.' },
      { english: 'Malware', indonesian: 'Perangkat lunak jahat', example: 'Antivirus software protects against malware.' },
      { english: 'Network', indonesian: 'Jaringan', example: 'The office network was upgraded to improve speed.' },
      { english: 'Operating system', indonesian: 'Sistem operasi', example: 'Windows and Linux are popular operating systems.' },
      { english: 'Processor', indonesian: 'Prosesor', example: 'The new processor handles multiple tasks simultaneously.' },
      { english: 'Scalable', indonesian: 'Dapat diperluas', example: 'The system must be scalable to handle growth.' },
      { english: 'Virtualization', indonesian: 'Virtualisasi', example: 'Virtualization allows multiple servers on one machine.' },
    ],
    education: [
      { english: 'Academic', indonesian: 'Akademis', example: 'She has excellent academic achievements.' },
      { english: 'Curriculum', indonesian: 'Kurikulum', example: 'The school updated its curriculum this year.' },
      { english: 'Dissertation', indonesian: 'Disertasi', example: 'He is writing his dissertation on climate change.' },
      { english: 'Enrollment', indonesian: 'Pendaftaran', example: 'Student enrollment has increased by 10% this semester.' },
      { english: 'Examination', indonesian: 'Ujian', example: 'The final examination covers all topics from the semester.' },
      { english: 'Faculty', indonesian: 'Fakultas', example: 'The faculty of engineering has 200 professors.' },
      { english: 'Graduate', indonesian: 'Lulusan', example: 'She graduated with honors from university.' },
      { english: 'Hypothesis', indonesian: 'Hipotesis', example: 'The research tested the hypothesis about learning methods.' },
      { english: 'Knowledge', indonesian: 'Pengetahuan', example: 'Education is the key to acquiring knowledge.' },
      { english: 'Lecture', indonesian: 'Kuliah', example: 'The professor gave an interesting lecture on history.' },
      { english: 'Methodology', indonesian: 'Metodologi', example: 'The research methodology was peer-reviewed.' },
      { english: 'Plagiarism', indonesian: 'Plagiarisme', example: 'Plagiarism is a serious offense in academic writing.' },
      { english: 'Scholarship', indonesian: 'Beasiswa', example: 'She received a scholarship to study abroad.' },
      { english: 'Thesis', indonesian: 'Tesis', example: 'He defended his thesis successfully.' },
      { english: 'Undergraduate', indonesian: 'Sarjana', example: 'She is an undergraduate student majoring in biology.' },
    ],
    'health-fitness': [
      { english: 'Aerobic', indonesian: 'Aerobik', example: 'Aerobic exercise improves cardiovascular health.' },
      { english: 'Antioxidant', indonesian: 'Antioksidan', example: 'Berries are rich in antioxidants.' },
      { english: 'BMI', indonesian: 'Indeks Massa Tubuh', example: 'Your BMI indicates a healthy weight range.' },
      { english: 'Calorie', indonesian: 'Kalori', example: 'You should track your daily calorie intake.' },
      { english: 'Cardiovascular', indonesian: 'Kardiovaskular', example: 'Running improves cardiovascular endurance.' },
      { english: 'Diagnosis', indonesian: 'Diagnosis', example: 'The doctor made a diagnosis after the examination.' },
      { english: 'Endurance', indonesian: 'Daya tahan', example: 'Marathon running requires great endurance.' },
      { english: 'Flexibility', indonesian: 'Fleksibilitas', example: 'Yoga improves flexibility and balance.' },
      { english: 'Hydration', indonesian: 'Hidrasi', example: 'Proper hydration is essential for athletic performance.' },
      { english: 'Immunity', indonesian: 'Kekebalan', example: 'Vaccines help build immunity against diseases.' },
      { english: 'Metabolism', indonesian: 'Metabolisme', example: 'Exercise can boost your metabolism.' },
      { english: 'Nutrition', indonesian: 'Nutrisi', example: 'Good nutrition is the foundation of a healthy lifestyle.' },
      { english: 'Obesity', indonesian: 'Obesitas', example: 'Obesity increases the risk of heart disease.' },
      { english: 'Physician', indonesian: 'Dokter', example: 'The physician prescribed antibiotics for the infection.' },
      { english: 'Wellness', indonesian: 'Kesejahteraan', example: 'The company offers a wellness program for employees.' },
    ],
    sports: [
      { english: 'Agility', indonesian: 'Kelincahan', example: 'Agility is crucial for soccer players.' },
      { english: 'Athlete', indonesian: 'Atlet', example: 'She is a professional athlete competing internationally.' },
      { english: 'Championship', indonesian: 'Kejuaraan', example: 'The team won the championship last year.' },
      { english: 'Coach', indonesian: 'Pelatih', example: 'The coach designed a rigorous training program.' },
      { english: 'Competition', indonesian: 'Kompetisi', example: 'The competition was fierce but fair.' },
      { english: 'Discipline', indonesian: 'Disiplin', example: 'Sports require discipline and dedication.' },
      { english: 'Equipment', indonesian: 'Peralatan', example: 'Proper equipment is essential for safety in sports.' },
      { english: 'Fitness', indonesian: 'Kebugaran', example: 'Regular exercise improves overall fitness.' },
      { english: 'Goal', indonesian: 'Gol', example: 'He scored the winning goal in the final minute.' },
      { english: 'Injury', indonesian: 'Cedera', example: 'The player suffered an injury during practice.' },
      { english: 'Marathon', indonesian: 'Maraton', example: 'She completed her first marathon in under 4 hours.' },
      { english: 'Performance', indonesian: 'Performa', example: 'His performance improved significantly this season.' },
      { english: 'Referee', indonesian: 'Wasit', example: 'The referee made a controversial decision.' },
      { english: 'Stamina', indonesian: 'Stamina', example: 'Building stamina takes consistent training.' },
      { english: 'Tournament', indonesian: 'Turnamen', example: 'The tennis tournament attracted top players worldwide.' },
    ],
    nature: [
      { english: 'Atmosphere', indonesian: 'Atmosfer', example: 'The atmosphere protects Earth from harmful radiation.' },
      { english: 'Biodiversity', indonesian: 'Keanekaragaman hayati', example: 'The rainforest has incredible biodiversity.' },
      { english: 'Climate', indonesian: 'Iklim', example: 'Climate change affects weather patterns globally.' },
      { english: 'Conservation', indonesian: 'Konservasi', example: 'Conservation efforts protect endangered species.' },
      { english: 'Drought', indonesian: 'Kekeringan', example: 'The region experienced a severe drought last summer.' },
      { english: 'Ecosystem', indonesian: 'Ekosistem', example: 'Coral reefs are complex marine ecosystems.' },
      { english: 'Environment', indonesian: 'Lingkungan', example: 'We must protect the environment for future generations.' },
      { english: 'Erosion', indonesian: 'Erosi', example: 'Soil erosion can damage agricultural land.' },
      { english: 'Geothermal', indonesian: 'Panas bumi', example: 'Iceland uses geothermal energy for heating.' },
      { english: 'Hurricane', indonesian: 'Badai', example: 'The hurricane caused widespread destruction.' },
      { english: 'Landscape', indonesian: 'Lansekap', example: 'The mountain landscape was breathtaking.' },
      { english: 'Precipitation', indonesian: 'Curah hujan', example: 'Annual precipitation varies by region.' },
      { english: 'Sustainability', indonesian: 'Keberlanjutan', example: 'Sustainability is important for long-term development.' },
      { english: 'Tsunami', indonesian: 'Tsunami', example: 'The tsunami warning system saved many lives.' },
      { english: 'Wildlife', indonesian: 'Satwa liar', example: 'The national park protects diverse wildlife.' },
    ],
  }

  for (const [categorySlug, cards] of Object.entries(flashcardsByCategory)) {
    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    })

    if (!category) continue

    await prisma.flashcard.createMany({
      data: cards.map((card) => ({
        english: card.english,
        indonesian: card.indonesian,
        example: card.example,
        categoryId: category.id,
      })),
    })
  }

  console.log('Seeded 150 flashcards (15 per category)')

  // Seed default settings
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      apiBase: 'http://localhost:20128/v1',
      modelName: 'orca/orcarouter/auto',
    },
  })

  console.log('Seeded default settings')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
    await pool.end()
  })