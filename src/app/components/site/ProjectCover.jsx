import Image from "next/image";
import TechIcon from "./TechIcon";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function ProjectCover({ project }) {
  return (
    <div className="project-visual project-visual-cover">
      <Image
        className="project-cover-image"
        src={basePath + project.cover}
        alt={"Illustrazione di presentazione di " + project.title + ", non uno screenshot del software"}
        width={1200}
        height={675}
        unoptimized
      />
      <span className="project-visual-label" aria-hidden="true">ILLUSTRAZIONE</span>
      <span className="project-preview-tech" aria-hidden="true">
        <TechIcon label={project.tags[0]} size={24} />
      </span>
    </div>
  );
}
