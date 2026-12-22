import { useState } from "react";
import emailjs from "@emailjs/browser";
import Icon from "../components/Icon";
import { mySocials, myEmail, myGithub } from "../constants";
import { OPEN_PALETTE_EVENT } from "../components/CommandPalette";

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_fw0ou4y";
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_u2r31l6";
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "jmw8meK9juU2pnwmS";

const getEmailErrorMessage = (error) => {
  const errorText = `${error?.text || ""} ${error?.message || ""}`.toLowerCase();

  if (errorText.includes("invalid grant")) {
    return `Email service is temporarily unavailable. Please contact me directly at ${myEmail}.`;
  }

  if (errorText.includes("public key") || errorText.includes("forbidden")) {
    return "Email configuration is currently invalid. Please try again in a moment.";
  }

  if (errorText.includes("network") || errorText.includes("failed to fetch")) {
    return "Network issue detected. Please check your connection and try again.";
  }

  return `Something went wrong while sending your message. Please email me directly at ${myEmail}.`;
};

export default function Contact() {
  const [status, setStatus] = useState("");
  const [copy, setCopy] = useState("");
  const pending = status === "Sending…";

  async function send(event) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const { name, email, message } = Object.fromEntries(new FormData(form));
    if (!name.trim() || !message.trim()) {
      setStatus("Please add your name and a message.");
      return;
    }
    setStatus("Sending…");
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: name.trim(),
          from_email: email,
          reply_to: email,
          to_name: "Diff",
          to_email: myEmail,
          message: message.trim(),
        },
        { publicKey: EMAILJS_PUBLIC_KEY },
      );
      form.reset();
      setStatus("Thanks for reaching out. Your message was sent.");
    } catch (error) {
      setStatus(getEmailErrorMessage(error));
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(myEmail);
      setCopy("Email copied");
    } catch {
      setCopy("Select the address to copy it manually.");
    }
  }

  return (
    <section id="contact" className="block-section">
      <div className="contact-grid">
        <div>
          <h2>
            Let’s talk<span>.</span>
          </h2>
          <p>Have a project in mind or a role to discuss?</p>
          <div className="email-line">
            <a href={"mailto:" + myEmail}>{myEmail}</a>
            <button
              className="round"
              onClick={copyEmail}
              title="Copy email"
              aria-label="Copy email"
            >
              <Icon name={copy === "Email copied" ? "check" : "copy"} />
            </button>
          </div>
          <small role="status">{copy}</small>
          <div className="actions">
            {[{ name: "GitHub", href: myGithub }, ...mySocials.filter((s) => s.href)].map((s) => (
              <a
                className="text-action"
                key={s.href}
                href={s.href}
                target="_blank"
                rel="noreferrer"
              >
                {s.name === "Linkedin" ? "LinkedIn" : s.name}
                <Icon name="upRight" size={15} />
              </a>
            ))}
          </div>
        </div>
        <form onSubmit={send}>
          <label>
            Your name
            <input required name="name" autoComplete="name" maxLength={100} disabled={pending} />
          </label>
          <label>
            Email address
            <input required name="email" autoComplete="email" type="email" disabled={pending} />
          </label>
          <label>
            Message
            <textarea required name="message" rows={3} maxLength={4000} disabled={pending} />
          </label>
          <button className="pill primary" disabled={pending}>
            {pending ? "Sending…" : "Send message"} <Icon name="upRight" />
          </button>
          <p role="status">{status}</p>
        </form>
      </div>
      <footer>
        <span>© {new Date().getFullYear()} Min Khant Than Swe</span>
        <button onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}>
          Commands <kbd>{navigator.platform.includes("Mac") ? "⌘ K" : "Ctrl K"}</kbd>
        </button>
        <a href="#home">
          Back to top <Icon name="down" size={16} />
        </a>
      </footer>
    </section>
  );
}
