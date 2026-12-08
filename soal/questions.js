// Bank soal tes rekrutmen. Kunci jawaban TIDAK disimpan di sini:
// kunci diunggah HRD lewat dasbor dan tersimpan di Supabase (hanya bisa dibaca HRD).

const abcde = ['a', 'b', 'c', 'd', 'e'];
const t = (prompt, choices, extra = {}) => ({ prompt, options: choices.map((text, i) => ({ value: abcde[i] ?? String.fromCharCode(97 + i), text })), ...extra });
const fig = (prompt, image, count = 5, labels) => ({
  prompt, image: `soal/${image}?v=2`,
  options: Array.from({ length: count }, (_, i) => ({ value: String.fromCharCode(97 + i), text: labels ? labels[i] : `(${String.fromCharCode(97 + i)})` }))
});
const logic = s => t(`“${s}” Pernyataan ini adalah:`, ['Benar', 'Salah', 'Tidak keduanya']);
const odd = 'Mana dari ke-5 ini yang paling TIDAK mirip dengan 4 yang lain?';
const figComplete = 'Mana dari ke-5 gambar ini yang paling melengkapi kalimat gambar tersebut?';
const word = 'Mana dari ke-5 kata ini yang paling melengkapi kalimat tersebut?';
const anagram = w => t(`Jika Anda mengatur ulang huruf-huruf “${w}”, maka Anda akan mendapat nama sebuah:`, ['Lautan', 'Negara', 'Provinsi', 'Kota', 'Hewan']);

