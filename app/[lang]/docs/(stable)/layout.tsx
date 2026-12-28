import { VersionLayout } from "@/components/docs-layout";

export default async function Layout({
  params,
  children,
}: LayoutProps<"/[lang]/docs">) {
  const { lang } = await params;
  return (
    <VersionLayout lang={lang} version="stable">
      {children}
    </VersionLayout>
  );
}
