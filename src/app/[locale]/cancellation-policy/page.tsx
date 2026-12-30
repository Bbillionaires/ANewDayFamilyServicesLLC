import FamilyResourcePage, { resourceMetadata } from "@/components/FamilyResourcePage";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return resourceMetadata(locale, "Cancellation");
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <FamilyResourcePage locale={locale} resource="Cancellation" />;
}
