import { useTheme } from "../theme";
import Icon from "../components/Icon";
import { ENTER_GAME_EVENT } from "../game/events";

export default function About() {
  const { villageName } = useTheme();
  return (
    <section className="block-section" id="about">
      <div className="split">
        <div>
          <h2>
            About me<span>.</span>
          </h2>
          <img
            className="avatar"
            src="/assets/Adobe Express - file.png"
            alt="Diff giving a thumbs up"
            width="190"
            height="190"
            loading="lazy"
          />
        </div>
        <div className="bio">
          <p>
            I’m Min Khant Than Swe, also known as Diff. I work on core banking software at Sunline
            Technology in Bangkok.
          </p>
          <p>
            My day starts on the backend, usually with Java and Spring Boot. Outside of work, I
            build the whole product, from a checkout that handles multiple sellers to a budgeting
            app that helps people plan their month.
          </p>
          <p>
            I’m currently exploring AWS and Kubernetes. I’m open to remote work, on-site roles, and
            relocation.
          </p>
          <div className="actions">
            <a href="#tech" className="text-action">
              Explore skill tree <Icon name="down" />
            </a>
            <button
              className="text-action"
              onClick={() => window.dispatchEvent(new Event(ENTER_GAME_EVENT))}
            >
              <Icon name="play" size={21} /> Play {villageName}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
