import Link from "next/link";
import { ArrowLeft, MapPin, Phone, Clock } from "lucide-react";

const STORES = [
  {
    name: "Arvenhome İstanbul Showroom",
    city: "İstanbul / Kadıköy",
    address: "Bağdat Caddesi No: 248, Göztepe, Kadıköy",
    phone: "0216 000 00 00",
    hours: "Her gün 10:00 – 20:00",
  },
  {
    name: "Arvenhome Ankara Showroom",
    city: "Ankara / Çankaya",
    address: "Turan Güneş Bulvarı No: 112, Çankaya",
    phone: "0312 000 00 00",
    hours: "Her gün 10:00 – 19:30",
  },
  {
    name: "Arvenhome Kütahya Merkez Mağaza",
    city: "Kütahya / Merkez",
    address: "Atatürk Bulvarı No: 45, Merkez",
    phone: "0274 000 00 00",
    hours: "Pzt – Cmt 09:30 – 19:00",
  },
];

export default function StoresPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] py-12 text-[#1C1B19]">
      <div className="mx-auto max-w-5xl px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#6E685F] transition hover:text-[#1C1B19]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ana Sayfaya Dön</span>
        </Link>

        <div className="mb-10 border-b border-[#E8E2D9] pb-6">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6D46] uppercase">
            BİZE ULAŞIN
          </span>
          <h1 className="mt-1.5 text-3xl font-semibold">Mağazalarımız</h1>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#5C564E]">
            Tasarımlarımızı yakından incelemek, kumaş ve ahşap dokularını
            deneyimlemek için showroomlarımıza bekliyoruz.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STORES.map((store) => (
            <div
              key={store.name}
              className="rounded-3xl border border-[#E8E2D9] bg-white p-6 shadow-xs"
            >
              <span className="text-[10px] font-semibold tracking-wider text-[#8C6D46] uppercase">
                {store.city}
              </span>
              <h2 className="mt-1 text-base font-semibold text-[#1C1B19]">
                {store.name}
              </h2>

              <div className="mt-5 space-y-3 text-xs text-[#5C564E]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8C6D46]" />
                  <span>{store.address}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#8C6D46]" />
                  <span>{store.phone}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#8C6D46]" />
                  <span>{store.hours}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
