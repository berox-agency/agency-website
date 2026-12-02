import { Link } from "@/i18n/navigation";
import { isInternal, localeFree } from "@/lib/links";

export default function AppLink({ href, ...rest }) {
  if (isInternal(href)) {
    return <Link href={localeFree(href)} {...rest} />;
  }

  return <a href={href} {...rest} />;
}