export const aptitude = [
  t(odd, ['Beruang', 'Ular', 'Sapi', 'Anjing', 'Harimau']),
  anagram('LINKECI'),
  fig(figComplete, 'iq-3.png'),
  t(odd, ['Kentang', 'Jagung', 'Apel', 'Wortel', 'Kacang']),
  fig(figComplete, 'iq-5.png'),
  t('Saat ini John berumur 12 tahun, yaitu 3 kali lebih tua dari adiknya. Berapa umur John saat umurnya 2 kali lebih tua dari umur adiknya?', ['15', '16', '18', '20', '21']),
  t(`${word}\nJika “Kakak Laki-Laki” itu “Kakak Perempuan”, maka “Keponakan Perempuan” adalah:`, ['Ibu', 'Anak Perempuan', 'Bibi', 'Paman', 'Keponakan Laki-laki']),
  t(odd, ['A', 'Z', 'F', 'N', 'E'], { big: true }),
  t(`${word}\nJika “Susu” itu “Gelas”, maka “Surat” itu:`, ['Stempel', 'Ballpoin', 'Amplop', 'Buku', 'Kiriman']),
  fig(odd, 'iq-10.png'),
  t(`${word}\nJika “HIDUP” itu “PUDIH”, maka 5232 adalah:`, ['2523', '3252', '2325', '3225', '5223']),
  logic('Jika beberapa Smaugs adalah Thors dan beberapa Thors adalah Thrains, maka beberapa Smaugs pasti adalah Thrains.'),
  fig(odd, 'iq-13.png'),
  t(`${word}\nJika “Pohon” itu “Tanah”, maka “Cerobong Asap” itu:`, ['Asap', 'Batu bata', 'Langit', 'Garasi', 'Rumah']),
  t('Mana dari angka-angka ini yang TIDAK masuk ke dalam urutan di bawah ini?\n9 – 7 – 8 – 6 – 7 – 5 – 6 – 3', ['9', '7', '8', '6', '7', '5', '6', '3'].map((n, i) => `${n} (urutan ke-${i + 1})`)),
  t(odd, ['Sentuh', 'Rasa', 'Dengar', 'Senyum', 'Lihat']),
  fig(figComplete, 'iq-17.png'),
  t('Jack lebih tinggi dari Peter, dan Bill lebih pendek dari Jack. Mana kalimat yang paling akurat?', ['Bill lebih tinggi dari Peter', 'Bill lebih pendek dari Peter', 'Bill sama tingginya dengan Peter', 'Mustahil untuk mengetahui apakah Bill atau Peter yang lebih tinggi']),
  t(odd, ['Kaus kaki', 'Baju', 'Sepatu', 'Dompet', 'Topi']),
  t('Mana dari ke-5 ini yang paling melengkapi kalimat tersebut?\nJika “CAACCAC” adalah “3113313”, maka “CACAACAC” adalah:', ['13133131', '13133313', '31311131', '31311313', '31313113']),
  anagram('RAPIS'),
  fig(odd, 'iq-22.png'),
  t(`${word}\nJika “Peluru” adalah “Senjata”, maka “Bola Api” adalah:`, ['Pentungan', 'Ketapel', 'Meriam', 'Pelempar', 'Jepretan']),
  logic('Jika beberapa Bifurs adalah Bofurs dan semua Gloins adalah Bofurs, maka beberapa Bifurs pasti adalah Gloins.'),
  fig(odd, 'iq-25.png'),
  t('Mana dari huruf-huruf ini yang TIDAK masuk ke dalam urutan di bawah ini?\nA – D – G – I – J – M – P – S', ['D', 'I', 'J', 'M', 'S']),
  fig(figComplete, 'iq-27.png'),
  t('Harga sebuah baju di-discount 20% untuk sebuah acara tahunan. Berapa % harga baju tersebut harus dinaikkan dari harga discount, sehingga harganya kembali sama dengan harga awal?', ['15%', '20%', '25%', '30%', '40%']),
  t(odd, ['Tembaga', 'Besi', 'Kuningan', 'Emas', 'Timah']),
  fig(figComplete, 'iq-30.png'),
  t(odd, ['Botol', 'Cangkir', 'Bak', 'Terowongan', 'Mangkuk']),
  t('Mary memiliki beberapa kue. Setelah makan 1 kue, Mary memberikan ½ dari sisanya untuk adiknya. Setelah makan 1 kue lagi, Mary memberikan ½ dari sisanya untuk adiknya. Mary sekarang hanya memiliki 5 kue. Berapakah jumlah awal kue yang dimiliki Mary?', ['11', '22', '23', '45', '46']),
  t(odd, ['Terigu', 'Jerami', 'Gandum', 'Bubur', 'Beras']),
  t('Mana dari angka-angka ini yang TIDAK masuk ke dalam urutan di bawah ini?\n2 – 3 – 6 – 7 – 8 – 14 – 15 – 30', ['Tiga', 'Tujuh', 'Delapan', 'Lima belas', 'Tiga puluh']),
  fig(figComplete, 'iq-35.png'),
  t('Sebuah pesawat ruang angkasa menerima 3 pesan dalam bahasa yang aneh dari sebuah planet di kejauhan. Para astronot menemukan bahwa: “Elros Aldarion Elendil” berarti “Bahaya Ledakan Roket”, “Edain Mnyatur Elros” berarti “Bahaya Kebakaran Pesawat Ruang Angkasa”, dan “Aldarion Gimilizor Gondor” berarti “Ledakan Gas Yang Buruk”. Apakah arti dari “Elendil”?', ['Bahaya', 'Ledakan', 'Bukan apa-apa', 'Roket', 'Gas']),
  fig('Mana dari ke-5 gambar ini yang paling TIDAK mirip dengan 4 yang lain?', 'iq-37.jpg'),
  t('Mana dari ke-5 ini yang paling melengkapi kalimat tersebut?\nJika “GESPER” adalah “Kepala Gesper”, maka “SEPATU” adalah:', ['Kaos Kaki', 'Tumit', 'Kaki', 'Tali Sepatu', 'Sol Sepatu']),
  fig('Mana dari ke-5 gambar ini yang paling TIDAK mirip dengan 4 yang lain?', 'iq-39.png'),
  t('John menerima USD 0.41 sebagai kembalian dari pembeliannya di apotik. Jika John menerima 6 koin, maka tiga dari koin-koin tersebut haruslah:', ['Satu sen', 'Lima sen', 'Sepuluh sen', 'Seperempat dollar', 'Setengah dollar']),
  fig('Mana dari ke-5 gambar ini yang paling TIDAK mirip dengan 4 yang lain?', 'iq-41.png'),
  anagram('RMANJE'),
  fig('Mana dari ke-5 pilihan yang paling tepat untuk melengkapi kalimat berikut?', 'iq-43.jpg'),
  logic('Jika semua Wargs adalah Twerps dan tidak ada Twerps yang merupakan Gollums, maka tidak ada Gollums yang pasti adalah Wargs.'),
  t(odd, ['Kuda', 'Kanguru', 'Kuda Zebra', 'Rusa', 'Keledai']),
  fig('Mana dari gambar ini yang TIDAK sesuai dengan urutan gambar-gambar ini?', 'iq-46.png'),
  t('Mana dari ke-5 ini yang paling melengkapi kalimat tersebut?\nJika “Jari” adalah “Tangan”, maka “Daun” adalah:', ['Pohon', 'Cabang', 'Bunga', 'Ranting', 'Kulit Kayu']),
  t('Ibunya John mengirimkannya ke toko untuk membeli 9 kotak besar jeruk. John hanya dapat membawa 2 kotak dalam sekali jalan. Berapa kali ia harus bolak-balik ke toko?', ['4', '4½', '5', '½', '6']),
  fig('Mana dari gambar ini yang TIDAK sesuai dengan urutan gambar-gambar ini?', 'iq-49.png'),
  t('Mana dari ke-5 ini yang paling melengkapi kalimat tersebut?\nJika “Kaki” adalah “Lutut”, maka “Tangan” adalah:', ['Jari', 'Sikut', 'Tumit', 'Kaki', 'Lengan']),
  fig('Mana gambar yang paling mengikuti logika dari diagram di bawah ini?', 'iq-51.png', 4, ['A', 'B', 'C', 'D']),
  t('Mary ada di peringkat ke-13 dari yang terbaik dan juga peringkat ke-13 dari yang terburuk dalam lomba mengeja kata. Ada berapa peserta dalam lomba tersebut?', ['13', '25', '26', '27', '28']),
  t('Mana dari ke-5 ini yang paling melengkapi kalimat tersebut?\nJika “Air” adalah “Es Batu”, maka “Susu” adalah:', ['Madu', 'Keju', 'Sereal', 'Kopi', 'Kue']),
  t('Mana dari angka ini yang TIDAK sesuai dengan urutan angka-angka ini?\n1 – 2 – 5 – 10 – 13 – 26 – 29 – 48', ['1', '2', '5', '10', '13', '26', '29', '48']),
  t(odd, ['Sayap', 'Iga', 'Salmon', 'Ayam', 'Sapi']),
  logic('Jika semua Fleeps adalah Sloops dan semua Sloops adalah Loopies, maka semua Fleeps pasti adalah Loopies.'),
  fig(figComplete, 'iq-57.png'),
  t(odd, ['Sentimeter', 'Kilometer', 'Hektar', 'Meter', 'Kaki']),
  fig(figComplete, 'iq-59.png'),
  t('Seekor ikan mempunyai kepala sepanjang 9 mm. Buntutnya sama panjangnya dengan ukuran kepala ditambah setengah ukuran badannya. Ukuran badannya sama dengan ukuran kepala ditambah ukuran buntutnya. Berapa panjang ikan tersebut?', ['27 mm', '54 mm', '63 mm', '72 mm', '81 mm'])
];

