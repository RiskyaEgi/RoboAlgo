'use client';

import React from 'react';
import Image from 'next/image';
import {
  ArrowLeft,
  Gamepad2,
  User,
  BadgeInfo,
  MapPin,
  GraduationCap,
  Sparkles,
  Cpu,
} from 'lucide-react';
import { Robot3D } from '@/components/Robot3D';
import { sound } from '@/lib/audio';

interface DeveloperProfileViewProps {
  onBack: () => void;
}

export const DeveloperProfileView: React.FC<DeveloperProfileViewProps> = ({ onBack }) => {
  const profileItems = [
    {
      label: 'Nama Game',
      value: 'RoboAlgo: Petualangan Algoritma Robot',
      subValue: 'Game Edukasi Computational Thinking (Aspek Algoritma) • SD Kelas 5',
      icon: <Gamepad2 className="w-5 h-5 text-violet-600" />,
      bg: 'bg-violet-50 border-violet-200',
    },
    {
      label: 'Nama',
      value: 'Riskya Egi Pratama',
      icon: <User className="w-5 h-5 text-sky-600" />,
      bg: 'bg-sky-50 border-sky-200',
    },
    {
      label: 'NIM',
      value: 'A710230031',
      icon: <BadgeInfo className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50 border-emerald-200',
    },
    {
      label: 'Alamat',
      value: 'Kartasura',
      icon: <MapPin className="w-5 h-5 text-rose-600" />,
      bg: 'bg-rose-50 border-rose-200',
    },
    {
      label: 'Universitas',
      value: 'Universitas Muhammadiyah Surakarta (UMS)',
      icon: <GraduationCap className="w-5 h-5 text-indigo-600" />,
      bg: 'bg-indigo-50 border-indigo-200',
    },
  ];

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 animate-in fade-in duration-200">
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

      {/* Main Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden">
        {/* Hero Banner with Developer Photo */}
        <div className="bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-600 px-6 py-8 text-white relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/10 blur-xl pointer-events-none" />
          <div className="absolute right-24 -bottom-12 w-36 h-36 rounded-full bg-sky-300/20 blur-lg pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
            {/* Developer Portrait Frame + Mini Robot3D Mascot Badge */}
            <div className="relative shrink-0">
              <div className="w-32 h-36 sm:w-36 sm:h-40 rounded-3xl bg-white p-1.5 shadow-xl ring-4 ring-white/25 overflow-hidden">
                <div className="relative w-full h-full rounded-2xl overflow-hidden bg-slate-100">
                  <Image
                    src="/developer-profile.jpg"
                    alt="Foto Profil Riskya Egi Pratama"
                    fill
                    sizes="(max-width: 640px) 128px, 144px"
                    priority
                    className="object-cover object-top"
                  />
                </div>
              </div>

              {/* Cute Floating 3D Robot Mascot Badge */}
              <div
                className="absolute -bottom-2 -right-2 w-12 h-12 rounded-2xl bg-white border-2 border-indigo-200 p-1 shadow-lg flex items-center justify-center"
                title="Maskot RoboAlgo"
              >
                <Robot3D skin="boti" status="success" variant="ground" />
              </div>
            </div>

            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Profil Pengembang Media Pembelajaran</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Riskya Egi Pratama
              </h2>
              <p className="text-indigo-100 text-xs sm:text-sm font-semibold mt-1">
                NIM A710230031 • Kartasura
              </p>
              <p className="text-sky-100 text-xs sm:text-sm font-medium mt-0.5">
                Universitas Muhammadiyah Surakarta (UMS)
              </p>
            </div>
          </div>
        </div>

        {/* Profile Details Grid */}
        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
              Informasi Game & Identitas Pengembang
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {profileItems.map((item, idx) => (
                <div
                  key={item.label}
                  className={`p-4 rounded-2xl border ${item.bg} flex items-start gap-3.5 ${
                    idx === 0 ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center shrink-0 shadow-2xs">
                    {item.icon}
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 block">
                      {item.label}
                    </span>
                    <span className="text-sm sm:text-base font-extrabold text-slate-800 block mt-0.5">
                      {item.value}
                    </span>
                    {item.subValue && (
                      <span className="text-xs font-medium text-slate-500 block mt-0.5">
                        {item.subValue}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* About Game Box */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-violet-100 border border-violet-200 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5 text-violet-700" />
            </div>
            <div className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              <strong className="text-slate-800 block mb-1">Tentang RoboAlgo</strong>
              <strong>RoboAlgo</strong> dikembangkan sebagai media permainan edukasi berbasis web
              untuk melatih kemampuan <em>Computational Thinking</em> pada <strong>Aspek Algoritma</strong>{' '}
              (runtunan, perulangan, percabangan kondisi, dan <em>debugging</em>) yang dirancang
              interaktif, konkret, dan menyenangkan bagi siswa <strong>SD Kelas 5</strong>.
            </div>
          </div>

          {/* Bottom Action */}
          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onBack();
              }}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md transition cursor-pointer"
            >
              Mulai Bermain Sekarang ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
