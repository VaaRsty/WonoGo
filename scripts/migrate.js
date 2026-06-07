const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const defaultDestinations = [
  {
    title: "Bukit Sikunir: Sunrise Emas di Atas Awan",
    category: "Alam",
    image: "https://images.unsplash.com/photo-1475503572774-15a45e5d60b9?w=800&auto=format&fit=crop",
    description: "Bukit Sikunir dikenal sebagai salah satu titik terbaik untuk menikmati matahari terbit di kawasan Dieng. Masyarakat setempat menyebut momen ini sebagai sunrise emas karena cahaya pagi menyelimuti lapisan kabut dan pegunungan secara dramatis. Jalur pendakian yang relatif singkat membuat tempat ini ramah bagi pendaki pemula maupun keluarga.",
    open_time: "05:00 - 18:00",
    price: "Gratis",
    rating: 4.8,
    reviews_count: 3,
    total_comments: 3
  },
  {
    title: "Telaga Menjer dan Kabut Pagi yang Menenangkan",
    category: "Alam",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop",
    description: "Telaga Menjer berada di lereng pegunungan yang menawarkan suasana tenang dengan udara sejuk khas Wonosobo. Pada pagi hari, kabut tipis sering turun dan menciptakan lanskap refleksi air yang sangat indah. Tempat ini kerap dipilih wisatawan untuk berperahu santai sambil menikmati panorama perbukitan hijau.",
    open_time: "06:00 - 17:00",
    price: "Rp 20.000",
    rating: 4.6,
    reviews_count: 2,
    total_comments: 2
  },
  {
    title: "Kompleks Candi Arjuna, Jejak Sejarah di Dataran Tinggi",
    category: "Candi",
    image: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800&auto=format&fit=crop",
    description: "Kompleks Candi Arjuna merupakan peninggalan Hindu kuno yang diperkirakan berdiri sejak abad ke-8 pada masa Mataram Kuno. Arsitekturnya menunjukkan adaptasi budaya Jawa dengan simbol-simbol keagamaan India yang khas. Hingga kini kawasan ini menjadi ruang edukasi sejarah sekaligus destinasi wisata budaya yang paling ikonik di Dieng.",
    open_time: "07:00 - 17:00",
    price: "Gratis",
    rating: 4.9,
    reviews_count: 3,
    total_comments: 3
  },
  {
    title: "Dieng Culture Festival dan Tradisi yang Hidup",
    category: "Festival",
    image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800&auto=format&fit=crop",
    description: "Dieng Culture Festival mempertemukan pertunjukan seni, ritual budaya, dan promosi wisata dalam satu perayaan besar setiap tahun. Salah satu acara utama adalah ruwatan anak berambut gimbal yang sarat makna spiritual bagi masyarakat setempat. Festival ini menunjukkan bagaimana tradisi lokal dapat tetap hidup dan relevan di tengah arus modernisasi.",
    open_time: "09:00 - 22:00",
    price: "Rp 50.000",
    rating: 4.7,
    reviews_count: 2,
    total_comments: 2
  },
  {
    title: "Mie Ongklok, Kuliner Hangat yang Wajib Dicoba",
    category: "Kuliner",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&auto=format&fit=crop",
    description: "Mie Ongklok adalah kuliner khas Wonosobo yang disajikan dengan kuah kental berempah dan taburan kucai segar. Proses memasaknya menggunakan saringan bambu yang dicelup berulang ke air panas, menghasilkan tekstur mie yang khas. Hidangan ini biasanya ditemani sate sapi manis sehingga menjadi paket kuliner favorit wisatawan.",
    open_time: "10:00 - 21:00",
    price: "Rp 25.000 - 35.000",
    rating: 4.5,
    reviews_count: 2,
    total_comments: 2
  },
  {
    title: "Tari Lengger Tapeng dan Warisan Budaya Wonosobo",
    category: "Budaya",
    image: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop",
    description: "Tari Lengger Tapeng adalah seni pertunjukan tradisional yang memadukan gerak, musik, dan ekspresi topeng dalam satu narasi budaya. Filosofi tari ini menekankan harmoni antara manusia, alam, dan nilai gotong royong masyarakat pegunungan. Pementasan Lengger tidak hanya menjadi hiburan, tetapi juga media pewarisan identitas budaya lintas generasi.",
    open_time: "19:00 - 23:00",
    price: "Rp 75.000",
    rating: 4.8,
    reviews_count: 1,
    total_comments: 1
  },
  {
    title: "Savana Dieng, Lanskap Tenang untuk Menyepi",
    category: "Alam",
    image: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&auto=format&fit=crop",
    description: "Savana Dieng menghadirkan hamparan rumput luas dengan kontur perbukitan yang lembut dan menenangkan. Lokasi ini cocok untuk wisatawan yang ingin berjalan santai sambil menikmati angin pegunungan yang segar. Pada musim tertentu, warna savana berubah dramatis dan menciptakan suasana fotografi yang sangat menarik.",
    open_time: "06:00 - 18:00",
    price: "Gratis",
    rating: 4.4,
    reviews_count: 2,
    total_comments: 2
  },
  {
    title: "Java Balloon Festival dan Langit Penuh Warna",
    category: "Festival",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop",
    description: "Java Balloon Festival menampilkan balon udara berdesain kreatif yang diterbangkan secara terikat sesuai aturan keselamatan. Festival ini terinspirasi dari tradisi lokal menerbangkan balon saat perayaan tertentu di Wonosobo. Langit pagi yang dipenuhi warna-warni balon menjadi atraksi visual yang selalu dinantikan wisatawan.",
    open_time: "05:00 - 10:00",
    price: "Rp 100.000",
    rating: 4.7,
    reviews_count: 0,
    total_comments: 0
  },
  {
    title: "Carica Wonosobo, Manis Segar Khas Dataran Tinggi",
    category: "Kuliner",
    image: "https://images.unsplash.com/photo-1610832958506-ee5633619144?w=800&auto=format&fit=crop",
    description: "Carica adalah buah khas dataran tinggi Dieng yang diolah menjadi sirup atau manisan dengan rasa segar manis-asam. Produk ini berkembang sebagai oleh-oleh unggulan karena hanya tumbuh baik di iklim sejuk pegunungan. Dalam perkembangan ekonomi lokal, industri carica berperan penting dalam mendukung UMKM dan pariwisata Wonosobo.",
    open_time: "08:00 - 18:00",
    price: "Rp 15.000 - 50.000",
    rating: 4.5,
    reviews_count: 0,
    total_comments: 0
  },
  {
    title: "Kawah Sikidang: Fenomena Alam Ikonik Dieng",
    category: "Alam",
    image: "https://images.unsplash.com/photo-1604537466158-719b1972edd8?w=800&auto=format&fit=crop",
    description: "Kawah Sikidang adalah kawah aktif dengan aktivitas vulkanik berupa semburan lumpur dan uap panas yang berpindah-pindah titik. Nama Sikidang diambil dari perilakunya yang lincah seperti kijang, karena lokasi semburan dapat berubah seiring waktu. Area ini menjadi sarana edukasi geologi populer yang memperkenalkan dinamika alam vulkanik Dieng kepada pengunjung.",
    open_time: "07:00 - 17:00",
    price: "Rp 10.000",
    rating: 4.6,
    reviews_count: 0,
    total_comments: 0
  }
];

