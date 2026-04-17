"use client"

import Image from "next/image"
import Link from "next/link"
import {
  Laptop,
  Smartphone,
  Coffee,
  ShoppingBag,
  Scissors,
  BarChart3,
  Clock,
  Headphones,
  Star,
  CheckCircle,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  PlayCircle,
  QrCode,
  ChefHat
} from "lucide-react"

export default function Home() {
  // Produk/layanan Jaraga
  const products = [
    {
      icon: <Laptop className="w-6 h-6 text-sky-600" />,
      title: "Jaraga Desktop",
      description: "Untuk kasir dengan layar lebar. Kelola pesanan, cetak struk, dan pantau laporan dengan cepat."
    },
    {
      icon: <Smartphone className="w-6 h-6 text-sky-600" />,
      title: "Jaraga Mobile",
      description: "Aplikasi kasir di genggaman. Cocok untuk usaha kecil hingga menengah, bisa pesan antar dan dine-in."
    },
    {
      icon: <QrCode className="w-6 h-6 text-sky-600" />,
      title: "QR Order",
      description: "Pelanggan scan QR code di meja, pesan langsung dari HP. Otomatis masuk ke dapur."
    }
  ]

  const businessSolutions = [
    {
      icon: <Coffee className="w-8 h-8 text-sky-600" />,
      title: "Kafe & Restoran",
      subtitle: "Dine-in, take away, delivery",
      points: [
        "Catat pesanan cepat dengan tampilan meja",
        "Integrasi kitchen display",
        "Laporan penjualan per jam"
      ]
    },
    {
      icon: <ShoppingBag className="w-8 h-8 text-sky-600" />,
      title: "Toko Retail",
      subtitle: "Sembako, fashion, elektronik",
      points: [
        "Manajemen stok real-time",
        "Notifikasi stok minimal",
        "Riwayat transaksi pelanggan"
      ]
    },
    {
      icon: <Scissors className="w-8 h-8 text-sky-600" />,
      title: "Salon & Barbershop",
      subtitle: "Layanan jasa dan produk",
      points: [
        "Booking jadwal pelanggan",
        "Catat jasa & produk terjual",
        "Laporan pendapatan per karyawan"
      ]
    }
  ]

  const testimonials = [
    {
      name: "Budi Santoso",
      role: "Pemilik Warung Kopi",
      content: "Dulu sering salah catat order, sekarang pakai Jaraga Mobile semua tercatat rapi. Pelanggan juga bisa pesan lewat QR di meja.",
      avatar: "B"
    },
    {
      name: "Siti Aminah",
      role: "Owner Resto Padang",
      content: "Kitchen display-nya sangat membantu dapur. Tidak ada order yang terlewat, dan laporan keuangan langsung bisa saya lihat tiap hari.",
      avatar: "S"
    },
    {
      name: "Ahmad Fauzi",
      role: "Manajer Kafe",
      content: "Integrasi dengan QR order bikin antrean berkurang. Pelanggan tinggal scan, pesan, dan dapur langsung proses.",
      avatar: "A"
    }
  ]

  const faqs = [
    {
      q: "Apa saja fitur yang didapat?",
      a: "Fitur lengkap: POS kasir, QR order, kitchen display, manajemen stok, laporan keuangan, dan multi-outlet."
    },
    {
      q: "Berapa biaya langganan?",
      a: "Mulai dari Rp30.000 per bulan untuk Jaraga Mobile. Ada juga paket tahunan dengan diskon."
    },
    {
      q: "Apakah ada uji coba gratis?",
      a: "Ya, kami memberikan masa uji coba 14 hari gratis untuk semua paket. Silakan daftar sekarang."
    }
  ]

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* NAVBAR */}
      <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-sky-100 dark:border-gray-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Image
                src="/image/jaraga.png"
                alt="Jaraga POS"
                width={140}
                height={40}
                className="h-8 w-auto object-contain"
                priority
              />
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <Link href="#fitur" className="text-gray-600 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 font-medium transition">
                Fitur
              </Link>
              <Link href="#solusi" className="text-gray-600 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 font-medium transition">
                Solusi
              </Link>
              <Link href="#testimoni" className="text-gray-600 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 font-medium transition">
                Testimoni
              </Link>
              <Link href="#harga" className="text-gray-600 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 font-medium transition">
                Harga
              </Link>
              <Link href="#faq" className="text-gray-600 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 font-medium transition">
                FAQ
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="hidden sm:inline-block text-gray-600 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 font-medium transition"
              >
                Masuk
              </Link>
              <Link
                href="/register-store"
                className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-xl font-medium shadow-md transition text-sm sm:text-base"
              >
                Daftar Gratis
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50 to-white dark:from-gray-900 dark:to-gray-800 py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="text-center md:text-left">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                Kelola Usaha Lebih Mudah dengan <span className="text-sky-600">Jaraga POS</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mt-6 leading-relaxed">
                Sistem POS modern untuk kafe, restoran, dan retail. Fitur lengkap: kasir, QR order, kitchen display, laporan real-time, dan manajemen stok.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start mt-8">
                <Link
                  href="/register-store"
                  className="bg-sky-500 hover:bg-sky-600 text-white px-8 py-4 rounded-xl font-medium shadow-md transition flex items-center justify-center gap-2 text-lg"
                >
                  Konsultasi Gratis
                  <ArrowRight size={20} />
                </Link>
                <Link
                  href="#demo"
                  className="bg-white dark:bg-gray-800 border border-sky-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-8 py-4 rounded-xl font-medium hover:shadow-md transition flex items-center justify-center gap-2 text-lg"
                >
                  <PlayCircle size={20} />
                  Lihat Demo
                </Link>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-4 mt-8 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <Headphones className="text-sky-600" size={16} />
                  <span>Dukungan 24 Jam</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <CheckCircle className="text-sky-600" size={16} />
                  <span>Mulai Rp30.000/bulan</span>
                </div>
              </div>
            </div>
            <div className="relative max-w-md mx-auto md:mx-20">
              <div className="bg-sky-400 rounded-3xl p-2 shadow-2xl">
                <img
                  src="/image/placeholder-dashboard.png"
                  alt="Dashboard Preview"
                  className="rounded-2xl border-4 border-white dark:border-gray-800 w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUK JARAGA */}
      <section id="fitur" className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Pilih Produk yang Sesuai Kebutuhanmu
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-4">
              Jaraga POS tersedia dalam berbagai platform. Desktop untuk kasir tetap, mobile untuk fleksibilitas, dan QR order untuk kemudahan pelanggan.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {products.map((product, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-sky-100 dark:border-gray-700 hover:shadow-xl transition">
                <div className="bg-sky-100 dark:bg-sky-900/30 w-14 h-14 rounded-xl flex items-center justify-center mb-4">
                  {product.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {product.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {product.description}
                </p>
                <Link href="#" className="mt-4 inline-flex items-center text-sky-600 hover:text-sky-700 font-medium">
                  Selengkapnya <ChevronRight size={16} className="ml-1" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Dipercaya oleh 1000+ pemilik usaha di Indonesia</p>
            <div className="flex flex-wrap justify-center gap-8 items-center opacity-60">
              <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUSI BISNIS */}
      <section id="solusi" className="py-16 md:py-24 bg-sky-50 dark:bg-gray-800/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Solusi untuk Berbagai Jenis Usaha
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-4">
              Jaraga POS bisa menyesuaikan dengan kebutuhan unik bisnismu.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {businessSolutions.map((solution, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-sky-100 dark:border-gray-700">
                <div className="bg-sky-100 dark:bg-sky-900/30 w-16 h-16 rounded-2xl flex items-center justify-center mb-4">
                  {solution.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">{solution.title}</h3>
                <p className="text-sky-600 font-medium mt-1">{solution.subtitle}</p>
                <ul className="mt-4 space-y-2">
                  {solution.points.map((point, i) => (
                    <li key={i} className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                      <CheckCircle size={16} className="text-sky-600 mt-1 flex-shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section id="testimoni" className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Apa Kata Pengguna Jaraga?
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-4">
              Mereka sudah merasakan kemudahan bertransaksi dan mengelola usaha.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testi, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-sky-100 dark:border-gray-700">
                <div className="flex items-center gap-2 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="fill-yellow-400 text-yellow-400" size={16} />
                  ))}
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-4 italic">"{testi.content}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-sky-500 flex items-center justify-center text-white font-semibold">
                    {testi.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{testi.name}</p>
                    <p className="text-sm text-gray-500">{testi.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HARGA */}
      <section id="harga" className="py-16 md:py-24 bg-sky-50 dark:bg-gray-800/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
              Harga Terjangkau untuk Semua Skala Usaha
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-4">
              Pilih paket yang sesuai dengan kebutuhanmu. Tidak ada biaya tersembunyi.
            </p>
          </div>

          <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-xl border border-sky-100 dark:border-gray-700">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Jaraga Mobile</h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-sky-600">Rp30.000</span>
              <span className="text-gray-500">/bulan</span>
            </div>
            <ul className="mt-6 space-y-3">
              {[
                "Akses penuh fitur POS",
                "QR order untuk pelanggan",
                "Laporan harian & grafik",
                "Manajemen stok",
                "Dukungan prioritas"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <CheckCircle size={18} className="text-sky-600 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/register-store"
              className="mt-8 block w-full bg-sky-500 hover:bg-sky-600 text-white text-center px-4 py-3 rounded-xl font-medium shadow-md transition"
            >
              Mulai Sekarang
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Pertanyaan Umum
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-md border border-sky-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{faq.q}</h3>
                <p className="mt-2 text-gray-600 dark:text-gray-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-sky-500 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Siap Beralih ke Jaraga POS?
          </h2>
          <p className="text-sky-100 max-w-2xl mx-auto mb-8">
            Daftar sekarang dan nikmati kemudahan mengelola usaha dengan sistem POS modern.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register-store"
              className="bg-white text-sky-600 hover:bg-sky-50 px-8 py-4 rounded-xl font-medium shadow-md transition flex items-center justify-center gap-2 text-lg"
            >
              <Smartphone size={20} />
              Daftar Gratis
            </Link>
            <p className="text-sm text-sky-100 self-center">Tersedia untuk Android, iOS, dan Web</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white dark:bg-gray-800 border-t border-sky-100 dark:border-gray-700 py-12 mt-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <Image
                src="/image/jaraga.png"
                alt="Jaraga POS"
                width={150}
                height={40}
                className="h-10 w-auto object-contain mb-4"
              />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                POS modern untuk kafe, restoran, dan retail. Kemudahan dalam satu genggaman.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Fitur</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>Kasir Desktop</li>
                <li>Aplikasi Mobile</li>
                <li>QR Order</li>
                <li>Kitchen Display</li>
                <li>Manajemen Stok</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Perusahaan</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>Tentang Kami</li>
                <li>Blog</li>
                <li>Karir</li>
                <li>Kebijakan Privasi</li>
                <li>Syarat & Ketentuan</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Kontak</h4>
              <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex items-center gap-2">
                  <Phone size={14} className="text-sky-600" />
                  0812-3456-7890
                </li>
                <li className="flex items-center gap-2">
                  <Mail size={14} className="text-sky-600" />
                  hello@jaraga.com
                </li>
                <li className="flex items-center gap-2">
                  <MapPin size={14} className="text-sky-600" />
                  Jakarta, Indonesia
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-sky-100 dark:border-gray-700 mt-8 pt-8 text-center text-sm text-gray-500">
            © 2025 Jaraga POS. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}