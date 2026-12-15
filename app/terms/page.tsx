import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service | JPCO WhatsApp Bot',
}

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <header className="mb-10 pb-8 border-b border-rule">
          <h1 className="text-3xl text-ink">Terms of Service</h1>
          <p className="text-sm text-muted mt-3">
            Last updated: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </header>

        <div className="cut bg-paper p-5 sm:p-8 space-y-10 text-ink-2">
          <section>
            <p className="leading-relaxed max-w-[68ch]">
              By using our WhatsApp chatbot service, you agree to these Terms of Service.
              Please read them carefully before using our services.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Acceptance of Terms</h2>
            <p className="leading-relaxed max-w-[68ch]">
              By accessing or using our service, you agree to be bound by these Terms of Service
              and all applicable laws and regulations. If you do not agree with any of these terms,
              you are prohibited from using our service.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Service Description</h2>
            <p className="leading-relaxed max-w-[68ch]">
              Our service provides an automated WhatsApp chatbot that helps you submit and manage documents.
              We reserve the right to modify, suspend, or discontinue any part of the service at any time.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">What you agree to</h2>
            <p className="leading-relaxed max-w-[68ch] mb-3">You agree to:</p>
            <ul className="space-y-2 max-w-[68ch]">
              {[
                'Provide accurate and complete information',
                'Use the service only for lawful purposes',
                'Not attempt to interfere with or disrupt the service',
                'Not upload malicious files or content',
                'Respect intellectual property rights',
                'Maintain the confidentiality of your account',
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-rule-2 text-sm leading-relaxed">{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Document Submission</h2>
            <p className="leading-relaxed max-w-[68ch]">
              When you submit documents through our service, you represent that you have the right
              to share those documents and that they do not violate any laws or third-party rights.
              We are not responsible for the content of documents you submit.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Intellectual Property</h2>
            <p className="leading-relaxed max-w-[68ch]">
              The service and its original content, features, and functionality are owned by us
              and are protected by international copyright, trademark, and other intellectual property laws.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Limitation of Liability</h2>
            <p className="leading-relaxed max-w-[68ch]">
              We provide the service “as is” without warranties of any kind. We shall not be liable
              for any indirect, incidental, special, consequential, or punitive damages resulting from
              your use of or inability to use the service.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Termination</h2>
            <p className="leading-relaxed max-w-[68ch]">
              We may terminate or suspend your access to the service immediately, without prior notice,
              for any reason, including breach of these Terms of Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Changes to Terms</h2>
            <p className="leading-relaxed max-w-[68ch]">
              We reserve the right to modify these terms at any time. We will notify users of any
              material changes. Your continued use of the service after changes constitutes acceptance
              of the new terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Governing Law</h2>
            <p className="leading-relaxed max-w-[68ch]">
              These Terms shall be governed by and construed in accordance with applicable laws,
              without regard to conflict of law provisions.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Contact Information</h2>
            <p className="leading-relaxed max-w-[68ch]">
              If you have any questions about these Terms of Service, please contact us through
              our WhatsApp chatbot or email us at{' '}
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
