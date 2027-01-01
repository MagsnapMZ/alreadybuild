# My robot froze. Which USB tool would tell me why?

The wheels stop. The lights stay on. Before changing the code, finish this sentence.

**“I want to see whether …”**

- **…the motor controller is still reporting in.** If it normally sends a CAN message every 10 ms, look for a missing ID or a longer gap. A compatible USB–CAN interface lets a computer read the messages. A gap tells you what went missing. Several faults could cause it.
- **…the sensor clock starts before its data line changes.** A logic analyzer samples several digital lines against one timeline. Zoom in on the two edges. For exact voltage or signal shape, you would need a different measurement.

![Illustration. The CAN example skips a 20 millisecond message. The second example shows the relative timing of two digital lines.](two-questions.svg)

*Invented examples for comparison. No measurements or footage from an AB device.*

| The question | What to check before choosing |
| --- | --- |
| **Which messages arrived?** · AB-#00491 | Identify the bus and required CAN mode, host driver and exact board revision. The [candleLight firmware guide](https://github.com/candle-usb/candleLight_fw/blob/c472b91232925f914a396c1493dc48d1c9887089/README.md) lists specific STM32 boards. A matching connector alone tells you very little. |
| **Which edge came first?** · AB-#00492 | Confirm the input ratings, timing resolution at the channel count you need and driver support for the exact device. [PulseView](https://github.com/sigrokproject/pulseview/blob/af02198741b4e57c9f9b796bd5e6c0f2ae9f2f2b/README) is the viewer. “Eight channels” alone does not establish compatibility. |

**Already have a working board?** A different case can change how the cables fit. It cannot add a missing protocol. A new interface or extra functions would be a separate design.

### What the sources cover

The [candleLight hardware license](https://github.com/HubertD/candleLight/blob/ada932f5b39e3813b7b0d66a57c5f5e9b351eb3f/LICENSE.txt) is CERN OHL v1.2. The [firmware notices](https://github.com/candle-usb/candleLight_fw/blob/c472b91232925f914a396c1493dc48d1c9887089/LICENSE.md) distinguish MIT firmware from the STM32 libraries. [PulseView’s license](https://github.com/sigrokproject/pulseview/blob/af02198741b4e57c9f9b796bd5e6c0f2ae9f2f2b/COPYING) covers software. Those references establish neither the origin of a particular retail board nor clearance to distribute it. This guide offers no kit, test certificate or delivery date.

---

### 小车停了，灯还亮着。先查哪一件事？

**看电机控制器还在不在发消息**，先看设备是否使用 CAN。假如每 10 毫秒应有一条状态消息，用兼容的 USB-CAN 接口看同一编号的消息有没有漏。漏了一条，还不能断定哪块板坏了。

**看传感器的时钟和数据谁先变**，用逻辑分析仪把两根数字信号线放在同一条时间轴上。先核对输入范围、同时采样能力和驱动。PulseView 是查看信号的软件，不能证明某块八通道板一定兼容。

上图为示意。两个编号都只作选型参考，未提供 AB 实测或销售凭证。已有可用板子，改壳能调整出线位置。增加协议或新功能要另做设计。
