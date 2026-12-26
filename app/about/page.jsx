import Link from "next/link";
import { ArrowLeft, ShieldCheck, Truck, Box } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] py-12 text-[#1C1B19]">
      <div className="mx-auto max-w-4xl px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#6E685F] transition hover:text-[#1C1B19]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Ana Sayfaya Dön</span>
        </Link>

        <div className="rounded-3xl border border-[#E8E2D9] bg-white p-8 shadow-xs sm:p-12">
          <span className="text-[11px] font-semibold tracking-[0.2em] text-[#8C6D46] uppercase">
            HİKÂYEMİZ
          </span>
          <h1 className="mt-2 text-3xl font-semibold">Hakkımızda</h1>

          <p className="mt-5 text-sm leading-relaxed text-[#4A453E]">
            <strong>Arvenhome</strong>, doğal ahşap dokuları, zamansız çizgileri
            ve ergonomik konforu bir araya getirerek yaşam alanlarınıza
            dinginlik ve şıklık katmak amacıyla kuruldu. Her bir tasarımımız,
            uzun ömürlü malzeme seçimi ve özenli işçilikle üretilir.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[#4A453E]">
            Online alışveriş deneyimini daha şeffaf ve güvenilir hâle getirmek
            için seçili ürünlerimizde <strong>360° 3D inceleme</strong> desteği
            sunuyoruz; böylece mobilyayı sipariş etmeden önce her açıdan
            detaylıca görebilirsiniz.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-5 border-t border-[#EFEAE2] pt-8 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#FAF8F5] p-5">
              <Box className="h-5 w-5 text-[#8C6D46]" />
              <h2 className="mt-3 text-sm font-semibold">3D İnceleme</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6E685F]">
                Ürünleri 360° döndürerek ve yakınlaştırarak detaylı inceleyin.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] p-5">
              <Truck className="h-5 w-5 text-[#8C6D46]" />
              <h2 className="mt-3 text-sm font-semibold">Ücretsiz Teslimat</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6E685F]">
                Tüm siparişlerde özenli paketleme ve ücretsiz kurulum desteği.
              </p>
            </div>
            <div className="rounded-2xl bg-[#FAF8F5] p-5">
              <ShieldCheck className="h-5 w-5 text-[#8C6D46]" />
              <h2 className="mt-3 text-sm font-semibold">2 Yıl Garanti</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6E685F]">
                Üretim ve işçilik kaynaklı sorunlara karşı 2 yıl Arvenhome
                garantisi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
