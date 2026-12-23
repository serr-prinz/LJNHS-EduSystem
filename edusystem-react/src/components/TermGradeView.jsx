import { GlassButton } from '@/components/liquid-glass/glass-button';
import { GlassCard } from '@/components/liquid-glass/glass-card';

const EDUGRADE_PORTAL_URL =
  'https://serr-prinz.github.io/EduGradePortal-Website/EduGradePortal.html';

export function TermGradeView() {
  return (
    <section className="view term-grade-view flex flex-col gap-6">
      <h2>Term Grade Result</h2>
      <GlassCard className="p-6">
        <p className="mb-4 text-sm opacity-80">
          Term grade results are released through the EduGrade Portal. Open it below to
          view your grades for the current term.
        </p>
        <GlassButton asChild material="tinted">
          <a
            href={EDUGRADE_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-blue-500 text-white"
          >
            Open EduGrade Portal
          </a>
        </GlassButton>
      </GlassCard>
    </section>
  );
}

export default TermGradeView;
