# Another meeting? Let the clock answer.

**AlreadyBuild · FlipTrack · AB-#00243**　[Watch griffotron’s actual build](https://youtu.be/t78lDbjub_c) · [Open the original project](https://github.com/griffotron/FlipTrack)

[Looking for the split-flap wall? Find OpenFlaps and the USB tool guide →](../README.md) · [翻牌墙与 USB 工具选型](../README.md)

Your phone shows the time. This thing can flip from `11:59` to `12:00`, then spell out `LUNCH`. Someone books a meeting for noon? Give the clock five letters. You’ll only need four.

![AlreadyBuild animation of a clock flipping from the time to HELLO, LUNCH and NOPE](./desk.gif)

*Illustration by AlreadyBuild. The words and timing are our example. The original prototype is by griffotron.*

## What moves?

A motor slides a row of nine small pushers across the display. Those pushers, called solenoids, turn individual pixels over. The controller can draw a clock or a short message. You can see the [clock logic](https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/Firmware/FlipTrack/src/Clock.cpp) and [text control](https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/Firmware/FlipTrack/ui/src/lib/TextCard.svelte) in the original project.

## Can I buy it?

This feature is for discovery only. **AlreadyBuild has no verified kit or confirmed price for this project.** The creator published a first prototype with a partial parts list. Sourcing the pieces, assembling the mechanism and tuning it takes work. Start with the creator’s [build notes](https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/README.md#introduction).

The published files distinguish [firmware](https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/Firmware/LICENSE) and [CAD](https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/CAD/LICENSE) under MIT from [PCB design](https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/PCB/LICENSE) under CERN-OHL-P v2. The prototype shows a clock and text. We haven’t verified a flight feed.

What would you put on your desk? A finished clock, one with a case made to fit your space, or a display that does something else? If you saw our clip, tell us there. Keep your reply free of contact details.

---

## 又开会？让钟替你回答。

11 点 59 分，它在报时。到饭点，屏幕翻出 **LUNCH**。这时候又有人约你开会？四个字母就够了。**NOPE**。

这是 griffotron 的机械翻点屏。步进电机带着九个电磁铁移动，逐点翻出时间和文字。上图是 AB 制作的原理动画。原作者公开了第一版原型，零件表还不完整。航班数据功能未核实。AB 尚未复现，也没有确认售价或交期。

[看作者实拍](https://youtu.be/t78lDbjub_c) · [查原始文件和许可](https://github.com/griffotron/FlipTrack/blob/d3e8340986e1791f3331f170633f16de01672fce/README.md#licence) · [查看其他原作](../README.md)
