import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Data Deletion | JPCO WhatsApp Bot',
}

export default function DeleteData() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <header className="mb-10 pb-8 border-b border-rule">
          <h1 className="text-3xl text-ink">Data Deletion Instructions</h1>
          <p className="text-base text-ink-2 leading-relaxed mt-4 max-w-[62ch]">
            We respect your privacy and your right to control your personal data.
            If you wish to delete your data from our WhatsApp chatbot service, please follow the instructions below.
          </p>
        </header>

        <div className="cut bg-paper p-5 sm:p-8 space-y-10 text-ink-2">
          <section>
            <h2 className="text-lg text-ink mb-3">What Data Will Be Deleted</h2>
            <p className="leading-relaxed max-w-[68ch] mb-3">When you request data deletion, we will remove:</p>
            <ul className="space-y-2 max-w-[68ch]">
              {[
                'Your phone number and WhatsApp profile information',
                'All messages and conversation history',
                'Documents and files you have submitted',
                'Any personal information associated with your account',
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-rule-2 text-sm leading-relaxed">{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">How to Request Data Deletion</h2>

            <div className="cut bg-paper-2 p-5">
              <p className="label text-ink mb-2">Option 1: Via WhatsApp</p>
              <p className="text-ink-2 text-sm leading-relaxed">
                Send a message to our WhatsApp chatbot with the text:{' '}
                <span className="font-mono bg-accent-wash text-accent px-1.5 py-0.5 rounded-sm border border-accent/30 text-xs">“Delete my data”</span>{' '}
                or{' '}
                <span className="font-mono bg-accent-wash text-accent px-1.5 py-0.5 rounded-sm border border-accent/30 text-xs">“Remove my information”</span>
              </p>
            </div>

            <div className="cut bg-paper-2 p-5 mt-4">
              <p className="label text-ink mb-2">Option 2: Via Email</p>
              <p className="text-ink-2 text-sm leading-relaxed">
                Send an email to{' '}
                <span className="font-mono bg-paper px-1.5 py-0.5 rounded-sm border border-rule text-xs">[email]</span>{' '}
                with the subject{' '}
                <span className="font-mono bg-paper px-1.5 py-0.5 rounded-sm border border-rule text-xs">“Data Deletion Request”</span>{' '}
                and include your WhatsApp phone number in the message.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Processing Time</h2>
            <p className="leading-relaxed max-w-[68ch]">
              We will process your data deletion request within 30 days. You will receive a confirmation
              once your data has been successfully deleted from our systems.
            </p>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Data Retention Exceptions</h2>
            <p className="leading-relaxed max-w-[68ch] mb-3">
              Please note that we may retain certain information if required by law or for legitimate business purposes, such as:
            </p>
            <ul className="space-y-2 max-w-[68ch]">
              {[
                'Legal compliance and regulatory requirements',
                'Fraud prevention and security purposes',
                'Resolving disputes or enforcing agreements',
              ].map((item, i) => (
                <li key={i} className="pl-4 border-l-2 border-rule-2 text-sm leading-relaxed">{item}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-lg text-ink mb-3">Questions?</h2>
            <p className="leading-relaxed max-w-[68ch]">
              If you have any questions about data deletion or need assistance, please contact us
              through our WhatsApp chatbot or email us at{' '}
              <span className="font-mono bg-paper-2 px-1.5 py-0.5 rounded-sm border border-rule text-xs text-ink">[email]</span>.
            </p>
          </section>

          <section className="pt-6 border-t border-rule">
            <p className="text-sm text-muted">
              For more information about how we handle your data, please review our{' '}
              <a href="/privacy" className="text-accent underline underline-offset-2 hover:text-accent-deep">Privacy Policy</a>.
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