const reviewsSeed = {
  1: [
    { userName: "Ahmad Ridho", rating: 5, comment: "Sunrise di Bukit Sikunir benar-benar spektakuler! Pemandangan awan di bawah kaki sangat menakjubkan. Jalurnya cukup mudah dan cocok untuk keluarga. Saya sangat merekomendasikan tempat ini!" },
    { userName: "Siti Nurhaliza", rating: 4, comment: "Tempatnya indah, tapi agak ramai pada akhir pekan. Sebaiknya datang lebih pagi untuk menghindari keramaian. Beberapa area perlu pemeliharaan lebih baik." },
    { userName: "Budi Santoso", rating: 5, comment: "Luar biasa! Ini adalah highlight liburan saya. Sunset juga sama indahnya dengan sunrise. Wajib dikunjungi!" }
  ],
  2: [
    { userName: "Dewi Lestari", rating: 5, comment: "Telaga Menjer sangat tenang dan menenangkan. Kabut pagi menciptakan suasana yang sangat magical. Cocok untuk meditasi atau sekadar bersantai." },
    { userName: "Ricky Pratama", rating: 4, comment: "Pemandangan bagus, tapi jalan menuju sana agak licin saat musim hujan. Bawa alas kaki yang tepat!" }
  ],
  3: [
    { userName: "Prof. Yuki Tanaka", rating: 5, comment: "Candi Arjuna adalah masterpiece arsitektur kuno. Detail relief sangat menakjubkan. Setiap kunjungan selalu menemukan hal baru. Harus didukung dengan guide lokal untuk memahami sejarahnya." },
    { userName: "Maria Santos", rating: 5, comment: "Very impressive ancient temple complex. The stone carvings are incredibly detailed. A must-see for history lovers!" },
    { userName: "Hendra Wijaya", rating: 4, comment: "Bagus, tapi informasi sejarah di lokasi kurang lengkap. Sebaiknya sediakan QR code atau sign yang lebih informatif." }
  ],
  4: [
    { userName: "Anita Kusuma", rating: 5, comment: "Festival budaya yang sangat meriah! Pertunjukan seni sangat memukau. Melihat tradisi langsung dirasakan lebih meaningful daripada di museum." },
    { userName: "Bambang Irawan", rating: 4, comment: "Acaranya asik, tapi terlalu ramai. Perlu sistem ticketing yang lebih baik untuk mengatur kerumunan." }
  ],
  5: [
    { userName: "Chef Marco", rating: 5, comment: "Mie Ongklok sangat lezat! Kuahnya rich dan aromatic. Tekstur mienya unik dan tidak seperti mie biasa. Pasti balik lagi!" },
    { userName: "Ibu Susilawati", rating: 5, comment: "Resep turun temurun yang dijaga dengan baik. Cita rasa original dan authentic. Harga terjangkau untuk kualitas seperti ini." }
  ],
  6: [
    { userName: "Guru Seni", rating: 5, comment: "Tari Lengger Tapeng adalah ekspresi budaya yang sangat dalam. Setiap gerakan punya makna filosofis. Pelestarian budaya seperti ini sangat penting." }
  ],
  7: [
    { userName: "Photographer ID", rating: 5, comment: "Savana Dieng adalah paradise untuk fotografi landscape. Golden hour sangat indah di sini. Siap dengan baterai kamera yang penuh!" },
    { userName: "Alam Terbuka", rating: 4, comment: "Tempat yang aman untuk hiking dan walking. Pemandangan luas dan udara segar. Cocok untuk mencari ketenangan." }
  ]
};

