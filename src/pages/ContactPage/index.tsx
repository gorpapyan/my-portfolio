import { ContactForm } from './ContactForm';
import { ContactInfo } from './ContactInfo';
import '../../styles/contact.css';

export function ContactPage() {
  return <div className="wrap page contact-page">
    <ContactInfo />
    <ContactForm />
  </div>;
}