const abc = (prompt, a, b, c) => t(prompt, [a, b, c]);
export const workingStyle = [
  abc('Ketika mengoperasikan peralatan baru, saya cenderung untuk:', 'membaca instruksi terlebih dahulu', 'mendengarkan penjelasan dari orang lain yang sudah menggunakan', 'mengutak-atik sendiri, saya bisa tahu kemudian seiring saya menggunakannya'),
  abc('Ketika saya membutuhkan arahan dalam perjalanan, saya biasanya:', 'bertanya kepada orang lain', 'melihat peta', 'mengikuti kata hati dan mungkin menggunakan kompas'),
  abc('Ketika saya memasak menu makanan baru, saya suka:', 'meminta teman untuk menjelaskan bagaimana cara memasak menu tersebut', 'mengikuti naluri saya, coba-coba sendiri', 'mengikuti resep yang ada'),
  abc('Jika saya mengajari seseorang sesuatu hal yang baru, saya cenderung untuk:', 'menuliskan instruksi untuk mereka', 'memberikan penjelasan secara lisan', 'mendemonstrasikan terlebih dahulu, lalu membiarkan mereka mencoba sendiri'),
  abc('Saya cenderung untuk mengatakan:', 'perhatikan bagaimana saya melakukannya', 'kamu coba sendiri dahulu', 'dengarkan penjelasan saya'),
  abc('Saya sangat menikmati waktu luang saya dengan:', 'berolahraga atau bermain puzzle', 'pergi ke bioskop dan menonton film', 'mendengarkan musik dan berbincang dengan teman-teman'),
  abc('Ketika saya pergi berbelanja pakaian, saya cenderung untuk:', 'membayangkan bagaimana pakaian tersebut akan terlihat ketika saya pakai', 'menanyakan pendapat kepada pelayan toko', 'mencoba pakaian tersebut dan melihat apakah cocok untuk saya'),
  abc('Ketika saya memilih untuk berlibur, biasanya saya akan:', 'membaca banyak brosur', 'mendengarkan rekomendasi dari teman', 'membayangkan bagaimana rasanya berada di tempat tersebut'),
  abc('Jika saya membeli mobil baru, saya akan:', 'mendiskusikan apa yang saya butuhkan dengan teman-teman', 'membaca review dari koran dan majalah', 'menguji coba berbagai tipe mobil yang berbeda-beda'),
  abc('Ketika saya mempelajari keterampilan baru, saya paling nyaman:', 'berbicara langsung dengan ahlinya hal apa saja yang harus saya lakukan', 'mencoba dahulu sendiri dan mempelajarinya seiring berjalannya waktu', 'melihat apa yang dilakukan oleh ahlinya'),
  abc('Ketika akan memilih makanan dari menu, saya cenderung untuk:', 'membayangkan makanan tersebut akan terlihat seperti apa', 'mendiskusikan dengan teman saya', 'membayangkan bagaimana rasa makanan tersebut'),
  abc('Ketika saya mendengarkan sebuah band, saya suka:', 'mendengarkan lirik dan irama musik', 'melihat para anggota band dan kerumunan penonton', 'terhanyut dalam irama musik'),
  abc('Ketika saya berkonsentrasi, saya paling sering:', 'mendiskusikan permasalahan yang ada dan solusi yang memungkinkan di dalam pikiran saya sendiri', 'bergerak mondar-mandir ke sekeliling, bermain-main dengan pensil atau pulpen dan menyentuh barang-barang di sekitar saya', 'fokus dengan kata-kata atau gambar yang ada di depan saya'),
  abc('Dalam memilih perabotan rumah tangga, saya suka:', 'warna dan bentuk perabotan tersebut', 'penjelasan yang diberikan bagian penjualan kepada saya', 'tekstur dari perabotan dan bagaimana rasanya menyentuh barang tersebut'),
  abc('Saya lebih mudah mengingat bila:', 'melihat sesuatu hal', 'melakukan sesuatu hal', 'berbicara tentang sesuatu hal'),
  abc('Ketika saya merasa cemas, saya:', 'tidak bisa duduk diam, berjalan bolak-balik di sekitar terus menerus', 'membayangkan skenario terburuk', 'berbicara pada diri sendiri di dalam kepala hal apa yang paling membuat saya khawatir'),
  abc('Saya merasa sangat terhubung dengan orang lain karena:', 'bagaimana mereka terlihat', 'apa yang mereka katakan kepada saya', 'bagaimana mereka membuat saya merasa nyaman'),
  abc('Ketika saya harus merevisi ulang sebuah presentasi, saya biasanya:', 'menulis banyak catatan dan diagram untuk revisi', 'membahas catatan saya, sendiri atau dengan orang lain', 'membayangkan bagaimana membuat ide-ide baru'),
  abc('Jika saya menjelaskan sesuatu ke seseorang, saya cenderung untuk:', 'menjelaskan kepada mereka dengan berbagai cara sampai mereka mengerti', 'memperlihatkan kepada mereka apa maksud saya', 'mendorong mereka untuk mencoba dan berbicara mengenai ide-ide saya ketika mereka mencoba'),
  abc('Saya sangat suka:', 'mendengarkan musik, radio atau berbicara dengan teman-teman', 'mengambil bagian dalam kegiatan olahraga, mencoba restoran baru dan berdansa', 'menonton film, fotografi, melihat seni'),
  abc('Sebagian besar waktu luang saya habiskan dengan:', 'menonton film dan youtube', 'mengobrol dengan teman-teman', 'berolahraga seperti berenang atau bersepeda'),
  abc('Ketika saya harus menghubungi teman baru yang sudah pernah saya temui beberapa kali sebelumnya, saya lebih suka berinteraksi dengan:', 'berbicara lewat telepon', 'langsung menemuinya', 'melakukan aktivitas bersama'),
  abc('Saya pertama kali melihat orang dari:', 'cara mereka berbicara', 'cara mereka berdiri dan bergerak', 'cara mereka berpenampilan'),
  abc('Jika saya marah, saya cenderung untuk:', 'terus menerus berpikir hal apa yang membuat saya marah', 'menaikkan suara saya dan memberitahukan ke orang-orang apa yang saya rasakan', 'membanting pintu dan secara fisik menunjukkan kemarahan saya'),
  abc('Saya merasa lebih mudah untuk mengingat:', 'wajah', 'hal-hal yang telah saya lakukan', 'nama'),
  abc('Anda bisa merasakan seseorang sedang berbohong jika:', 'mereka membuat lelucon', 'mereka menghindari untuk melihat Anda', 'nada suara mereka berubah'),
  abc('Ketika saya bertemu dengan teman lama:', 'saya mengatakan “Senang bertemu denganmu”', 'saya mengatakan “Senang mendengar kabarmu”', 'saya memeluk atau berjabat tangan dengan mereka'),
  abc('Saya dapat mengingat secara baik dengan cara:', 'menulis catatan atau mencetak secara rinci', 'mengatakan dengan keras-keras atau mengulang kata-kata dan poin di dalam kepala', 'berlatih atau membayangkan hal tersebut sudah dilakukan'),
  abc('Jika saya harus komplain tentang barang yang rusak, saya paling nyaman untuk:', 'komplain lewat telepon', 'menulis surat', 'membawa barang tersebut kembali ke toko atau mengirimkan ke kantor pusat'),
  abc('Saya cenderung untuk mengatakan:', 'saya mendengar apa yang kamu katakan', 'saya tahu apa yang kamu rasakan', 'saya mengerti apa yang kamu maksud')
];

