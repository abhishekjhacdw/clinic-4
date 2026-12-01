import { useLocation } from 'react-router';
import Shell from './Shell.jsx';

const pages = {
  '/': {
    title: 'Book a visit',
    eyebrow: 'New and returning patients',
    description: 'Preview how to find and request an eligible routine appointment.',
    cardTitle: 'Booking preview',
    cardText: 'A later preview will let you choose a visit type and an available time.',
  },
  '/reschedule': {
    title: 'Reschedule a visit',
    eyebrow: 'Existing appointments',
    description: 'Preview how to move an eligible appointment to a different time.',
    cardTitle: 'Rescheduling preview',
    cardText: 'A later preview will let you verify an appointment before choosing a new time.',
  },
};

const notFound = {
  title: 'Page not found',
  eyebrow: 'Patient preview',
  description: 'Choose Book a visit or Reschedule from the navigation to continue.',
};

export default function App() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const page = Object.hasOwn(pages, path) ? pages[path] : notFound;
  const { cardTitle, cardText } = page;

  return (
    <Shell path={path} page={page}>
      {cardTitle && (
        <div className="form-layout">
          <section className="card" aria-labelledby="preview-title">
            <p className="eyebrow">Coming in a later preview</p>
            <h2 id="preview-title">{cardTitle}</h2>
            <p>{cardText}</p>
          </section>
          <aside className="notice" aria-labelledby="notice-title">
            <h2 id="notice-title">Synthetic data only</h2>
            <p>This preview does not book or change appointments. Do not enter real patient information.</p>
          </aside>
        </div>
      )}
    </Shell>
  );
}
