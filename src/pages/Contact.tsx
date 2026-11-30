/**
 * Contact.tsx — Contact page (TypeScript)
 */

import { motion } from 'framer-motion';
import './BlankPage.css';

const LINE_COUNT: number = 8;

export default function Contact() {
  return (
    <div className="blank-page">
      <div className="blank-page__lines" aria-hidden="true">
        {[...Array(LINE_COUNT)].map((_, i: number) => (
          <div className="blank-page__line" key={i} />
        ))}
      </div>

      <motion.h1
        className="blank-page__title"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
        id="contact-page-title"
      >
        CONTACT
      </motion.h1>

      <motion.p
        className="blank-page__tag"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        Ziyadul Quwwah Ahmad Yasin (NIM: 1247050053)
      </motion.p>

      <motion.div
        className="blank-page__status"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
      >
        <a
          href="https://github.com/ZiiAct"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub: @ZiiAct
        </a>{' '}
        •{' '}
        <a
          href="https://www.linkedin.com/in/ziyadul-quwwah-40355b363"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>{' '}
        •{' '}
        <a
          href="https://www.instagram.com/ziyadul_q/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Instagram: @ziyadul_q
        </a>
      </motion.div>
    </div>
  );
}
