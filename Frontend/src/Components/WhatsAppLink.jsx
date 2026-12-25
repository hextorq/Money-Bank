
import { waLink, intentMessage } from "../lib/whatsapp";

export default function WhatsAppLink({
  intent = "general",
  label = "Ask on WhatsApp",
  variant = "solid",
  className = "",
}) {
  // `.btn` is the main button style from index.css.
  // `.btn-ghost` turns it into the green outline version.
  const classes = variant === "ghost" ? `btn btn-ghost ${className}` : `btn ${className}`;

  return (
    <a
      className={classes}
      // Build the WhatsApp link from the intent's message.
      href={waLink(intentMessage(intent))}
      target="_blank"
      rel="noopener noreferrer"
    >
      {label}
    </a>
  );
}