export const disc = [
  ['Lembut, ramah', 'Membujuk, meyakinkan', 'Sederhana, mudah menerima, rendah hati', 'Asli, berdaya cipta, individualis'],
  ['Menarik, mempesona, menarik bagi orang lain', 'Dapat bekerja sama, mudah menyetujui', 'Keras kepala, tidak mudah menyerah', 'Manis, memuaskan/menyenangkan'],
  ['Mau dipimpin, cenderung mengikuti/pengikut', 'Tangguh, berani', 'Loyal, setia, mengabdi', 'Mempesona, menyenangkan'],
  ['Berpandangan terbuka, mau menerima', 'Berani, suka menolong', 'Pemelihara, berkemauan keras', 'Periang, selalu bergembira'],
  ['Periang, suka bergurau', 'Teliti, tepat', 'Kasar, berani, kurang sopan, tidak mudah malu', 'Tenang, emosi yang terkendali, tidak mudah heboh'],
  ['Kompetitif, selalu ingin berhasil', 'Timbang rasa, peduli, bijaksana', 'Terbuka, ramah, suka bersenang-senang', 'Harmonis, mudah menyetujui'],
  ['Rewel, cerewet, sulit untuk dipuaskan hatinya', 'Taat, melakukan apa yang diperintahkan, patuh', 'Tidak mudah mundur, fokus akan satu hal, ulet', 'Suka melucu, lincah, periang'],
  ['Berani, tidak gentar, tangguh', 'Membangkitkan semangat, memotivasi', 'Patuh, berhasil, menyerah', 'Takut-takut, malu, pendiam'],
  ['Suka bergaul dan bersosialisasi', 'Sabar, penuh keyakinan, bersikap toleransi', 'Percaya diri, mandiri', 'Berwatak halus/lembut, pendiam, suka menyendiri'],
  ['Menyukai hal-hal baru, suka tantangan', 'Terbuka dan mau menerima ide-ide baru dan saran', 'Ramah, hangat, bersahabat', 'Moderat, menghindari hal-hal yang ekstrim atau aneh'],
  ['Banyak bicara, cerewet', 'Terkendali, mandiri', 'Melakukan hal-hal yang sudah biasa, tidak berlebihan', 'Tegas, cepat dalam membuat keputusan'],
  ['Berbudi bahasa halus, tingkah laku yang halus', 'Berani, suka mengambil resiko', 'Diplomatik, bijaksana', 'Mudah puas atau senang'],
  ['Agresif, suka tantangan, penuh inisiatif', 'Menyukai hiburan, ramah, suka pesta/acara kumpul', 'Pengikut, mudah diguna-dayakan oleh orang lain', 'Gelisah, khawatir'],
  ['Berhati-hati', 'Fokus pada satu hal tertentu, tidak mudah goyah', 'Meyakinkan', 'Baik hati, menyenangkan'],
  ['Rela berkorban, mengikuti arus', 'Antusias, selalu ingin tahu', 'Mudah menyetujui', 'Lincah, antusias'],
  ['Percaya diri, yakin pada diri sendiri', 'Simpatik, orang yang pengertian', 'Toleran', 'Tegas, agresif'],
  ['Disiplin, terkendali', 'Dermawan, suka berbagi', 'Suka berekspresi', 'Gigih, tidak mudah menyerah'],
  ['Terpuji, dapat dikagumi, patut dipuji', 'Ramah, senang menolong', 'Mudah menyerah/menerima pendapat yang lain', 'Memiliki karakter kuat, tangguh'],
  ['Menunjukkan rasa hormat', 'Pelopor, perintis, giat, mau berusaha', 'Optimis, pandangan positif', 'Selalu siap membantu'],
  ['Dapat berargumentasi', 'Fleksibel, mudah beradaptasi', 'Naif, acuh tak acuh, tidak perhatian', 'Riang, tiada yang dipikirkan sama sekali'],
  ['Dapat dipercaya, percaya kepada orang lain', 'Mudah puas, selalu merasa cukup', 'Selalu positif, tidak diragukan', 'Tenang, pendiam'],
  ['Mudah bergaul, suka berteman', 'Berbudaya, memiliki banyak pengetahuan', 'Bersemangat, giat', 'Toleransi, tidak tegas'],
  ['Menyenangkan, ramah', 'Teliti, akurat', 'Terus terang, bicara bebas', 'Terkendali, emosi terkendali'],
  ['Resah, tidak bisa santai', 'Baik hati, ramah', 'Populer, disukai banyak orang', 'Rapi, teratur']
];

