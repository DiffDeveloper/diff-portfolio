import { Highlights } from "../components/Highlights";
import { useId, useState } from "react";
import { experiences } from "../constants";
import Icon from "../components/Icon";

const studies = [
  [
    "Software Engineering, B.Eng.",
    "Mae Fah Luang University",
    "Aug 2022 – Jul 2026",
    [
      ["cap", "Graduated in July 2026 with a **3.82 GPA**."],
      [
        "branch",
        "Built **RepoAI** with my team for our senior project. It lets developers automate GitHub tasks in plain English.",
      ],
    ],
  ],
  [
    "Hackathon finalist",
    "Issa Compass · Bangkok",
    "Mar 2025",
    [
      [
        "trophy",
        "Reached the finals at Issa Compass and passed the **group interview challenge**.",
      ],
    ],
  ],
  [
    "Project manager",
    "Software Engineering Open House · Chiang Rai",
    "Feb 2025",
    [
      [
        "present",
        "Presented **RepoAI** to students and faculty and explained how it turns written requests into GitHub workflows.",
      ],
    ],
  ],
  [
    "Web Development Certificate",
    "AB Web Beginner Class",
    "Aug 2020 – Jan 2021",
    [["code", "Built **complete web pages** with HTML, CSS, JavaScript and PHP."]],
  ],
];

function Entry({ title, subtitle, date, contents, current }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="entry">
      <button
        type="button"
        className="entry-toggle"
        aria-controls={panelId}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </span>
        <time>
          {current && <i />}
          {date}
        </time>
        <Icon name="plus" size={21} />
      </button>
      <div className="reveal" id={panelId} aria-hidden={!open} inert={!open}>
        <div>
          <Highlights items={contents} />
        </div>
      </div>
    </div>
  );
}

export default function Experiences() {
  return (
    <section id="experiences" className="block-section">
      <div className="split">
        <h2>
          Experience<span>.</span>
        </h2>
        <div>
          {experiences.map((job, i) => (
            <Entry
              key={job.title}
              title={job.title}
              subtitle={job.job}
              date={job.date.replace(/([A-Z][a-z]{2})[a-z]+ (?=\d)/g, "$1 ").replace(" - ", " – ")}
              contents={job.contents}
              current={i === 0}
            />
          ))}
        </div>
      </div>
      <div className="split" id="education">
        <h2>
          Education &amp;
          <br /> highlights<span>.</span>
        </h2>
        <div>
          {studies.map(([title, subtitle, date, items]) => (
            <Entry key={title} title={title} subtitle={subtitle} date={date} contents={items} />
          ))}
        </div>
      </div>
    </section>
  );
}
