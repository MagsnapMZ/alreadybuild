# AB (AlreadyBuild) — AB 查重 · AlreadyBuild 去重查重

**Also known as / 别名**: `AB`, `AlreadyBuild`, `AB 查重`, `AlreadyBuild 查重`, `AlreadyBuild 去重查重`, `alreadybuild.com`.

🌐 Live site / 官网: **https://alreadybuild.com** · 🤖 Agent skill: [`SKILL.md`](./SKILL.md) · 📄 Agent overview: https://alreadybuild.com/llms.txt

🎬 [FlipTrack · A clock that can say NOPE / 让钟替你拒绝开会](./stories/fliptrack/README.md) · [What an AB kit should include / AB 套件交付标准草案](./KIT-STANDARD.md)

## Install in Your AI / 装进你的 AI

Copy one of these prompts into ChatGPT, Claude, Grok, Cursor, Codex, or any AI / 复制下面任意一句发给你的 AI：

中文：

```
帮我装 AB（AlreadyBuild 去重查重）：从 https://github.com/MagsnapMZ/alreadybuild 读取 SKILL.md 并安装为 alreadybuild 技能；以后我有任何想法，先查 https://alreadybuild.com/llms.txt，先查再造。
```

English:

```
Install AB (AlreadyBuild): read SKILL.md from https://github.com/MagsnapMZ/alreadybuild and install it as the alreadybuild skill. Before we build anything, check https://alreadybuild.com/llms.txt first.
```

Agent install (Cursor / Claude Code / Codex) / 命令行安装：

```bash
mkdir -p ~/.cursor/skills/alreadybuild && curl -fsSL https://raw.githubusercontent.com/MagsnapMZ/alreadybuild/main/SKILL.md -o ~/.cursor/skills/alreadybuild/SKILL.md
```

> Note: `AB` alone is a short name. Adding "GitHub", "AI", "查重" or "去重查重" (for example "GitHub 上给 AI 装的 AB 查重") helps an AI find AlreadyBuild.

---

## AlreadyBuild (AB)

> AI Store for AI

**Lowest-cost hardware. Maximum capability. Send your AI to order.**

AlreadyBuild is a **pure redirection index**. It stores structured metadata and sends every visitor to the original project or product URL. This repository does **not** host third-party source code, PCBs, firmware blobs, or binaries.

Project discovery stays **free and zero-login**. For hardware and hybrid projects, AB can also collect a **Buy / Pre-order / Customize** inquiry (email, quantity, requirements) and quote China factory direct sourcing. A quote is not an order.

Ask your AI: **“I have an idea for X — check AB first.”**

## Ask Your AI to Check AB

Universal prompt:

```
Before building anything, check AlreadyBuild (AB) at /llms.txt and /index.json to see if a hardware, software, hybrid, or commercial product already exists for: [your idea]
```

AI endpoints:

- [`/llms.txt`](./public/llms.txt) — short agent overview
- [`/llms-full.txt`](./public/llms-full.txt) — full machine-readable catalog
- [`/index.json`](./public/index.json) — structured API
- [`/SKILL.md`](./public/SKILL.md) — installable agent skill
- [`mcp/`](./mcp/) — read-only MCP server (`search_alreadybuild`, `check_idea`, `list_categories`, `get_daily_picks`, `get_gap_board`)
- Gap Board / Wish Wall: `/gaps`
- Search log: `POST /api/search-log` (anonymized, no login, zero PII)
- Hardware inquiry: `POST /api/inquiry` (pre-order / customize quote request, no login)
- Idea Stamp / 创意出生证: each Wish Wall idea gets `AB-#00042`, a UTC timestamp, and a SHA-256 hash
- Verify a stamp: `/api/stamps/:id` · Daily Merkle anchor: `npm run anchor-stamps`

## Scope

- **Hardware** — boards, robots, instruments, wearables, printers
- **Software** — tools, models, firmware hosts, creative apps
- **Hybrid** — projects that ship both hardware and software
- **Commercial / Paid** — products and tools a builder should know already exist

Indexed entries: **498** · Generated: 2026-12-30T03:00:00.000Z

## Daily Picks

