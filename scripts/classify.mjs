const RULES = [
  {
    domain: "Hybrid",
    category: "Robotics & Drones",
    subcategory: "Quadrupeds",
    needles: ["quadruped", "robot dog", "四足", "机器狗", "spotmicro", "opencat"],
  },
  {
    domain: "Hybrid",
    category: "Robotics & Drones",
    subcategory: "FPV & Teleop",
    needles: ["fpv", "betaflight", "inav", "expresslrs", "elrs", "穿越机", "teleop"],
  },
  {
    domain: "Hybrid",
    category: "Robotics & Drones",
    subcategory: "Autopilots & Flight Stacks",
    needles: ["autopilot", "px4", "ardupilot", "mavlink", "飞控", "drone", "uav", "无人机"],
  },
  {
    domain: "Software",
    category: "Robotics & Drones",
    subcategory: "Arms & Manipulators",
    needles: ["robot arm", "manipulator", "moveit", "机械臂"],
  },
  {
    domain: "Software",
    category: "Robotics & Drones",
    subcategory: "Mobile Robots & SLAM",
    needles: ["slam", "lidar mapping", "turtlebot", "amcl"],
  },
  {
    domain: "Software",
    category: "Robotics & Drones",
    subcategory: "Simulation & ROS",
    needles: ["ros2", " ros ", "gazebo", "webots", "robot simulation"],
  },
  {
    domain: "Software",
    category: "AI & Agents",
    subcategory: "Local LLM",
    needles: ["local llm", "llama.cpp", "ollama", "gguf", "本地大模型", "llm inference"],
  },
  {
    domain: "Software",
    category: "AI & Agents",
    subcategory: "Speech & Audio AI",
    needles: ["whisper", "speech recognition", "asr", "tts", "语音"],
  },
  {
    domain: "Software",
    category: "AI & Agents",
    subcategory: "Coding Agents",
    needles: ["coding agent", "code assistant", "pair program", "aider"],
  },
  {
    domain: "Software",
    category: "AI & Agents",
    subcategory: "Agent Frameworks",
    needles: ["agent framework", "multi-agent", "langchain", "crewai", "autogen"],
  },
  {
    domain: "Software",
    category: "AI & Agents",
    subcategory: "Image & Video Models",
    needles: ["stable diffusion", "comfyui", "text-to-image", "image generation"],
  },
  {
    domain: "Hybrid",
    category: "Audio & Synth",
    subcategory: "Eurorack & Hardware Synths",
    needles: ["eurorack", "daisy seed", "mutable instruments", "模块合成"],
  },
  {
    domain: "Software",
    category: "Audio & Synth",
    subcategory: "Software Synths",
    needles: ["synthesizer", "synth", "vst", "合成器"],
  },
  {
    domain: "Software",
    category: "Audio & Synth",
    subcategory: "Music Programming",
    needles: ["live coding", "supercollider", "sonic pi", "pure data"],
  },
  {
    domain: "Software",
    category: "Audio & Synth",
    subcategory: "DAW & Mixers",
    needles: ["daw", "digital audio workstation", "dj mixer"],
  },
  {
    domain: "Hybrid",
    category: "Embedded & IoT",
    subcategory: "Mesh & Radio",
    needles: ["meshtastic", "lora", "mesh network", "无线电"],
  },
  {
    domain: "Software",
    category: "Embedded & IoT",
    subcategory: "MCU SDKs & RTOSes",
    needles: ["rtos", "esp-idf", "zephyr", "pico-sdk", "sdk"],
  },
  {
    domain: "Software",
    category: "Embedded & IoT",
    subcategory: "Firmware Frameworks",
    needles: ["micropython", "circuitpython", "firmware", "arduino", "esp32", "嵌入式"],
  },
  {
    domain: "Hardware",
    category: "Embedded & IoT",
    subcategory: "Dev Boards",
    needles: ["dev board", "development board", "开发板", "sbc"],
  },
  {
    domain: "Software",
    category: "Developer Tools",
    subcategory: "EDA & PCB",
    needles: ["kicad", "pcb", "eda", "schematic", "电路"],
  },
  {
    domain: "Software",
    category: "Developer Tools",
    subcategory: "Editors & IDEs",
    needles: ["code editor", "ide", "neovim"],
  },
  {
    domain: "Software",
    category: "3D & Fabrication",
    subcategory: "Slicers",
    needles: ["slicer", "cura", "切片"],
  },
  {
    domain: "Hybrid",
    category: "3D & Fabrication",
    subcategory: "Printer Firmware",
    needles: ["klipper", "marlin", "printer firmware", "打印机固件"],
  },
  {
    domain: "Software",
    category: "3D & Fabrication",
    subcategory: "CAD",
    needles: ["cad", "freecad", "openscad", "cadquery", "建模"],
  },
  {
    domain: "Hardware",
    category: "3D & Fabrication",
    subcategory: "Printers & Motion",
    needles: ["3d printer", "voron", "corexy", "3d打印"],
  },
  {
    domain: "Hardware",
    category: "3D & Fabrication",
    subcategory: "Printable Models",
    needles: ["stl", "printables", "3d model"],
  },
  {
    domain: "Hybrid",
    category: "Optics & Wearables",
    subcategory: "Smart Glasses",
    needles: ["smart glasses", "ar glasses", "智能眼镜"],
  },
  {
    domain: "Hybrid",
    category: "Optics & Wearables",
    subcategory: "Open Watches",
    needles: ["smartwatch", "e-ink watch", "pinetime", "watchy", "开源手表"],
  },
  {
    domain: "Hardware",
    category: "Optics & Wearables",
    subcategory: "Health Sensors",
    needles: ["emg", "ppg", "heart rate", "健康传感"],
  },
  {
    domain: "Hybrid",
    category: "Optics & Wearables",
    subcategory: "Handhelds & Badges",
    needles: ["handheld", "retro console", "flipper", "badge", "掌机"],
  },
  {
    domain: "Software",
    category: "Home & Automation",
    subcategory: "Home Hubs",
    needles: ["home assistant", "smart home", "home automation", "智能家居"],
  },
  {
    domain: "Hybrid",
    category: "Home & Automation",
    subcategory: "Device Firmware",
    needles: ["esphome", "tasmota", "esp home"],
  },
  {
    domain: "Software",
    category: "Home & Automation",
    subcategory: "Radios & Bridges",
    needles: ["zigbee", "zwave", "mqtt bridge"],
  },
  {
    domain: "Software",
    category: "Home & Automation",
    subcategory: "Vision & Security",
    needles: ["nvr", "frigate", "object detection camera"],
  },
  {
    domain: "Software",
    category: "Media & Video",
    subcategory: "Capture & Streaming",
    needles: ["obs studio", "livestream", "screen record", "直播"],
  },
  {
    domain: "Software",
    category: "Media & Video",
    subcategory: "Edit & Transcode",
    needles: ["ffmpeg", "transcode", "video editor", "剪辑"],
  },
  {
    domain: "Software",
    category: "Media & Video",
    subcategory: "Media Libraries",
    needles: ["media server", "jellyfin", "photo library", "immich"],
  },
  {
    domain: "Software",
    category: "Media & Video",
    subcategory: "3D & Motion",
    needles: ["blender", "3d animation"],
  },
];

