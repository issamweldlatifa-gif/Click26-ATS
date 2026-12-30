export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <p>{locale === "ar" ? "مرحبا بكم في Administration" : "Bienvenue sur Administration"}</p>;
}
