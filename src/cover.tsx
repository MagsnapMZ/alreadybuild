import { chipBanner, chipBannerLabel } from "./chips";
import type { Project } from "./types";
import { translate, type Lang, type TFunc } from "./i18n";
import { useCaseColor, useCaseLabel } from "./usecases";

function formatStars(value: number, t: TFunc) {
  if (!value) return t("noStars");
  if (value >= 1000) return `★ ${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return `★ ${value}`;
}

/** Compact 50/50 strip: left = chip/board color + chip name, right = use-case color + label + star pill. */
function SplitCover({ project, lang, t }: { project: Project; lang: Lang; t: TFunc }) {
  const chip = chipBanner(project);
  const category = useCaseColor(project.use_case || "software-devtools");
  const chipName = project.mcu
    ? chipBannerLabel(project)
    : project.domain === "Software"
      ? t("software")
      : t("generalHw");
  const categoryName = project.use_case
    ? t("uc_" + project.use_case)
    : project.use_case_label || useCaseLabel(project.use_case || "") || project.category;
  const stars = formatStars(project.stars, t);

  return (
    <div className="cover-strip" role="img" aria-label={`${project.name}: ${chipName} · ${categoryName}`} lang={lang}>
      <div
        className="strip-half strip-chip"
        style={{
          background: `linear-gradient(135deg, ${chip.from}, ${chip.to})`,
          color: chip.ink,
          ["--grid" as string]: chip.accent,
        }}
      >
        <span className="strip-chip-name">{chipName}</span>
      </div>
      <div
        className="strip-half strip-use"
        style={{
          background: category.wash,
          color: category.ink,
          ["--grid" as string]: category.accent,
        }}
      >
        <span className="strip-use-name">{categoryName}</span>
        <span
          className={`strip-stars${project.stars ? "" : " strip-stars-none"}`}
          style={project.stars ? { background: category.accent } : undefined}
        >
          {stars}
        </span>
      </div>
    </div>
  );
}

export default function Cover({ project, lang = "en", t }: { project: Project; lang?: Lang; t?: TFunc }) {
  const chip = chipBanner(project);
  const category = useCaseColor(project.use_case || "software-devtools");
  const tt: TFunc = t || ((key, vars) => translate("en", key, vars));

  if (project.image) {
    return (
      <div className="cover has-photo">
        <img src={project.image} alt={project.image_credit ? `${project.name}. ${project.image_credit}` : project.name} />
      </div>
    );
  }

  return (
    <div
      className="cover"
      style={{ background: `linear-gradient(90deg, ${chip.from} 50%, ${category.wash} 50%)` }}
    >
      <SplitCover project={project} lang={lang} t={tt} />
    </div>
  );
}
