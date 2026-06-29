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

  const flashcardsByCategory: Record<string, Array<{ english: string; indonesian: string; example: string; indonesianExample: string }>> = {
    'food-drink': [
      { english: 'Appetizer', indonesian: 'Hidangan pembuka', example: 'We ordered an appetizer before the main course.', indonesianExample: 'Kami memesan hidangan pembuka sebelum hidangan utama.' },
      { english: 'Beverage', indonesian: 'Minuman', example: 'Would you like a hot or cold beverage?', indonesianExample: 'Apakah Anda ingin minuman panas atau dingin?' },
      { english: 'Cuisine', indonesian: 'Masakan', example: 'Indonesian cuisine is known for its rich spices.', indonesianExample: 'Masakan Indonesia terkenal dengan rempah-rempahnya yang kaya.' },
      { english: 'Dessert', indonesian: 'Hidangan penutup', example: 'She ordered chocolate cake for dessert.', indonesianExample: 'Dia memesan kue cokelat untuk hidangan penutup.' },
      { english: 'Entree', indonesian: 'Hidangan utama', example: 'The entree was grilled salmon with vegetables.', indonesianExample: 'Hidangan utamanya adalah salmon panggang dengan sayuran.' },
      { english: 'Garnish', indonesian: 'Hiasan makanan', example: 'The chef added a garnish of parsley to the plate.', indonesianExample: 'Koki menambahkan hiasan peterseli ke piring.' },
      { english: 'Ingredient', indonesian: 'Bahan makanan', example: 'What are the ingredients in this recipe?', indonesianExample: 'Apa saja bahan-bahan dalam resep ini?' },
      { english: 'Nutritious', indonesian: 'Bergizi', example: 'Avocado is a very nutritious food.', indonesianExample: 'Alpukat adalah makanan yang sangat bergizi.' },
      { english: 'Palatable', indonesian: 'Enak dimakan', example: 'The soup was surprisingly palatable.', indonesianExample: 'Sup itu ternyata sangat enak dimakan.' },
      { english: 'Portion', indonesian: 'Porsi', example: 'The restaurant serves generous portions.', indonesianExample: 'Restoran itu menyajikan porsi yang besar.' },
      { english: 'Seasoning', indonesian: 'Bumbu', example: 'Add more seasoning to make it tastier.', indonesianExample: 'Tambahkan bumbu lagi untuk membuatnya lebih enak.' },
      { english: 'Sustenance', indonesian: 'Makanan', example: 'Food is basic sustenance for survival.', indonesianExample: 'Makanan adalah kebutuhan dasar untuk bertahan hidup.' },
      { english: 'Utensil', indonesian: 'Peralatan makan', example: 'Please put the utensils in the drawer.', indonesianExample: 'Tolong taruh peralatan makan di laci.' },
      { english: 'Wholesome', indonesian: 'Sehat dan bergizi', example: 'She prepares wholesome meals for her family.', indonesianExample: 'Dia menyiapkan makanan sehat dan bergizi untuk keluarganya.' },
      { english: 'Culinary', indonesian: 'Kuliner', example: 'Paris is famous for its culinary scene.', indonesianExample: 'Paris terkenal dengan scene kulinernya.' },
      { english: 'Fermentation', indonesian: 'Fermentasi', example: 'Fermentation is used to make yogurt and kimchi.', indonesianExample: 'Fermentasi digunakan untuk membuat yogurt dan kimchi.' },
      { english: 'Aromatic', indonesian: 'Aromatik', example: 'The aromatic herbs filled the kitchen with a pleasant smell.', indonesianExample: 'Herba aromatik memenuhi dapur dengan bau yang menyenangkan.' },
      { english: 'Gluten', indonesian: 'Gluten', example: 'Many people choose gluten-free products for dietary reasons.', indonesianExample: 'Banyak orang memilih produk bebas gluten untuk alasan diet.' },
      { english: 'Marinate', indonesian: 'Merendam bumbu', example: 'Let the chicken marinate overnight for better flavor.', indonesianExample: 'Biarkan ayam terendam bumbu semalaman untuk rasa yang lebih baik.' },
      { english: 'Emulsify', indonesian: 'Mengemulsi', example: 'Whisk vigorously to emulsify the oil and vinegar.', indonesianExample: 'Kocok dengan kuat untuk mengemulsi minyak dan cuka.' },
      { english: 'Edible', indonesian: 'Dapat dimakan', example: 'These mushrooms are not edible and can be poisonous.', indonesianExample: 'Jamur-jamur ini tidak dapat dimakan dan bisa beracun.' },
      { english: 'Appetite', indonesian: 'Nafsu makan', example: 'The fresh air gave me a hearty appetite.', indonesianExample: 'Udara segar memberikan nafsu makan yang besar.' },
      { english: 'Roast', indonesian: 'Memanggang', example: 'We decided to roast the vegetables for dinner.', indonesianExample: 'Kami memutuskan untuk memanggang sayuran untuk makan malam.' },
      { english: 'Simmer', indonesian: 'Mendidih perlahan', example: 'Let the soup simmer for 20 minutes to develop flavors.', indonesianExample: 'Biarkan sup mendidih perlahan selama 20 menit untuk mengembangkan rasa.' },
      { english: 'Rancid', indonesian: 'Tengik', example: 'The oil went rancid after being left out too long.', indonesianExample: 'Minyak itu menjadi tengik setelah dibiarkan terlalu lama.' },
    ],
    animals: [
      { english: 'Amphibian', indonesian: 'Amfibi', example: 'Frogs are amphibians that live both in water and on land.', indonesianExample: 'Katak adalah amfibi yang hidup di air dan di darat.' },
      { english: 'Camouflage', indonesian: 'Kamuflase', example: 'The chameleon uses camouflage to hide from predators.', indonesianExample: 'Bunglon menggunakan kamuflase untuk bersembunyi dari predator.' },
      { english: 'Carnivore', indonesian: 'Karnivora', example: 'Lions are carnivores that hunt in groups.', indonesianExample: 'Singa adalah karnivora yang berburu dalam kelompok.' },
      { english: 'Domesticated', indonesian: 'Dijinakkan', example: 'Dogs have been domesticated for thousands of years.', indonesianExample: 'Anjing telah dijinakkan selama ribuan tahun.' },
      { english: 'Endangered', indonesian: 'Terancam punah', example: 'The Sumatran tiger is an endangered species.', indonesianExample: 'Harimau Sumatera adalah spesies yang terancam punah.' },
      { english: 'Habitat', indonesian: 'Habitat', example: 'The rainforest is the natural habitat of orangutans.', indonesianExample: 'Hutan hujan adalah habitat alami orangutan.' },
      { english: 'Herbivore', indonesian: 'Herbivora', example: 'Elephants are herbivores that eat plants.', indonesianExample: 'Gajah adalah herbivora yang makan tumbuhan.' },
      { english: 'Hibernate', indonesian: 'Hibernasi', example: 'Bears hibernate during the cold winter months.', indonesianExample: 'Beruang hibernasi selama bulan-bulan musim dingin.' },
      { english: 'Migrate', indonesian: 'Migrasi', example: 'Birds migrate south in the winter.', indonesianExample: 'Burung bermigrasi ke selatan saat musim dingin.' },
      { english: 'Nocturnal', indonesian: 'Nokturnal', example: 'Owls are nocturnal animals that hunt at night.', indonesianExample: 'Burung hantu adalah hewan nokturnal yang berburu di malam hari.' },
      { english: 'Omnivore', indonesian: 'Omnivora', example: 'Humans are omnivores that eat both plants and meat.', indonesianExample: 'Manusia adalah omnivora yang makan tumbuhan dan daging.' },
      { english: 'Predator', indonesian: 'Pemangsa', example: 'The shark is a top predator in the ocean.', indonesianExample: 'Hiu adalah pemangsa puncak di lautan.' },
      { english: 'Prey', indonesian: 'Mangsa', example: 'The rabbit tried to escape from its prey.', indonesianExample: 'Kelinci mencoba melarikan diri dari pemangsanya.' },
      { english: 'Species', indonesian: 'Spesies', example: 'There are over 300 species of parrots in the world.', indonesianExample: 'Ada lebih dari 300 spesies burung beo di dunia.' },
      { english: 'Vertebrate', indonesian: 'Vertebrata', example: 'Mammals are vertebrates with backbones.', indonesianExample: 'Mamalia adalah vertebrata dengan tulang belakang.' },
      { english: 'Poach', indonesian: 'Perburuan liar', example: 'Poaching threatens the survival of many rare species.', indonesianExample: 'Perburuan liar mengancam kelangsungan hidup banyak spesies langka.' },
      { english: 'Domestic', indonesian: 'Peliharaan rumahan', example: 'Cats and dogs are the most common domestic animals.', indonesianExample: 'Kucing dan anjing adalah hewan peliharaan rumahan yang paling umum.' },
      { english: 'Scavenger', indonesian: 'Pemakan bangkai', example: 'Vultures are scavengers that clean up dead carcasses.', indonesianExample: 'Burung bangkai adalah pemakan bangkai yang membersihkan sisa-sisa tubuh.' },
      { english: 'Venomous', indonesian: 'Berbisa', example: 'The cobra is a highly venomous snake species.', indonesianExample: 'Kobra adalah spesies ular yang sangat berbisa.' },
      { english: 'Flock', indonesian: 'Kawanan burung', example: 'A flock of geese flew across the evening sky.', indonesianExample: 'Sekawanan angsa terbang melintasi langit senja.' },
      { english: 'Mammal', indonesian: 'Mamalia', example: 'Whales are marine mammals that breathe air.', indonesianExample: 'Paus adalah mamalia laut yang bernapas udara.' },
      { english: 'Rodent', indonesian: 'Hewan pengerat', example: 'Rats and mice are common rodents found in cities.', indonesianExample: 'Tikus dan tetikus adalah hewan pengerat yang umum ditemukan di kota.' },
      { english: 'Insectivore', indonesian: 'Pemakan serangga', example: 'Hedgehogs are insectivores that eat bugs and worms.', indonesianExample: 'Landak adalah pemakan serangga yang memakan serangga dan cacing.' },
      { english: 'Canine', indonesian: 'Anjing/Serigala', example: 'Wolves and foxes belong to the canine family.', indonesianExample: 'Serigala dan rubah termasuk keluarga anjing.' },
      { english: 'Feline', indonesian: 'Kucing besar', example: 'Tigers and lions are part of the feline family.', indonesianExample: 'Harimau dan singa adalah bagian dari keluarga kucing besar.' },
    ],
    'daily-life': [
      { english: 'Accomplish', indonesian: 'Mencapai', example: 'She accomplished all her goals this year.', indonesianExample: 'Dia mencapai semua tujuannya tahun ini.' },
      { english: 'Appointment', indonesian: 'Janji temu', example: 'I have a dentist appointment at 3 PM.', indonesianExample: 'Saya punya janji temu dokter gigi jam 3 sore.' },
      { english: 'Chore', indonesian: 'Pekerjaan rumah tangga', example: 'Doing the dishes is my least favorite chore.', indonesianExample: 'Mencuci piring adalah pekerjaan rumah yang paling tidak saya sukai.' },
      { english: 'Commute', indonesian: 'Perjalanan kerja', example: 'My commute takes about 45 minutes each way.', indonesianExample: 'Perjalanan kerja saya memakan waktu sekitar 45 menit per arah.' },
      { english: 'Errand', indonesian: 'Urusan', example: 'I need to run some errands after work.', indonesianExample: 'Saya perlu menyelesaikan beberapa urusan setelah kerja.' },
      { english: 'Grocery', indonesian: 'Bahan makanan', example: 'Let\'s go to the grocery store to buy milk.', indonesianExample: 'Ayo pergi ke toko bahan makanan untuk membeli susu.' },
      { english: 'Household', indonesian: 'Rumah tangga', example: 'We need to manage our household budget carefully.', indonesianExample: 'Kami perlu mengelola anggaran rumah tangga dengan hati-hati.' },
      { english: 'Leisure', indonesian: 'Waktu luang', example: 'Reading is my favorite leisure activity.', indonesianExample: 'Membaca adalah aktivitas waktu luang favorit saya.' },
      { english: 'Maintenance', indonesian: 'Perawatan', example: 'The car needs regular maintenance to run smoothly.', indonesianExample: 'Mobil membutuhkan perawatan rutin untuk berjalan lancar.' },
      { english: 'Neighborhood', indonesian: 'Lingkungan', example: 'Our neighborhood has a community garden.', indonesianExample: 'Lingkungan kami memiliki kebun komunitas.' },
      { english: 'Obligation', indonesian: 'Kewajiban', example: 'I have many obligations to fulfill this week.', indonesianExample: 'Saya punya banyak kewajiban yang harus dipenuhi minggu ini.' },
      { english: 'Punctual', indonesian: 'Tepat waktu', example: 'Being punctual shows respect for others\' time.', indonesianExample: 'Tepat waktu menunjukkan rasa hormat terhadap waktu orang lain.' },
      { english: 'Routine', indonesian: 'Rutinitas', example: 'My morning routine includes exercise and breakfast.', indonesianExample: 'Rutinitas pagi saya termasuk olahraga dan sarapan.' },
      { english: 'Schedule', indonesian: 'Jadwal', example: 'Let me check my schedule for next week.', indonesianExample: 'Izinkan saya memeriksa jadwal saya untuk minggu depan.' },
      { english: 'Utilities', indonesian: 'Utilitas', example: 'We need to pay the utilities bill by Friday.', indonesianExample: 'Kami perlu membayar tagihan utilitas sebelum hari Jumat.' },
      { english: 'Snooze', indonesian: 'Tidur sebentar', example: 'I hit the snooze button three times this morning.', indonesianExample: 'Saya menekan tombol snooze tiga kali pagi ini.' },
      { english: 'Laundry', indonesian: 'Mencuci pakaian', example: 'I need to do the laundry before we run out of clean shirts.', indonesianExample: 'Saya perlu mencuci pakaian sebelum kami kehabisan kemeja bersih.' },
      { english: 'Clutter', indonesian: 'Kekacauan', example: 'The living room is full of clutter that needs organizing.', indonesianExample: 'Ruang tamu penuh dengan kekacauan yang perlu ditata.' },
      { english: 'Procrastinate', indonesian: 'Menunda-nunda', example: 'Stop procrastinating and finish your assignment.', indonesianExample: 'Berhenti menunda-nunda dan selesaikan tugasmu.' },
      { english: 'Hustle', indonesian: 'Kesibukan', example: 'The morning hustle of getting kids to school is exhausting.', indonesianExample: 'Kesibukan pagi mengantar anak-anak ke sekolah sangat melelahkan.' },
      { english: 'Reimburse', indonesian: 'Mengganti uang', example: 'The company will reimburse your travel expenses.', indonesianExample: 'Perusahaan akan mengganti biaya perjalanan Anda.' },
      { english: 'Overdue', indonesian: 'Terlambat', example: 'My library book is overdue by two weeks.', indonesianExample: 'Buku perpustakaan saya terlambat dua minggu.' },
      { english: 'Tidying', indonesian: 'Merapikan', example: 'She spent the afternoon tidying up the bedroom.', indonesianExample: 'Dia menghabiskan sore hari untuk merapikan kamar tidur.' },
      { english: 'Discard', indonesian: 'Membuang', example: 'Please discard any expired food from the refrigerator.', indonesianExample: 'Tolong buang makanan yang sudah kedaluwarsa dari kulkas.' },
      { english: 'Dwell', indonesian: 'Tinggal/Berdiam', example: 'They dwell in a small apartment in the city center.', indonesianExample: 'Mereka tinggal di apartemen kecil di pusat kota.' },
    ],
    business: [
      { english: 'Acquisition', indonesian: 'Akuisisi', example: 'The company announced a major acquisition last month.', indonesianExample: 'Perusahaan mengumumkan akuisisi besar bulan lalu.' },
      { english: 'Asset', indonesian: 'Aset', example: 'Real estate is a valuable long-term asset.', indonesianExample: 'Real estat adalah aset jangka panjang yang berharga.' },
      { english: 'Bankruptcy', indonesian: 'Kebangkrutan', example: 'The company filed for bankruptcy due to debts.', indonesianExample: 'Perusahaan mengajukan kebangkrutan karena utang.' },
      { english: 'Collaborate', indonesian: 'Berkolaborasi', example: 'We need to collaborate with our partners on this project.', indonesianExample: 'Kami perlu berkolaborasi dengan mitra kami dalam proyek ini.' },
      { english: 'Competitive', indonesian: 'Kompetitif', example: 'The market is highly competitive right now.', indonesianExample: 'Pasar saat ini sangat kompetitif.' },
      { english: 'Compliance', indonesian: 'Kepatuhan', example: 'Compliance with regulations is mandatory.', indonesianExample: 'Kepatuhan terhadap peraturan adalah wajib.' },
      { english: 'Dividend', indonesian: 'Dividen', example: 'Shareholders received a generous dividend this quarter.', indonesianExample: 'Pemegang saham menerima dividen yang murah hati kuartal ini.' },
      { english: 'Entrepreneur', indonesian: 'Pengusaha', example: 'She is a successful entrepreneur who started three companies.', indonesianExample: 'Dia adalah pengusaha sukses yang mendirikan tiga perusahaan.' },
      { english: 'Equity', indonesian: 'Ekuitas', example: 'The firm raised equity funding from investors.', indonesianExample: 'Firm tersebut mengumpulkan pendanaan ekuitas dari investor.' },
      { english: 'Expenditure', indonesian: 'Pengeluaran', example: 'We need to reduce our expenditure this quarter.', indonesianExample: 'Kami perlu mengurangi pengeluaran kuartal ini.' },
      { english: 'Innovation', indonesian: 'Inovasi', example: 'Innovation drives business growth in competitive markets.', indonesianExample: 'Inovasi mendorong pertumbuhan bisnis di pasar yang kompetitif.' },
      { english: 'Liability', indonesian: 'Kewajiban', example: 'The company has significant liabilities on its balance sheet.', indonesianExample: 'Perusahaan memiliki kewajiban yang signifikan di neraca keuangannya.' },
      { english: 'Negotiate', indonesian: 'Bernegosiasi', example: 'We need to negotiate better terms with suppliers.', indonesianExample: 'Kami perlu bernegosiasi untuk mendapatkan syarat yang lebih baik dengan pemasok.' },
      { english: 'Revenue', indonesian: 'Pendapatan', example: 'The company\'s revenue grew by 20% this year.', indonesianExample: 'Pendapatan perusahaan meningkat 20% tahun ini.' },
      { english: 'Stakeholder', indonesian: 'Pemangku kepentingan', example: 'All stakeholders were invited to the annual meeting.', indonesianExample: 'Semua pemangku kepentingan diundang ke rapat tahunan.' },
      { english: 'Strategy', indonesian: 'Strategi', example: 'We developed a new marketing strategy for the product launch.', indonesianExample: 'Kami mengembangkan strategi pemasaran baru untuk peluncuran produk.' },
      { english: 'Fiscal', indonesian: 'Fiskal', example: 'The fiscal year ends on December 31st.', indonesianExample: 'Tahun fiskal berakhir pada 31 Desember.' },
      { english: 'Depreciation', indonesian: 'Depresiasi', example: 'The equipment depreciation is calculated annually.', indonesianExample: 'Depresiasi peralatan dihitung setiap tahun.' },
      { english: 'Amortize', indonesian: 'Mengamortisasi', example: 'The company will amortize the loan over ten years.', indonesianExample: 'Perusahaan akan mengamortisasi pinjaman selama sepuluh tahun.' },
      { english: 'Liquidate', indonesian: 'Melikuidasi', example: 'They had to liquidate their inventory to pay creditors.', indonesianExample: 'Mereka harus melikuidasi inventaris mereka untuk membayar kreditur.' },
      { english: 'Merger', indonesian: 'Penggabungan', example: 'The merger between the two banks created the largest lender.', indonesianExample: 'Penggabungan kedua bank menciptakan pemberi pinjaman terbesar.' },
      { english: 'Underwrite', indonesian: 'Menjamin', example: 'The investment bank agreed to underwrite the IPO.', indonesianExample: 'Bank investasi setuju untuk menjamin IPO.' },
      { english: 'Diversify', indonesian: 'Diversifikasi', example: 'Investors should diversify their portfolio to reduce risk.', indonesianExample: 'Investor harus mendiversifikasi portofolio mereka untuk mengurangi risiko.' },
      { english: 'Franchise', indonesian: 'Waralaba', example: 'He opened a fast food franchise in the mall.', indonesianExample: 'Dia membuka waralaba makanan cepat saji di mal.' },
      { english: 'Insolvent', indonesian: 'Bangkrut', example: 'The company became insolvent and had to cease operations.', indonesianExample: 'Perusahaan menjadi bangkrut dan harus menghentikan operasi.' },
      { english: 'Audit', indonesian: 'Audit', example: 'The annual audit revealed some accounting irregularities.', indonesianExample: 'Audit tahunan mengungkap beberapa ketidakberesan akuntansi.' },
    ],
    travel: [
      { english: 'Accommodation', indonesian: 'Akomodasi', example: 'We booked accommodation near the beach.', indonesianExample: 'Kami memesan akomodasi di dekat pantai.' },
      { english: 'Boarding pass', indonesian: 'Kartu naik pesawat', example: 'Please show your boarding pass at the gate.', indonesianExample: 'Tolong tunjukkan kartu naik pesawat Anda di gerbang.' },
      { english: 'Customs', indonesian: 'Bea cukai', example: 'You must declare goods at customs when entering the country.', indonesianExample: 'Anda harus mendeklarasikan barang di bea cukai saat memasuki negara.' },
      { english: 'Destination', indonesian: 'Tujuan', example: 'Bali is a popular tourist destination.', indonesianExample: 'Bali adalah destinasi wisata yang populer.' },
      { english: 'Embark', indonesian: 'Berangkat', example: 'We will embark on our journey at dawn.', indonesianExample: 'Kami akan berangkat dalam perjalanan saat fajar.' },
      { english: 'Excursion', indonesian: 'Wisata', example: 'The hotel offers a boat excursion to nearby islands.', indonesianExample: 'Hotel menawarkan wisata perahu ke pulau-pulau terdekat.' },
      { english: 'Itinerary', indonesian: 'Rencana perjalanan', example: 'Let me check our itinerary for tomorrow.', indonesianExample: 'Izinkan saya memeriksa rencana perjalanan kita untuk besok.' },
      { english: 'Layover', indonesian: 'Transit', example: 'We have a 4-hour layover in Singapore.', indonesianExample: 'Kami transit selama 4 jam di Singapura.' },
      { english: 'Local', indonesian: 'Lokal', example: 'Ask a local for the best restaurant recommendations.', indonesianExample: 'Tanyakan kepada penduduk lokal untuk rekomendasi restoran terbaik.' },
      { english: 'Passport', indonesian: 'Paspor', example: 'Make sure your passport is valid before traveling.', indonesianExample: 'Pastikan paspor Anda masih berlaku sebelum bepergian.' },
      { english: 'Reservation', indonesian: 'Reservasi', example: 'I made a reservation at the hotel for two nights.', indonesianExample: 'Saya membuat reservasi di hotel untuk dua malam.' },
      { english: 'Scenic', indonesian: 'Indah', example: 'The scenic route takes longer but the views are amazing.', indonesianExample: 'Rute yang indah memakan waktu lebih lama tapi pemandangannya luar biasa.' },
      { english: 'Souvenir', indonesian: 'Suvenir', example: 'I bought souvenirs for my friends back home.', indonesianExample: 'Saya membeli suvenir untuk teman-teman di rumah.' },
      { english: 'Tourist', indonesian: 'Turis', example: 'The museum attracts many tourists every year.', indonesianExample: 'Museum menarik banyak turis setiap tahun.' },
      { english: 'Visa', indonesian: 'Visa', example: 'You need a visa to enter some countries.', indonesianExample: 'Anda membutuhkan visa untuk memasuki beberapa negara.' },
      { english: 'Backpacking', indonesian: 'Berwisata dengan ransel', example: 'She went backpacking across Southeast Asia for three months.', indonesianExample: 'Dia berwisata dengan ransel melintasi Asia Tenggara selama tiga bulan.' },
      { english: 'Cruise', indonesian: 'Pelayaran wisata', example: 'We went on a cruise around the Mediterranean islands.', indonesianExample: 'Kami melakukan pelayaran wisata mengelilingi pulau-pulau Mediterania.' },
      { english: 'Jet lag', indonesian: 'Mabuk waktu', example: 'I had terrible jet lag after the 15-hour flight.', indonesianExample: 'Saya mengalami jet lag yang parah setelah penerbangan 15 jam.' },
      { english: 'Expedition', indonesian: 'Ekspedisi', example: 'The expedition to the Arctic required careful preparation.', indonesianExample: 'Ekspedisi ke Arctic membutuhkan persiapan yang matang.' },
      { english: 'Voyage', indonesian: 'Pelayaran', example: 'The voyage across the Atlantic took two weeks.', indonesianExample: 'Pelayaran melintasi Atlantik memakan waktu dua minggu.' },
      { english: 'Nomad', indonesian: 'Pengembara', example: 'He lives as a digital nomad traveling from country to country.', indonesianExample: 'Dia hidup sebagai pengembara digital yang bepergian dari negara ke negara.' },
      { english: 'Check-in', indonesian: 'Daftar masuk', example: 'Online check-in saves time at the airport.', indonesianExample: 'Daftar masuk online menghemat waktu di bandara.' },
      { english: 'Detour', indonesian: 'Memutar', example: 'We took a detour to visit the old castle ruins.', indonesianExample: 'Kami memutar untuk mengunjungi reruntuhan istana tua.' },
      { english: 'Guide', indonesian: 'Pemandu wisata', example: 'The guide showed us the hidden gems of the city.', indonesianExample: 'Pemandu wisata menunjukkan permata tersembunyi kota kepada kami.' },
      { english: 'Sightseeing', indonesian: 'Jalan-jalan', example: 'We spent the day sightseeing around the old town.', indonesianExample: 'Kami menghabiskan hari untuk jalan-jalan di sekitar kota tua.' },
    ],
    technology: [
      { english: 'Algorithm', indonesian: 'Algoritma', example: 'The search engine uses a complex algorithm to rank results.', indonesianExample: 'Mesin pencari menggunakan algoritma kompleks untuk mengurutkan hasil.' },
      { english: 'Bandwidth', indonesian: 'Lebar pita', example: 'Streaming requires a lot of bandwidth.', indonesianExample: 'Streaming membutuhkan banyak lebar pita.' },
      { english: 'Cloud computing', indonesian: 'Komputasi awan', example: 'Many companies use cloud computing for data storage.', indonesianExample: 'Banyak perusahaan menggunakan komputasi awan untuk penyimpanan data.' },
      { english: 'Cybersecurity', indonesian: 'Keamanan siber', example: 'Cybersecurity is crucial for protecting sensitive data.', indonesianExample: 'Keamanan siber sangat penting untuk melindungi data sensitif.' },
      { english: 'Database', indonesian: 'Basis data', example: 'The application stores user information in a database.', indonesianExample: 'Aplikasi menyimpan informasi pengguna dalam basis data.' },
      { english: 'Encryption', indonesian: 'Enkripsi', example: 'Encryption protects data from unauthorized access.', indonesianExample: 'Enkripsi melindungi data dari akses yang tidak sah.' },
      { english: 'Firmware', indonesian: 'Perangkat tegar', example: 'Update the firmware to fix the security vulnerability.', indonesianExample: 'Perbarui perangkat tegar untuk memperbaiki kerentanan keamanan.' },
      { english: 'Hardware', indonesian: 'Perangkat keras', example: 'The new hardware is faster and more efficient.', indonesianExample: 'Perangkat keras baru lebih cepat dan lebih efisien.' },
      { english: 'Interface', indonesian: 'Antarmuka', example: 'The user interface should be intuitive and easy to navigate.', indonesianExample: 'Antarmuka pengguna harus intuitif dan mudah dinavigasi.' },
      { english: 'Malware', indonesian: 'Perangkat lunak jahat', example: 'Antivirus software protects against malware.', indonesianExample: 'Perangkat lunak antivirus melindungi dari perangkat lunak jahat.' },
      { english: 'Network', indonesian: 'Jaringan', example: 'The office network was upgraded to improve speed.', indonesianExample: 'Jaringan kantor ditingkatkan untuk meningkatkan kecepatan.' },
      { english: 'Operating system', indonesian: 'Sistem operasi', example: 'Windows and Linux are popular operating systems.', indonesianExample: 'Windows dan Linux adalah sistem operasi yang populer.' },
      { english: 'Processor', indonesian: 'Prosesor', example: 'The new processor handles multiple tasks simultaneously.', indonesianExample: 'Prosesor baru menangani banyak tugas secara bersamaan.' },
      { english: 'Scalable', indonesian: 'Dapat diperluas', example: 'The system must be scalable to handle growth.', indonesianExample: 'Sistem harus dapat diperluas untuk menangani pertumbuhan.' },
      { english: 'Virtualization', indonesian: 'Virtualisasi', example: 'Virtualization allows multiple servers on one machine.', indonesianExample: 'Virtualisasi memungkinkan banyak server dalam satu mesin.' },
      { english: 'Blockchain', indonesian: 'Rantai blok', example: 'Blockchain technology ensures transparent and secure transactions.', indonesianExample: 'Teknologi blockchain memastikan transaksi yang transparan dan aman.' },
      { english: 'Machine learning', indonesian: 'Pembelajaran mesin', example: 'Machine learning enables computers to learn from data patterns.', indonesianExample: 'Pembelajaran mesin memungkinkan komputer belajar dari pola data.' },
      { english: 'Protocol', indonesian: 'Protokol', example: 'The network protocol defines how data is transmitted.', indonesianExample: 'Protokol jaringan mendefinisikan bagaimana data ditransmisikan.' },
      { english: 'Latency', indonesian: 'Latensi', example: 'Low latency is critical for real-time gaming applications.', indonesianExample: 'Latensi rendah sangat penting untuk aplikasi game real-time.' },
      { english: 'Repository', indonesian: 'Repositori', example: 'The code is stored in a Git repository on GitHub.', indonesianExample: 'Kode disimpan dalam repositori Git di GitHub.' },
      { english: 'Cache', indonesian: 'Memori sementara', example: 'Clearing the browser cache can fix loading issues.', indonesianExample: 'Menghapus cache browser dapat memperbaiki masalah pemuatan.' },
      { english: 'Compile', indonesian: 'Mengompilasi', example: 'The developer needs to compile the source code before running it.', indonesianExample: 'Pengembang perlu mengompilasi kode sumber sebelum menjalankannya.' },
      { english: 'Authentication', indonesian: 'Autentikasi', example: 'Two-factor authentication adds an extra layer of security.', indonesianExample: 'Autentikasi dua faktor menambahkan lapisan keamanan ekstra.' },
      { english: 'Backup', indonesian: 'Cadangan', example: 'Always backup your data to prevent loss.', indonesianExample: 'Selalu cadangkan data Anda untuk mencegah kehilangan.' },
      { english: 'Debug', indonesian: 'Memperbaiki program', example: 'The programmer spent hours debugging the code.', indonesianExample: 'Programmer menghabiskan berjam-jam untuk memperbaiki kode.' },
    ],
    education: [
      { english: 'Academic', indonesian: 'Akademis', example: 'She has excellent academic achievements.', indonesianExample: 'Dia memiliki prestasi akademis yang sangat baik.' },
      { english: 'Curriculum', indonesian: 'Kurikulum', example: 'The school updated its curriculum this year.', indonesianExample: 'Sekolah memperbarui kurikulumnya tahun ini.' },
      { english: 'Dissertation', indonesian: 'Disertasi', example: 'He is writing his dissertation on climate change.', indonesianExample: 'Dia sedang menulis disertasinya tentang perubahan iklim.' },
      { english: 'Enrollment', indonesian: 'Pendaftaran', example: 'Student enrollment has increased by 10% this semester.', indonesianExample: 'Pendaftaran siswa meningkat 10% semester ini.' },
      { english: 'Examination', indonesian: 'Ujian', example: 'The final examination covers all topics from the semester.', indonesianExample: 'Ujian akhir mencakup semua topik dari semester ini.' },
      { english: 'Faculty', indonesian: 'Fakultas', example: 'The faculty of engineering has 200 professors.', indonesianExample: 'Fakultas teknik memiliki 200 profesor.' },
      { english: 'Graduate', indonesian: 'Lulusan', example: 'She graduated with honors from university.', indonesianExample: 'Dia lulus dengan predikat cum laude dari universitas.' },
      { english: 'Hypothesis', indonesian: 'Hipotesis', example: 'The research tested the hypothesis about learning methods.', indonesianExample: 'Penelitian menguji hipotesis tentang metode pembelajaran.' },
      { english: 'Knowledge', indonesian: 'Pengetahuan', example: 'Education is the key to acquiring knowledge.', indonesianExample: 'Pendidikan adalah kunci untuk memperoleh pengetahuan.' },
      { english: 'Lecture', indonesian: 'Kuliah', example: 'The professor gave an interesting lecture on history.', indonesianExample: 'Profesor memberikan kuliah yang menarik tentang sejarah.' },
      { english: 'Methodology', indonesian: 'Metodologi', example: 'The research methodology was peer-reviewed.', indonesianExample: 'Metodologi penelitian telah ditinjau oleh rekan sejawat.' },
      { english: 'Plagiarism', indonesian: 'Plagiarisme', example: 'Plagiarism is a serious offense in academic writing.', indonesianExample: 'Plagiarisme adalah pelanggaran serius dalam penulisan akademis.' },
      { english: 'Scholarship', indonesian: 'Beasiswa', example: 'She received a scholarship to study abroad.', indonesianExample: 'Dia menerima beasiswa untuk belajar di luar negeri.' },
      { english: 'Thesis', indonesian: 'Tesis', example: 'He defended his thesis successfully.', indonesianExample: 'Dia berhasil mempertahankan tesisnya.' },
      { english: 'Undergraduate', indonesian: 'Sarjana', example: 'She is an undergraduate student majoring in biology.', indonesianExample: 'Dia adalah mahasiswa sarjana yang mengambil jurusan biologi.' },
      { english: 'Pedagogy', indonesian: 'Pedagogi', example: 'Modern pedagogy emphasizes student-centered learning.', indonesianExample: 'Pedagogi modern menekankan pembelajaran berpusat pada siswa.' },
      { english: 'Syllabus', indonesian: 'Silabus', example: 'The syllabus outlines all topics covered this semester.', indonesianExample: 'Silabus mencakup semua topik yang dibahas semester ini.' },
      { english: 'Tuition', indonesian: 'Biaya kuliah', example: 'The university raised tuition fees for next year.', indonesianExample: 'Universitas menaikkan biaya kuliah untuk tahun depan.' },
      { english: 'Credential', indonesian: 'Kredensial', example: 'Her credentials include a PhD from Oxford.', indonesianExample: 'Kredensialnya termasuk gelar PhD dari Oxford.' },
      { english: 'Seminar', indonesian: 'Seminar', example: 'The seminar on neuroscience attracted many students.', indonesianExample: 'Seminar tentang neurosains menarik banyak siswa.' },
      { english: 'Practicum', indonesian: 'Praktikum', example: 'The nursing practicum involves hands-on patient care.', indonesianExample: 'Praktikum keperawatan melibatkan perawatan pasien secara langsung.' },
      { english: 'Mentor', indonesian: 'Pembimbing', example: 'Her mentor guided her through the research process.', indonesianExample: 'Pembimbingnya membimbingnya melalui proses penelitian.' },
      { english: 'Literacy', indonesian: 'Literasi', example: 'Improving literacy rates is a national priority.', indonesianExample: 'Meningkatkan tingkat literasi adalah prioritas nasional.' },
      { english: 'Curriculum vitae', indonesian: 'Daftar riwayat hidup', example: 'Please submit your curriculum vitae with the application.', indonesianExample: 'Tolong kirimkan daftar riwayat hidup Anda bersama lamaran.' },
      { english: 'Proficiency', indonesian: 'Kemahiran', example: 'Language proficiency is tested through written and oral exams.', indonesianExample: 'Kemahiran bahasa diuji melalui ujian tulis dan lisan.' },
    ],
    'health-fitness': [
      { english: 'Aerobic', indonesian: 'Aerobik', example: 'Aerobic exercise improves cardiovascular health.', indonesianExample: 'Olahraga aerobik meningkatkan kesehatan kardiovaskular.' },
      { english: 'Antioxidant', indonesian: 'Antioksidan', example: 'Berries are rich in antioxidants.', indonesianExample: 'Buah beri kaya akan antioksidan.' },
      { english: 'BMI', indonesian: 'Indeks Massa Tubuh', example: 'Your BMI indicates a healthy weight range.', indonesianExample: 'IMT Anda menunjukkan rentang berat badan yang sehat.' },
      { english: 'Calorie', indonesian: 'Kalori', example: 'You should track your daily calorie intake.', indonesianExample: 'Anda harus melacak asupan kalori harian Anda.' },
      { english: 'Cardiovascular', indonesian: 'Kardiovaskular', example: 'Running improves cardiovascular endurance.', indonesianExample: 'Berlari meningkatkan daya tahan kardiovaskular.' },
      { english: 'Diagnosis', indonesian: 'Diagnosis', example: 'The doctor made a diagnosis after the examination.', indonesianExample: 'Dokter memberikan diagnosis setelah pemeriksaan.' },
      { english: 'Endurance', indonesian: 'Daya tahan', example: 'Marathon running requires great endurance.', indonesianExample: 'Lari maraton membutuhkan daya tahan yang besar.' },
      { english: 'Flexibility', indonesian: 'Fleksibilitas', example: 'Yoga improves flexibility and balance.', indonesianExample: 'Yoga meningkatkan fleksibilitas dan keseimbangan.' },
      { english: 'Hydration', indonesian: 'Hidrasi', example: 'Proper hydration is essential for athletic performance.', indonesianExample: 'Hidrasi yang tepat sangat penting untuk performa atletik.' },
      { english: 'Immunity', indonesian: 'Kekebalan', example: 'Vaccines help build immunity against diseases.', indonesianExample: 'Vaksin membantu membangun kekebalan terhadap penyakit.' },
      { english: 'Metabolism', indonesian: 'Metabolisme', example: 'Exercise can boost your metabolism.', indonesianExample: 'Olahraga dapat meningkatkan metabolisme Anda.' },
      { english: 'Nutrition', indonesian: 'Nutrisi', example: 'Good nutrition is the foundation of a healthy lifestyle.', indonesianExample: 'Nutrisi yang baik adalah fondasi gaya hidup sehat.' },
      { english: 'Obesity', indonesian: 'Obesitas', example: 'Obesity increases the risk of heart disease.', indonesianExample: 'Obesitas meningkatkan risiko penyakit jantung.' },
      { english: 'Physician', indonesian: 'Dokter', example: 'The physician prescribed antibiotics for the infection.', indonesianExample: 'Dokter meresepkan antibiotik untuk infeksi tersebut.' },
      { english: 'Wellness', indonesian: 'Kesejahteraan', example: 'The company offers a wellness program for employees.', indonesianExample: 'Perusahaan menawarkan program kesejahteraan untuk karyawan.' },
      { english: 'Anaerobic', indonesian: 'Anaerobic', example: 'Weightlifting is an anaerobic exercise that builds muscle.', indonesianExample: 'Angkat beban adalah olahraga anaerobik yang membangun otot.' },
      { english: 'Physiotherapy', indonesian: 'Fisioterapi', example: 'Physiotherapy helped him recover after the surgery.', indonesianExample: 'Fisioterapi membantunya pulih setelah operasi.' },
      { english: 'Palpitation', indonesian: 'Jantung berdebar', example: 'Caffeine can cause heart palpitations in sensitive people.', indonesianExample: 'Kafein dapat menyebabkan jantung berdebar pada orang yang sensitif.' },
      { english: 'Inflammation', indonesian: 'Peradangan', example: 'Ice packs help reduce inflammation after an injury.', indonesianExample: 'Kompres es membantu mengurangi peradangan setelah cedera.' },
      { english: 'Detox', indonesian: 'Detoksifikasi', example: 'She went on a juice detox to cleanse her body.', indonesianExample: 'Dia melakukan detoks jus untuk membersihkan tubuhnya.' },
      { english: 'Rehabilitation', indonesian: 'Rehabilitasi', example: 'The rehabilitation program helped him walk again.', indonesianExample: 'Program rehabilitasi membantunya berjalan lagi.' },
      { english: 'Chronic', indonesian: 'Kronis', example: 'Chronic stress can lead to serious health problems.', indonesianExample: 'Stres kronis dapat menyebabkan masalah kesehatan serius.' },
      { english: 'Contagious', indonesian: 'Menular', example: 'The flu is highly contagious during the winter season.', indonesianExample: 'Flu sangat menular selama musim dingin.' },
      { english: 'Intravenous', indonesian: 'Intravena', example: 'The patient received intravenous fluids at the hospital.', indonesianExample: 'Pasien menerima cairan intravena di rumah sakit.' },
      { english: 'Vaccination', indonesian: 'Vaksinasi', example: 'Vaccination is the most effective way to prevent disease.', indonesianExample: 'Vaksinasi adalah cara paling efektif untuk mencegah penyakit.' },
    ],
    sports: [
      { english: 'Agility', indonesian: 'Kelincahan', example: 'Agility is crucial for soccer players.', indonesianExample: 'Kelincahan sangat penting untuk pemain sepak bola.' },
      { english: 'Athlete', indonesian: 'Atlet', example: 'She is a professional athlete competing internationally.', indonesianExample: 'Dia adalah atlet profesional yang berkompetisi secara internasional.' },
      { english: 'Championship', indonesian: 'Kejuaraan', example: 'The team won the championship last year.', indonesianExample: 'Tim memenangkan kejuaraan tahun lalu.' },
      { english: 'Coach', indonesian: 'Pelatih', example: 'The coach designed a rigorous training program.', indonesianExample: 'Pelatih merancang program latihan yang ketat.' },
      { english: 'Competition', indonesian: 'Kompetisi', example: 'The competition was fierce but fair.', indonesianExample: 'Kompetisinya sengit tapi adil.' },
      { english: 'Discipline', indonesian: 'Disiplin', example: 'Sports require discipline and dedication.', indonesianExample: 'Olahraga membutuhkan disiplin dan dedikasi.' },
      { english: 'Equipment', indonesian: 'Peralatan', example: 'Proper equipment is essential for safety in sports.', indonesianExample: 'Peralatan yang tepat sangat penting untuk keselamatan dalam olahraga.' },
      { english: 'Fitness', indonesian: 'Kebugaran', example: 'Regular exercise improves overall fitness.', indonesianExample: 'Olahraga teratur meningkatkan kebugaran secara keseluruhan.' },
      { english: 'Goal', indonesian: 'Gol', example: 'He scored the winning goal in the final minute.', indonesianExample: 'Dia mencetak gol kemenangan di menit terakhir.' },
      { english: 'Injury', indonesian: 'Cedera', example: 'The player suffered an injury during practice.', indonesianExample: 'Pemain mengalami cedera saat latihan.' },
      { english: 'Marathon', indonesian: 'Maraton', example: 'She completed her first marathon in under 4 hours.', indonesianExample: 'Dia menyelesaikan maraton pertamanya dalam waktu kurang dari 4 jam.' },
      { english: 'Performance', indonesian: 'Performa', example: 'His performance improved significantly this season.', indonesianExample: 'Performanya meningkat secara signifikan musim ini.' },
      { english: 'Referee', indonesian: 'Wasit', example: 'The referee made a controversial decision.', indonesianExample: 'Wasit membuat keputusan yang kontroversial.' },
      { english: 'Stamina', indonesian: 'Stamina', example: 'Building stamina takes consistent training.', indonesianExample: 'Membangun stamina membutuhkan latihan yang konsisten.' },
      { english: 'Tournament', indonesian: 'Turnamen', example: 'The tennis tournament attracted top players worldwide.', indonesianExample: 'Turnamen tenis menarik pemain terbaik dari seluruh dunia.' },
      { english: 'Dribble', indonesian: 'Menggiring bola', example: 'He can dribble past defenders with incredible speed.', indonesianExample: 'Dia bisa menggiring bola melewati pemain bertahan dengan kecepatan luar biasa.' },
      { english: 'Penalty', indonesian: 'Penalti', example: 'The striker scored from the penalty spot.', indonesianExample: 'Penyerang mencetak gol dari titik penalti.' },
      { english: 'Offside', indonesian: 'Offside', example: 'The goal was disallowed because the player was offside.', indonesianExample: 'Gol tidak diberikan karena pemain berada dalam posisi offside.' },
      { english: 'Sprint', indonesian: 'Lari cepat', example: 'Usain Bolt holds the world record in the 100m sprint.', indonesianExample: 'Usain Bolt memegang rekor dunia dalam lari sprint 100m.' },
      { english: 'Endurance', indonesian: 'Daya tahan', example: 'Cyclists need exceptional endurance for long races.', indonesianExample: 'Pesepeda membutuhkan daya tahan yang luar biasa untuk balapan jarak jauh.' },
      { english: 'Rehabilitation', indonesian: 'Rehabilitasi', example: 'The athlete underwent rehabilitation after knee surgery.', indonesianExample: 'Atlet menjalani rehabilitasi setelah operasi lutut.' },
      { english: 'Underdog', indonesian: 'Tim yang dianggap lemah', example: 'The underdog team shocked everyone by winning the match.', indonesianExample: 'Tim yang dianggap lemah mengejutkan semua orang dengan memenangkan pertandingan.' },
      { english: 'Overtime', indonesian: 'Waktu tambahan', example: 'The game went into overtime after a tied score.', indonesianExample: 'Pertandingan masuk ke waktu tambahan setelah skor imbang.' },
      { english: 'Spectator', indonesian: 'Penonton', example: 'Thousands of spectators filled the stadium.', indonesianExample: 'Ribuan penonton memenuhi stadion.' },
      { english: 'Venue', indonesian: 'Tempat acara', example: 'The Olympic venue was built to host multiple events.', indonesianExample: 'Tempat acara Olimpiade dibangun untuk menjadi tuan rumah berbagai acara.' },
    ],
    nature: [
      { english: 'Atmosphere', indonesian: 'Atmosfer', example: 'The atmosphere protects Earth from harmful radiation.', indonesianExample: 'Atmosfer melindungi Bumi dari radiasi berbahaya.' },
      { english: 'Biodiversity', indonesian: 'Keanekaragaman hayati', example: 'The rainforest has incredible biodiversity.', indonesianExample: 'Hutan hujan memiliki keanekaragaman hayati yang luar biasa.' },
      { english: 'Climate', indonesian: 'Iklim', example: 'Climate change affects weather patterns globally.', indonesianExample: 'Perubahan iklim mempengaruhi pola cuaca secara global.' },
      { english: 'Conservation', indonesian: 'Konservasi', example: 'Conservation efforts protect endangered species.', indonesianExample: 'Upaya konservasi melindungi spesies yang terancam punah.' },
      { english: 'Drought', indonesian: 'Kekeringan', example: 'The region experienced a severe drought last summer.', indonesianExample: 'Wilayah tersebut mengalami kekeringan parah musim panas lalu.' },
      { english: 'Ecosystem', indonesian: 'Ekosistem', example: 'Coral reefs are complex marine ecosystems.', indonesianExample: 'Terumbu karang adalah ekosistem laut yang kompleks.' },
      { english: 'Environment', indonesian: 'Lingkungan', example: 'We must protect the environment for future generations.', indonesianExample: 'Kami harus melindungi lingkungan untuk generasi mendatang.' },
      { english: 'Erosion', indonesian: 'Erosi', example: 'Soil erosion can damage agricultural land.', indonesianExample: 'Erosi tanah dapat merusak lahan pertanian.' },
      { english: 'Geothermal', indonesian: 'Panas bumi', example: 'Iceland uses geothermal energy for heating.', indonesianExample: 'Islandia menggunakan energi panas bumi untuk pemanasan.' },
      { english: 'Hurricane', indonesian: 'Badai', example: 'The hurricane caused widespread destruction.', indonesianExample: 'Badai menyebabkan kehancuran yang meluas.' },
      { english: 'Landscape', indonesian: 'Lansekap', example: 'The mountain landscape was breathtaking.', indonesianExample: 'Lansekap pegunungan sungguh menakjubkan.' },
      { english: 'Precipitation', indonesian: 'Curah hujan', example: 'Annual precipitation varies by region.', indonesianExample: 'Curah hujan tahunan bervariasi menurut wilayah.' },
      { english: 'Sustainability', indonesian: 'Keberlanjutan', example: 'Sustainability is important for long-term development.', indonesianExample: 'Keberlanjutan sangat penting untuk pembangunan jangka panjang.' },
      { english: 'Tsunami', indonesian: 'Tsunami', example: 'The tsunami warning system saved many lives.', indonesianExample: 'Sistem peringatan tsunami menyelamatkan banyak nyawa.' },
      { english: 'Wildlife', indonesian: 'Satwa liar', example: 'The national park protects diverse wildlife.', indonesianExample: 'Taman nasional melindungi satwa liar yang beragam.' },
      { english: 'Deforestation', indonesian: 'Deforestasi', example: 'Deforestation threatens the habitats of countless species.', indonesianExample: 'Deforestasi mengancam habitat spesies yang tak terhitung jumlahnya.' },
      { english: 'Tropical', indonesian: 'Tropis', example: 'The tropical climate supports lush vegetation all year.', indonesianExample: 'Iklim tropis mendukung vegetasi subur sepanjang tahun.' },
      { english: 'Glacier', indonesian: 'Gletser', example: 'The glacier has been melting rapidly due to global warming.', indonesianExample: 'Gletser telah mencair dengan cepat karena pemanasan global.' },
      { english: 'Monsoon', indonesian: 'Muson', example: 'The monsoon season brings heavy rainfall to the region.', indonesianExample: 'Musim muson membawa curah hujan deras ke wilayah tersebut.' },
      { english: 'Terrain', indonesian: 'Medan', example: 'The rugged terrain made the hike extremely challenging.', indonesianExample: 'Medan yang kasar membuat pendakian menjadi sangat menantang.' },
      { english: 'Pollutant', indonesian: 'Polutan', example: 'Factories release harmful pollutants into the air.', indonesianExample: 'Pabrik membuang polutan berbahaya ke udara.' },
      { english: 'Flora', indonesian: 'Flora', example: 'The island has unique flora found nowhere else on earth.', indonesianExample: 'Pulau ini memiliki flora unik yang tidak ditemukan di tempat lain di bumi.' },
      { english: 'Fauna', indonesian: 'Fauna', example: 'The safari allows visitors to see African fauna up close.', indonesianExample: 'Safari memungkinkan pengunjung melihat fauna Afrika dari dekat.' },
      { english: 'Altitude', indonesian: 'Ketinggian', example: 'At high altitude, breathing becomes more difficult.', indonesianExample: 'Di ketinggian tinggi, bernapas menjadi lebih sulit.' },
      { english: 'Tide', indonesian: 'Pasang surut', example: 'The tide goes out in the morning, revealing tide pools.', indonesianExample: 'Air surut di pagi hari, memperlihatkan kolam pasang.' },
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
        indonesianExample: card.indonesianExample,
        categoryId: category.id,
      })),
    })
  }

  console.log('Seeded 250 flashcards (25 per category)')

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