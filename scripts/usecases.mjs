export const USE_CASES = [
  { id: "comms-rf", label: "Comms & RF", label_zh: "通讯" },
  { id: "music-audio", label: "Music & Audio", label_zh: "音乐 / 音频" },
  { id: "gaming", label: "Gaming & Entertainment", label_zh: "娱乐 / 游戏" },
  { id: "robotics-drones", label: "Robotics & Drones", label_zh: "机器人 / 无人机" },
  { id: "smart-home", label: "Smart Home & IoT", label_zh: "智能家居" },
  { id: "tools-instruments", label: "Tools & Instruments", label_zh: "工具 / 仪器" },
  { id: "displays-wearables", label: "Displays & Wearables", label_zh: "显示 / 穿戴" },
  { id: "ai-vision", label: "AI & Vision", label_zh: "AI / 视觉" },
  { id: "software-devtools", label: "Software & DevTools", label_zh: "软件 / 开发工具" },
];

const USE_CASE_IDS = new Set(USE_CASES.map((item) => item.id));

// Explicit overrides for catalog entries whose stored taxonomy is a poor fit.
const ID_OVERRIDES = {
  // AB-16 additions (laser mosquito, smart planters, LiDAR scanners, FlipTrack)
  "Laser_control (Laser Mosquito Killer)": "ai-vision",
  "mosquito-laser (DIY Laser Mosquito Spotter)": "ai-vision",
  "Photon Matrix": "smart-home",
  Plantwatery: "smart-home",
  "ESP32-S3 Smart Garden Auto-Watering": "smart-home",
  esp_garden: "smart-home",
  LeafyPod: "smart-home",
  "PlantsIO Ivy Gen 2": "smart-home",
  "3D LiDAR Scanner (single-motor spiral)": "tools-instruments",
  OpenSimpleLidar: "robotics-drones",
  FlipTrack: "displays-wearables",
  "MerryMake Xmas Ring": "robotics-drones",
  "UltronAI by Dr": "ai-vision",
  HoloSpin: "displays-wearables",
  "Mini Jammer 5m": "robotics-drones",
  pin16: "displays-wearables",
  "ECM50-A Series Industrial Computer": "tools-instruments",
  "NE2-S1W Series Serial-to-Ethernet/WiFi SMD Module": "comms-rf",
  "Infrared Remote Control Hub": "smart-home",
  "DIY Electronic Clock Kit 4 Digital Tube 7 color": "displays-wearables",
  "SZ901 4-Ch Ethernet Xilinx FPGA JTAG/XVC": "tools-instruments",
  "AI Smart Bluetooth Earphones": "music-audio",
  "Robot vs Human Tic-Tac-Toe! myCobot 280": "robotics-drones",
  RuView: "ai-vision",
  raylib: "gaming",
  "xiaozhi-esp32": "ai-vision",
  lvgl: "displays-wearables",
  Tasmota: "smart-home",
  WLED: "smart-home",
  ESP32Marauder: "comms-rf",
  oomwoo: "robotics-drones",
  "ESP32 Wi-Fi / Bluetooth Gateway": "comms-rf",
  "ESP32 Digital Bench Power Supply": "tools-instruments",
  "3D Printer Filament Dryer": "tools-instruments",
  "ESP32 3D Printing Pen": "tools-instruments",
  LabVIEW: "tools-instruments",
  "IoT Smart-Home Monitor and Control System": "smart-home",
  "Offline AI Voice Night Light": "smart-home",
  "flipperzero-firmware": "comms-rf",
  "Flipper Zero": "comms-rf",
  RFSentinel: "comms-rf",
  OpenVision: "ai-vision",
  RetroArch: "gaming",
  "RetroPie-Setup": "gaming",
  ExpressLRS: "comms-rf",
  "LimonOS my hobbyOS new OS": "comms-rf",
  OpenIPC: "ai-vision",
  "wfb-ng": "comms-rf",
  DroneBridge: "comms-rf",
  "rx5808-pro-diversity": "comms-rf",
  ProxmoxVE: "software-devtools",
  "Self-Hosting-Guide": "software-devtools",
  go2rtc: "ai-vision",
  frigate: "ai-vision",
  zigbee2mqtt: "comms-rf",
  "BP-2HA Bluetooth Proxy for Home Assistant": "comms-rf",
  Unity: "gaming",
  "Goblin FPV Drone": "robotics-drones",
  "Dragonfly FPV Drone": "robotics-drones",
  "Wraith FPV Drone": "robotics-drones",
  "Nighthawk & Phoenix FPV Drone": "robotics-drones",
  "Otto DIY Quadruped robot": "robotics-drones",
  "Poor Mini Kame - 8 DOF Quadruped Robot": "robotics-drones",
  "LMN 3 - DIY Synthesizer case files": "music-audio",
};

