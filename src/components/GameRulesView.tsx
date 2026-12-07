'use client';

import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Map,
  Box,
  Calculator,
  Plane,
  Star,
  Lightbulb,
  Play,
  Move,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import { sound } from '@/lib/audio';

interface GameRulesViewProps {
  onBack: () => void;
}

export const GameRulesView: React.FC<GameRulesViewProps> = ({ onBack }) => {
  const basicSteps = [
    {
      num: '1',
      title: 'Pilih Mode & Level',
      desc: 'Pilih satu dari 4 mode tantangan di menu atas (Labirin, Labirin 3D, Misi Matematika, atau Drone Terbang), lalu selesaikan Level 1 sampai 10 secara bertahap.',
      color: 'bg-violet-600',
    },
    {
      num: '2',
      title: 'Susun Balok Algoritma',
      desc: 'Klik atau tarik (drag & drop) balok dari kotak "Balok Perintah" ke "Area Susun Algoritma". Program akan dijalankan berurutan dari atas ke bawah.',
      color: 'bg-indigo-600',
    },
    {
      num: '3',
      title: 'Pindahkan atau Perbaiki Balok',
      desc: 'Salah posisi? Tarik ikon titik (⋮⋮) pada balok untuk memindah urutan, memasukkannya ke kotak putih "kerjakan / lainnya", klik "Batal", atau buang ke Tempat Sampah.',
      color: 'bg-sky-600',
    },
    {
      num: '4',
      title: 'Jalankan & Uji Program',
      desc: 'Klik tombol merah "Jalankan Program" untuk melihat Robot beraksi! Kamu juga bisa mengatur kecepatan gerak Robot (Pelan 🐢, Normal 🚶, atau Cepat ⚡).',
      color: 'bg-emerald-600',
    },
  ];

  const modeRules = [
    {
      title: 'Mode Labirin',
      icon: <Map className="w-5 h-5 text-violet-700" />,
      badge: 'Runtunan, Loop & Sensor',
      bg: 'bg-violet-50 border-violet-200',
      rules: [
        'Pandu Robot mengikuti jalur kuning dari titik awal hijau menuju Pin Merah (📍).',
        'Ambil seluruh Chip Energi (⚡) yang ada di sepanjang jalur.',
        'Robot tidak boleh keluar jalur atau menabrak dinding pembatas.',
      ],
    },
    {
      title: 'Mode Labirin 3D',
      icon: <Box className="w-5 h-5 text-indigo-700" />,
      badge: 'Spasial & Navigasi 3D',
      bg: 'bg-indigo-50 border-indigo-200',
      rules: [
        'Gunakan tombol Kamera 3D (Putar Kiri, Kanan, atau Atas) jika jalur tertutup oleh dinding kubus 3D.',
        'Perhatikan cincin panah merah di bawah kaki Robot untuk mengetahui arah hadapnya.',
        'Kumpulkan Kristal Energi (⚡) dan capai bendera finis (🏁).',
      ],
    },
    {
      title: 'Mode Misi Matematika',
      icon: <Calculator className="w-5 h-5 text-emerald-700" />,
      badge: 'Hitungan SD Kelas 5',
      bg: 'bg-emerald-50 border-emerald-200',
      rules: [
        'Perhatikan angka "Energi Robot Saat Ini" dan angka "Target Gerbang (🎯)" di atas peta.',
        'Pilih rute melewati baterai tambah (+), kurang (-), kali (×), atau bagi (÷).',
        'Saat tiba di gerbang tujuan, Energi Robot wajib SAMA PERSIS dengan angka Target Gerbang!',
      ],
    },
    {
      title: 'Mode Drone Terbang',
      icon: <Plane className="w-5 h-5 text-sky-700" />,
      badge: 'Sudut Derajat & Koordinat',
      bg: 'bg-sky-50 border-sky-200',
      rules: [
        'Atur sudut arah terbang menggunakan kompas derajat (0° = Kanan, 90° = Atas, 180° = Kiri, 270° = Bawah).',
        'Jika terdapat Chip Energi (⚡), Drone wajib mengambil Chip terlebih dahulu sebelum mendarat di tujuan (🎯).',
        'Gunakan blok kondisi koordinat (x dan y) agar Drone tidak menabrak tembok laser merah!',
      ],
    },
  ];

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 animate-in fade-in duration-200">
      {/* Back Button Top */}
      <div className="mb-4">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-violet-50 text-slate-700 hover:text-violet-700 font-bold text-xs sm:text-sm border border-slate-200 shadow-2xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Permainan</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-6 py-7 text-white relative overflow-hidden">
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0 shadow-md">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Aturan & Cara Bermain
              </h2>
              <p className="text-amber-50 text-xs sm:text-sm font-medium mt-0.5">
                Panduan lengkap menaklukkan tantangan algoritma di RoboAlgo!
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Section 1: 4 Basic Steps */}
          <section>
            <h3 className="text-sm sm:text-base font-black text-slate-800 flex items-center gap-2 mb-4">
              <Play className="w-4 h-4 text-rose-500 fill-rose-500" />
              <span>Cara Dasar Bermain (4 Langkah Mudah)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {basicSteps.map((step) => (
                <div
                  key={step.num}
                  className="bg-slate-50 rounded-2xl border border-slate-200 p-4 flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-lg ${step.color} text-white font-black text-xs flex items-center justify-center shadow-xs shrink-0`}
                    >
                      {step.num}
                    </span>
                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-800">
                      {step.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Section 1.5: 2 Ways to Solve Every Level */}
          <section className="bg-gradient-to-r from-emerald-50 via-amber-50 to-violet-50 rounded-2xl border border-amber-200/90 p-5">
            <h3 className="text-sm sm:text-base font-black text-slate-800 flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>2 Cara Menyelesaikan Setiap Tantangan (Bebas Pilih Strategimu!)</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="bg-white/90 rounded-xl border border-emerald-200 p-3.5 space-y-1">
                <span className="inline-flex items-center gap-1 font-black text-emerald-700 text-xs sm:text-sm">
                  🟢 Cara 1: Cara Mudah (Langkah Dasar)
                </span>
                <p className="text-slate-600 leading-relaxed font-medium">
                  Menyusun balok perintah satu per satu secara manual atau melewati jalur memutar
                  yang lebih mudah dipikirkan. Robot tetap sampai ke tujuan dengan selamat (1–2
                  Bintang), namun waktu perjalanannya lebih lama.
                </p>
              </div>
              <div className="bg-white/90 rounded-xl border border-amber-300 p-3.5 space-y-1">
                <span className="inline-flex items-center gap-1 font-black text-amber-700 text-xs sm:text-sm">
                  ⚡ Cara 2: Cara Cepat (Algoritma Pintar • 3 Bintang)
                </span>
                <p className="text-slate-600 leading-relaxed font-medium">
                  Menantang pikiranmu menggunakan jalur pintas, balok <em>ulangi sampai</em>,{' '}
                  <em>jika jalan</em>, operasi perkalian/pembagian, atau sudut terbang diagonal
                  (jumlah balok ≤ Target Optimal). Robot akan mengaktifkan{' '}
                  <strong>Laju Cepat (Turbo)</strong> sehingga tiba jauh lebih cepat &amp; meraih{' '}
                  <strong>3 Bintang (⭐⭐⭐)</strong>!
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Rules for 4 Game Modes */}
          <section>
            <h3 className="text-sm sm:text-base font-black text-slate-800 flex items-center gap-2 mb-4">
              <Move className="w-4 h-4 text-violet-600" />
              <span>Aturan Khusus Setiap Mode Tantangan</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {modeRules.map((m) => (
                <div key={m.title} className={`rounded-2xl border p-4 sm:p-5 ${m.bg}`}>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shadow-2xs">
                        {m.icon}
                      </div>
                      <h4 className="font-black text-sm sm:text-base text-slate-800">
                        {m.title}
                      </h4>
                    </div>
                    <span className="text-[10px] font-extrabold bg-white/90 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200">
                      {m.badge}
                    </span>
                  </div>

                  <ul className="space-y-1.5 text-xs text-slate-700 font-medium">
                    {m.rules.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 leading-relaxed">
                        <span className="text-slate-400 font-bold">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* Section 3: Star Scoring & Hint Limit Rules */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 3-Star Rules */}
            <div className="bg-amber-50/80 rounded-2xl border border-amber-200 p-5">
              <h3 className="font-black text-sm text-amber-950 flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Aturan Penilaian 3 Bintang</span>
              </h3>
              <div className="space-y-2 text-xs text-amber-950/90 font-medium">
                <div className="flex items-center gap-2 bg-white/80 p-2 rounded-xl border border-amber-200/60">
                  <span className="font-black text-amber-500 shrink-0">⭐</span>
                  <span>
                    <strong>Bintang 1:</strong> Robot berhasil mencapai titik tujuan dengan selamat.
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 p-2 rounded-xl border border-amber-200/60">
                  <span className="font-black text-amber-500 shrink-0">⭐⭐</span>
                  <span>
                    <strong>Bintang 2:</strong> Mengumpulkan semua Chip Energi ⚡ / hitungan matematika tepat.
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-white/80 p-2 rounded-xl border border-amber-200/60">
                  <span className="font-black text-amber-500 shrink-0">⭐⭐⭐</span>
                  <span>
                    <strong>Bintang 3:</strong> Algoritma efisien! Jumlah balok tidak melebihi{' '}
                    <strong>Target Blok Optimal</strong>.
                  </span>
                </div>
              </div>
            </div>

            {/* Debugging & Hint Limit Rules */}
            <div className="bg-rose-50/80 rounded-2xl border border-rose-200 p-5 flex flex-col justify-between">
              <div>
                <h3 className="font-black text-sm text-rose-950 flex items-center gap-2 mb-3">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <span>Aturan Batas Blok & Panduan Debugging</span>
                </h3>
                <ul className="space-y-2.5 text-xs text-rose-950/90 font-medium leading-relaxed">
                  <li className="flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Batas Bantuan 2 Kali (2/2):</strong> Jika programmu gagal berjalan,
                      kamu dapat menekan tombol <strong>&quot;Minta Panduan&quot;</strong> maksimal{' '}
                      <strong>2 kali di setiap level</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-black text-rose-600 shrink-0">🧩</span>
                    <span>
                      <strong>Target Blok Optimal (Cara Cepat):</strong> Kamu bebas menyusun banyak
                      balok untuk mencoba <strong>Cara Mudah</strong>. Namun jika jumlah balokmu ≤{' '}
                      <strong>Target ⭐</strong> di kanan atas kanvas, Robot akan melaju ekstra
                      cepat (<strong>Cara Cepat</strong>)!
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-rose-200/70 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onBack();
                  }}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-bold text-xs shadow-sm transition cursor-pointer"
                >
                  Siap Bermain! 🚀
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
