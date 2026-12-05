import { certifications, education, leadership, recognition } from "@/data/education";

/** Education, recognition, leadership and certifications in a responsive grid. */
export default function Credentials() {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2 md:gap-y-12 lg:gap-x-14">
      <section aria-labelledby="education-title" className="order-1">
        <h3 id="education-title" className="t-sub mb-5">Education</h3>
        <div className="border-t border-line pt-5">
          <p className="font-display text-xl font-extrabold">{education.school}</p>
          <p className="mt-1 text-fg">{education.degree}</p>
          <p className="mt-1 text-sm text-muted">{education.period}</p>
          <p className="mt-3 text-sm">
            <span className="text-muted">GPA </span>
            <span className="font-semibold">{education.gpa}</span>
          </p>
        </div>
      </section>

      <section aria-labelledby="certifications-title" className="order-2 md:order-3">
        <h3 id="certifications-title" className="t-sub mb-5">Certifications &amp; training</h3>
        <ul className="border-t border-line">
          {certifications.map((c) => (
            <li key={c.title} className="grid gap-1 border-b border-line py-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-4">
              <div className="min-w-0">
                <p className="font-semibold">{c.title}</p>
                <p className="text-sm text-muted">{c.issuer}</p>
              </div>
              <p className="text-sm text-muted lg:text-right">{c.date}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="recognition-title" className="order-3 md:order-2">
        <h3 id="recognition-title" className="t-sub mb-5">Recognition</h3>
        <ul className="border-t border-line">
          {recognition.map((r) => (
            <li key={r} className="border-b border-line py-3 text-[0.9375rem]">{r}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="leadership-title" className="order-4">
        <h3 id="leadership-title" className="t-sub mb-5">Leadership</h3>
        <ul className="border-t border-line">
          {leadership.map((l) => (
            <li key={l.role} className="border-b border-line py-4">
              <p className="font-semibold">{l.role}</p>
              <p className="text-sm text-muted">{l.detail}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