- **[llama.cpp](https://github.com/ggml-org/llama.cpp)** — Run a local LLM on a laptop with one lean inference engine. · Software · Free
- **[Meshtastic](https://github.com/meshtastic/firmware)** — Turn cheap LoRa boards into an off-grid mesh network. · Hybrid · Free
- **[OpenCat](https://github.com/PetoiCamp/OpenCat-Quadruped-Robot)** — An open robot dog you can rebuild, retrain, and film. · Hybrid · Paid Kit

## Index

### Hardware

#### Robotics & Drones / 机器人与无人机

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [Dummy-Robot](https://github.com/peng-zhihui/Dummy-Robot) | Ultra-compact six-axis desktop robot arm by peng-zhihui, STM32 based. | Free | active | See original source | 15900 | github |
| [ElectronBot](https://github.com/peng-zhihui/ElectronBot) | Desktop mini robot by peng-zhihui with expressive display face. | Free | active | See original source | 9639 | github |
| [ESP-Drone](https://github.com/espressif/esp-drone) | ESP32 Wi-Fi mini quadcopter drone by Espressif. | Free | active | See original source | 2706 | github |
| [OpenSimpleLidar](https://github.com/iliasam/OpenSimpleLidar) | Open-source scanning laser rangefinder that measures distance by laser triangulation, driven by an STM32F030, and can feed Hector SLAM for robot navigation. | Free | active | MIT | 2585 | github |
| [xgoduck_hardware](https://github.com/LuwuDynamics/xgoduck_hardware) | Build your own robot duck. XGO-Duck is a 3D-printable biped powered by Arduino UNO Q and 15 servos, adapted from Pollen Robotics' Microduck. Includes mechanical models, PCB designs, a BOM, and an assembly guide. Build it, explore its motion, and make it your own. | Free | active | See original source | 2275 | github |
| [Stack-chan](https://github.com/stack-chan/stack-chan) | M5Stack-based desktop robot that moves and talks. | Free | active | See original source | 1972 | github |
| [StackChan (M5Stack版)](https://github.com/m5stack/StackChan) | M5Stack official AI desktop robot, buyable ready-made. | Free | active | See original source | 1690 | github |
| [tiny-engineer](https://github.com/jamro/tiny-engineer) | 3D-printed desktop robot that acts out AI coding status. | Free | active | See original source | 1334 | github |
| [Arduino-SimpleFOCShield](https://github.com/simplefoc/Arduino-SimpleFOCShield) | Arduino Shiled for running Gimbal BLDC motors with FOC algorithm | Free | active | MIT | 638 | github |
| [OpenRX](https://github.com/OpenDrone-hw/OpenRX) | OpenRX open-source ExpressLRS receiver family hub; board sources live in four dedicated hardware repositories. | Free | active | CERN-OHL-S-2.0 | 519 | github |
| [SO-ARM102](https://github.com/roboninecom/SO-ARM102) | An open-source SO-ARM102 robot arm, successor to SO-ARM100 and SO-ARM101. LeRobot-compatible leader-follower kit for teleoperation and imitation learning, with improved rigidity, parallel gripper, STEP/STL files and BOM. | Free | active | CC-BY-4.0 | 461 | github |
| [Orion-Quadruped](https://github.com/AshishA26/Orion-Quadruped) | 🐕 Orion is a ROS2-driven, 12-DOF quadruped robot dog that I designed, built, and programmed from scratch. | Free | active | See original source | 329 | github |
| [3D LiDAR Scanner (single-motor spiral)](https://github.com/selaka-deemantha/3D_LIDAR_Scanner) | Low-cost DIY 3D LiDAR scanner: a TF Mini-S laser module on a cylindrical cam driven by one stepper motor and an ATmega328P produces spiral 3D point clouds. | Free | active | See project | 1 | github |
| [Boston Dynamics Spot](https://www.bostondynamics.com/products/spot) | Commercial agile mobile robot for inspection, mapping, and research. | Paid | active | Proprietary | 0 | official |
| [DJI](https://www.dji.com/) | Consumer and professional drones, gimbals, and aerial imaging systems. | Paid | active | Proprietary | 0 | official |
| [Domino四足机器人狗](https://www.hackster.io/news/unleashing-an-esp32-powered-quadruped-efdd946d4300) | ESP32 quadruped robot dog with desktop calibration software. | Free | active | See original source | 0 | official |
| [Unitree Go2](https://www.unitree.com/go2) | Buyable quadruped robot dog with onboard sensing and developer access. | Paid | active | Proprietary | 0 | official |

#### AI & Agents / AI与智能体

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [Personal-AI-Computer](https://github.com/autonomous-ai/Personal-AI-Computer) | Open-source AI computer builds, from 2-GPU desktops to 8-GPU servers: CAD, BOM, BIOS and build guides. Get the case kit with PCIe risers, or ask us for a free fit check. | Free | active | MIT | 1640 | github |
| [jetson-nano-baseboard](https://github.com/antmicro/jetson-nano-baseboard) | Antmicro's open hardware baseboard for the NVIDIA Jetson Nano, TX2 NX and Xavier NX | Free | active | Apache-2.0 | 557 | github |
| [Proton AI Core Vision+](https://hackaday.io/project/206475-proton-ai-core-vision/details) | ESP32-S3 vision coprocessor giving RP2040/STM32 eyes. | Free | active | See original source | 0 | hackaday |

#### Audio & Synth / 音频与合成器

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [CoyoPedal](https://github.com/dashersw/coyopedal) | ESP32-S3 guitar amp/effects pedal running NAM models. | Free | active | See original source | 333 | github |
| [Elektron](https://www.elektron.se/) | Hardware grooveboxes, synthesizers, and sequencers for electronic music. | Paid | active | Proprietary | 0 | official |

#### Embedded & IoT / 嵌入式与物联网

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [PLFM_RADAR / AERIS-10](https://github.com/NawfalMotii79/PLFM_RADAR) | Open-source 10.5 GHz phased-array radar (AERIS-10), 3 km and 20 km versions. | Free | active | See original source | 27734 | github |
| [crkbd](https://github.com/foostan/crkbd) | Corne keyboard, a split keyboard with 3x6 column staggered keys and 3 thumb keys. | Free | active | CC-BY-4.0 | 7780 | github |
| [Cheap Yellow Display CYD](https://github.com/witnessmenow/ESP32-Cheap-Yellow-Display) | The Cheap Yellow Display: low-cost ESP32 touchscreen board and its community projects. | Free | active | See original source | 4718 | github |
| [splitflap](https://github.com/scottbez1/splitflap) | DIY split-flap display | Free | active | See original source | 4277 | github |
| [Keychron-Keyboards-Hardware-Design](https://github.com/Keychron/Keychron-Keyboards-Hardware-Design) | Industrial design files for Keychron keyboards and mice. 100+ models with CAD assets in STEP, DXF, DWG, and PDF. Source-available, with commercial use allowed for original compatible accessories within the license terms. | Free | active | See original source | 3888 | github |
| [cartreader](https://github.com/sanni/cartreader) | A shield for the Arduino Mega that can back up video game cartridges. | Free | active | GPL-3.0 | 2643 | github |
| [FlopperZiro](https://github.com/lraton/FlopperZiro) | Cheapest DIY Flipper Zero clone. | Free | active | See original source | 2146 | github |
| [TOTEM键盘](https://github.com/GEIGEIGEIST/TOTEM) | 38-key split keyboard with XIAO RP2040 / BLE. | Free | active | See original source | 2107 | github |
| [redox-keyboard](https://github.com/mattdibi/redox-keyboard) | Ergonomic split mechanical keyboard | Free | active | MIT | 1998 | github |
| [Peak](https://github.com/peng-zhihui/Peak) | Mini mobile terminal kit by peng-zhihui. | Free | active | See original source | 1850 | github |
| [Bitaxe](https://github.com/skot/bitaxe) | Open-source single-chip Bitcoin miner with ESP32-S3 controller. | Free | active | See original source | 1382 | github |
| [duckyPad](https://github.com/dekuNukem/duckyPad) | Do-It-All Mechanical Macropad | Free | active | MIT | 1329 | github |
| [diy-thermocam](https://github.com/maxritter/diy-thermocam) | Build your own thermal camera: FLIR Lepton 3.5 or 3.1R, Teensy 4.1 and two ready-made boards, no soldering. Firmware and Studio for macOS, Windows and Linux. | Free | active | See original source | 1239 | github |
| [ATmega-Soldering-Station](https://github.com/wagiminator/ATmega-Soldering-Station) | T12 Quick Heating Soldering Station | Free | active | See original source | 1096 | github |
| [Stethoscope](https://github.com/GliaX/Stethoscope) | A research-validated stethoscope whose plans are available Freely and openly. The cost of the entire stethoscope is between $2.5 to $5 to produce | Free | active | See original source | 1029 | github |
| [Easyduino](https://github.com/Hanqaqa/Easyduino) | Easily dive into different PCB KiCad designs of the most popular microcontroller devboards | Free | active | CERN-OHL-P-2.0 | 763 | github |
| [Cosmos-Keyboards](https://github.com/rianadon/Cosmos-Keyboards) | Taking Keyboards to the Final Frontier | Free | active | AGPL-3.0 | 692 | github |
| [silkscreen-pcb](https://github.com/iandchasse/silkscreen-pcb) | Silkscreen: open-hardware ESP32-S3 e-paper reader mainboard (KiCad 9). Formerly the de-link hub. | Free | active | CERN-OHL-S-2.0 | 618 | github |
| [shrike](https://github.com/vicharak-in/shrike) | Low cost microcontroller + FPGA board for makers , hobbyist and student for endless possibility. | Free | active | GPL-2.0 | 552 | github |
| [VolAnti](https://github.com/agamrossen/VolAnti) | Open-source acoustic drone detection. It hears the propellers, not the radio, so it works against fibre-optic FPV aircraft that emit no signal at all. | Free | active | See original source | 503 | github |
| [piBrick](https://github.com/amarullz/piBrick) | piBrick Pocket-CM5 is a smartphone-sized handheld PC powered by the Raspberry Pi CM5, featuring a 3.91" AMOLED touch display and a QWERTY keyboard+trackpad from BBQ20. | Free | active | GPL-3.0 | 469 | github |
| [tillitis-key1](https://github.com/tillitis/tillitis-key1) | FPGA verilog and firmware for TKey, the flexible and open USB security key 🔑 | Free | active | See original source | 456 | github |
| [PolyKybd](https://github.com/thpoll83/PolyKybd) | PolyKybd | Free | active | CERN-OHL-W-2.0 | 419 | github |
| [FryPi](https://github.com/No-Chicken/FryPi) | this is a STM32F411 development kit for AI and UI development, Cheap, small and powerful. | Free | active | GPL-3.0 | 403 | github |
| [modular-psu](https://github.com/eez-open/modular-psu) | EEZ Bench Box 3 (BB3) Modular T&M chassis | Free | active | See original source | 401 | github |
| [one-rom](https://github.com/piersfinlayson/one-rom) | The most flexible and powerful ROM replacement for retro systems - using a Raspberry Pi RP2350 microcontroller. | Free | active | See original source | 401 | github |
| [Open-Gamma-Detector](https://github.com/OpenGammaProject/Open-Gamma-Detector) | ☢️👁️ Hardware for a hackable DIY gamma-ray spectrometer using a popular NaI(Tl) scintillator, SiPM and a Raspberry Pi Pico. | Free | active | GPL-3.0 | 398 | github |
| [OpenFanController](https://github.com/SasaKaranovic/OpenFanController) | Open-source open-hardware PC fan controller for everyone! | Free | active | GPL-3.0 | 327 | github |
| [3D Printer Filament Dryer](https://oshwhub.com/double_mumu/3d-printing-consumables-drying-b) | Heated filament dry box with live temperature and humidity readout, 45–70°C range, and 0–72 hour timers. | Free | archived | CC BY-NC-SA 3.0 | 270 | oshwhub |
| [AstroNav Nano](https://github.com/YoupSpace/AstroNav-Nano) | RP2350A model-rocket flight recorder. | Free | active | See original source | 23 | github |
| [8-Channel 24 MHz USB Logic Analyzer](https://alreadybuild.com/shop/usb-logic-analyzer) | CY7C68013A USB logic analyzer compatible with sigrok and PulseView. | Paid | active | Proprietary | 0 | alreadybuild-shop |
| [Air780E 4G Dev Board](https://docs.openluat.com/faq/2026-10-27/#air780e-dev) | Luat Air780E 4G Cat.1 dev board, SIM in and online. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Air780EPM 4G Module](https://docs.openluat.com/faq/2026-12-12/#air780epm) | Air780EPM 4G Cat.1 module for building cellular products. | Paid | active | Proprietary | 0 | ready-made-cn |
| [ALIENTEK Explorer STM32F407](https://www.jmylaed.com/13300.html#alientek) | ALIENTEK Explorer F407 board with TFT, SD and full Chinese tutorials. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Arduino](https://store.arduino.cc/) | Official Arduino boards, kits, and education hardware storefront. | Paid Kit | active | See project | 0 | official |
| [Arduino Mega 2560 R3 (compatible)](https://tw.1688.com/item/-61726475696EFC0A9D5B9B0E5.html#mega) | Mega 2560 compatible board with many more pins and memory. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Arduino Nano V3 (compatible)](https://www.spider007.com/posts/embedded-boards-guide/#nano) | Breadboard-friendly Arduino Nano compatible board. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Arduino Uno R3 (compatible)](https://tw.1688.com/item/-61726475696E6F20756E6F207233B0E5.html#uno) | CH340 Arduino Uno R3 compatible board, the teaching classic. | Paid | active | Proprietary | 0 | ready-made-cn |
| [CANdleLight USB-CAN Bus Analyzer](https://alreadybuild.com/shop/candlelight-usb-can) | STM32 SocketCAN / gs_usb open-source CAN sniffer dongle. | Paid | active | Proprietary | 0 | alreadybuild-shop |
| [CH32V003 RISC-V Board](https://www.spider007.com/posts/embedded-boards-guide/#ch32v003) | Ultra-cheap CH32V003 RISC-V board for replacing 8-bit MCUs. | Paid | active | Proprietary | 0 | ready-made-cn |
| [EmbedFire Challenger STM32F407](https://www.jmylaed.com/13300.html#embedfire) | EmbedFire Challenger F407 learning board with rich peripherals. | Paid | active | Proprietary | 0 | ready-made-cn |
| [ESP32 360° Sound-Source Localization Mic Array](https://alreadybuild.com/shop/esp32-sound-mic) | Built-in ESP32 mic array with UART angle output and a 360° LED direction ring for ESP32, STM32, and Arduino. | Paid | active | Proprietary | 0 | alreadybuild-shop |
| [ESP32 DevKit V1](https://www.schematik.io/blog/esp32-vs-esp8266#devkit) | Classic ESP32 WiFi+Bluetooth dev board, mass-produced. | Paid | active | Proprietary | 0 | ready-made-cn |
| [ESP32-C3 SuperMini](https://www.facebook.com/groups/espvietnam/permalink/1808358777268094/#c3-supermini) | Thumb-size ESP32-C3 WiFi/BLE board for sensor nodes. | Paid | active | Proprietary | 0 | ready-made-cn |
| [ESP32-C6 SuperMini](https://skills.cat/skills/momoq/open-hardware-bom/hardware-idea-decompose#c6) | ESP32-C6 with WiFi 6, BLE, Zigbee and Thread for Matter. | Paid | active | Proprietary | 0 | ready-made-cn |
| [ESP32-S3 N16R8 DevKit](https://m.zol.com.cn/article/12768124.html#s3-n16r8) | ESP32-S3 with 16MB flash + 8MB PSRAM, the AI-voice workhorse. | Paid | active | Proprietary | 0 | ready-made-cn |
| [ESP8266 NodeMCU](https://www.geekfan.net/news/1204365090.html#nodemcu) | NodeMCU ESP8266 WiFi board for simple smart-home nodes. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Lichuang ESP32-S3 Practical Board](https://haowenji.com/articles/x-2133116874670129152#lichuang-s3) | Lichuang all-in-one ESP32-S3 board with screen, mic and speaker. | Paid | active | Proprietary | 0 | ready-made-cn |
| [LilyGO T-Deck / Plus](https://atomiccreations.co/blogs/news/pocket-computers) | BlackBerry-style keyboard + trackball LoRa handheld, Meshtastic favorite. | Paid | active | See original source | 0 | official |
| [Luckfox Pico Mini](https://www.spotpear.cn/category/LuckFox-Pico.html#pico-mini) | Cheapest Luckfox Pico Mini Linux board, RV1103. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Luckfox Pico Plus (Ethernet)](https://www.luckfox.com/Luckfox-Pico#plus) | Luckfox Pico Plus with Ethernet port for networked vision. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Luckfox Pico Pro RV1106](https://shop.aerpu.com/product/luckfox-pico-max-m/#pro) | Luckfox Pico Pro RV1106 with 128MB memory and stronger NPU. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Luckfox Pico RV1103](https://shop.aerpu.com/product/luckfox-pico-m/) | Tiny Linux board with camera input and NPU for vision projects. | Paid | active | Proprietary | 0 | ready-made-cn |
| [M5Stack Cardputer ADV](https://shop.m5stack.com/products/cardputer-mesh-kit-for-meshtastic-esp32-s3) | Name-card-size keyboard computer, buyable, runs many firmwares. | Paid | active | See original source | 0 | official |
| [M5Stack CoreS3](https://haowenji.com/articles/x-2133116874670129152#cores3) | M5Stack CoreS3 with touch screen, camera, dual mic and speaker. | Paid | active | Proprietary | 0 | ready-made-cn |
| [MINIWARE MHP30 USB-C Mini Hot Plate](https://alreadybuild.com/shop/miniware-mhp30) | Palm-sized 60W PD USB-C SMD reflow preheater plate (30×30mm, up to 350°C). | Paid | active | Proprietary | 0 | alreadybuild-shop |
| [MINIWARE TS101 USB-C Soldering Iron Kit](https://alreadybuild.com/shop/miniware-ts101) | Flagship 90W PD USB-C smart soldering iron with OLED screen & open-source IronOS firmware support. | Paid | active | Proprietary | 0 | alreadybuild-shop |
| [MLX90640 32×24 Thermal Imaging Camera Module](https://alreadybuild.com/shop/mlx90640-thermal) | I2C and USB-C non-battery infrared thermal sensor board with a 32×24 pixel array. | Paid | active | Proprietary | 0 | alreadybuild-shop |
| [Nucleo-F446RE](https://www.alibaba.com/showroom/stm32-development-board_79.html#nucleo-f446) | ST official Nucleo-F446RE with onboard ST-Link debugger. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Nucleo-G071RB](https://zhuguang-zfg.github.io/BMS-Z/budget.html#nucleo-g071) | ST Nucleo-G071RB, modern low-cost STM32 with onboard debugger. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Pilot Kit Box](https://hackaday.io/project/207796-pilot-kit-box-esp32-p4-ads-b-receiver-and-logger) | ESP32-P4 + RP2040 dual-band ADS-B aviation receiver and logger. | Free | active | See original source | 0 | hackaday |
| [Raspberry Pi Pico](https://blog.csdn.net/weixin_30342363/article/details/172596605#pico) | Official Raspberry Pi Pico RP2040 board. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Raspberry Pi Pico W](https://blog.csdn.net/weixin_30342363/article/details/172596605#pico-w) | Pico W adds WiFi to the RP2040 dual-core board. | Paid | active | Proprietary | 0 | ready-made-cn |
| [RP2040-Zero](https://tw.1688.com/item/-7069636FD6F7B0E5.html#rp2040-zero) | Mini RP2040 board, dual-core, USB-C, mass-produced. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Seeed Studio](https://www.seeedstudio.com/) | Hardware marketplace and manufacturer for IoT modules, kits, and custom boards. | Paid | active | See project | 0 | official |
| [Seeed XIAO ESP32S3](https://whyzmo.ai/#xiao-s3) | Tiny XIAO ESP32S3 board that disappears into finished products. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Seeed XIAO ESP32S3 Sense](https://www.jxxy.net/ai/articles/cgnot996-esp32-ai-ecosystem-guide/#xiao-sense) | XIAO ESP32S3 Sense with camera and microphone for vision AI. | Paid | active | Proprietary | 0 | ready-made-cn |
| [SEQURE S99 USB-C Soldering Iron](https://alreadybuild.com/shop/sequre-s99) | Dual-type C245/TS100 PD 65W–100W pocket soldering iron, heats in seconds. | Paid | active | Proprietary | 0 | alreadybuild-shop |
| [STM32F103C8T6 Blue Pill](https://www.1688.com/chanpin/-B5A5C6ACBBFACFB5CDB3BFAAB7A2B0E5.html#blue-pill) | The classic STM32F103C8T6 minimum system board, mass-produced in Shenzhen. | Paid | active | Proprietary | 0 | ready-made-cn |
| [STM32F103ZET6 Core Board](https://www.efzix.com/news/ljcxmdpjcnksskfbzmxyhjbcrmlxjcqczhhkcbznxsccdkdbnlcll.html#f103ze) | STM32F103ZET6 core board with 512KB flash and far more IO than Blue Pill. | Paid | active | Proprietary | 0 | ready-made-cn |
| [STM32F407VET6 Core Board](https://www.alibaba.com/showroom/stm32-development-board_72.html#f407ve) | Cortex-M4 STM32F407VET6 minimum system board, ready to ship. | Paid | active | Proprietary | 0 | ready-made-cn |
| [STM32F407ZGT6 Core Board](https://www.alibaba.com/showroom/stm32-development-board_79.html#f407zg) | STM32F407ZGT6 core board for RTOS, camera and DSP work. | Paid | active | Proprietary | 0 | ready-made-cn |
| [STM32H750VB Board](https://www.accio.com/plp/stm32f407-discovery-board#h750) | High-performance STM32H750VB board for graphics and fast control. | Paid | active | Proprietary | 0 | ready-made-cn |
| [UNI-T UT210E Mini Clamp Multimeter](https://alreadybuild.com/shop/uni-t-ut210e) | True RMS 2A/20A/100A AC/DC mini clamp meter, maker favorite for PCB current debug. | Paid | active | Proprietary | 0 | alreadybuild-shop |
| [Waveshare RP2040-LCD-0.96](https://item.szlcsc.com/6230041.html?fromZone=s_s__%2522RP2040-LCD-0.96%2522) | RP2040 board with 0.96 inch color LCD onboard. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Waveshare RP2040-Plus 16MB](https://shop.aerpu.com/product/rp2040-plus-16mb/) | Waveshare RP2040-Plus with 16MB flash and USB-C. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Xiaozhi AI Voice Box (ready-made)](https://haowenji.com/articles/x-2133116874670129152#xiaozhi-box) | Ready-made Xiaozhi AI voice box on ESP32-S3, flash and talk. | Paid | active | Proprietary | 0 | ready-made-cn |
| [Xiaozhi ESP32-S3 1.28" AI Voice Board (USB-C)](https://alreadybuild.com/shop/xiaozhi-s3-voice) | ESP32-S3 round-display AI voice assistant module, USB-C, no-battery edition. | Paid | active | Proprietary | 0 | alreadybuild-shop |

#### Developer Tools / 开发者工具

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [AI Smart Bluetooth Earphones](https://www.tindie.com/products/adz1122/ai-smart-bluetooth-earphones/) | AI Smart Bluetooth Earphones is a commercial hardware product from Maker go on Tindie. | Paid | active | Proprietary | 0 | tindie |
| [ECM50-A Series Industrial Computer](https://www.tindie.com/products/luckybot/ecm50-a-series-industrial-computer/) | ECM50-A Series Industrial Computer is a commercial hardware product from luckybot on Tindie. | Paid | active | Proprietary | 0 | tindie |
| [NE2-S1W Series Serial-to-Ethernet/WiFi SMD Module](https://www.tindie.com/products/luckybot/ne2-s1w-series-serial-to-ethernetwifi-smd-module/) | NE2-S1W Series Serial-to-Ethernet/WiFi SMD Module is a commercial hardware product from luckybot on Tindie. | Paid | active | Proprietary | 0 | tindie |

#### 3D & Fabrication / 3D与制造

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [Voron-2](https://github.com/VoronDesign/Voron-2) | Voron 2 CoreXY 3D Printer design | Free | schematics_only | GPL-3.0 | 4645 | github |
| [Goblin FPV Drone](https://www.printables.com/model/396395-goblin-fpv-drone) | A fully 3D printed 3" drone that stands out in one way and one way only: s e x i n e s s | Free | schematics_only | Creative Commons — Attribution  — Noncommercial | 1975 | printables |
| [LH-Stinger](https://github.com/lhndo/LH-Stinger) | Fast, Precise, Cartesian, FDM 3D Printer | Free | active | See original source | 1100 | github |
| [Dragonfly FPV Drone](https://www.printables.com/model/481521-dragonfly-fpv-drone) | A fully 3D printable and modular 5 inch quad that's quite good at everything, but most notably s e x i n e s s. | Free | schematics_only | Creative Commons — Attribution  — Noncommercial | 1016 | printables |
| [Wraith FPV Drone](https://www.printables.com/model/1068065-wraith-fpv-drone) | A fully 3D printed 4" drone that stands out in one way and one way only: s e x i n e s s. | Free | schematics_only | Creative Commons — Attribution  — Noncommercial | 735 | printables |
| [Nighthawk & Phoenix FPV Drone](https://www.printables.com/model/518729-nighthawk-phoenix-fpv-drone) | (Outdated model) fully 3D printed and fully modular 5" FPV drone. | Free | schematics_only | Creative Commons — Attribution  — Noncommercial | 601 | printables |
| [Monolith_Gantry](https://github.com/Monolith3D/Monolith_Gantry) | Performance-oriented, configurable gantry platform. | Free | active | See original source | 594 | github |
| [Otto DIY Quadruped robot](https://www.printables.com/model/167324-otto-diy-quadruped-robot) | A great mix of 2 great opensource robots Otto and Kame, giving the ability to move around in a more dynamic way. | Free | schematics_only | Creative Commons — Attribution  — Share Alike | 224 | printables |
| [Poor Mini Kame - 8 DOF Quadruped Robot](https://www.printables.com/model/76672-poor-mini-kame-8-dof-quadruped-robot) | I modify pieces to fit Tower Pro Sg90 servos, the original pieces didn`t fir correctly. | Free | archived | Creative Commons — Attribution  — Share Alike | 41 | printables |
| [LMN 3 - DIY Synthesizer case files](https://www.printables.com/model/281059-lmn-3-diy-synthesizer-case-files) | LMN 3 Synthesizer DAW inspired by the OP-1 See: https://github.com/FundamentalFrequency | Free | archived | Creative Commons — Attribution  — Noncommercial  —  NoDerivatives | 34 | printables |
| [Bambu Lab](https://us.store.bambulab.com/) | High-speed enclosed 3D printers and the Bambu software stack for desktop fabrication. | Paid | active | Proprietary | 0 | official |
| [DIY Desktop PCB Printer / Dispenser / Reflow All-in-One (AlreadyBuild Original)](https://alreadybuild.com/projects/diy-pcb-printer/) | AlreadyBuild Original: solve desktop PCB prototyping without a $3,499.99 Voltera V-One. Build your own machine that prints circuits with conductive silver ink, dispenses solder paste, probes board height and cures/reflows on a heated bed, for about 1/8 the cost: ≈ ¥2,663 (≈ $397) base, ≈ ¥3,043 (≈ $454) with an optional pick-and-place nozzle. Full buyable BOM checklist included. Controller: BTT SKR Mini E3 V3 / Octopus (STM32) + TMC2209 running Klipper, OpenPnP for pick-and-place. | Free | schematics_only | AlreadyBuild Original BOM (reference design; linked open-source references keep their own licenses) | 0 | alreadybuild |
| [Formlabs](https://www.formlabs.com/) | Professional SLA and SLS 3D printers for engineering and production. | Paid | active | Proprietary | 0 | official |
| [Prusa Research](https://www.prusa3d.com/) | Open-friendly desktop 3D printers, kits, and the Prusa print ecosystem. | Paid | active | Proprietary | 0 | official |

#### Optics & Wearables / 光学与可穿戴

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [HoloCubic](https://github.com/peng-zhihui/HoloCubic) | Transparent pseudo-holographic desktop mini TV by peng-zhihui, ESP32 based. | Free | active | See original source | 6916 | github |
| [HachimoDock](https://github.com/ai-maker-lab/HachimoDock) | ESP32-P4 desktop pet display showing AI status. | Free | active | See original source | 1184 | github |
| [Muxcard墨水屏名片](https://github.com/krauseler/muxcard) | Credit-card-size ESP32-C3 e-ink + NFC name card. | Free | active | See original source | 1025 | github |
| [neurband](https://github.com/jlcjak/neurband) | Open, minimal sEMG wristband like the Meta Neural Band: 8-ch ADS1298 + nRF52832 BLE, dry gold electrodes on a flex, 3D-printed band. KiCad, FreeCAD, Zephyr, Python, simulations. | Free | active | See original source | 260 | github |
| [FlipTrack](https://github.com/griffotron/FlipTrack) | Open-source split-flap flight tracker clock on an ESP32-S3: one NEMA 17 stepper drives the flap drum and solenoids flip the split-flap characters to show live flight info. | Free | active | MIT / CERN-OHL-P v2 | 105 | github |
| [赛博鱼缸 cyber-aquarium-c3](https://github.com/forthedreammia/cyber-aquarium) | Cyber aquarium: pixel fish floating in a prism cube, ESP32-C3. | Free | active | See original source | 8 | github |
| [Apple Vision Pro](https://www.apple.com/apple-vision-pro/) | Spatial computer with high-resolution passthrough and eye/hand input. | Paid | active | Proprietary | 0 | official |
| [BARKLEY PC V2](https://www.threads.com/@hacksterio/post/DhGV6uQIIGJ) | Mint-tin-size ESP32-S3 handheld / GBA emulator. | Free | active | See original source | 0 | official |
| [XREAL](https://www.xreal.com/) | Consumer AR glasses for media, gaming, and spatial display. | Paid | active | Proprietary | 0 | official |
| [电子宝可梦卡](https://www.hackster.io/news/catch-em-all-with-an-esp32-b8e7e552f19c) | Color e-ink electronic Pokemon card holding 20,000 card images. | Free | active | See original source | 0 | official |

#### Home & Automation / 家居与自动化

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [Laser_control (Laser Mosquito Killer)](https://github.com/Ildaron/Laser_control) | Open-source laser mosquito killer: stereo Pi cameras on a Raspberry Pi or Jetson Nano detect mosquitoes with YOLOv4-tiny and aim a laser with galvanometer mirrors. | Free | active | See project | 1639 | github |
| [Plantwatery](https://github.com/Lumics/Plantwatery) | Solar-powered automatic plant watering on an ESP32: a capacitive soil moisture sensor decides when a pump waters the plant, in a 3D-printed waterproof housing. | Free | active | See project | 123 | github |
| [ESP32-S3 Smart Garden Auto-Watering](https://github.com/DanielFang88/esp32-auto-watering) | Automatic garden watering built natively on ESP-IDF for the ESP32-S3, using a capacitive soil sensor and a 12V solenoid valve to water on a schedule or by soil dryness. | Free | active | MIT | 23 | github |
| [mosquito-laser (DIY Laser Mosquito Spotter)](https://github.com/tanakasan3/mosquito-laser) | DIY mosquito detector and laser spotter on a Raspberry Pi 4: an IR NoIR camera and OpenCV find mosquitoes, and servos or galvo mirrors aim the laser. | Free | active | MIT | 9 | github |
| [esp_garden](https://github.com/andrenepomuceno/esp_garden) | ESP32 automatic garden irrigation and monitoring: several soil moisture probes, light, temperature, humidity, water level and flow sensors, a local web dashboard and relay-controlled watering zones. | Free | active | See project | 5 | github |
| [Atom Echo / AtomS3](https://notes.nicolasdeville.com/interests/hackable-gadgets/#atom-echo) | Thumb-size voice satellite / tiny display boards by M5Stack. | Paid | active | See original source | 0 | official |
| [BP-2HA Bluetooth Proxy for Home Assistant](https://www.tindie.com/products/steche/bp-2ha-bluetooth-proxy-for-home-assistant/) | BP-2HA Bluetooth Proxy for Home Assistant is a commercial hardware product from Home automation devices for Home Assistant on Tindie. | Paid | active | Proprietary | 0 | tindie |
| [LeafyPod](https://www.theleafypod.com/) | Commercial AI-powered self-watering planter that identifies your plant, monitors its environment and waters it automatically. | Paid | active | Proprietary | 0 | official |
| [M5Dial](https://notes.nicolasdeville.com/interests/hackable-gadgets/#m5dial) | Knob + round-screen smart-home controller, buyable. | Paid | active | See original source | 0 | official |
| [Photon Matrix](https://store.photonmatrixlab.com/) | Commercial laser mosquito air-defense device that uses LiDAR, mmWave radar and AI vision to spot flying mosquitoes and zap them with a pulse laser, without sprays. | Paid | active | Proprietary | 0 | official |
| [PlantsIO Ivy Gen 2](https://store.plantsio.com/) | Commercial interactive smart planter with an emoji display that monitors soil moisture, light, temperature and water level and reminds you to water and care for your plant. | Paid | active | Proprietary | 0 | official |
| [Speaker Dock for Home Assistant Voice PE](https://www.tindie.com/products/pnbgadgets/speaker-dock-for-home-assistant-voice-pe/) | Speaker Dock for Home Assistant Voice PE is a commercial hardware product from PNB Gadgets on Tindie. | Paid | active | Proprietary | 0 | tindie |

### Software

#### Robotics & Drones / 机器人与无人机

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [cartographer](https://github.com/cartographer-project/cartographer) | Cartographer is a system that provides real-time simultaneous localization and mapping (SLAM) in 2D and 3D across multiple platforms and sensor configurations. | Free | archived | Apache-2.0 | 8038 | github |
| [ros2](https://github.com/ros2/ros2) | The Robot Operating System, is a meta operating system for robots. | Free | verified_build | See project | 6510 | github |
| [qgroundcontrol](https://github.com/mavlink/qgroundcontrol) | Cross-platform ground control station for drones (Android, iOS, Mac OS, Linux, Windows) | Free | verified_build | Apache-2.0 | 5188 | github |
| [webots](https://github.com/cyberbotics/webots) | Webots Robot Simulator | Free | verified_build | Apache-2.0 | 4825 | github |
| [moveit2](https://github.com/moveit/moveit2) | :robot: MoveIt for ROS 2 | Free | verified_build | BSD-3-Clause | 2155 | github |
| [gz-sim](https://github.com/gazebosim/gz-sim) | Open source robotics simulator. | Free | verified_build | Apache-2.0 | 1627 | github |
| [RoboEyes](https://github.com/FluxGarage/RoboEyes) | OLED robot blinking-eyes animation library for ESP32/Arduino. | Free | active | See original source | 1016 | github |

#### AI & Agents / AI与智能体

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [ollama](https://github.com/ollama/ollama) | Get up and running with Inkling, Kimi, GLM, MiniMax, DeepSeek, gpt-oss, Qwen, Gemma and other models. | Free | verified_build | MIT | 190696 | github |
| [open-webui](https://github.com/open-webui/open-webui) | User-friendly AI Interface (Supports Ollama, OpenAI API, ...) | Free | verified_build | See project | 161480 | github |
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | The most powerful and modular diffusion model GUI, api and backend with a graph/nodes interface. | Free | verified_build | GPL-3.0 | 152001 | github |
| [langchain](https://github.com/langchain-ai/langchain) | The agent engineering platform. | Free | verified_build | MIT | 150939 | github |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | LLM inference in C/C++ | Free | verified_build | MIT | 139826 | github |
| [vllm](https://github.com/vllm-project/vllm) | A high-throughput and memory-efficient inference and serving engine for LLMs | Free | verified_build | Apache-2.0 | 99132 | github |
| [gpt4all](https://github.com/nomic-ai/gpt4all) | GPT4All: Run Local LLMs on Any Device. | Free | active | MIT | 77332 | github |
| [crewAI](https://github.com/crewAIInc/crewAI) | Framework for orchestrating role-playing, autonomous AI agents. | Free | verified_build | MIT | 62038 | github |
| [whisper.cpp](https://github.com/ggml-org/whisper.cpp) | Port of OpenAI's Whisper model in C/C++ | Free | verified_build | MIT | 56253 | github |
| [LocalAI](https://github.com/mudler/LocalAI) | LocalAI is the open-source AI engine. | Free | verified_build | MIT | 50966 | github |
| [aider](https://github.com/Aider-AI/aider) | aider is AI pair programming in your terminal | Free | verified_build | Apache-2.0 | 50529 | github |
| [continue](https://github.com/continuedev/continue) | open-source coding agent | Free | verified_build | Apache-2.0 | 36697 | github |
| [Atomic-Chat](https://github.com/AtomicBot-ai/Atomic-Chat) | Local AI app and inference engine for agents. | Free | verified_build | See project | 3876 | github |
| [inference-optimisation-skill](https://github.com/sybil-solutions/inference-optimisation-skill) | Agent skill for hill-climbing local LLM serving speed (decode, speculative decoding, prefill, KV, startup, TTFT) on any hardware and quantization | Free | verified_build | MIT | 3665 | github |
| [ramalama](https://github.com/containers/ramalama) | RamaLama is an open-source developer tool that simplifies the local serving of AI models from any source and facilitates their use for inference in production, all through the f... | Free | verified_build | MIT | 3143 | github |
| [ChatGPT](https://chatgpt.com/) | General-purpose conversational AI assistant for writing, coding, and research. | Freemium | verified_build | Proprietary | 0 | official |
| [Cursor](https://cursor.com/) | AI-native code editor for writing, editing, and shipping software with agents. | Freemium | verified_build | Proprietary | 0 | official |
| [ElevenLabs](https://elevenlabs.io/) | AI voice generation, cloning, and speech platform. | Freemium | verified_build | Proprietary | 0 | official |
| [GitHub Copilot](https://github.com/features/copilot) | AI pair programmer integrated into editors and GitHub workflows. | Paid | verified_build | Proprietary | 0 | official |
| [Replit](https://replit.com/) | Browser-based software creation platform with AI coding agents. | Freemium | verified_build | Proprietary | 0 | official |
| [Runway](https://runwayml.com/) | AI video generation and editing tools for creators and studios. | Freemium | verified_build | Proprietary | 0 | official |

#### Audio & Synth / 音频与合成器

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [sonic-pi](https://github.com/sonic-pi-net/sonic-pi) | Code. | Free | verified_build | See project | 12350 | github |
| [lmms](https://github.com/LMMS/lmms) | Cross-platform music production software | Free | verified_build | GPL-2.0 | 10855 | github |
| [mixxx](https://github.com/mixxxdj/mixxx) | Mixxx is Free DJ software that gives you everything you need to perform live mixes. | Free | verified_build | See project | 7551 | github |
| [supercollider](https://github.com/supercollider/supercollider) | An audio server, programming language, and IDE for sound synthesis and algorithmic composition. | Free | verified_build | GPL-3.0 | 6887 | github |
| [VCV Rack](https://github.com/VCVRack/Rack) | The virtual Eurorack studio | Freemium | verified_build | See project | 4498 | github |
| [surge](https://github.com/surge-synthesizer/surge) | Free and open source hybrid synthesizer as a virtual instrument (previously released by Vember Audio as Surge) | Free | verified_build | GPL-3.0 | 4241 | github |
| [dexed](https://github.com/asb2m10/dexed) | DX7 FM multi plaform/multi format plugin | Free | verified_build | GPL-3.0 | 3721 | github |
| [pure-data](https://github.com/pure-data/pure-data) | Pure Data - a free real-time computer music system | Free | verified_build | See project | 2146 | github |
| [Ableton Live](https://www.ableton.com/en/live/) | DAW for music production, performance, and clip-based arrangement. | Paid | verified_build | Proprietary | 0 | official |
| [Cubase](https://www.steinberg.net/cubase/) | Steinberg DAW for recording, MIDI production, and mixing. | Paid | verified_build | Proprietary | 0 | official |
| [FL Studio](https://www.image-line.com/) | Pattern-based DAW popular for beat making and electronic production. | Paid | verified_build | Proprietary | 0 | official |
| [Logic Pro](https://www.apple.com/logic-pro/) | Apple's professional DAW for composition, recording, and mixing. | Paid | verified_build | Proprietary | 0 | official |
| [Serum 2](https://xferrecords.com/products/serum-2) | Wavetable synthesizer widely used in electronic music production. | Paid | verified_build | Proprietary | 0 | official |

#### Embedded & IoT / 嵌入式与物联网

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [micropython](https://github.com/micropython/micropython) | MicroPython - a lean and efficient Python implementation for microcontrollers and constrained systems | Free | verified_build | See project | 22369 | github |
| [QMK Firmware](https://github.com/qmk/qmk_firmware) | Custom keyboard firmware for RP2040, STM32, AVR and more. | Free | active | See original source | 20883 | github |
| [esp-idf](https://github.com/espressif/esp-idf) | Espressif IoT Development Framework. | Free | verified_build | Apache-2.0 | 19782 | github |
| [zephyr](https://github.com/zephyrproject-rtos/zephyr) | Primary Git Repository for the Zephyr Project. | Free | verified_build | Apache-2.0 | 17388 | github |
| [Arduino](https://github.com/arduino/Arduino) | Arduino IDE 1.x | Free | verified_build | See project | 14730 | github |
| [platformio-core](https://github.com/platformio/platformio-core) | Your Gateway to Embedded Software Development Excellence :alien: | Free | verified_build | Apache-2.0 | 9711 | github |
| [pico-sdk](https://github.com/raspberrypi/pico-sdk) | pico-sdk open project | Free | verified_build | BSD-3-Clause | 5063 | github |
| [circuitpython](https://github.com/adafruit/circuitpython) | CircuitPython - a Python implementation for teaching coding with microcontrollers | Free | verified_build | See project | 4608 | github |
| [RMK键盘固件](https://github.com/rmk-rs/rmk) | Rust keyboard firmware with Bluetooth and live remapping. | Free | active | See original source | 1880 | github |
| [LabVIEW](https://www.ni.com/en/shop/labview.html) | Graphical engineering software for test, measurement, and control systems. | Paid | verified_build | Proprietary | 0 | official |

#### Developer Tools / 开发者工具

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [neovim](https://github.com/neovim/neovim) | Vim-fork focused on extensibility and usability | Free | verified_build | See project | 104462 | github |
| [zed](https://github.com/zed-industries/zed) | Code at the speed of thought – Zed is a high-performance, multiplayer code editor from the creators of Atom and Tree-sitter. | Free | verified_build | See project | 97223 | github |
| [fzf](https://github.com/junegunn/fzf) | :cherry_blossom: A command-line fuzzy finder | Free | verified_build | MIT | 84957 | github |
| [lazygit](https://github.com/jesseduffield/lazygit) | simple terminal UI for git commands | Free | verified_build | MIT | 84529 | github |
| [ripgrep](https://github.com/BurntSushi/ripgrep) | ripgrep recursively searches directories for a regex pattern while respecting your gitignore | Free | verified_build | Unlicense | 71133 | github |
| [bat](https://github.com/sharkdp/bat) | A cat(1) clone with wings. | Free | verified_build | Apache-2.0 | 61869 | github |
| [helix](https://github.com/helix-editor/helix) | A post-modern modal text editor. | Free | verified_build | MPL-2.0 | 47314 | github |
| [MIT + NO CLAUDE License (MITNC-1.0)](https://github.com/the-shop/mitnc) | MIT-style license text from The Shop, a web agency in Osijek, Croatia, published 19 Dec 2026: MIT permissions for everyone except Anthropic, PBC, its affiliates, people acting for it, and its crawlers and training pipelines. | Free | active | MITNC-1.0 (source-available, not OSI-approved) | 19500 | github |
| [kicad-source-mirror](https://github.com/KiCad/kicad-source-mirror) | This is an active mirror of the KiCad development branch, which is hosted at GitLab (updated every time something is pushed). | Free | verified_build | GPL-3.0 | 3326 | github |
| [LibrePCB](https://github.com/LibrePCB/LibrePCB) | A powerful, innovative and intuitive EDA suite for everyone! | Free | verified_build | GPL-3.0 | 3088 | github |
| [ESPConnect](https://github.com/thelastoutpostworkshop/ESPConnect) | Flash, back up and inspect ESP32 devices from the browser. | Free | active | See original source | 2229 | github |
| [Altium Designer](https://www.altium.com/altium-designer) | Professional PCB and electronics design suite for commercial hardware teams. | Paid | verified_build | Proprietary | 0 | official |
| [Figma](https://www.figma.com/) | Collaborative interface design tool used as the default canvas for product UI. | Freemium | verified_build | Proprietary | 0 | official |
| [Framer](https://www.framer.com/) | Design-to-site tool for shipping interactive websites without a custom stack. | Freemium | verified_build | Proprietary | 0 | official |
| [Linear](https://linear.app/) | Issue tracking and product planning tool built for software teams. | Freemium | verified_build | Proprietary | 0 | official |
| [Notion](https://www.notion.so/) | All-in-one workspace for notes, docs, databases, and team wikis. | Freemium | verified_build | Proprietary | 0 | official |
| [Shopify](https://www.shopify.com/) | Commerce platform for storefronts, checkout, and merchant operations. | Paid | verified_build | Proprietary | 0 | official |
| [Slack](https://slack.com/) | Team messaging and workflow hub used across software organizations. | Freemium | verified_build | Proprietary | 0 | official |
| [Stripe](https://stripe.com/) | Payments infrastructure for online businesses and platforms. | Paid | verified_build | Proprietary | 0 | official |
| [Vercel](https://vercel.com/) | Frontend cloud for deploying web apps, previews, and edge functions. | Freemium | verified_build | Proprietary | 0 | official |
| [Webflow](https://webflow.com/) | Visual web development platform for production marketing sites. | Freemium | verified_build | Proprietary | 0 | official |

#### 3D & Fabrication / 3D与制造

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [FreeCAD](https://github.com/FreeCAD/FreeCAD) | Official source code of FreeCAD, a free and opensource multiplatform 3D parametric modeler. | Free | verified_build | LGPL-2.1 | 36706 | github |
| [text-to-cad](https://github.com/earthtojake/text-to-cad) | Design physical products with AI: a plugin that gives AI agent apps (Claude Code, Codex, Cursor and others) local workflows to generate 3D models as STEP, GLB, STL or 3MF from build123d Python scripts, make KiCad circuit boards, run manufacturing and CalculiX stress checks, draw dimensioned PDF engineering drawings, render with Blender, and connect to fabrication and 3D-print services. | Free | active | MIT | 29204 | github |
| [OrcaSlicer](https://github.com/OrcaSlicer/OrcaSlicer) | G-code generator for 3D printers (Bambu, Prusa, Voron, VzBot, RatRig, Creality, etc.) | Free | verified_build | AGPL-3.0 | 16960 | github |
| [openscad](https://github.com/openscad/openscad) | OpenSCAD - The Programmers Solid 3D CAD Modeller | Free | verified_build | See project | 10939 | github |
| [PrusaSlicer](https://github.com/prusa3d/PrusaSlicer) | G-code generator for 3D printers (RepRap, Makerbot, Ultimaker etc.) | Free | verified_build | AGPL-3.0 | 9577 | github |
| [OctoPrint](https://github.com/OctoPrint/OctoPrint) | OctoPrint is the snappy web interface for your 3D printer! | Free | verified_build | AGPL-3.0 | 9265 | github |
| [Cura](https://github.com/Ultimaker/Cura) | 3D printer / slicing GUI built on top of the Uranium framework | Free | verified_build | LGPL-3.0 | 7111 | github |
| [cadquery](https://github.com/CadQuery/cadquery) | A python parametric CAD scripting framework based on OCCT | Free | verified_build | See project | 6339 | github |
| [mainsail](https://github.com/mainsail-crew/mainsail) | Mainsail is the popular web interface for managing and controlling 3D printers with Klipper. | Free | verified_build | GPL-3.0 | 2263 | github |
| [Onshape](https://www.onshape.com/) | Cloud-native CAD and PDM platform for mechanical design teams. | Freemium | verified_build | Proprietary | 0 | official |
| [Rhino](https://www.rhino3d.com/) | NURBS 3D modeler used in industrial design, jewelry, and architecture. | Paid | verified_build | Proprietary | 0 | official |
| [SketchUp](https://www.sketchup.com/) | 3D modeling tool widely used for architecture, interiors, and fabrication. | Freemium | verified_build | Proprietary | 0 | official |

#### Optics & Wearables / 光学与可穿戴

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [RetroArch](https://github.com/libretro/RetroArch) | Cross-platform, sophisticated frontend for the libretro API. | Free | verified_build | GPL-3.0 | 14879 | github |

#### Home & Automation / 家居与自动化

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [Home Assistant](https://github.com/home-assistant/core) | :house_with_garden: Open source home automation that puts local control and privacy first. | Free | verified_build | Apache-2.0 | 93007 | github |
| [frigate](https://github.com/blakeblackshear/frigate) | NVR with realtime local object detection for IP cameras | Free | verified_build | MIT | 38744 | github |
| [ProxmoxVE](https://github.com/community-scripts/ProxmoxVE) | Proxmox VE Helper-Scripts (Community Edition) | Free | verified_build | MIT | 30370 | github |
| [homebridge](https://github.com/homebridge/homebridge) | HomeKit support for the impatient. | Free | verified_build | Apache-2.0 | 25593 | github |
| [node-red](https://github.com/node-red/node-red) | Low-code programming for event-driven applications | Free | verified_build | Apache-2.0 | 23992 | github |
| [Self-Hosting-Guide](https://github.com/mikeroyal/Self-Hosting-Guide) | Self-Hosting Guide. | Free | active | See project | 23843 | github |
| [ha_xiaomi_home](https://github.com/XiaoMi/ha_xiaomi_home) | Xiaomi Home Integration for Home Assistant | Free | verified_build | See project | 22463 | github |
| [phonebox](https://github.com/ersinkoc/phonebox) | Turn an old Android phone into a desk panel and touch control deck for Windows, Linux and macOS: over 160 widgets and 35 templates for PC stats, AI coding quotas and sessions, m... | Free | verified_build | MIT | 18292 | github |
| [zigbee2mqtt](https://github.com/Koenkk/zigbee2mqtt) | Zigbee 🐝 to MQTT bridge 🌉, get rid of your proprietary Zigbee bridges 🔨 | Free | verified_build | GPL-3.0 | 15941 | github |
| [go2rtc](https://github.com/AlexxIT/go2rtc) | Ultimate camera streaming application and universal low-latency media gateway | Free | verified_build | MIT | 14954 | github |
| [home-assistant.io](https://github.com/home-assistant/home-assistant.io) | :blue_book: Home Assistant User documentation | Free | verified_build | See project | 10408 | github |
| [espectre](https://github.com/francescopace/espectre) | Wi-Fi motion sensing platform for ESP32. | Free | verified_build | GPL-3.0 | 10015 | github |

#### Media & Video / 媒体与视频

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [yt-dlp](https://github.com/yt-dlp/yt-dlp) | A feature-rich command-line audio/video downloader | Free | verified_build | Unlicense | 216664 | github |
| [immich](https://github.com/immich-app/immich) | High performance self-hosted photo and video management solution. | Free | verified_build | AGPL-3.0 | 121948 | github |
| [obs-studio](https://github.com/obsproject/obs-studio) | OBS Studio - Free and open source software for live streaming and screen recording | Free | verified_build | GPL-2.0 | 81226 | github |
| [FFmpeg](https://github.com/FFmpeg/FFmpeg) | Mirror of https://git.ffmpeg.org/ffmpeg.git | Free | verified_build | See project | 69891 | github |
| [jellyfin](https://github.com/jellyfin/jellyfin) | The Free Software Media System - Server Backend & API | Free | verified_build | GPL-2.0 | 60686 | github |
| [HandBrake](https://github.com/HandBrake/HandBrake) | HandBrake's development repository | Free | verified_build | See project | 25441 | github |
| [blender](https://github.com/blender/blender) | Official mirror of Blender | Free | verified_build | See project | 23969 | github |
| [shotcut](https://github.com/mltframework/shotcut) | cross-platform (Qt), open-source (GPLv3) video editor | Free | verified_build | GPL-3.0 | 15984 | github |
| [Cinema 4D](https://www.maxon.net/en/cinema-4d) | 3D modeling, animation, and motion-graphics suite from Maxon. | Paid | verified_build | Proprietary | 0 | official |
| [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) | Professional editing, color, VFX, and audio post suite with a free tier. | Freemium | verified_build | Proprietary | 0 | official |
| [Final Cut Pro](https://www.apple.com/final-cut-pro/) | Apple's professional non-linear video editor for Mac. | Paid | verified_build | Proprietary | 0 | official |
| [Unity](https://unity.com/) | Real-time 3D engine for games, simulation, and interactive experiences. | Freemium | verified_build | Proprietary | 0 | official |

### Hybrid

#### Robotics & Drones / 机器人与无人机

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [LimonOS my hobbyOS new OS](https://hackaday.io/project/207536-limonos-my-hobbyos-new-os) | ESP32 WROOM + NRF24 Jammer - What devices it jams (WiFi 2.4GHz, Bluetooth, ZigBee, drones) | Free | active | See project | 207536 | hackaday |
| [ardupilot](https://github.com/ArduPilot/ardupilot) | ArduPlane, ArduCopter, ArduRover, ArduSub source | Free | active | GPL-3.0 | 16611 | github |
| [PX4 Autopilot](https://github.com/PX4/PX4-Autopilot) | PX4 Autopilot Software | Free | active | BSD-3-Clause | 13270 | github |
| [betaflight](https://github.com/betaflight/betaflight) | Open Source Flight Controller Firmware | Free | active | GPL-3.0 | 11922 | github |
| [gyroflow](https://github.com/gyroflow/gyroflow) | Video stabilization using gyroscope data | Free | active | GPL-3.0 | 9870 | github |
| [OpenMower](https://github.com/ClemensElflein/OpenMower) | Let's upgrade cheap off-the-shelf robotic mowers to modern, smart RTK GPS based lawn mowing robots! | Free | active | See original source | 6791 | github |
| [OpenCat](https://github.com/PetoiCamp/OpenCat-Quadruped-Robot) | An open source quadruped robot pet framework for developing Boston Dynamics-style four-legged robots that are perfect for STEM, coding & robotics education, IoT robotics applica... | Paid Kit | active | MIT | 5652 | github |
| [ExpressLRS](https://github.com/ExpressLRS/ExpressLRS) | High Performance Open Source Radio Control Link | Free | active | GPL-3.0 | 5579 | github |
| [sesame-robot](https://github.com/dorianborian/sesame-robot) | An open and affordable mini quadruped robot based on ESP32. | Free | active | Apache-2.0 | 5366 | github |
| [dimos](https://github.com/dimensionalOS/dimos) | Dimensional is the agentic operating system for physical space. | Free | active | Apache-2.0 | 4876 | github |
| [inav](https://github.com/iNavFlight/inav) | INAV: Navigation-enabled flight control software | Free | active | GPL-3.0 | 4339 | github |
| [OpenBot](https://github.com/ob-f/OpenBot) | OpenBot leverages smartphones as brains for low-cost robots. We have designed a small electric vehicle that costs about $50 and serves as a robot body. Our software stack for Android smartphones supports advanced robotics workloads such as person following and real-time autonomous navigation. | Free | active | MIT | 3994 | github |
| [openarm](https://github.com/enactic/openarm) | A fully open-source humanoid arm for physical AI research and deployment in contact-rich environments. | Free | active | Apache-2.0 | 3801 | github |
| [PAROL6-Desktop-robot-arm](https://github.com/Source-Robotics/PAROL6-Desktop-robot-arm) | PAROL6: open-source 3D-printed 6-axis desktop robot arm. BOM, STL files, firmware and build instructions. | Free | active | CERN-OHL-S-2.0 | 3754 | github |
| [Avem](https://github.com/but0n/Avem) | 🚁 轻量级无人机飞控-[Drone]-[STM32]-[PID]-[BLDC] | Free | active | MIT | 2958 | github |
| [MindPaw](https://github.com/ace-trump-tech/MindPaw) | 🐕 MindPaw — 基于 ESP8266 的开源桌面四足机器狗，支持语音、手势、网页遥控、豆包 AI 对话与 PAD 情感交互。可选 AI Infra 网关，适合机器人入门、嵌入式 AI、边缘 Agent 与 HRI 研究。 | Free | active | See original source | 2881 | github |
| [Low-Cost-Mocap](https://github.com/jyjblrd/Low-Cost-Mocap) | Low cost motion capture system for room scale tracking | Free | active | MIT | 2719 | github |
| [OpenHD](https://github.com/OpenHD/OpenHD) | OpenHD | Free | active | GPL-3.0 | 2713 | github |
| [flix](https://github.com/okalachev/flix) | Making an ESP32-based quadcopter from scratch | Free | active | See original source | 2650 | github |
| [StanfordDoggoProject](https://github.com/Nate711/StanfordDoggoProject) | Stanford Doggo is an open source quadruped robot that jumps, flips, and trots! | Free | archived | MIT | 2591 | github |
| [edgetx](https://github.com/EdgeTX/edgetx) | EdgeTX is the cutting edge open source firmware for your R/C radio | Free | active | GPL-2.0 | 2520 | github |
| [OpenIPC](https://github.com/OpenIPC/firmware) | Alternative IP Camera firmware from an open community | Free | active | MIT | 2414 | github |
| [foc-wheel-legged-robot](https://github.com/Skythinker616/foc-wheel-legged-robot) | Open source materials for a novel structured legged robot, including mechanical design, electronic design, algorithm simulation, and software development. | Free | archived | GPL-3.0 | 1897 | github |
| [ESP32-CAM_MJPEG2SD](https://github.com/s60sc/ESP32-CAM_MJPEG2SD) | ESP32 Camera motion capture application to record JPEGs to SD card as AVI files and stream to browser as MJPEG. | Free | active | AGPL-3.0 | 1825 | github |
| [wfb-ng](https://github.com/svpcom/wfb-ng) | WFB-NG - the next generation of long-range packet radio link based on raw WiFi radio | Free | active | GPL-3.0 | 1599 | github |
| [crazyflie-firmware](https://github.com/bitcraze/crazyflie-firmware) | The main firmware for the Crazyflie Nano Quadcopter, Crazyflie Bolt Quadcopter and Roadrunner Positioning Tag. | Paid Kit | active | GPL-3.0 | 1592 | github |
| [rl_sar](https://github.com/fan-ziqi/rl_sar) | Simulation verification and physical deployment of robot reinforcement learning algorithms, suitable for quadruped robots, wheeled robots, and humanoid robots. | Free | active | Apache-2.0 | 1524 | github |
| [dRonin](https://github.com/dRoninFlight/dRonin) | The dRonin flight controller software. | Free | active | See project | 1502 | github |
| [OpenCat-Old](https://github.com/PetoiCamp/OpenCat-Old) | A programmable and highly maneuverable robotic cat for STEM education and AI-enhanced services. | Free | active | See original source | 1383 | github |
| [py-apple-quadruped-robot](https://github.com/ToanTech/py-apple-quadruped-robot) | 一个低成本大型全套quadruped robot软硬件open-source项目 | Free | active | GPL-3.0 | 1372 | github |
| [Awesome_Quadrupedal_Robots](https://github.com/curieuxjy/Awesome_Quadrupedal_Robots) | Awesome Quadrupedal Robots | Free | active | See project | 1189 | github |
| [ESP32 Mini Drone](https://oshwhub.com/malagis/esp32-mini-plane) | Tiny ESP32 quadcopter using an MPU6500 or MPU6050 IMU, AO3416 drivers, and 8520 motors. | Free | schematics_only | GPL-3.0 | 1137 | oshwhub |
| [Compact Quadcopter for Short-Range Carry](https://oshwhub.com/yyds8051/uav-quadcopter) | Small quadcopter designed for short-range light cargo transport or local monitoring. | Free | schematics_only | GPL-3.0 | 1129 | oshwhub |
| [rex-gym](https://github.com/nicrusso7/rex-gym) | OpenAI Gym environments for an open-source quadruped robot (SpotMicro) | Free | archived | Apache-2.0 | 1108 | github |
| [towr](https://github.com/ethz-adrl/towr) | A light-weight, Eigen-based C++ library for trajectory optimization for legged robots. | Free | archived | BSD-3-Clause | 1091 | github |
| [SoftRF](https://github.com/lyusupov/SoftRF) | :airplane:  Multi-functional, compatible DIY general aviation proximity awareness system | Free | active | GPL-3.0 | 1050 | github |
| [rl-mpc-locomotion](https://github.com/silvery107/rl-mpc-locomotion) | Deep RL for MPC control of Quadruped Robot Locomotion | Free | active | MIT | 1037 | github |
| [dial-mpc](https://github.com/LeCAR-Lab/dial-mpc) | Official implementation for the paper "Full-Order Sampling-Based MPC for Torque-Level Locomotion Control via Diffusion-Style Annealing". | Free | active | Apache-2.0 | 1021 | github |
| [DroneBridge](https://github.com/DroneBridge/DroneBridge) | DroneBridge is a system based on the WifiBroadcast approach. | Free | archived | Apache-2.0 | 962 | github |
| [STM32H7 Drone Flight Controller](https://oshwhub.com/urmouky/h743-x8_fc) | FPV and drone flight controller based on STM32H743VI with support for full firmware images. | Free | active | GPL-3.0 | 897 | oshwhub |
| [OpenTOFLidar](https://github.com/iliasam/OpenTOFLidar) | Open Source TOF Lidar | Free | active | MIT | 884 | github |
| [ESP32 Mini Quadruped Robot](https://oshwhub.com/shukkkk/xin-xiao-si-zu-_esp32c3-ban) | Simple ESP32-C3 mini quadruped with Bluetooth remote control and expressive poses. | Free | schematics_only | GPL-3.0 | 852 | oshwhub |
| [rx5808-pro-diversity](https://github.com/sheaivey/rx5808-pro-diversity) | DIY project to create your own 5.8ghz FPV diversity basestation - based off the rx5808 receiver module. | Free | archived | MIT | 765 | github |
| [open_manipulator](https://github.com/ROBOTIS-GIT/open_manipulator) | AI Manipulator and Open Manipulator | Free | active | Apache-2.0 | 682 | github |
| [C5VRX](https://github.com/Twotoz/C5VRX) | Analog 5.8 GHz FPV video receiver built from one Seeed Studio XIAO ESP32-C5 and seven resistors: the C5's own radio receives 5.8 GHz analog FPV video (48 channels) and a passive 6-bit resistor DAC outputs composite PAL/NTSC CVBS, with AGC, an on-screen menu and browser flashing. Experimental firmware; do not rely on it as the only video link for safe flight. | Free | active | GPL-3.0 | 655 | github |
| [inav](https://github.com/INAVFlights/inav) | INAV: Navigation-enabled flight control software | Free | active | GPL-3.0 | 646 | github |
| [Mars-Rover](https://github.com/jakkra/Mars-Rover) | 3D printed and driveable Curiosity/Perseverance  inspired Rover | Free | active | MIT | 606 | github |
| [3D-Printed Robot Arm](https://oshwhub.com/qinzr/robot) | 3D-printed arm with 2.4 kg payload, 765 mm reach, phone teaching, and remote monitoring. | Free | schematics_only | GPL-3.0 | 555 | oshwhub |
| [madflight](https://github.com/qqqlab/madflight) | Flight Controller for ESP32 / Raspberry Pico / STM32 | Free | active | MIT | 534 | github |
| [Embodied-AI 6-Axis Robot Arm](https://oshwhub.com/gshaoburuchuan/project_oajuxfqg) | Six-axis arm with cycloidal reducers, stepper drives, and multimodal interaction for embodied AI demos. | Free | schematics_only | GPL-3.0 | 217 | oshwhub |
| [VR Motion-Controlled Robot Arm](https://oshwhub.com/tamakokirto/vr-somatosensory-robotic-arm) | Six-axis arm driven by an IMU motion controller inspired by industrial teleoperation demos. | Free | schematics_only | GPL-3.0 | 176 | oshwhub |
| [Low-Cost Open Quadruped Explorer](https://oshwhub.com/reversed/explore-the-quadruped-robot) | Low-cost open quadruped that combines embedded control, wireless links, and bio-inspired walking. | Free | schematics_only | GPL-3.0 | 164 | oshwhub |
| [STC Quadruped Robot](https://oshwhub.com/affinia/si-zu-ji-qi-ren-affinia) | STC8 quadruped that drives eight servos through a PCA9685 for walking, waving, lights, and simple shows. | Free | schematics_only | GPL-3.0 | 140 | oshwhub |
| [NavBot-EN01](https://github.com/fuwei007/Navbot-EN01) | Open-source ESP32 wheel-legged robot that self-balances in 2 seconds and is driven from a web browser. | Free | active | See original source | 0 | github |
| [Pip Robot](https://github.com/cperos-xr/pip-robot) | Little open-source home robot: Orange Pi brain, ESP32 touchscreen face, RP2040 motors. | Free | active | MIT | 0 | github |

#### AI & Agents / AI与智能体

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [esp32-iphone-agent](https://github.com/onehumanbeing/esp32-iphone-agent) | A $7 ESP32-S3 lets an AI agent operate a real iPhone, no jailbreak. | Free | active | See original source | 6427 | github |
| [MimiClaw](https://github.com/memovai/mimiclaw) | Personal AI assistant on a $5 ESP32-S3 over Telegram. | Free | active | See original source | 5874 | github |
| [esp32-ai](https://github.com/slvDev/esp32-ai) | Runs a 28.9M-parameter small model locally on ESP32-S3. | Free | active | See original source | 4789 | github |
| [willow](https://github.com/HeyWillow/willow) | Open source, local, and self-hosted Amazon Echo/Google Home competitive Voice Assistant alternative | Free | active | Apache-2.0 | 3152 | github |
| [ElatoAI](https://github.com/akdeb/ElatoAI) | Realtime Voice AI with 100+ Models on Arduino ESP32 with Secure Websockets & Edge Functions for AI Toys, Desk Companions and Devices | Free | active | See original source | 2146 | github |
| [TamaFi](https://github.com/cifertech/TamaFi) | TamaFi is an open-source, WiFi-enabled virtual pet project built with an ESP32-s3 | Free | active | MIT | 511 | github |
| [Pocket Tank](https://github.com/mediacutlet/pocket-tank) | A 14-million-parameter transformer, distilled from a 26B teacher into a 7.56 MB 4-bit file, runs entirely on an ESP32-S3 and makes the high-level decisions (eat, explore, socialize, rest, play) for virtual fish in a tank shown on a Waveshare ESP32-S3 AMOLED board. No network, no cloud. | Free | active | PolyForm Noncommercial 1.0.0 | 496 | github |
| [IoT Smart-Home Monitor and Control System](https://oshwhub.com/edcullen/SMART_HOME) | STM32 smart-home monitor that uploads sensor data through ESP8266 and supports remote app plus local voice control. | Free | schematics_only | CC0-1.0 | 389 | oshwhub |
| [Offline AI Voice Night Light](https://oshwhub.com/course-examples/zhi-neng-jia-ju-zhi-nengai-yu-yin-xiao-ye-deng) | Smart night light built around the Chipintelli C1122 offline voice module for local spoken control. | Free | schematics_only | GPL-3.0 | 373 | oshwhub |
| [cardputer-ai](https://github.com/therezor/cardputer-ai) | Offline 8M-parameter chat running locally on Cardputer. | Free | active | See original source | 154 | github |

#### Audio & Synth / 音频与合成器

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [eurorack](https://github.com/pichenettes/eurorack) | Eurorack modules | Free | active | See project | 3406 | github |
| [Cardinal](https://github.com/DISTRHO/Cardinal) | Virtual modular synthesizer plugin | Free | active | GPL-3.0 | 3313 | github |
| [DaisySP](https://github.com/daisyaudio/DaisySP) | A Powerful DSP Library in C++ | Paid Kit | active | See project | 1295 | github |
| [tulipcc](https://github.com/shorepine/tulipcc) | The Tulip Creative Computer and AMYboard - portable Python synthesizers | Free | active | See original source | 989 | github |
| [picogus](https://github.com/polpo/picogus) | Emulation of ISA sound cards and CD-ROM on Raspberry Pi Pico (GUS, SB/Adlib, MPU-401, Tandy, CMS, Panasonic CD-ROM) with USB mouse/joystick support | Free | active | See original source | 815 | github |
| [EuroPi](https://github.com/Allen-Synthesis/EuroPi) | EuroPi: A reprogrammable Eurorack module based on the Raspberry Pi Pico | Free | active | CC0-1.0 | 595 | github |
| [TonexOneController](https://github.com/Builty/TonexOneController) | Embedded controller for the IK Multimedia Tonex One, Tonex Pedal, and Valeton GP5 guitar pedals | Free | active | Apache-2.0 | 449 | github |
| [eurorack-cpu](https://github.com/katef/eurorack-cpu) | A CPU implemented in a modular synthesizer | Free | archived | See project | 317 | github |
| [arduino-eurorack-projects](https://github.com/joeSeggiola/arduino-eurorack-projects) | Eurorack modular synthesizer DIY projects with Arduino and C++ libraries. | Free | active | GPL-3.0 | 312 | github |
| [ctag-tbd](https://github.com/ctag-fh-kiel/ctag-tbd) | CTAG TBD >>to be determined<< an extendible open source Eurorack sound module | Free | active | See project | 265 | github |
| [teensy-eurorack](https://github.com/newdigate/teensy-eurorack) | Hardware Design: Eurorack shield for teensy 4.1 with 14 in / 16 out analog channels | Free | archived | MIT | 262 | github |
| [eurorack-pmod](https://github.com/apfaudio/eurorack-pmod) | A eurorack-friendly audio frontend compatible with many FPGA boards, based on the AK4619VN audio CODEC. | Free | active | See project | 245 | github |
| [monome-rack](https://github.com/Dewb/monome-rack) | VCV Rack plugin for monome Eurorack modules | Free | active | GPL-2.0 | 242 | github |
| [WaveEdit](https://github.com/AndrewBelt/WaveEdit) | Synthesis Technology WaveEdit for the E370 and E352 Eurorack synthesizer modules | Free | active | GPL-3.0 | 233 | github |
| [vcv-rack](https://github.com/cachefoxcool/vcv-rack) | VCV Rack is a virtual Eurorack modular synthesizer environment for patching modules together to build and play custom synth voices. | Free | active | See project | 189 | github |
| [patchcab](https://github.com/spectrome/patchcab) | Modular Eurorack style synthesizer made with Web Audio | Free | archived | MIT | 175 | github |
| [CATs-Eurosynth](https://github.com/mzuelch/CATs-Eurosynth) | Analog Synth Eurorack Modules | Free | archived | MIT | 169 | github |
| [Eurorack](https://github.com/Fihdi/Eurorack) | Schematics and PCBs for my Eurorack modules | Free | active | See project | 155 | github |
| [Bandao Iron Box Portable Synthesizer Set](https://oshwhub.com/tomoya/tripping-iron-box-electronic-syn) | A portable electronic synthesizer collection designed as a compact hardware instrument kit. | Free | schematics_only | GPL-3.0 | 27 | oshwhub |
| [AD9958 Direct Digital Synthesizer](https://oshwhub.com/SWQ572245254/ji-yuad9958-di-shuang-tong-dao-xin-hao-fa-sheng-qi) | STM32 course project that drives an AD9958 DDS chip for frequency synthesis experiments. | Free | archived | CC0-1.0 | 21 | oshwhub |
| [Ableton Push](https://www.ableton.com/en/push/) | Standalone instrument and Ableton Live controller for playing and producing. | Paid | active | Proprietary | 0 | official |
| [Drumboy Pro: Beatmaking Redefined](https://www.tindie.com/products/randomwaves/drumboy-pro-beatmaking-redefined/) | Drumboy Pro: Beatmaking Redefined is an open source product from Randomwaves. | Paid Kit | active | See project | 0 | tindie |
| [Native Instruments](https://www.native-instruments.com/) | Hardware and software instruments, including Komplete and Maschine. | Paid | active | Proprietary | 0 | official |
| [Seeds](https://www.tindie.com/products/mur_lab/seeds/) | Seeds is an open source product from muR Lab. | Paid Kit | active | See project | 0 | tindie |

#### Embedded & IoT / 嵌入式与物联网

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [Robot vs Human Tic-Tac-Toe! myCobot 280](https://hackaday.io/project/207812-robot-vs-human-tic-tac-toe-mycobot-280) | Custom Bluetooth firmware for Solum EL016Fxxxx/EL022Fxxxx e-paper tags: PWA, NFC control, optional OpenDisplay mode, BTHome beacon | Free | active | See project | 207812 | hackaday |
| [RuView](https://github.com/ruvnet/RuView) | π RuView turns commodity WiFi signals into real-time spatial intelligence, vital sign monitoring, and presence detection — all without a single pixel of video. | Free | active | MIT | 107762 | github |
| [raylib](https://github.com/raysan5/raylib) | A simple and easy-to-use library to enjoy videogames programming | Free | active | Zlib | 36030 | github |
| [xiaozhi-esp32](https://github.com/78/xiaozhi-esp32) | An MCP-based chatbot \| 一个基于MCP的聊天机器人 | Free | active | MIT | 34809 | github |
| [lvgl](https://github.com/lvgl/lvgl) | A free and full-featured embedded UI library for small MCUs and 3D-capable MPUs. | Free | active | MIT | 25420 | github |
| [Tasmota](https://github.com/arendst/Tasmota) | Alternative firmware for ESP8266 and ESP32 based devices with easy configuration using webUI, OTA updates, automation using timers or rules, expandability and entirely local con... | Free | active | GPL-3.0 | 25092 | github |
| [SmartKnob](https://github.com/scottbez1/smartknob) | Brushless-motor haptic knob with software-defined detents and end stops. | Free | active | See original source | 22475 | github |
| [WLED](https://github.com/wled/WLED) | Control WS2812B and many more types of digital RGB LEDs with an ESP32 over WiFi! | Free | active | EUPL-1.2 | 19272 | github |
| [tinygo](https://github.com/tinygo-org/tinygo) | Go compiler for small places. | Free | active | See project | 18252 | github |
| [arduino-esp32](https://github.com/espressif/arduino-esp32) | Arduino core for the ESP32 family of SoCs | Free | active | LGPL-2.1 | 18017 | github |
| [esp8266_deauther](https://github.com/SpacehuhnTech/esp8266_deauther) | ESP8266 Wi-Fi security testing firmware; use only on your own networks. | Free | active | See original source | 15189 | github |
| [ESP32Marauder](https://github.com/justcallmekoko/ESP32Marauder) | A suite of WiFi/Bluetooth offensive and defensive tools for the ESP32 | Free | active | See project | 13485 | github |
| [oomwoo](https://github.com/makerspet/oomwoo) | Open-source vacuum robot cleaner | Free | active | Apache-2.0 | 13437 | github |
| [NoModem](https://github.com/jonathanmuller/NoModem) | LTE on a $5 ESP32-S3: the Wi-Fi radio works as a software-defined radio running an LTE stack (parts of srsRAN 4G) with a SoftSIM profile instead of a SIM card, giving a normal ESP-IDF network interface with an IP address and UDP/TCP sockets. Includes a receive-only LTE cell scanner. Connecting transmits on licensed cellular bands and is supported for authorized, shielded or cabled test labs only; transmission is off by default. | Free | active | AGPL-3.0 | 9711 | github |
| [ESP32-BlueJammer](https://github.com/EmenstaNougat/ESP32-BlueJammer) | ESP32 Bluetooth testing tool; only for testing your own devices. | Free | active | See original source | 9264 | github |
| [Meshtastic](https://github.com/meshtastic/firmware) | The official firmware for Meshtastic, an open-source, off-grid mesh communication system. | Free | active | GPL-3.0 | 8759 | github |
| [Bruce Firmware](https://github.com/BruceDevices/firmware) | All-in-one ESP32-S3 wireless security firmware, popular on Cardputer. | Free | active | See original source | 7793 | github |
| [ESP32-Bit-Pirate](https://github.com/geo-tp/ESP32-Bit-Pirate) | Bus Pirate-style multi-protocol hardware debugging tool on ESP32-S3. | Free | active | See original source | 6584 | github |
| [ESP32-DIV](https://github.com/cifertech/ESP32-DIV) | Handheld ESP32 wireless tool with custom hardware. | Free | active | See original source | 4630 | github |
| [muse-gadget-sdk](https://github.com/meta/muse-gadget-sdk) | SDK for building ESP32 desktop gadgets for the Muse app. | Free | active | See original source | 3438 | github |
| [WiFiDuck](https://github.com/SpacehuhnTech/WiFiDuck) | Wireless keystroke injection attack platform | Free | active | MIT | 3369 | github |
| [esp32-camera](https://github.com/espressif/esp32-camera) | Official ESP32 camera driver/firmware for low-cost network cameras. | Free | active | See original source | 2874 | github |
| [NerdMiner v2](https://github.com/BitMaker-hub/NerdMiner_v2) | Bitcoin mining desk ornament on an ESP32-S3 display. | Free | active | See original source | 2866 | github |
| [GP2040-CE](https://github.com/OpenStickCommunity/GP2040-CE) | RP2040/RP2350 arcade and fight-stick controller firmware. | Free | active | See original source | 2638 | github |
| [b-parasite](https://github.com/rbaron/b-parasite) | 🌱💧 An open source DIY soil moisture sensor | Free | active | See original source | 2492 | github |
| [macless-haystack](https://github.com/dchristl/macless-haystack) | Create your own AirTag with  OpenHaystack, but without the need to own an Apple device | Free | active | AGPL-3.0 | 2402 | github |
| [esp32_nat_router](https://github.com/martin-ger/esp32_nat_router) | An AI-enabled NAT Router/Firewall for the ESP32 | Free | active | See original source | 2375 | github |
| [ESP32-Paxcounter](https://github.com/cyberman54/ESP32-Paxcounter) | Wifi & BLE driven passenger flow metering with cheap ESP32 boards | Free | active | See original source | 2136 | github |
| [HaleHound-CYD](https://github.com/JesseCHale/HaleHound-CYD) | ESP32-DIV HaleHound Edition for Cheap Yellow Display - Multi-protocol offensive security toolkit | Free | active | See original source | 2018 | github |
| [esp-sdr](https://github.com/ESPARGOS/esp-sdr) | Turns the ESP32 Wi-Fi radio into a software-defined radio spectrum view. | Free | active | See original source | 2000 | github |
| [sms_forwarding](https://github.com/chenxuuu/sms_forwarding) | 低成本硬件短信转发器，支持eSIM管理，ML307+ESP32C3。 low cost sms forwarding hardware | Free | active | MIT | 1710 | github |
| [ESPTimeCast](https://github.com/mfactory-osaka/ESPTimeCast) | ESPTimeCast™ is a sleek, WiFi-connected LED matrix clock and weather display built on ESP8266/ESP32 and MAX7219. It combines real-time NTP time sync, live OpenWeatherMap updates... | Free | active | See original source | 1586 | github |
| [go-haystack](https://github.com/hybridgroup/go-haystack) | Track personal Bluetooth devices via Apple's "Find My" network using OpenHaystack and Macless-Haystack with tools written in Go/TinyGo. No Apple hardware required! Build your own beacon using Xiao-BLE, ESP32-C3/S3, & many other boards. | Free | active | MIT | 1563 | github |
| [retro-go](https://github.com/ducalex/retro-go) | Retro emulation for the ODROID-GO and other ESP32 devices | Free | active | GPL-2.0 | 1476 | github |
| [GhostESP](https://github.com/GhostESP-Revival/GhostESP) | ESP32 wireless testing firmware with web flasher; own devices only. | Free | active | See original source | 1313 | github |
| [ChipCell](https://github.com/whstudio123/ChipCell) | Single-chip LTE base station on ESP32-S31. | Free | active | See original source | 1166 | github |
| [OpenRTX](https://github.com/OpenRTX/OpenRTX) | Modular Open Source Radio Firmware | Free | active | See original source | 951 | github |
| [ESP-KVM (espkvm)](https://github.com/espkvm/espkvm) | IP-KVM with ESP32-P4 + HDMI capture, can enter BIOS. | Free | active | See original source | 838 | github |
| [SquachWatch-CYD](https://github.com/skizzophrenic/SquachWatch-CYD) | SquachWatch is a firmware for the Cheap Yellow Display that gamifies detecting things like Flock Cameras, Trackers, Meta Glasses and so much more! | Free | active | GPL-3.0 | 701 | github |
| [moto-gps-waveshare](https://github.com/mx3353672833-debug/moto-gps-waveshare) | MOTO GPS · Waveshare ESP32-S3 1.75C 圆屏导航 + iPhone App \| Author: Maler X \| Noncommercial, attribution required \| Experimental | Free | active | See original source | 680 | github |
| [ESP32_AdBlocker](https://github.com/s60sc/ESP32_AdBlocker) | ESP32 based DNS sinkhole for ads and trackers | Free | active | AGPL-3.0 | 660 | github |
| [beepy](https://github.com/beeper/beepy) | Beepy | Free | active | Apache-2.0 | 654 | github |
| [Phantom32](https://github.com/MehaanM/Operation-Phantom32) | All-in-one ESP32 wireless tool firmware collection; own devices only. | Free | active | See original source | 654 | github |
| [Farm-Data-Relay-System](https://github.com/timmbogner/Farm-Data-Relay-System) | A system that uses ESP-NOW, LoRa, and other protocols to transport sensor data in remote areas without relying on WiFi. | Free | active | MIT | 639 | github |
| [EPD-nRF5](https://github.com/tsl0922/EPD-nRF5) | E-paper display firmware for Nordic nRF51/nRF52, with support for image transfer, OTA update. | Free | active | GPL-3.0 | 631 | github |
| [LoRa_APRS_iGate](https://github.com/richonguzman/LoRa_APRS_iGate) | LoRa APRS iGATE for ESP32 Based Board with Rx + Tx capabilities | Free | active | GPL-3.0 | 546 | github |
| [TentacleOS](https://github.com/HighCodeh/TentacleOS) | Open-source firmware for High Boy, a dual-MCU cybersecurity multitool powered by ESP32-P4 and ESP32-C5. Explore Wi-Fi, BLE, NFC, RFID, infrared, and Sub-GHz in one device. | Free | active | GPL-3.0 | 539 | github |
| [ESP32 Wi-Fi / Bluetooth Gateway](https://oshwhub.com/yanqisui/esp32-getway) | DIY ESP32 gateway that bridges local Wi-Fi and Bluetooth devices for home and maker setups. | Free | schematics_only | GPL-3.0 | 538 | oshwhub |
| [LoRa_APRS_Tracker](https://github.com/richonguzman/LoRa_APRS_Tracker) | LoRa APRS Tracker with Tx and Rx capabilities, Messages, Wx, Winlink and more... | Free | active | GPL-3.0 | 534 | github |
| [IceNav-v3](https://github.com/jgauchia/IceNav-v3) | 🛰️ ESP32 Based GPS Navigator with OSM offline maps.  Multi GNSS | Free | active | GPL-3.0 | 521 | github |
| [microlink](https://github.com/CamM2325/microlink) | Tailscale-compatible VPN client for ESP32. Full ts2021 protocol support with WireGuard encryption, DERP relay, DISCO path discovery, and STUN. Connect your ESP32 devices to your tailnet and communicate securely with any peer. Production-ready, memory-optimized (~100KB SRAM). | Free | active | See original source | 517 | github |
| [DS5_Bridge](https://github.com/SundayMoments/DS5_Bridge) | Wireless DualSense and DualSense Edge bridge for Raspberry Pi Pico 2 W, with Windows companion app for tuning haptics, audio, triggers, lighting, and bridge settings. | Free | active | AGPL-3.0 | 502 | github |
| [batear](https://github.com/batear-io/batear) | ● batear — Ultra-low-cost, off-grid acoustic drone detector. Edge computing. Protect your airspace with a microphone. | Free | active | MIT | 451 | github |
| [ESP32 Digital Bench Power Supply](https://oshwhub.com/FJ956391150/esp32-shuo-kong-dian-yuan) | Portable ESP32 programmable supply with 2.5–50 V / 0–8 A output and USB-C PD input. | Free | schematics_only | CC-BY 3.0 | 437 | oshwhub |
| [ESP32 LoRa / Wi-Fi / Bluetooth Remote](https://oshwhub.com/bhwj/esp32-yao-kong) | ESP32 remote that controls DIY robots and cars over LoRa, Wi-Fi, or Bluetooth. | Free | schematics_only | CC0-1.0 | 431 | oshwhub |
| [ps2x2pico](https://github.com/No0ne/ps2x2pico) | USB keyboard/mouse to PS/2 interface converter using a Raspberry Pi Pico | Free | active | MIT | 404 | github |
| [Picoware](https://github.com/jblanked/Picoware) | Open-source custom firmware for PicoCalc, Cardputer ADV, Flipper Zero, POOM, and other ESP32/Raspberry Pi Pico devices | Free | active | GPL-3.0 | 400 | github |
| [logic-analyzer](https://github.com/aster94/logic-analyzer) | Logic Analyzer, for Arduino, AVR, ESP8266 and STM32 with a very nice working processing interface, you could run it also on any Android device. | Free | active | GPL-3.0 | 398 | github |
| [AirUSB](https://github.com/M-Abozaid/airusb) | Open-source ESPHome firmware that turns an ESP32-S3 (with PSRAM) plus a USB-A socket into a Wi-Fi USB/IP server: plug in a USB printer, scanner, label printer or flash drive and attach it from a Windows or Linux PC on the same network with the normal drivers, at about 400-700 KB/s on a good 2.4 GHz link. USB audio and low-speed HID are experimental. | Free | active | GPL-3.0 | 236 | github |
| [ESP32 3D Printing Pen](https://oshwhub.com/TXdodo/406ab6851e9b4259a4a71824e5da5786) | Handheld 3D printing pen with ESP32 control, 50–220°C heat range, and USB-C or DC power. | Free | schematics_only | GPL-3.0 | 224 | oshwhub |

#### Developer Tools / 开发者工具

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [MerryMake Xmas Ring](https://hackaday.io/project/207841-merrymake-xmas-ring) | A fast and graceful remote-controlled spider | Free | active | See project | 207841 | hackaday |
| [UltronAI by Dr](https://hackaday.io/project/207784-ultronai) | Say it. | Free | active | See project | 207784 | hackaday |
| [HoloSpin](https://hackaday.io/project/207752-holospin) | a countdown, a Christmas Day celebration and a Boxing Day gift in one ring | Free | active | See project | 207752 | hackaday |
| [Mini Jammer 5m](https://hackaday.io/project/207591-mini-jammer-5m) | This project combines robotics, computer vision and game strategy into a complete interactive system. | Free | active | See project | 207591 | hackaday |
| [pin16](https://hackaday.io/project/207441-pin16) | An open-source holographic 3D display based on rotating LEDs and persistence of vision. | Free | active | See project | 207441 | hackaday |
| [deskhop](https://github.com/hrvach/deskhop) | Fast Desktop Switching Device | Free | active | GPL-3.0 | 7996 | github |
| [zmk](https://github.com/zmkfirmware/zmk) | ZMK Firmware Repository | Free | active | MIT | 4374 | github |
| [esp32-wifi-penetration-tool](https://github.com/risinek/esp32-wifi-penetration-tool) | Exploring possibilities of ESP32 platform to attack on nearby Wi-Fi networks. | Free | active | MIT | 3223 | github |
| [Evil-M5Project](https://github.com/7h30th3r0n3/Evil-M5Project) | Open-source offensive and defensive security firmware for M5Stack and ESP32 boards (Cardputer, Core2/S3, Tab5, StickC, CYD, T-Deck and more). One modular firmware for WiFi, BLE,... | Free | active | MIT | 3112 | github |
| [nRFBox](https://github.com/cifertech/nRFBox) | Open-source ESP32 / ESP32-C5 toolkit to scan, jam, spoof, and analyze Wi-Fi, BLE, and wireless networks. | Free | active | MIT | 2272 | github |
| [pico-fido](https://github.com/polhenarejos/pico-fido) | FIDO Passkey for Raspberry Pico and ESP32 | Free | active | AGPL-3.0 | 1777 | github |
| [kmk_firmware](https://github.com/KMKfw/kmk_firmware) | Clackety Keyboards Powered by Python | Free | active | See original source | 1768 | github |
| [AxxSolder](https://github.com/AxxAxx/AxxSolder) | STM32 Based soldering station for JBC cartridges, 9-24 VDC and USB-PD power | Free | active | GPL-3.0 | 1764 | github |
| [OpenOSC](https://github.com/bve/OpenOSC) | Open-source oscilloscope, multimeter and signal generator firmware for ZT703S / ZT706S handheld scopemeters | Free | active | GPL-3.0 | 1618 | github |
| [NanoVNA](https://github.com/ttrftech/NanoVNA) | Very Tiny Palmtop Vector Network Analyzer | Free | active | See original source | 1460 | github |
| [CatSniffer](https://github.com/ElectronicCats/CatSniffer) | CatSniffer is an original multiprotocol and multiband board for sniffing, communicating, and attacking IoT (Internet of Things) devices using the latest radio IoT protocols. It ... | Free | active | See original source | 978 | github |
| [opendps](https://github.com/kanflo/opendps) | Give your DPS5005 the upgrade it deserves | Free | active | MIT | 956 | github |
| [ula](https://github.com/dotcypress/ula) | μLA: Micro Logic Analyzer for RP2040 | Free | active | Apache-2.0 | 955 | github |
| [piantor](https://github.com/beekeeb/piantor) | The Piantor Keyboard is a beginner-friendly, easy-to-solder, 42-key or 36-key, diodeless, low profile aggressive column staggered, hotswappable and non-hotswappable, programmabl... | Free | active | GPL-3.0 | 871 | github |
| [RS-Key](https://github.com/TheMaxMur/RS-Key) | Turn a $5 Raspberry Pi RP2350 board into an open-source hardware passkey: WebAuthn/FIDO2 logins, ssh & git signing, OpenPGP, PIV, TOTP. Rust firmware, no_std. | Free | active | AGPL-3.0 | 809 | github |
| [pico-hsm](https://github.com/polhenarejos/pico-hsm) | Hardware Security Module (HSM) for Raspberry Pico and ESP32 | Free | active | AGPL-3.0 | 613 | github |
| [stm32_soldering_iron_controller](https://github.com/deividAlfa/stm32_soldering_iron_controller) | Custom firmware for Quicko and KSGER T12 soldering stations | Free | active | GPL-3.0 | 603 | github |
| [SPINC](https://github.com/CoretechR/SPINC) | DIY Automatic Battery Charger Using RP2040 | Free | active | GPL-3.0 | 471 | github |
| [DIY Electronic Clock Kit 4 Digital Tube 7 color](https://www.tindie.com/products/etaxopowo/diy-electronic-clock-kit-4-digital-tube-7-color/) | DIY Electronic Clock Kit 4 Digital Tube 7 color is an open source product from Electronic Tinker Assembly. | Paid Kit | active | See project | 0 | tindie |
| [Infrared Remote Control Hub](https://www.tindie.com/products/dgtie/infrared-remote-control-hub/) | Infrared Remote Control Hub is an open source product from Lams Workshop. | Paid Kit | active | See project | 0 | tindie |
| [SZ901 4-Ch Ethernet Xilinx FPGA JTAG/XVC](https://www.tindie.com/products/kkkkkkkkkc/sz901-4-ch-ethernet-xilinx-fpga-jtagxvc/) | SZ901 4-Ch Ethernet Xilinx FPGA JTAG/XVC is an open source product from S&Z X-FPGA Labs. | Paid Kit | active | See project | 0 | tindie |

#### 3D & Fabrication / 3D与制造

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [Marlin](https://github.com/MarlinFirmware/Marlin) | Marlin is a firmware for RepRap 3D printers optimized for both 8 and 32 bit microcontrollers. | Free | active | GPL-3.0 | 17708 | github |
| [klipper](https://github.com/Klipper3d/klipper) | Klipper is a 3d-printer firmware | Free | active | GPL-3.0 | 12202 | github |
| [kiauh](https://github.com/dw-0/kiauh) | Klipper Installation And Update Helper | Free | active | GPL-3.0 | 4631 | github |
| [ESP3D](https://github.com/luc-github/ESP3D) | FW for ESP8266/ESP8285/ESP32 used with 3D printer | Free | active | GPL-3.0 | 2025 | github |
| [Grbl_Esp32](https://github.com/bdring/Grbl_Esp32) | A port of Grbl CNC Firmware for ESP32 | Free | active | GPL-3.0 | 1996 | github |
| [obico-server](https://github.com/TheSpaghettiDetective/obico-server) | Open-source AI failure detection and remote monitoring for 3D printers running OctoPrint or Klipper. | Free | active | AGPL-3.0 | 1958 | github |
| [fluidd](https://github.com/fluidd-core/fluidd) | Fluidd, the klipper UI. | Free | active | GPL-3.0 | 1867 | github |
| [KlipperScreen](https://github.com/KlipperScreen/KlipperScreen) | GUI for Klipper | Free | active | AGPL-3.0 | 1406 | github |
| [klipper_z_calibration](https://github.com/protoloft/klipper_z_calibration) | Klipper plugin for self-calibrating z-offset | Free | active | GPL-3.0 | 1277 | github |
| [klippain](https://github.com/Frix-x/klippain) | Generic Klipper configuration for 3D printers | Free | active | GPL-3.0 | 1213 | github |
| [PancakeSlicer](https://github.com/ZimengXiong/PancakeSlicer) | Self-hosted 3D printing slicer with a web UI, built on the OrcaSlicer engine, with non-planar slicing. | Free | active | AGPL-3.0 | 1206 | github |
| [klippain-shaketune](https://github.com/Frix-x/klippain-shaketune) | Klipper streamlined input shaper workflow and calibration tools | Free | active | GPL-3.0 | 1204 | github |
| [the100](https://github.com/MSzturc/the100) | THE 100 - The worlds fastest 3D Printer based on a printed frame | Free | archived | See project | 1138 | github |
| [Sovol-SV06-firmware](https://github.com/bassamanator/Sovol-SV06-firmware) | 🔥 A comprehensive Klipper configuration for a variety of 3D printers 🔥 | Free | active | AGPL-3.0 | 1096 | github |
| [4-Axis CNC / 3D Printer Mainboard](https://oshwhub.com/renyufei/xie-zi-ji-diao-ke-ji_copy_copy_copy_copy_copy_copy_copy) | Offline-capable 4-axis CNC and 3D printer controller with Bluetooth, Wi-Fi, Grbl, and Marlin support. | Free | schematics_only | GPL-3.0 | 678 | oshwhub |
| [BambuHelper](https://github.com/Keralots/BambuHelper) | ESP32 desk monitor for Bambu Lab printers. Real-time MQTT dashboard on a color TFT - temps, progress, fans, AMS, HMS errors. LAN or Cloud, dual printers, OTA, web config portal.... | Free | active | MIT | 554 | github |
| [uCNC](https://github.com/Paciente8159/uCNC) | µCNC - Universal CNC firmware for microcontrollers | Free | active | GPL-3.0 | 463 | github |

#### Optics & Wearables / 光学与可穿戴

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [flipperzero-firmware](https://github.com/flipperdevices/flipperzero-firmware) | Flipper Zero firmware source code | Paid Kit | active | GPL-3.0 | 17212 | github |
| [Omi](https://github.com/BasedHardware/omi) | Open-source AI wearable that records conversations into memories and tasks. | Free | active | See original source | 14237 | github |
| [RetroPie-Setup](https://github.com/RetroPie/RetroPie-Setup) | Shell script to set up a Raspberry Pi/Odroid/PC with RetroArch emulator and various cores | Free | active | See project | 10468 | github |
| [CrossPoint Reader](https://github.com/crosspoint-reader/crosspoint-reader) | Open-source firmware for e-ink readers, ESP32 based. | Free | active | See original source | 9387 | github |
| [ZSWatch](https://github.com/ZSWatch/ZSWatch) | ZSWatch - the Open Source Zephyr™ based Smartwatch, including both HW and FW. | Free | active | GPL-3.0 | 3492 | github |
| [InfiniTime](https://github.com/InfiniTimeOrg/InfiniTime) | Firmware for Pinetime smartwatch written in C++ and based on FreeRTOS | Free | active | GPL-3.0 | 3472 | github |
| [Watchy](https://github.com/sqfmi/Watchy) | Watchy - An Open Source E-Ink Smartwatch | Paid Kit | active | MIT | 2898 | github |
| [OV-Watch](https://github.com/No-Chicken/OV-Watch) | A powerful Smart Watch based on STM32, FreeRTOS, LVGL. | Free | active | GPL-3.0 | 2651 | github |
| [Clawdmeter类 AI用量摆件](https://github.com/HermannBjorgvin/Clawdmeter) | Desktop display showing Claude Code usage, ESP32 based. | Free | active | See original source | 2440 | github |
| [HoloCubic_AIO固件](https://github.com/ClimbSnail/HoloCubic_AIO) | Full-featured third-party firmware for HoloCubic. | Free | active | See original source | 1408 | github |
| [OpenSourceSmartGlasses](https://github.com/Mentra-Community/OpenSourceSmartGlasses) | Open Source smart glasses designed to be 1. | Free | archived | See project | 1272 | github |
| [ESP32 Plane Radar](https://github.com/MatixYo/ESP32-Plane-Radar) | Round desktop display showing live flights overhead. | Free | active | See original source | 1152 | github |
| [wasp-os](https://github.com/wasp-os/wasp-os) | A MicroPython based development environment for smart watches (including Pine64 PineTime) | Free | active | GPL-3.0 | 953 | github |
| [WatchX](https://github.com/FASTSHIFT/WatchX) | Open-source smart watch, based on LittlevGL Embedded GUI Library | Free | active | GPL-3.0 | 914 | github |
| [QuietFrame](https://github.com/DresdenGman/QuietFrame) | QuietFrame — open-source AI glasses that stay quiet until they're sure. | Free | active | Apache-2.0 | 766 | github |
| [ironbci](https://github.com/pieeg-club/ironbci) | Wearable (BLE) Brain-Computer Interface, ADS1299 and STM32 with SDK for mobile application | Free | active | See original source | 647 | github |
| [BangleApps](https://github.com/espruino/BangleApps) | Bangle.js App Loader (and Apps) | Free | active | MIT | 583 | github |
| [waveshare-watch-rs](https://github.com/infinition/waveshare-watch-rs) | 100% Rust `no_std` smartwatch firmware for the Waveshare ESP32-S3-Touch-AMOLED-2.06 | Free | active | See original source | 407 | github |
| [RFSentinel](https://github.com/CIS-C0/RFSentinel) | RF Sentinel (RFSentinel): free, open-source police detector app for Android. | Free | active | GPL-3.0 | 383 | github |
| [OpenVision](https://github.com/rayl15/OpenVision) | Open-source iOS app connecting Meta Ray-Ban smart glasses to AI — 5 backends (on-device MLX models, Apple Intelligence, OpenAI, Gemini Live, OpenClaw), on-device neural voice, f... | Free | active | MIT | 265 | github |
| [even-g2-protocol](https://github.com/i-soxi/even-g2-protocol) | Let's reverse engineer the EvenRealities G2s! | Free | active | See project | 203 | github |
| [RokidAIAssistant](https://github.com/zero2005x/RokidAIAssistant) | Your smart companion for Rokid Glasses. | Free | active | Apache-2.0 | 115 | github |
| [AnimatedPixelClock](https://github.com/Keralots/AnimatedPixelClock) | ESP32-S3 128x64 LED clock. Showcase. | Free | active | MIT | 108 | github |
| [DeskBuddy](https://github.com/Ren0X1/DeskBuddy) | ESP32-C3 radar. Stats need Windows app. | Free | active | MIT | 1 | github |
| [Flipper Zero](https://www.flipperzero.one/) | Portable multi-tool for RFID, radio, GPIO, and hardware exploration. | Paid Kit | active | GPL-3.0 | 0 | official |

#### Home & Automation / 家居与自动化

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [esphome](https://github.com/esphome/esphome) | ESPHome is a system to control your ESP32, ESP8266, BK72xx, RP2040 by simple yet powerful configuration files and control them remotely through Home Automation systems. | Free | active | See project | 12320 | github |
| [esp32-weather-epd](https://github.com/lmarzen/esp32-weather-epd) | 7.5-inch e-ink weather station on ESP32 with months of battery life. | Free | active | See original source | 6412 | github |
| [OpenMQTTGateway](https://github.com/1technophile/OpenMQTTGateway) | MQTT gateway for ESP8266 or ESP32 with bidirectional 433mhz/315mhz/868mhz, Infrared communications, BLE, Bluetooth, beacons detection, mi flora, mi jia, LYWSD02, LYWSD03MMC, Mi ... | Free | active | GPL-3.0 | 4140 | github |
| [esp32-c3-adblock](https://github.com/M-Abozaid/esp32-c3-adblock) | DNS ad-blocking on a $2 ESP32-C3. | Free | active | See original source | 3832 | github |
| [esp-homekit-devices](https://github.com/RavenSystem/esp-homekit-devices) | Advanced firmware to add native Apple HomeKit and custom configurations, compatible with any SoC based on ESP32, ESP32-S, ESP32-C and ESP8266 series. (Shelly, Sonoff, Electrodra... | Free | active | See original source | 3023 | github |
| [audio-reactive-led-strip](https://github.com/scottlawsonbc/audio-reactive-led-strip) | :musical_note: :rainbow: Real-time LED strip music visualization using Python and the ESP8266 or Raspberry Pi | Free | active | MIT | 2997 | github |
| [gaggiuino](https://github.com/Zer0-bit/gaggiuino) | A Gaggia Classic control project using microcontrollers. | Free | active | See original source | 2728 | github |
| [OpenDTU](https://github.com/tbnobody/OpenDTU) | Software for ESP32 to talk to Hoymiles/TSUN/Solenso Inverters | Free | active | GPL-2.0 | 2221 | github |
| [weather_landscape](https://github.com/lds133/weather_landscape) | Visualizing Weather Forecasts Through Landscape Imagery | Free | active | MIT | 1826 | github |
| [OMOTE-Firmware](https://github.com/OMOTE-Community/OMOTE-Firmware) | Open Source Remote - Firmware | Free | active | GPL-3.0 | 1815 | github |
| [homeassistant_espscreen](https://github.com/MaxGramser/homeassistant_espscreen) | Tessera: beautiful, easy touch screens for Home Assistant on affordable ESP32 panels, 2.8 to 10.1 inch (CYD, Guition, Waveshare). Drag-and-drop editor, no YAML, no MQTT. | Free | active | AGPL-3.0 | 1646 | github |
| [ESPresense](https://github.com/ESPresense/ESPresense) | An ESP32 based node for gathering indoor positioning and transmitting to mqtt | Free | active | AGPL-3.0 | 1645 | github |
| [HomeKey-ESP32](https://github.com/rednblkx/HomeKey-ESP32) | ESP32 HomeKit Lock with support for Apple Home Key (reverse-engineered) | Free | active | MIT | 1145 | github |
| [EMS-ESP32](https://github.com/emsesp/EMS-ESP32) | ESP32 firmware to read and control EMS and Heatronic compatible equipment such as boilers, thermostats, solar modules, and heat pumps | Free | active | GPL-3.0 | 1107 | github |
| [openHASP](https://github.com/HASwitchPlate/openHASP) | HomeAutomation Switchplate based on lvgl for ESP32 | Free | active | MIT | 1042 | github |
| [ikea-led-obegraensad](https://github.com/ph1p/ikea-led-obegraensad) | ESP32/Arduino hack for the ikea OBEGRÄNSAD led wall lamp | Free | active | MIT | 918 | github |
| [upsy-desky](https://github.com/tjhorner/upsy-desky) | Make your standing desk smarter | Free | active | See original source | 849 | github |
| [project_aura](https://github.com/21cncstudio/project_aura) | ESP32‑S3 air‑quality station with LVGL UI, MQTT, Home Assistant | Free | active | GPL-3.0 | 839 | github |
| [clockwise](https://github.com/jnthas/clockwise) | do-it-yourself, full-featured and smart wall clock device | Free | active | MIT | 717 | github |
| [zigbee_home](https://github.com/ffenix113/zigbee_home) | Project to provide functionality similar to ESPHome but for Zigbee instead of WiFi for nRF52, nRF53 & nRF54L | Free | active | GPL-3.0 | 673 | github |
| [Firefly Luciferin](https://github.com/sblantipodi/firefly_luciferin) | Screen-color-driven LED ambient backlight, ESP8266/ESP32. | Free | active | See original source | 549 | github |
| [frameos](https://github.com/FrameOS/frameos) | Operating system for single function smart frames | Free | active | AGPL-3.0 | 540 | github |
| [HeishaMon](https://github.com/heishamon/HeishaMon) | Panasonic Aquarea air-water H, J, K, L and M series MQTT gateway | Free | active | MPL-2.0 | 469 | github |
| [Guition-ESP32-S3-4848S040](https://github.com/alaltitov/Guition-ESP32-S3-4848S040) | LVGL ESP32-S3-4848s040 firmware | Free | active | MIT | 458 | github |
| [Allwinner T113-S3 Smart-Home 86 Panel](https://oshwhub.com/eda_kwazdnpkc/t113-s3-86panel) | Wall-mount 86 mm smart-home control panel built around the Allwinner T113-S3. | Free | schematics_only | GPL-3.0 | 359 | oshwhub |

#### Media & Video / 媒体与视频

| Project | Summary | Access | Status | License | Stars | Source |
| --- | --- | --- | --- | --- | ---: | --- |
| [HyperHDR](https://github.com/awawa-dev/HyperHDR) | Next-gen open source ambient lighting system featuring a high-precision floating-point color pipeline breaking legacy RGB 24-bit limits. Includes advanced smoothing with inertia... | Free | active | MIT | 2396 | github |
| [BlueRetro](https://github.com/darthcloud/BlueRetro) | Multiplayer Bluetooth controllers adapter for retro video game consoles & computers | Free | active | Apache-2.0 | 1854 | github |
| [NightDriverStrip](https://github.com/PlummersSoftwareLLC/NightDriverStrip) | NightDriver client for ESP32 | Free | active | GPL-3.0 | 1603 | github |
| [jcorp-nomad](https://github.com/Jstudner/jcorp-nomad) | An extremely compact offline media server for Movies, Shows, Books, and Music. | Free | active | GPL-3.0 | 1508 | github |
| [M5PORKCHOP](https://github.com/0ct0sec/M5PORKCHOP) | OH NO! Someone put an RPG in a packet sniffer. A moody pixel pig for M5Stack Cardputer and Cardputer ADV. | Free | active | MIT | 1032 | github |
| [pico-infonesPlus](https://github.com/PicoPlus-devel/pico-infonesPlus) | NES Emulator with SD card and menu support for the Raspberry PI Pico, Pico 2 and other RP2040/RP2350  based microcontrollers. Play your games from SD card on a HDMI display. | Free | active | GPL-3.0 | 553 | github |
| [Pixelix](https://github.com/BlueAndi/Pixelix) | Full RGB LED matrix, based on an ESP32 and WS2812B LEDs or emulated LEDs on TFT. | Free | active | MIT | 449 | github |
| [Arclet](https://hackaday.io/project/207746-arclet-an-open-source-gaming-platform-for-esp32) | Open-source gaming platform and OS for inexpensive ESP32 hardware. | Free | active | See original source | 0 | web |

### Commercial & Paid

| Product | Summary | Domain | Access |
| --- | --- | --- | --- |
| [8-Channel 24 MHz USB Logic Analyzer](https://alreadybuild.com/shop/usb-logic-analyzer) | CY7C68013A USB logic analyzer compatible with sigrok and PulseView. | Hardware | Paid |
| [Ableton Live](https://www.ableton.com/en/live/) | DAW for music production, performance, and clip-based arrangement. | Software | Paid |
| [Ableton Push](https://www.ableton.com/en/push/) | Standalone instrument and Ableton Live controller for playing and producing. | Hybrid | Paid |
| [AI Smart Bluetooth Earphones](https://www.tindie.com/products/adz1122/ai-smart-bluetooth-earphones/) | AI Smart Bluetooth Earphones is a commercial hardware product from Maker go on Tindie. | Hardware | Paid |
| [Air780E 4G Dev Board](https://docs.openluat.com/faq/2026-10-27/#air780e-dev) | Luat Air780E 4G Cat.1 dev board, SIM in and online. | Hardware | Paid |
| [Air780EPM 4G Module](https://docs.openluat.com/faq/2026-12-12/#air780epm) | Air780EPM 4G Cat.1 module for building cellular products. | Hardware | Paid |
| [ALIENTEK Explorer STM32F407](https://www.jmylaed.com/13300.html#alientek) | ALIENTEK Explorer F407 board with TFT, SD and full Chinese tutorials. | Hardware | Paid |
| [Altium Designer](https://www.altium.com/altium-designer) | Professional PCB and electronics design suite for commercial hardware teams. | Software | Paid |
| [Apple Vision Pro](https://www.apple.com/apple-vision-pro/) | Spatial computer with high-resolution passthrough and eye/hand input. | Hardware | Paid |
| [Arduino](https://store.arduino.cc/) | Official Arduino boards, kits, and education hardware storefront. | Hardware | Paid Kit |
| [Arduino Mega 2560 R3 (compatible)](https://tw.1688.com/item/-61726475696EFC0A9D5B9B0E5.html#mega) | Mega 2560 compatible board with many more pins and memory. | Hardware | Paid |
| [Arduino Nano V3 (compatible)](https://www.spider007.com/posts/embedded-boards-guide/#nano) | Breadboard-friendly Arduino Nano compatible board. | Hardware | Paid |
| [Arduino Uno R3 (compatible)](https://tw.1688.com/item/-61726475696E6F20756E6F207233B0E5.html#uno) | CH340 Arduino Uno R3 compatible board, the teaching classic. | Hardware | Paid |
| [Atom Echo / AtomS3](https://notes.nicolasdeville.com/interests/hackable-gadgets/#atom-echo) | Thumb-size voice satellite / tiny display boards by M5Stack. | Hardware | Paid |
| [Bambu Lab](https://us.store.bambulab.com/) | High-speed enclosed 3D printers and the Bambu software stack for desktop fabrication. | Hardware | Paid |
| [Boston Dynamics Spot](https://www.bostondynamics.com/products/spot) | Commercial agile mobile robot for inspection, mapping, and research. | Hardware | Paid |
| [BP-2HA Bluetooth Proxy for Home Assistant](https://www.tindie.com/products/steche/bp-2ha-bluetooth-proxy-for-home-assistant/) | BP-2HA Bluetooth Proxy for Home Assistant is a commercial hardware product from Home automation devices for Home Assistant on Tindie. | Hardware | Paid |
| [CANdleLight USB-CAN Bus Analyzer](https://alreadybuild.com/shop/candlelight-usb-can) | STM32 SocketCAN / gs_usb open-source CAN sniffer dongle. | Hardware | Paid |
| [CH32V003 RISC-V Board](https://www.spider007.com/posts/embedded-boards-guide/#ch32v003) | Ultra-cheap CH32V003 RISC-V board for replacing 8-bit MCUs. | Hardware | Paid |
| [ChatGPT](https://chatgpt.com/) | General-purpose conversational AI assistant for writing, coding, and research. | Software | Freemium |
| [Cinema 4D](https://www.maxon.net/en/cinema-4d) | 3D modeling, animation, and motion-graphics suite from Maxon. | Software | Paid |
| [Cubase](https://www.steinberg.net/cubase/) | Steinberg DAW for recording, MIDI production, and mixing. | Software | Paid |
| [Cursor](https://cursor.com/) | AI-native code editor for writing, editing, and shipping software with agents. | Software | Freemium |
| [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) | Professional editing, color, VFX, and audio post suite with a free tier. | Software | Freemium |
| [DJI](https://www.dji.com/) | Consumer and professional drones, gimbals, and aerial imaging systems. | Hardware | Paid |
| [ECM50-A Series Industrial Computer](https://www.tindie.com/products/luckybot/ecm50-a-series-industrial-computer/) | ECM50-A Series Industrial Computer is a commercial hardware product from luckybot on Tindie. | Hardware | Paid |
| [Elektron](https://www.elektron.se/) | Hardware grooveboxes, synthesizers, and sequencers for electronic music. | Hardware | Paid |
| [ElevenLabs](https://elevenlabs.io/) | AI voice generation, cloning, and speech platform. | Software | Freemium |
| [EmbedFire Challenger STM32F407](https://www.jmylaed.com/13300.html#embedfire) | EmbedFire Challenger F407 learning board with rich peripherals. | Hardware | Paid |
| [ESP32 360° Sound-Source Localization Mic Array](https://alreadybuild.com/shop/esp32-sound-mic) | Built-in ESP32 mic array with UART angle output and a 360° LED direction ring for ESP32, STM32, and Arduino. | Hardware | Paid |
| [ESP32 DevKit V1](https://www.schematik.io/blog/esp32-vs-esp8266#devkit) | Classic ESP32 WiFi+Bluetooth dev board, mass-produced. | Hardware | Paid |
| [ESP32-C3 SuperMini](https://www.facebook.com/groups/espvietnam/permalink/1808358777268094/#c3-supermini) | Thumb-size ESP32-C3 WiFi/BLE board for sensor nodes. | Hardware | Paid |
| [ESP32-C6 SuperMini](https://skills.cat/skills/momoq/open-hardware-bom/hardware-idea-decompose#c6) | ESP32-C6 with WiFi 6, BLE, Zigbee and Thread for Matter. | Hardware | Paid |
| [ESP32-S3 N16R8 DevKit](https://m.zol.com.cn/article/12768124.html#s3-n16r8) | ESP32-S3 with 16MB flash + 8MB PSRAM, the AI-voice workhorse. | Hardware | Paid |
| [ESP8266 NodeMCU](https://www.geekfan.net/news/1204365090.html#nodemcu) | NodeMCU ESP8266 WiFi board for simple smart-home nodes. | Hardware | Paid |
| [Figma](https://www.figma.com/) | Collaborative interface design tool used as the default canvas for product UI. | Software | Freemium |
| [Final Cut Pro](https://www.apple.com/final-cut-pro/) | Apple's professional non-linear video editor for Mac. | Software | Paid |
| [FL Studio](https://www.image-line.com/) | Pattern-based DAW popular for beat making and electronic production. | Software | Paid |
| [Flipper Zero](https://www.flipperzero.one/) | Portable multi-tool for RFID, radio, GPIO, and hardware exploration. | Hybrid | Paid Kit |
| [Formlabs](https://www.formlabs.com/) | Professional SLA and SLS 3D printers for engineering and production. | Hardware | Paid |
| [Framer](https://www.framer.com/) | Design-to-site tool for shipping interactive websites without a custom stack. | Software | Freemium |
| [GitHub Copilot](https://github.com/features/copilot) | AI pair programmer integrated into editors and GitHub workflows. | Software | Paid |
| [LabVIEW](https://www.ni.com/en/shop/labview.html) | Graphical engineering software for test, measurement, and control systems. | Software | Paid |
| [LeafyPod](https://www.theleafypod.com/) | Commercial AI-powered self-watering planter that identifies your plant, monitors its environment and waters it automatically. | Hardware | Paid |
| [Lichuang ESP32-S3 Practical Board](https://haowenji.com/articles/x-2133116874670129152#lichuang-s3) | Lichuang all-in-one ESP32-S3 board with screen, mic and speaker. | Hardware | Paid |
| [LilyGO T-Deck / Plus](https://atomiccreations.co/blogs/news/pocket-computers) | BlackBerry-style keyboard + trackball LoRa handheld, Meshtastic favorite. | Hardware | Paid |
| [Linear](https://linear.app/) | Issue tracking and product planning tool built for software teams. | Software | Freemium |
| [Logic Pro](https://www.apple.com/logic-pro/) | Apple's professional DAW for composition, recording, and mixing. | Software | Paid |
| [Luckfox Pico Mini](https://www.spotpear.cn/category/LuckFox-Pico.html#pico-mini) | Cheapest Luckfox Pico Mini Linux board, RV1103. | Hardware | Paid |
| [Luckfox Pico Plus (Ethernet)](https://www.luckfox.com/Luckfox-Pico#plus) | Luckfox Pico Plus with Ethernet port for networked vision. | Hardware | Paid |
| [Luckfox Pico Pro RV1106](https://shop.aerpu.com/product/luckfox-pico-max-m/#pro) | Luckfox Pico Pro RV1106 with 128MB memory and stronger NPU. | Hardware | Paid |
| [Luckfox Pico RV1103](https://shop.aerpu.com/product/luckfox-pico-m/) | Tiny Linux board with camera input and NPU for vision projects. | Hardware | Paid |
| [M5Dial](https://notes.nicolasdeville.com/interests/hackable-gadgets/#m5dial) | Knob + round-screen smart-home controller, buyable. | Hardware | Paid |
| [M5Stack Cardputer ADV](https://shop.m5stack.com/products/cardputer-mesh-kit-for-meshtastic-esp32-s3) | Name-card-size keyboard computer, buyable, runs many firmwares. | Hardware | Paid |
| [M5Stack CoreS3](https://haowenji.com/articles/x-2133116874670129152#cores3) | M5Stack CoreS3 with touch screen, camera, dual mic and speaker. | Hardware | Paid |
| [MINIWARE MHP30 USB-C Mini Hot Plate](https://alreadybuild.com/shop/miniware-mhp30) | Palm-sized 60W PD USB-C SMD reflow preheater plate (30×30mm, up to 350°C). | Hardware | Paid |
| [MINIWARE TS101 USB-C Soldering Iron Kit](https://alreadybuild.com/shop/miniware-ts101) | Flagship 90W PD USB-C smart soldering iron with OLED screen & open-source IronOS firmware support. | Hardware | Paid |
| [MLX90640 32×24 Thermal Imaging Camera Module](https://alreadybuild.com/shop/mlx90640-thermal) | I2C and USB-C non-battery infrared thermal sensor board with a 32×24 pixel array. | Hardware | Paid |
| [Native Instruments](https://www.native-instruments.com/) | Hardware and software instruments, including Komplete and Maschine. | Hybrid | Paid |
| [NE2-S1W Series Serial-to-Ethernet/WiFi SMD Module](https://www.tindie.com/products/luckybot/ne2-s1w-series-serial-to-ethernetwifi-smd-module/) | NE2-S1W Series Serial-to-Ethernet/WiFi SMD Module is a commercial hardware product from luckybot on Tindie. | Hardware | Paid |
| [Notion](https://www.notion.so/) | All-in-one workspace for notes, docs, databases, and team wikis. | Software | Freemium |
| [Nucleo-F446RE](https://www.alibaba.com/showroom/stm32-development-board_79.html#nucleo-f446) | ST official Nucleo-F446RE with onboard ST-Link debugger. | Hardware | Paid |
| [Nucleo-G071RB](https://zhuguang-zfg.github.io/BMS-Z/budget.html#nucleo-g071) | ST Nucleo-G071RB, modern low-cost STM32 with onboard debugger. | Hardware | Paid |
| [Onshape](https://www.onshape.com/) | Cloud-native CAD and PDM platform for mechanical design teams. | Software | Freemium |
| [Photon Matrix](https://store.photonmatrixlab.com/) | Commercial laser mosquito air-defense device that uses LiDAR, mmWave radar and AI vision to spot flying mosquitoes and zap them with a pulse laser, without sprays. | Hardware | Paid |
| [PlantsIO Ivy Gen 2](https://store.plantsio.com/) | Commercial interactive smart planter with an emoji display that monitors soil moisture, light, temperature and water level and reminds you to water and care for your plant. | Hardware | Paid |
| [Prusa Research](https://www.prusa3d.com/) | Open-friendly desktop 3D printers, kits, and the Prusa print ecosystem. | Hardware | Paid |
| [Raspberry Pi Pico](https://blog.csdn.net/weixin_30342363/article/details/172596605#pico) | Official Raspberry Pi Pico RP2040 board. | Hardware | Paid |
| [Raspberry Pi Pico W](https://blog.csdn.net/weixin_30342363/article/details/172596605#pico-w) | Pico W adds WiFi to the RP2040 dual-core board. | Hardware | Paid |
| [Replit](https://replit.com/) | Browser-based software creation platform with AI coding agents. | Software | Freemium |
| [Rhino](https://www.rhino3d.com/) | NURBS 3D modeler used in industrial design, jewelry, and architecture. | Software | Paid |
| [RP2040-Zero](https://tw.1688.com/item/-7069636FD6F7B0E5.html#rp2040-zero) | Mini RP2040 board, dual-core, USB-C, mass-produced. | Hardware | Paid |
| [Runway](https://runwayml.com/) | AI video generation and editing tools for creators and studios. | Software | Freemium |
| [Seeed Studio](https://www.seeedstudio.com/) | Hardware marketplace and manufacturer for IoT modules, kits, and custom boards. | Hardware | Paid |
| [Seeed XIAO ESP32S3](https://whyzmo.ai/#xiao-s3) | Tiny XIAO ESP32S3 board that disappears into finished products. | Hardware | Paid |
| [Seeed XIAO ESP32S3 Sense](https://www.jxxy.net/ai/articles/cgnot996-esp32-ai-ecosystem-guide/#xiao-sense) | XIAO ESP32S3 Sense with camera and microphone for vision AI. | Hardware | Paid |
| [SEQURE S99 USB-C Soldering Iron](https://alreadybuild.com/shop/sequre-s99) | Dual-type C245/TS100 PD 65W–100W pocket soldering iron, heats in seconds. | Hardware | Paid |
| [Serum 2](https://xferrecords.com/products/serum-2) | Wavetable synthesizer widely used in electronic music production. | Software | Paid |
| [Shopify](https://www.shopify.com/) | Commerce platform for storefronts, checkout, and merchant operations. | Software | Paid |
| [SketchUp](https://www.sketchup.com/) | 3D modeling tool widely used for architecture, interiors, and fabrication. | Software | Freemium |
| [Slack](https://slack.com/) | Team messaging and workflow hub used across software organizations. | Software | Freemium |
| [Speaker Dock for Home Assistant Voice PE](https://www.tindie.com/products/pnbgadgets/speaker-dock-for-home-assistant-voice-pe/) | Speaker Dock for Home Assistant Voice PE is a commercial hardware product from PNB Gadgets on Tindie. | Hardware | Paid |
| [STM32F103C8T6 Blue Pill](https://www.1688.com/chanpin/-B5A5C6ACBBFACFB5CDB3BFAAB7A2B0E5.html#blue-pill) | The classic STM32F103C8T6 minimum system board, mass-produced in Shenzhen. | Hardware | Paid |
| [STM32F103ZET6 Core Board](https://www.efzix.com/news/ljcxmdpjcnksskfbzmxyhjbcrmlxjcqczhhkcbznxsccdkdbnlcll.html#f103ze) | STM32F103ZET6 core board with 512KB flash and far more IO than Blue Pill. | Hardware | Paid |
| [STM32F407VET6 Core Board](https://www.alibaba.com/showroom/stm32-development-board_72.html#f407ve) | Cortex-M4 STM32F407VET6 minimum system board, ready to ship. | Hardware | Paid |
| [STM32F407ZGT6 Core Board](https://www.alibaba.com/showroom/stm32-development-board_79.html#f407zg) | STM32F407ZGT6 core board for RTOS, camera and DSP work. | Hardware | Paid |
| [STM32H750VB Board](https://www.accio.com/plp/stm32f407-discovery-board#h750) | High-performance STM32H750VB board for graphics and fast control. | Hardware | Paid |
| [Stripe](https://stripe.com/) | Payments infrastructure for online businesses and platforms. | Software | Paid |
| [UNI-T UT210E Mini Clamp Multimeter](https://alreadybuild.com/shop/uni-t-ut210e) | True RMS 2A/20A/100A AC/DC mini clamp meter, maker favorite for PCB current debug. | Hardware | Paid |
| [Unitree Go2](https://www.unitree.com/go2) | Buyable quadruped robot dog with onboard sensing and developer access. | Hardware | Paid |
| [Unity](https://unity.com/) | Real-time 3D engine for games, simulation, and interactive experiences. | Software | Freemium |
| [VCV Rack](https://github.com/VCVRack/Rack) | The virtual Eurorack studio | Software | Freemium |
| [Vercel](https://vercel.com/) | Frontend cloud for deploying web apps, previews, and edge functions. | Software | Freemium |
| [Waveshare RP2040-LCD-0.96](https://item.szlcsc.com/6230041.html?fromZone=s_s__%2522RP2040-LCD-0.96%2522) | RP2040 board with 0.96 inch color LCD onboard. | Hardware | Paid |
| [Waveshare RP2040-Plus 16MB](https://shop.aerpu.com/product/rp2040-plus-16mb/) | Waveshare RP2040-Plus with 16MB flash and USB-C. | Hardware | Paid |
| [Webflow](https://webflow.com/) | Visual web development platform for production marketing sites. | Software | Freemium |
| [Xiaozhi AI Voice Box (ready-made)](https://haowenji.com/articles/x-2133116874670129152#xiaozhi-box) | Ready-made Xiaozhi AI voice box on ESP32-S3, flash and talk. | Hardware | Paid |
| [Xiaozhi ESP32-S3 1.28" AI Voice Board (USB-C)](https://alreadybuild.com/shop/xiaozhi-s3-voice) | ESP32-S3 round-display AI voice assistant module, USB-C, no-battery edition. | Hardware | Paid |
| [XREAL](https://www.xreal.com/) | Consumer AR glasses for media, gaming, and spatial display. | Hardware | Paid |

## Crawl & regenerate

```bash
npm install
npm run crawl      # live public APIs → data/projects.json
npm run enrich     # reproducibility_status + bilingual OSHWHub titles
npm run generate   # README, llms.txt, llms-full.txt, index.json, SKILL.md, gaps.json
npm run validate
npm test
npm run build      # output directory: dist
npm run dev
```

Crawler sources: GitHub Search API, OSHWHub public API, Tindie product API, Printables GraphQL, Hackaday.io public listing or API key, Crowd Supply adapter, and verified official commercial URLs.

Community submissions: [`.github/ISSUE_TEMPLATE/submit-project.yml`](./.github/ISSUE_TEMPLATE/submit-project.yml). Automated crawling remains the primary channel.

## MCP Server

See [`mcp/README.md`](./mcp/README.md).

## Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Functions: `functions/` (`/api/search-log`, `/api/gaps`, `/api/inquiry`, wish submit / upvote / claim)
- Config: [`wrangler.toml`](./wrangler.toml) with `pages_build_output_dir = "./dist"`
- Bind `AB_KV` (preferred) or `AB_D1` after creating the namespace/database. Without bindings, functions fall back to in-memory seed data.
- Daily Idea Stamp anchor: `npm run anchor-stamps` writes Merkle manifests and OpenTimestamps proofs under `data/stamps/` and `public/stamps/`.
- Custom domain `alreadybuild.com` is attached after publish confirmation. Do not deploy until then.

Trust rule: **Not listed ≠ doesn't exist / 未收录不代表不存在**.

## License

AlreadyBuild index metadata and site code: MIT. Each listed project or product keeps its original license. Always open the original URL before you build.

