import { getChrome } from "@/lib/chrome";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default async function SiteChrome({ locale, children }) {
  const chrome = await getChrome("/" + locale, locale);

  return (
    <>
      <Navbar {...chrome.navbar} />
      <main>{children}</main>
      <Footer {...chrome.footer} />
    </>
  );
}
