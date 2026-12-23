import { myGithub, mySocials } from "../constants";
import Icon from "../components/Icon";
import { Atmosphere } from "../components/Atmosphere";
import Sculpture from "../components/Sculpture";

export default function Hero() {
  return (
    <section className="intro" aria-label="Introduction">
      <Atmosphere />
      <div className="intro-text">
        <div className="availability">
          <i />
          Available for freelance
        </div>
        <h1>
          Min Khant
          <br />
          Than Swe<span>.</span>
        </h1>
        <p>
          <strong>Full-stack engineer</strong> based in Bangkok. I build banking services with Java
          and web apps with TypeScript.
        </p>
        <div className="actions">
          <a className="pill primary" href="#projects">
            View work <Icon name="down" />
          </a>
          <a
            id="download-resume"
            className="pill resume-link"
            href="/Min-Khant-Than-Swe-Resume.pdf"
            download
            type="application/pdf"
            aria-label="Download résumé (PDF)"
          >
            Download résumé <Icon name="download" />
          </a>
          <div className="intro-socials">
            <a
              href={myGithub}
              target="_blank"
              rel="noreferrer"
              className="social"
              aria-label="GitHub"
              title="GitHub"
            >
              <Icon name="github" size={23} />
            </a>
            <a
              href={mySocials.find((s) => s.name === "Linkedin").href}
              target="_blank"
              rel="noreferrer"
              className="social"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <Icon name="linkedin" size={22} />
            </a>
          </div>
        </div>
      </div>
      <Sculpture />
    </section>
  );
}
