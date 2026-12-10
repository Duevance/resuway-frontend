import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import { Hero } from "../sections/Top";
import { Problem, System, Features, How } from "../sections/Story";
import { Preview, Pricing } from "../sections/Product";
import { Trust, Faq, FinalCta } from "../sections/Close";
import { useTitle } from "../components/common";

export default function Landing() {
  useTitle("Career preparation workspace");
  const { hash } = useLocation();
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); else window.scrollTo(0, 0); }, [hash]);
  return <PublicLayout><Hero /><Problem /><System /><Features /><How /><Preview /><Pricing /><Trust /><Faq /><FinalCta /></PublicLayout>;
}
