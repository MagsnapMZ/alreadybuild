# Which build did you see? · 你看到的是哪一个？

[**Six wheels. One reverse command. Which side gets it first?**](./rover-timing/README.md) Guess, reveal the answer, then try a second command. · [火星车倒车，程序先写左侧、右侧，还是同时？](./rover-timing/README.md) · AB-#00346

**The robot stopped halfway across the kitchen. Its lights are still on.** Did the motor controller go quiet, or did two signals arrive in the wrong order?

[**Pick a USB tool in two questions →**](./usb-tools/README.md)　USB–CAN or logic analyzer · AB-#00491 / AB-#00492

[![Two invented traces. One CAN message is missing. In a separate example the clock edge comes first.](./usb-tools/two-questions.svg)](./usb-tools/README.md)

*AlreadyBuild illustration with simulated data.* 小车停了，灯还亮。想知道哪条消息没来，先看总线。想知道两根线谁先变，先看时序。[中文图解](./usb-tools/README.md)用的是模拟数据。

## The display went clack. What actually moved?

- **One dot at a time.** In [griffotron’s FlipTrack](./fliptrack/README.md), nine moving pushers draw the time or a message. The [prototype notes](https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/README.md#toolsparts) include a partial parts list. We couldn’t verify a live flight feed. **翻点屏**逐点拼出时间或文字，零件表还不完整。
- **A whole letter at a time.** In [ivan-marchand’s OpenFlaps](https://github.com/ivan-marchand/openflaps/blob/60181bef4389f41a94e6a8de6cda087fc4e56fde/README.md), each character has a wheel of 45 printed flaps. Before printing, read the [model license](https://github.com/ivan-marchand/openflaps/blob/60181bef4389f41a94e6a8de6cda087fc4e56fde/mechanical/stl/LICENSE.md) first. The STL parts and 3MF flaps use **CC BY-SA 4.0**. The firmware and PCB files use [MIT](https://github.com/ivan-marchand/openflaps/blob/60181bef4389f41a94e6a8de6cda087fc4e56fde/LICENSE). **翻牌墙**每个字位有一轮翻牌。分发修改后的打印模型要署名、说明改动，并沿用相同许可。

## Three details worth a second look

- **Can I try the watch UI without soldering a watch?** [No-Chicken’s OV-Watch notes](https://github.com/No-Chicken/OV-Watch/blob/9b5806531214b50e4d039498f875b0f1b48808ed/README_Eng.md) suggest an STM32F411 development board for learning the interface. 想先学手表界面，作者还给了开发板练习方案。
- **Where’s the tiny floating screen?** [稚晖君’s HoloCubic](https://github.com/peng-zhihui/HoloCubic/blob/5e00a57bd6afbf6e22fc25291095082656eaf3a4/README.md) uses a beam-splitting prism to create the illusion. [ClimbSnail’s AIO](https://github.com/ClimbSnail/HoloCubic_AIO/blob/e9ccb5c42deac5e54cd15e4222440f916c794abe/README_English.md) is a separate firmware project. 小方块用分光棱镜做出悬浮感，原机和第三方固件各有出处。
- **Did the iron actually heat up?** [obstruse’s ThermalCamera](https://github.com/obstruse/ThermalCamera/blob/5c881161ec33328d725db343c881dd73707e5aed/README.md) shows how to combine MLX90640 thermal data with an edge overlay. To check a particular iron, we’d need a measurement of that unit. 热像示例来自原作者。AB 没有在这里展示 S99 的实测结果。

## What would you change?

Would an existing device do the job, would it just need a case that fits, or would it need a new function? If you came from a clip, leave your use case on that clip. Keep contact details private.

现成设备够用、只改外壳，还是需要新功能？可以回原视频留言说说使用场景，请勿留联系方式。

*These are creator projects and reading guides. We have no verified AB kit, price or shipping date to offer here.* 这里收录原作和选型说明，未提供 AB 实测、报价或发货承诺。
