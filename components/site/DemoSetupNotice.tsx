import { Section } from "@/components/site/Section";

type DemoSetupNoticeProps = {
  title?: string;
  detail?: string;
};

// Shown to public visitors when demo data cannot be read (most often the
// serverless database waking from idle). Setup commands live in README.md.
export function DemoSetupNotice({
  title = "Demo data is loading",
  detail = "The demo database is waking up. Refresh this page in a few seconds."
}: DemoSetupNoticeProps) {
  return (
    <Section eyebrow="Tools" title={title}>
      <p>{detail}</p>
    </Section>
  );
}
