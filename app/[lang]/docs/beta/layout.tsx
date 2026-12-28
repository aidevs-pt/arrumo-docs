import { VersionLayout } from "@/components/docs-layout";

export default async function Layout({
  params,
  children,
}: LayoutProps<"/[lang]/docs/beta">) {
  const { lang } = await params;
  return (
    <VersionLayout lang={lang} version="beta">
      {children}
    </VersionLayout>
  );
}
