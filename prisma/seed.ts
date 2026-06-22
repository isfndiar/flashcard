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
      { english: 'Apple', indonesian: 'Apel', example: 'I eat an apple every morning.' },
      { english: 'Rice', indonesian: 'Nasi', example: 'Rice is a staple food in Indonesia.' },
      { english: 'Water', indonesian: 'Air', example: 'Please drink more water.' },
      { english: 'Bread', indonesian: 'Roti', example: 'She bought fresh bread from the bakery.' },
      { english: 'Coffee', indonesian: 'Kopi', example: 'I need coffee to start my day.' },
    ],
    animals: [
      { english: 'Cat', indonesian: 'Kucing', example: 'The cat is sleeping on the couch.' },
      { english: 'Dog', indonesian: 'Anjing', example: 'My dog loves to play fetch.' },
      { english: 'Bird', indonesian: 'Burung', example: 'The bird is singing in the tree.' },
      { english: 'Fish', indonesian: 'Ikan', example: 'There are many fish in the aquarium.' },
      { english: 'Horse', indonesian: 'Kuda', example: 'The horse runs very fast.' },
    ],
    'daily-life': [
      { english: 'House', indonesian: 'Rumah', example: 'We live in a small house.' },
      { english: 'Sleep', indonesian: 'Tidur', example: 'I need to sleep early tonight.' },
      { english: 'Work', indonesian: 'Kerja', example: 'She goes to work by bus.' },
      { english: 'Cook', indonesian: 'Masak', example: 'My mother cooks dinner every day.' },
      { english: 'Clean', indonesian: 'Bersihkan', example: 'Please clean your room.' },
    ],
    business: [
      { english: 'Meeting', indonesian: 'Rapat', example: 'We have a meeting at 10 AM.' },
      { english: 'Money', indonesian: 'Uang', example: 'Money is not everything.' },
      { english: 'Office', indonesian: 'Kantor', example: 'The office is downtown.' },
      { english: 'Manager', indonesian: 'Manajer', example: 'She is a marketing manager.' },
      { english: 'Report', indonesian: 'Laporan', example: 'Please finish the report by Friday.' },
    ],
    travel: [
      { english: 'Airport', indonesian: 'Bandara', example: 'The airport is far from here.' },
      { english: 'Hotel', indonesian: 'Hotel', example: 'We stayed at a nice hotel.' },
      { english: 'Passport', indonesian: 'Paspor', example: 'Don\'t forget your passport.' },
      { english: 'Ticket', indonesian: 'Tiket', example: 'I bought a train ticket.' },
      { english: 'Luggage', indonesian: 'Koper', example: 'My luggage is very heavy.' },
    ],
    technology: [
      { english: 'Computer', indonesian: 'Komputer', example: 'I use a computer for work.' },
      { english: 'Phone', indonesian: 'Telepon', example: 'My phone battery is low.' },
      { english: 'Internet', indonesian: 'Internet', example: 'The internet is very fast here.' },
      { english: 'Software', indonesian: 'Perangkat lunak', example: 'This software is very useful.' },
      { english: 'Website', indonesian: 'Situs web', example: 'I found the information on a website.' },
    ],
    education: [
      { english: 'Book', indonesian: 'Buku', example: 'I read a book every week.' },
      { english: 'Teacher', indonesian: 'Guru', example: 'The teacher explained the lesson well.' },
      { english: 'Student', indonesian: 'Murid', example: 'The student passed the exam.' },
      { english: 'Homework', indonesian: 'PR', example: 'I have a lot of homework to do.' },
      { english: 'Library', indonesian: 'Perpustakaan', example: 'The library has many books.' },
    ],
    'health-fitness': [
      { english: 'Exercise', indonesian: 'Olahraga', example: 'Exercise is good for your health.' },
      { english: 'Doctor', indonesian: 'Dokter', example: 'I visited the doctor yesterday.' },
      { english: 'Healthy', indonesian: 'Sehat', example: 'Eat healthy food every day.' },
      { english: 'Medicine', indonesian: 'Obat', example: 'Take your medicine on time.' },
      { english: 'Vitamin', indonesian: 'Vitamin', example: 'Take your vitamins every morning.' },
    ],
    sports: [
      { english: 'Football', indonesian: 'Sepak bola', example: 'Football is a popular sport.' },
      { english: 'Basketball', indonesian: 'Basket', example: 'He plays basketball every weekend.' },
      { english: 'Swimming', indonesian: 'Berenang', example: 'Swimming is a great exercise.' },
      { english: 'Running', indonesian: 'Lari', example: 'Running keeps you fit.' },
      { english: 'Tennis', indonesian: 'Tenis', example: 'She enjoys playing tennis.' },
    ],
    nature: [
      { english: 'Tree', indonesian: 'Pohon', example: 'The tree provides shade.' },
      { english: 'River', indonesian: 'Sungai', example: 'The river flows to the sea.' },
      { english: 'Mountain', indonesian: 'Gunung', example: 'We climbed the mountain yesterday.' },
      { english: 'Flower', indonesian: 'Bunga', example: 'The flower smells nice.' },
      { english: 'Rain', indonesian: 'Hujan', example: 'It rained heavily last night.' },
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

  console.log('Seeded 50 flashcards (5 per category)')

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