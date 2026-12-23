import { ChevronDown } from "@wonder-design/icons-react";
import { Fragment, useId } from "react";
import styles from "./text-reveal-faqs.module.css";

type Props = {
  title: string;
  description: string;
  contactPrompt: string;
  email: string;
  items: readonly { q: string; a: string }[];
};

export default function TextRevealFaqs({ title, description, contactPrompt, email, items }: Props) {
  const group = useId();

  return (
    <section className={styles.section} aria-labelledby={group}>
      <div className={styles.layout}>
        <header>
          <h2 className="section-title" id={group}>{title}</h2>
          <p className={styles.description}>{description}</p>
        </header>
        <div className={styles.questions}>
          {items.map(({ q, a }) => {
            const words = a.split(" ");
            return (
              <details name={group} key={q} className={styles.item}>
                <summary>
                  {q}
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <p className={styles.answer}>
                  {words.map((word, index) => (
                    <Fragment key={index}>
                      {index > 0 && " "}
                      <span style={{ animationDelay: `${Math.round(index * Math.min(24, 380 / words.length))}ms` }}>
                        {word}
                      </span>
                    </Fragment>
                  ))}
                </p>
              </details>
            );
          })}
        </div>
        <p className={styles.contact}>
          {contactPrompt} <a href={`mailto:${email}`}>{email}</a>
        </p>
      </div>
    </section>
  );
}
