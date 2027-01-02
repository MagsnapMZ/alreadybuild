# Six wheels. One reverse command. Who gets it first?

![A top-down illustration of the rover. Would you pick left, right, or both?](./question.svg)

[Jakob Krantz’s Mars-Rover](https://github.com/jakkra/Mars-Rover/blob/85823c30ba935148a07f5b883f9e1ce0de1699e5/README.md#hardware) has a speed controller for each side. Say the rover is in normal drive mode and the software is idle. The drive function gets a reverse request of **1200 µs**. Which side gets the first setup command?

**A** Left · **B** Right · **C** Both at once

火星车有六个轮子，左右各有一个电调。普通行驶模式下，程序从空闲状态第一次收到倒车请求。猜猜第一条准备指令写给哪边？

<details>
<summary><strong>Reveal the answer · 揭晓答案</strong></summary>

**A. Left.** The [reverse setup function](https://github.com/jakkra/Mars-Rover/blob/85823c30ba935148a07f5b883f9e1ce0de1699e5/src/rover_driving.cpp#L36-L66) asks for 1400 µs, waits 100 ms, asks for the [1500 µs center value](https://github.com/jakkra/Mars-Rover/blob/85823c30ba935148a07f5b883f9e1ce0de1699e5/src/rover_config.h#L8-L10), then waits another 100 ms. Only then does it run the same sequence for the right side.

![Left gets 1400 and 1500 at 0 and 100 ms. Right gets them at 200 and 300 ms. At 400 ms of programmed waits, both get 1200.](./timing.svg)

After **400 ms of programmed waits**, the function writes the requested 1200 µs to the left and then to the right with no explicit wait between those writes. The values in the boxes are pulse widths. The numbers along the top add up the requested delays.

**先写左侧。** 左侧两次等待共 200 毫秒，之后才开始写右侧。累计等待 400 毫秒后，程序依次向左右写入 1200 微秒。图里横轴是程序累计等待的毫秒数，框里是请求的脉宽，单位是微秒。

</details>

<details>
<summary><strong>Try it twice. Does the same delay happen again? · 再发一次还要等吗？</strong></summary>

**No.** Send the same request again with no other input between calls. The drive state is already set to reverse. The second call goes straight to the two 1200 µs writes. Return to idle first and the setup sequence comes back.

连续两次给同一个倒车请求，第二次会跳过准备步骤。先回到空闲再倒车，就会重新执行。

</details>

## Did the left wheels actually move first?

**We can’t tell.** A software trace shows the order of calls. To compare the actual pulses, you’d need a two-channel recording with a compatible logic analyzer. To see which wheels moved first, you’d need a motion measurement, such as synchronized video. AB has neither measurement for this rover.

[**Pick a USB tool in two questions →**](../usb-tools/README.md) Look at digital pulse timing with a logic analyzer (#492). Choose an STM32 USB–CAN interface (#491) for a different question about messages on a confirmed CAN bus.

软件调用顺序无法证明哪个轮子先动。测两路数字脉冲要先确认逻辑分析仪的输入范围和采样能力。比较车轮运动还要同步影像等实测证据。[查看两种有线工具的区别](../usb-tools/README.md)。

## Replay the code

Save [replay.py](./replay.py) and use Python 3.10+ with g++ on a computer. Point it at a local copy of [this revision](https://github.com/jakkra/Mars-Rover/tree/85823c30ba935148a07f5b883f9e1ce0de1699e5) with LF line endings.

```sh
python3 replay.py /path/to/Mars-Rover
```

The script checks the three source files it uses, compiles the drive function with a virtual clock and labeled outputs, and checks seven input sequences. Each event records the sum of delays within that call, the side and the requested pulse width. The simulation starts after [input filtering](https://github.com/jakkra/Mars-Rover/blob/85823c30ba935148a07f5b883f9e1ce0de1699e5/src/main.cpp#L124-L142). It omits driver behavior, real timing and mechanics.

Original project by Jakob Krantz · [Software license](https://github.com/jakkra/Mars-Rover/blob/85823c30ba935148a07f5b883f9e1ce0de1699e5/LICENSE) · Illustrations and simulation by AlreadyBuild · AB-#00346. No AB hardware test or kit offer.

原作归 Jakob Krantz。插图与程序模拟由 AlreadyBuild 制作。未实测整车，未提供套件销售。

[More project stories · 返回图解目录](../README.md)
