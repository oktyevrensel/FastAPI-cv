import Image from "next/image";
import Button from "./components/Button";
import Card from "./components/Card";

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      <section className="container mx-auto px-6 py-20 flex flex-col-reverse md:flex-row items-center gap-10">
        <div className="flex-1">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">CV’nizi kolayca oluşturun</h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-6">Fotoğraf yükleyin, bilgilerinizi girin, önizleyin ve tek tıkla DOCX indirin. AI desteği ile metinlerinizi iyileştirin.</p>
          <div className="flex gap-3">
            <Button asLink href="/cv" variant="primary" ariaLabel="CV oluştur">
              CV Oluştur
            </Button>
            <Button asLink href="/ai" variant="ghost" ariaLabel="AI asistanı aç">
              AI Asistan
            </Button>
          </div>
        </div>
        <div className="flex-1 flex justify-center">
          <Image src="/file.svg" alt="CV görseli" width={240} height={240} priority />
        </div>
      </section>

      <section className="container mx-auto px-6 pb-16">
        <h2 className="text-2xl font-semibold mb-6">Öne çıkan özellikler</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card title="Hızlı Önizleme" description="Yaptığınız değişiklikleri anında görün." icon="/window.svg" />
          <Card title="DOCX Çıktı" description="Profesyonel biçimde indirilebilir dosya." icon="/next.svg" />
          <Card title="AI Destek" description="Metinlerinizi OpenRouter AI ile güçlendirin." icon="/globe.svg" />
        </div>
      </section>
    </div>
  );
}