export function classifyText(text, fallback = {}) {
  const haystack = ` ${String(text || "").toLowerCase()} `;
  for (const rule of RULES) {
    if (rule.needles.some((needle) => haystack.includes(needle.toLowerCase()))) {
      return {
        domain: fallback.domain || rule.domain,
        category: fallback.category || rule.category,
        subcategory: fallback.subcategory || rule.subcategory,
      };
    }
  }
  return {
    domain: fallback.domain || "Software",
    category: fallback.category || "Developer Tools",
    subcategory: fallback.subcategory || "Build & Workflow",
  };
}

export function inferDeliverables(text, extras = []) {
  const haystack = String(text || "").toLowerCase();
  const found = new Set(["docs", ...extras]);
  if (/(github|code|firmware|sdk|library|source)/.test(haystack) || extras.includes("code")) {
    found.add("code");
  }
  if (/(pcb|schematic|bom|gerber|电路|原理图)/.test(haystack)) found.add("pcb_bom");
  if (/(cad|stl|step|3d print|enclosure|结构)/.test(haystack)) found.add("cad_3d");
  if (/(firmware|bootloader|固件)/.test(haystack)) found.add("firmware");
  if (/(kit|buy|shop|tindie|store|购买)/.test(haystack)) found.add("buyable_kit");
  return [...found];
}

export function inferTags(text, extras = []) {
  const haystack = String(text || "").toLowerCase();
  const tags = new Set(extras);
  const catalog = [
    ["esp32", "esp32"],
    ["lora", "lora"],
    ["fpv", "fpv"],
    ["quadruped", "quadruped"],
    ["四足", "四足机器人"],
    ["synthesizer", "synth"],
    ["合成器", "合成器"],
    ["llm", "llm"],
    ["本地", "本地"],
    ["3d print", "3d printing"],
    ["3d打印", "3d打印"],
    ["kicad", "kicad"],
    ["watch", "watch"],
    ["glasses", "glasses"],
    ["home assistant", "home assistant"],
    ["智能家居", "智能家居"],
    ["robot", "robot"],
    ["机器人", "机器人"],
    ["drone", "drone"],
    ["无人机", "无人机"],
  ];
  for (const [needle, tag] of catalog) {
    if (haystack.includes(needle)) tags.add(tag);
  }
  return [...tags].slice(0, 12);
}
