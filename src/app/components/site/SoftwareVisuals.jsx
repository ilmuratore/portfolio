import Image from "next/image";
import TechIcon from "./TechIcon";
import { projects, privateProjects } from "@/content/projects.mjs";
import { skillAreas } from "@/content/profile.mjs";
export function HeroSoftwareVisual() {
  return (
    <div className="hero-art" role="img" aria-label="Composizione dimostrativa di un editor di codice e una dashboard software">
      <div className="hero-art-caption"><span>DEVELOP</span><span>BUILD</span><span>REFINE</span><span>REPEAT</span></div>
      <div className="editor-panel" aria-hidden="true">
        <div className="window-toolbar"><span className="window-dots"><i /><i /><i /></span><span>profile / developer.js</span><span>↗</span></div>
        <div className="editor-content">
          <div className="editor-line"><span>01</span><code><b>const</b> developer = &#123;</code></div>
          <div className="editor-line"><span>02</span><code>&nbsp; name: <em>&quot;Simone Iengo&quot;</em>,</code></div>
          <div className="editor-line"><span>03</span><code>&nbsp; role: <em>&quot;Software Developer&quot;</em>,</code></div>
          <div className="editor-line"><span>04</span><code>&nbsp; focus: <em>&quot;Backend &amp; AI&quot;</em></code></div>
          <div className="editor-line"><span>05</span><code>&#125;;</code></div>
          <div className="editor-line"><span>06</span><code /></div>
          <div className="editor-line"><span>07</span><code><b>export default</b> developer;</code></div>
        </div>
        <div className="editor-footer"><span>● ready</span><span>JavaScript</span></div>
      </div>
      <div className="dashboard-panel" aria-hidden="true">
        <div className="dashboard-top"><span>Selected work</span><span className="dashboard-ellipsis">•••</span></div>
        <div className="dashboard-small-label">ANTEPRIMA ILLUSTRATIVA</div>
        <div className="dashboard-numbers">
          <span><b>{String(projects.length).padStart(2, "0")}</b><small>Case study</small></span>
          <span><b>{String(privateProjects.length).padStart(2, "0")}</b><small>R&D</small></span>
          <span><b>{String(skillAreas.length).padStart(2, "0")}</b><small>Skill areas</small></span>
        </div>
        <div className="chart" aria-hidden="true"><span style={{ height: "30%" }} /><span style={{ height: "52%" }} /><span style={{ height: "41%" }} /><span style={{ height: "72%" }} /><span style={{ height: "59%" }} /><span style={{ height: "87%" }} /><span style={{ height: "70%" }} /><span style={{ height: "93%" }} /><span style={{ height: "78%" }} /></div>
        <div className="dashboard-bottom"><span>Software / Engineering</span><span>Visualizzazione illustrativa</span></div>
      </div>
      <span className="hero-art-index" aria-hidden="true">01 — {String(projects.length).padStart(2, "0")}</span>
    </div>
  );
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function ProjectSoftwareVisual({ cover, title, primaryTech }) {
  return (
    <div className="project-visual project-visual-cover">
      <Image src={basePath + cover} alt={`Illustrazione concettuale di ${title}, non screenshot dell'applicazione`} fill unoptimized sizes="(max-width: 620px) 100vw, (max-width: 1050px) 50vw, 40vw" className="project-cover-image" />
      <span className="project-visual-label" aria-hidden="true">ILLUSTRAZIONE CONCETTUALE</span>
      {primaryTech && <span className="project-preview-tech" aria-hidden="true"><TechIcon label={primaryTech} size={24} /></span>}
    </div>
  );
}
