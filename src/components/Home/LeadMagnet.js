// LeadMagnet is the homepage's name for the newsletter panel. The
// panel itself lives in NewsletterValueProp (2026 platform spec §2.8:
// dark ink panel with the BeyondIT wordmark); this wrapper keeps the
// existing import in src/app/page.js working.
import NewsletterValueProp from "./NewsletterValueProp";

const LeadMagnet = () => <NewsletterValueProp />;

export default LeadMagnet;
