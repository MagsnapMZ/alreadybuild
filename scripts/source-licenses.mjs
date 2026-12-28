// Component scopes from the linked revisions. Re-check upstream terms on changes.
// A top-level software badge cannot authorize a complete physical kit.
const reviewed = new Map([
  // https://github.com/ace-trump-tech/MindPaw/blob/21c549252a60126a80874738626f1b8c36efc38c/CONTENT-LICENSE.md
  ["github-mindpaw", {
    source: "https://github.com/ace-trump-tech/MindPaw",
    license: "CC BY-NC 4.0 (hardware and 3D models), MIT (software), CC BY 4.0 (original docs)",
  }],
  // https://github.com/Source-Robotics/PAROL6-Desktop-robot-arm/blob/bfa5555cc62ea340061f306b27c4a5f291823e39/README.md#licensing
  ["github-parol6-desktop-robot-arm", {
    source: "https://github.com/Source-Robotics/PAROL6-Desktop-robot-arm",
    license: "CERN-OHL-S-2.0 (hardware), GPL-3.0 (firmware), separate library terms",
  }],
  // https://github.com/TheMaxMur/RS-Key/blob/0352ba946c64a0a07919d70ce2813a62be32a58d/README.md#license
  ["github-rs-key", {
    source: "https://github.com/TheMaxMur/RS-Key",
    license: "AGPL-3.0-only",
  }],
  // https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/README.md
  ["github-griffotron-fliptrack", {
    source: "https://github.com/griffotron/FlipTrack",
    license: "MIT (firmware and CAD), CERN-OHL-P v2 (PCB)",
  }],
]);

export function applyReviewedLicense(project) {
  const record = reviewed.get(project.id);
  if (!record) return project;
  if (project.url !== record.source) {
    return { ...project, license: "See original source", commercial_ok: false };
  }
  return { ...project, license: record.license, commercial_ok: false };
}
