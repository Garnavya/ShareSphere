import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/UI';

const PAGES = {
  'how-it-works': {
    title: 'How ShareSphere Works',
    subtitle: 'Borrow and lend safely across your campus or neighborhood using one account.',
    sections: [
      {
        heading: '1. Discover & Request Dates',
        body: 'Search available items by category, condition, or pricing. Each item page displays existing confirmed reservation windows so you only request open dates.'
      },
      {
        heading: '2. Owner Approval & Handover OTP',
        body: 'When the owner accepts a request, the server re-checks for date conflicts and issues a 6 digit handover code. Verify the code in person or with an assigned delivery partner before starting the rental.'
      },
      {
        heading: '3. Return & Community Reviews',
        body: 'When the borrow period ends, request a self return or partner return pickup, confirm the return code alongside condition notes, and rate each other.'
      }
    ]
  },
  safety: {
    title: 'Safety & Acceptable Use Guidelines',
    subtitle: 'Clear community standards protect borrowers, lenders, and delivery partners.',
    sections: [
      {
        heading: 'Prohibited Items',
        body: 'Hazardous materials, weapons, illegal goods, prescription medications, and unverified high-risk machinery are strictly prohibited on ShareSphere.'
      },
      {
        heading: 'Handover Verification',
        body: 'Always inspect item condition before confirming pickup or return OTPs, and record clear notes inside your booking record.'
      },
      {
        heading: 'Reporting Issues',
        body: 'Use the Report button on any listing or contact moderation immediately if an item is misrepresented, damaged, or unsafe.'
      }
    ]
  },
  terms: {
    title: 'Terms of Community Use',
    subtitle: 'Guidelines for borrowing, lending, and delivery coordination on ShareSphere.',
    sections: [
      {
        heading: 'Temporary Access Only',
        body: 'Listings represent temporary peer-to-peer borrowing agreements. Borrowers are responsible for returning items on schedule in the recorded condition.'
      },
      {
        heading: 'Prototype Notice',
        body: 'ShareSphere is a student capstone prototype. Payments, deposits, and handover OTP notifications operate in demonstration mode unless explicitly connected to an external gateway.'
      }
    ]
  },
  privacy: {
    title: 'Privacy Notice',
    subtitle: 'We minimize public address exposure and restrict contact details to confirmed participants.',
    sections: [
      {
        heading: 'Location Privacy',
        body: 'Public catalog cards show only an approximate campus block or neighborhood area. Exact pickup and delivery contact details are shared only with authorized booking participants and assigned delivery partners.'
      },
      {
        heading: 'Account Data',
        body: 'You can review and update your profile phone and address at any time from your Profile settings.'
      }
    ]
  }
};

export default function InfoPage({ pageKey }) {
  const page = PAGES[pageKey] || PAGES['how-it-works'];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-[var(--color-fg)]">{page.title}</h1>
        <p className="text-base text-[var(--color-fg-muted)]">{page.subtitle}</p>
      </div>

      <div className="space-y-4">
        {page.sections.map((s) => (
          <section
            key={s.heading}
            className="bg-[var(--color-surface)] p-6 rounded-2xl border border-[var(--color-border)] space-y-2"
          >
            <h2 className="text-lg font-bold text-[var(--color-fg)]">{s.heading}</h2>
            <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed">{s.body}</p>
          </section>
        ))}
      </div>

      <div className="pt-2 flex gap-3">
        <Link to="/catalog">
          <Button>Explore Items</Button>
        </Link>
        <Link to="/">
          <Button variant="secondary">Back to Home</Button>
        </Link>
      </div>
    </div>
  );
}
