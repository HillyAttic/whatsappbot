import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy | JPCO WhatsApp Bot',
}

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <header className="mb-10 pb-8 border-b border-rule">
          <h1 className="text-3xl text-ink">Privacy Policy</h1>
          <p className="text-sm text-muted mt-3">
            Last updated: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </header>

        <div className="cut bg-paper p-5 sm:p-8 space-y-10 text-ink-2">
          <section>
            <p className="leading-relaxed max-w-[68ch]">
              This Privacy Policy describes how we collect, use, and protect your personal information when you use our WhatsApp chatbot service operated by JPCO.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Information We Collect</h2>
            <p className="leading-relaxed max-w-[68ch] mb-3">We collect the following types of information:</p>
            <ul className="space-y-2 max-w-[68ch]">
              {[
                'Phone number and WhatsApp profile information',
                'Messages and interactions with our chatbot',
                'Documents and files you share with us',
                'Usage data and interaction patterns',
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-rule-2 text-sm leading-relaxed">{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">How We Use Your Information</h2>
            <p className="leading-relaxed max-w-[68ch] mb-3">We use your information to:</p>
            <ul className="space-y-2 max-w-[68ch]">
              {[
                'Provide and improve our chatbot services',
                'Process and manage document submissions',
                'Communicate with you about your requests',
                'Ensure security and prevent fraud',
                'Comply with legal obligations',
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-rule-2 text-sm leading-relaxed">{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Data Storage and Security</h2>
            <p className="leading-relaxed max-w-[68ch]">
              We store your data securely using industry-standard encryption and security practices.
              Your documents are stored in secure cloud storage with access controls and encryption at rest and in transit.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Data Sharing</h2>
            <p className="leading-relaxed max-w-[68ch] mb-3">We do not sell your personal information. We may share your data with:</p>
            <ul className="space-y-2 max-w-[68ch]">
              {[
                'Service providers who help us operate our platform',
                'Legal authorities when required by law',
                'Third parties with your explicit consent',
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-rule-2 text-sm leading-relaxed">{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Your Rights</h2>
            <p className="leading-relaxed max-w-[68ch] mb-3">You have the right to:</p>
            <ul className="space-y-2 max-w-[68ch]">
              {[
                'Access your personal data',
                'Request correction of inaccurate data',
                'Request deletion of your data',
                'Opt-out of communications',
                'Export your data',
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-rule-2 text-sm leading-relaxed">{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Data Retention</h2>
            <p className="leading-relaxed max-w-[68ch]">
              We retain your personal information for as long as necessary to provide our services
              and comply with legal obligations. You may request deletion of your data at any time.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Contact Us</h2>
            <p className="leading-relaxed max-w-[68ch]">
              If you have questions about this Privacy Policy or wish to exercise your rights,
              please contact us through our WhatsApp chatbot or email us at{' '}
              <span className="text-ink bg-paper-2 px-1.5 py-0.5 rounded-sm text-sm border border-rule">[email]</span>.
            </p>
          </section>
        </div>

        <p className="text-xs text-muted mt-12 pt-6 border-t border-rule">
          JPCO © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  )
}