const NAME_OVERRIDES = ID_OVERRIDES;

function blob(project) {
  return [
    project.id,
    project.name,
    project.name_zh || "",
    project.tagline,
    project.tagline_zh || "",
    project.hook || "",
    ...(project.tags || []),
  ]
    .join(" ")
    .toLowerCase();
}

function hasWord(text, words) {
  return words.some((word) => new RegExp(`(?:^|[^a-z0-9])${word}(?:$|[^a-z0-9])`, "i").test(text));
}

export function detectUseCase(project) {
  if (NAME_OVERRIDES[project.name]) return NAME_OVERRIDES[project.name];

  const category = project.category || "";
  const subcategory = project.subcategory || "";
  const text = blob(project);

  if (subcategory === "Mesh & Radio" || subcategory === "Radios & Bridges") return "comms-rf";
  if (hasWord(text, ["meshtastic", "lora", "zigbee", "expresslrs", "subghz", "wardriving"])) return "comms-rf";

  if (category === "Audio & Synth") return "music-audio";
  if (hasWord(text, ["synthesizer", "eurorack", "earphone", "earphones"])) return "music-audio";

  if (subcategory === "Media Libraries" || subcategory === "Capture & Streaming") return "gaming";
  if (hasWord(text, ["retroarch", "retropie", "raylib", "videogame", "videogames"])) return "gaming";

  if (category === "Robotics & Drones") return "robotics-drones";
  if (hasWord(text, ["quadruped", "drone", "robot", "slam"])) return "robotics-drones";

  if (category === "AI & Agents" || subcategory === "Vision & Security") return "ai-vision";
  if (hasWord(text, ["frigate", "openvision", "comfyui"])) return "ai-vision";

  if (category === "Optics & Wearables") return "displays-wearables";
  if (hasWord(text, ["lvgl", "watchy", "wearable", "smartwatch"])) return "displays-wearables";

  if (category === "3D & Fabrication" || subcategory === "EDA & PCB") return "tools-instruments";
  if (hasWord(text, ["oscilloscope", "jtag", "slicer", "klipper"])) return "tools-instruments";

  if (category === "Home & Automation") return "smart-home";
  if (hasWord(text, ["tasmota", "wled", "esphome", "xiaozhi", "smarthome"])) return "smart-home";

  if (category === "Media & Video") return "software-devtools";
  if (category === "Developer Tools") return "software-devtools";
  if (category === "Embedded & IoT") {
    if (["MCU SDKs & RTOSes", "Firmware Frameworks", "Dev Boards"].includes(subcategory)) {
      return "software-devtools";
    }
    return "smart-home";
  }

  return "software-devtools";
}

export function assignUseCase(project) {
  if (project.source === "ready-made-cn" && project.use_case) {
    const family = USE_CASES.find((item) => item.id === project.use_case);
    return {
      ...project,
      use_case: project.use_case,
      use_case_label: project.use_case_label || family?.label || project.use_case,
    };
  }
  const use_case = detectUseCase(project);
  const family = USE_CASES.find((item) => item.id === use_case);
  return {
    ...project,
    use_case,
    use_case_label: family?.label || use_case,
  };
}

export function useCaseCounts(projects) {
  return USE_CASES.map((family) => ({
    ...family,
    count: projects.filter((project) => project.use_case === family.id).length,
  })).filter((family) => family.count > 0);
}

export function useCaseLabel(id) {
  return USE_CASES.find((family) => family.id === id)?.label || id;
}

export function isUseCase(id) {
  return USE_CASE_IDS.has(id);
}
