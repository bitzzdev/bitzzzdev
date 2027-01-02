"use client";

import Image from "next/image";

interface SkillItem {
  name: string;
  icon: string;
  iconDark?: string;
  alt?: string;
}

interface SkillCategory {
  title: string;
  skills: SkillItem[];
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: "languages",
    skills: [
      { name: "Rust", icon: "/icons/rust.webp" },
      { name: "C++", icon: "/icons/cpp.webp" },
      { name: "C", icon: "/icons/c.webp" },
      { name: "Python", icon: "/icons/python.webp" },
      { name: "JavaScript", icon: "/icons/javascript.webp", iconDark: "/icons/javascript-dark.webp" },
    ],
  },
  {
    title: "systems & os",
    skills: [
      { name: "Arch Linux", icon: "/icons/arch-linux.webp" },
      { name: "Linux", icon: "/icons/linux.webp", iconDark: "/icons/linux-dark.webp" },
      { name: "Hyprland", icon: "/icons/hyprland.webp" },
    ],
  },
  {
    title: "cloud & infra",
    skills: [
      { name: "Azure VPS", icon: "/icons/azure.webp" },
      { name: "Firebase", icon: "/icons/firebase.webp" },
    ],
  },
  {
    title: "cli & shells",
    skills: [
      { name: "Fish", icon: "/icons/fish.webp", iconDark: "/icons/fish-dark.webp" },
      { name: "Bash", icon: "/icons/bash.webp", iconDark: "/icons/bash-dark.webp" },
      { name: "CircleCI", icon: "/icons/circleci-light.webp", iconDark: "/icons/circleci.webp", alt: "CircleCI icon" },
      { name: "Google Cloud Shell", icon: "/icons/google-cloud-shell.webp" },
    ],
  },
  {
    title: "dev & tools",
    skills: [
      { name: "Zed", icon: "/icons/zed.webp", iconDark: "/icons/zed-dark.webp" },
      { name: "Neovim", icon: "/icons/neovim.webp" },
      { name: "Git", icon: "/icons/git.webp" },
      { name: "GitHub", icon: "/icons/github.webp", iconDark: "/icons/github-dark.webp" },
    ],
  },
];

export default function MinimalSkillsList() {
  return (
    <div className="mini-skills-wrap">
      <div className="mini-skills-head">
        <span className="dossier-label">Technical Stack &amp; Environment</span>
      </div>
      <div className="mini-skills-list">
        {SKILL_CATEGORIES.map((cat) => (
          <div key={cat.title} className="mini-skills-row">
            <span className="mini-skills-cat">{cat.title}</span>
            <div className="mini-skills-items">
              {cat.skills.map((skill) => (
                <span key={skill.name} className="mini-skill-pill">
                  <span
                    className={`mini-skill-icon-wrap${skill.iconDark ? " has-dark" : ""}`}
                  >
                    <Image
                      src={skill.icon}
                      alt={skill.alt || `${skill.name} icon`}
                      width={14}
                      height={14}
                      className={skill.iconDark ? "mini-skill-icon mini-skill-icon-light" : "mini-skill-icon"}
                      unoptimized
                    />
                    {skill.iconDark ? (
                      <Image
                        src={skill.iconDark}
                        alt=""
                        width={14}
                        height={14}
                        className="mini-skill-icon mini-skill-icon-dark"
                        unoptimized
                      />
                    ) : null}
                  </span>
                  <span className="mini-skill-name">{skill.name}</span>
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