rl.question('Masukkan URI koneksi Supabase Postgres Anda:\n(Contoh: postgres://postgres.[your-project-id]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres)\n> ', async (connectionString) => {
  if (!connectionString.trim()) {
    console.error('Koneksi string tidak boleh kosong!');
    rl.close();
    process.exit(1);
  }

  const client = new Client({
    connectionString: connectionString.trim(),
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Menghubungkan ke Supabase Postgres...');
    await client.connect();
    console.log('Terhubung sukses!');

    console.log('Membaca file supabase-schema.sql...');
    const schemaSql = fs.readFileSync(path.join(__dirname, '..', 'supabase-schema.sql'), 'utf8');

    console.log('Menjalankan migrasi skema...');
    await client.query(schemaSql);
    console.log('Migrasi skema berhasil dijalankan!');

    // Cek apakah data sudah ada
    const res = await client.query('SELECT COUNT(*) FROM public.destinations');
    const count = parseInt(res.rows[0].count, 10);

    if (count === 0) {
      console.log('Seeding data destinasi dan ulasan default...');
      
      for (let i = 0; i < defaultDestinations.length; i++) {
        const dest = defaultDestinations[i];
        const insertDestSql = `
          INSERT INTO public.destinations (title, category, image, description, open_time, price, rating, reviews_count, total_comments)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          RETURNING id
        `;
        const destResult = await client.query(insertDestSql, [
          dest.title,
          dest.category,
          dest.image,
          dest.description,
          dest.open_time,
          dest.price,
          dest.rating,
          dest.reviews_count,
          dest.total_comments
        ]);
        
        const destinationId = destResult.rows[0].id;
        const mockIdx = i + 1;
        
        if (reviewsSeed[mockIdx]) {
          for (const rev of reviewsSeed[mockIdx]) {
            const insertReviewSql = `
              INSERT INTO public.reviews (destination_id, user_name, rating, comment)
              VALUES ($1, $2, $3, $4)
            `;
            await client.query(insertReviewSql, [
              destinationId,
              rev.userName,
              rev.rating,
              rev.comment
            ]);
          }
        }
      }
      console.log('Seeding selesai sukses!');
    } else {
      console.log('Data destinasi sudah ada di database, melewati langkah seeding.');
    }

    console.log('Database Supabase Anda sudah siap digunakan!');
  } catch (err) {
    console.error('Error saat menjalankan migrasi:', err);
  } finally {
    await client.end();
    rl.close();
  }
});