export const modules = [
  { id: 'aptitude', title: 'Aptitude Test [IQ]', short: 'IQ', minutes: 30, count: 60, unit: 'soal',
    rules: ['Pilih 1 (satu) jawaban yang menurut Anda paling benar.', 'Waktu 30 menit untuk 60 soal. Jangan terlalu lama di satu soal.', 'Gunakan tombol “Ragu-ragu” untuk menandai soal yang ingin Anda periksa lagi.'] },
  { id: 'working_style', title: 'Working Style Test [VAK]', short: 'VAK', minutes: 15, count: 30, unit: 'pertanyaan',
    rules: ['Pilih hanya 1 (satu) jawaban yang paling mewakili diri Anda dalam berperilaku.', 'Tidak ada jawaban benar atau salah. Jawablah sejujurnya.'] },
  { id: 'disc', title: 'Attitude Test [DISC]', short: 'DISC', minutes: 15, count: 24, unit: 'kotak',
    rules: ['Di setiap kotak, pilih 1 pernyataan yang PALING MIRIP dengan diri Anda.', 'Lalu pilih 1 pernyataan yang PALING TIDAK MIRIP dengan diri Anda.', 'Pilihan “Mirip” dan “Tidak Mirip” dalam satu kotak tidak boleh sama.', 'Tidak ada jawaban benar atau salah. Jawablah sejujurnya.'] }
];

export const bank = { aptitude, working_style: workingStyle, disc };
